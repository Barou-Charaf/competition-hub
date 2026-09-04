package com.competitionhub.participants.services;

import com.competitionhub.competitions.entities.*;
import com.competitionhub.competitions.services.CompetitionService;
import com.competitionhub.exceptions.*;
import com.competitionhub.hackathons.entities.HackathonConfig;
import com.competitionhub.hackathons.repositories.HackathonConfigRepository;
import com.competitionhub.participants.dtos.requests.*;
import com.competitionhub.participants.dtos.responses.*;
import com.competitionhub.participants.entities.*;
import com.competitionhub.participants.events.GuestRegistrationEmailRequested;
import com.competitionhub.participants.repositories.*;
import com.competitionhub.security.*;
import com.competitionhub.users.services.EmailNormalizer;
import java.time.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class GuestRegistrationService {
    private static final String SUBMITTED_MESSAGE =
            "Registration received. Check your email to verify it and track its review status.";

    private final CompetitionParticipantRepository participants;
    private final GuestRegistrationTokenRepository tokens;
    private final CompetitionService competitions;
    private final HackathonConfigRepository hackathonConfigs;
    private final EmailNormalizer emailNormalizer;
    private final SecureTokenGenerator tokenGenerator;
    private final TokenHasher tokenHasher;
    private final ApplicationEventPublisher events;
    private final Clock clock;

    @Value("${app.security.guest-registration.ttl}")
    private Duration tokenTtl;

    @Transactional(readOnly = true)
    public GuestRegistrationOptionsResponse options(java.util.UUID competitionId) {
        Competition competition = publicCompetition(competitionId);
        HackathonConfig config = competition.getType() == CompetitionType.HACKATHON
                ? hackathonConfigs.findById(competitionId).orElse(null) : null;
        return new GuestRegistrationOptionsResponse(
                competition.registrationAcceptsAt(clock.instant()),
                config == null ? null : config.getMinTeamSize(),
                config == null ? null : config.getMaxTeamSize(),
                config == null ? null : config.getProjectSubmissionDeadline());
    }

    @Transactional
    public GuestRegistrationSubmittedResponse register(
            java.util.UUID competitionId, GuestRegistrationRequest request) {
        Competition competition = publicCompetition(competitionId);
        if (!competition.registrationAcceptsAt(clock.instant()))
            throw new ConflictException(ErrorCode.INVALID_COMPETITION_STATE,
                    "Registration is not currently open.");
        if (competition.getMaxParticipants() != null
                && participants.countByCompetitionIdAndStatus(competitionId, ParticipantStatus.APPROVED)
                >= competition.getMaxParticipants())
            throw new ConflictException(ErrorCode.CONFLICT, "Competition capacity has been reached.");
        validateTeamSize(competition, request);
        String email = emailNormalizer.normalize(request.email());
        if (participants.existsByCompetitionIdAndGuestContactEmail(competitionId, email))
            throw new ConflictException(ErrorCode.PARTICIPANT_ALREADY_REGISTERED,
                    "This email already has a guest registration for the competition.");
        Instant now = clock.instant();
        try {
            CompetitionParticipant participant = participants.save(CompetitionParticipant.registerGuest(
                    competitionId, request.type(), request.displayName(), request.contactName(), email,
                    request.type() == ParticipantType.INDIVIDUAL ? 1 : request.teamSize(), now));
            String rawToken = tokenGenerator.generate();
            tokens.save(GuestRegistrationToken.issue(
                    participant.getId(), tokenHasher.hash(rawToken), now, now.plus(tokenTtl)));
            events.publishEvent(new GuestRegistrationEmailRequested(
                    email, request.contactName().trim(), competition.getSlug(), rawToken));
            return new GuestRegistrationSubmittedResponse(SUBMITTED_MESSAGE);
        } catch (DataIntegrityViolationException exception) {
            throw new ConflictException(ErrorCode.PARTICIPANT_ALREADY_REGISTERED,
                    "A participant with this name is already registered.");
        }
    }

    @Transactional
    public GuestRegistrationStatusResponse verify(GuestTokenRequest request) {
        GuestRegistrationToken token = token(request.token());
        try {
            token.verify(clock.instant());
        } catch (IllegalStateException exception) {
            throw invalidToken();
        }
        CompetitionParticipant participant = participants.findById(token.getParticipantId())
                .orElseThrow(this::invalidToken);
        participant.verifyGuestEmail(clock.instant());
        return status(participant);
    }

    @Transactional(readOnly = true)
    public GuestRegistrationStatusResponse status(GuestTokenRequest request) {
        GuestRegistrationToken token = token(request.token());
        return status(participants.findById(token.getParticipantId()).orElseThrow(this::invalidToken));
    }

    private GuestRegistrationToken token(String rawToken) {
        GuestRegistrationToken token = tokens.findByTokenHash(tokenHasher.hash(rawToken))
                .orElseThrow(this::invalidToken);
        if (!token.isUsableAt(clock.instant())) throw invalidToken();
        return token;
    }

    private GuestRegistrationStatusResponse status(CompetitionParticipant participant) {
        Competition competition = publicCompetition(participant.getCompetitionId());
        return new GuestRegistrationStatusResponse(participant.getId(), competition.getId(),
                competition.getName(), competition.getSlug(), participant.getDisplayName(),
                participant.getType(), participant.getStatus(), participant.isGuestEmailVerified(),
                participant.getRejectionReason(), participant.getDeclaredTeamSize(), participant.getRegisteredAt());
    }

    private void validateTeamSize(Competition competition, GuestRegistrationRequest request) {
        if (request.type() == ParticipantType.INDIVIDUAL && request.teamSize() != 1)
            throw new BadRequestException(ErrorCode.VALIDATION_ERROR,
                    "Individual entries must have a team size of 1.");
        if (competition.getType() == CompetitionType.HACKATHON) {
            HackathonConfig config = hackathonConfigs.findById(competition.getId())
                    .orElseThrow(() -> new ConflictException(ErrorCode.CONFLICT,
                            "This hackathon is not configured for registration."));
            int size = request.type() == ParticipantType.INDIVIDUAL ? 1 : request.teamSize();
            if (size < config.getMinTeamSize() || size > config.getMaxTeamSize())
                throw new BadRequestException(ErrorCode.VALIDATION_ERROR,
                        "Team size must be between " + config.getMinTeamSize() + " and "
                                + config.getMaxTeamSize() + ".");
        }
    }

    private Competition publicCompetition(java.util.UUID id) {
        Competition competition = competitions.find(id);
        if (!competition.isPubliclyPublished())
            throw new ResourceNotFoundException(ErrorCode.RESOURCE_NOT_FOUND, "Competition not found.");
        return competition;
    }

    private UnauthorizedException invalidToken() {
        return new UnauthorizedException(ErrorCode.INVALID_OR_EXPIRED_VERIFICATION_TOKEN,
                "The guest registration link is invalid or expired.");
    }
}
