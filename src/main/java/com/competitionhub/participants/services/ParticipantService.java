package com.competitionhub.participants.services;

import com.competitionhub.audit.services.AuditService;
import com.competitionhub.competitions.entities.Competition;
import com.competitionhub.competitions.services.CompetitionService;
import com.competitionhub.exceptions.*;
import com.competitionhub.participants.dtos.requests.*;
import com.competitionhub.participants.dtos.responses.*;
import com.competitionhub.participants.entities.*;
import com.competitionhub.participants.repositories.*;
import com.competitionhub.users.repositories.UserRepository;
import com.competitionhub.users.entities.User;
import java.time.Clock;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ParticipantService {
    private final CompetitionParticipantRepository repository;
    private final ParticipantMemberRepository memberRepository;
    private final UserRepository userRepository;
    private final CompetitionService competitions;
    private final AuditService audit;
    private final Clock clock;

    @Transactional
    public ParticipantResponse register(UUID userId, UUID competitionId, RegisterParticipantRequest request) {
        Competition competition = competitions.find(competitionId);
        if (!competition.registrationAcceptsAt(clock.instant()))
            throw new ConflictException(ErrorCode.INVALID_COMPETITION_STATE, "Registration is not currently open.");
        if (competition.getMaxParticipants() != null
                && repository.countByCompetitionIdAndStatus(competitionId, ParticipantStatus.APPROVED)
                >= competition.getMaxParticipants())
            throw new ConflictException(ErrorCode.CONFLICT, "Competition capacity has been reached.");
        try {
            CompetitionParticipant participant = repository.save(CompetitionParticipant.register(
                    competitionId, request.type(), request.displayName(), userId, clock.instant()));
            String role = request.type() == ParticipantType.TEAM ? "CAPTAIN" : "COMPETITOR";
            memberRepository.save(ParticipantMember.add(participant.getId(), userId, role, clock.instant()));
            return ParticipantResponse.from(participant);
        } catch (DataIntegrityViolationException exception) {
            throw new ConflictException(ErrorCode.PARTICIPANT_ALREADY_REGISTERED,
                    "A participant with this name is already registered.");
        }
    }

    @Transactional(readOnly = true)
    public Page<ParticipantResponse> list(UUID actor, UUID competitionId, Pageable pageable) {
        competitions.requireManage(actor, competitionId);
        return repository.findByCompetitionId(competitionId, pageable).map(ParticipantResponse::from);
    }
    @Transactional(readOnly = true)
    public Page<ParticipantRegistrationResponse> listMine(UUID actor, Pageable pageable) {
        return repository.findByRegisteredByUserIdOrderByRegisteredAtDesc(actor, pageable)
                .map(participant -> {
                    Competition competition = competitions.find(participant.getCompetitionId());
                    return new ParticipantRegistrationResponse(
                            ParticipantResponse.from(participant), competition.getName(), competition.getSlug());
                });
    }
    @Transactional(readOnly = true)
    public ParticipantResponse get(UUID actor, UUID competitionId, UUID id) {
        CompetitionParticipant participant = find(competitionId, id);
        requireMemberManagement(actor, competitionId, participant);
        return ParticipantResponse.from(participant);
    }
    @Transactional
    public ParticipantResponse approve(UUID actor, UUID competitionId, UUID id) {
        Competition competition = competitions.requireManageForUpdate(actor, competitionId);
        if (competition.getStatus() != com.competitionhub.competitions.entities.CompetitionStatus.REGISTRATION_OPEN)
            throw new ConflictException(ErrorCode.INVALID_COMPETITION_STATE,
                    "Participants can only be approved while registration is open.");
        CompetitionParticipant participant = find(competitionId, id);
        if (competition.getMaxParticipants() != null
                && repository.countByCompetitionIdAndStatus(competitionId, ParticipantStatus.APPROVED)
                >= competition.getMaxParticipants())
            throw new ConflictException(ErrorCode.CONFLICT,
                    "The required participant count has already been reached.");
        try { participant.approve(clock.instant()); } catch (IllegalStateException exception) { throw invalid(); }
        audit.record(competition.getOrganizationId(), actor, "PARTICIPANT_APPROVED", "PARTICIPANT", id);
        return ParticipantResponse.from(participant);
    }
    @Transactional
    public ParticipantResponse reject(UUID actor, UUID competitionId, UUID id, String reason) {
        Competition competition = competitions.requireManage(actor, competitionId);
        CompetitionParticipant participant = find(competitionId, id);
        try { participant.reject(reason, clock.instant()); } catch (IllegalStateException exception) { throw invalid(); }
        audit.record(competition.getOrganizationId(), actor, "PARTICIPANT_REJECTED", "PARTICIPANT", id);
        return ParticipantResponse.from(participant);
    }
    @Transactional
    public ParticipantResponse withdraw(UUID actor, UUID competitionId, UUID id) {
        CompetitionParticipant participant = find(competitionId, id);
        try { participant.withdraw(actor, clock.instant()); }
        catch (IllegalStateException exception) { throw notFound("Participant not found."); }
        return ParticipantResponse.from(participant);
    }

    @Transactional(readOnly = true)
    public List<ParticipantMemberResponse> members(UUID actor, UUID competitionId, UUID participantId) {
        CompetitionParticipant participant = find(competitionId, participantId);
        requireMemberManagement(actor, competitionId, participant);
        List<ParticipantMember> members = memberRepository.findByParticipantIdOrderByJoinedAt(participantId);
        Map<UUID, User> users = userRepository.findAllById(
                        members.stream().map(ParticipantMember::getUserId).collect(java.util.stream.Collectors.toSet()))
                .stream().collect(java.util.stream.Collectors.toMap(User::getId, java.util.function.Function.identity()));
        return members.stream().map(member -> ParticipantMemberResponse.from(
                member, users.get(member.getUserId()))).toList();
    }
    @Transactional
    public ParticipantMemberResponse addMember(UUID actor, UUID competitionId, UUID participantId,
            AddParticipantMemberRequest request) {
        CompetitionParticipant participant = find(competitionId, participantId);
        requireMemberManagement(actor, competitionId, participant);
        if (participant.getType() != ParticipantType.TEAM)
            throw new BadRequestException(ErrorCode.VALIDATION_ERROR, "Members can only be added to team participants.");
        User user = userRepository.findByEmail(request.email().trim())
                .filter(User::isEnabled).filter(User::isEmailVerified)
                .orElseThrow(() -> notFound("A verified account with this email was not found."));
        if (memberRepository.existsByParticipantIdAndUserId(participantId, user.getId())) throw membershipExists();
        try {
            return ParticipantMemberResponse.from(memberRepository.save(
                    ParticipantMember.add(participantId, user.getId(), request.role(), clock.instant())), user);
        } catch (DataIntegrityViolationException exception) { throw membershipExists(); }
    }
    @Transactional
    public ParticipantMemberResponse removeMember(UUID actor, UUID competitionId, UUID participantId, UUID memberId) {
        CompetitionParticipant participant = find(competitionId, participantId);
        requireMemberManagement(actor, competitionId, participant);
        ParticipantMember member = memberRepository.findByIdAndParticipantId(memberId, participantId)
                .orElseThrow(() -> notFound("Participant member not found."));
        if (member.getUserId().equals(participant.getRegisteredByUserId()))
            throw new ConflictException(ErrorCode.CONFLICT, "The participant owner cannot be removed.");
        member.remove();
        return ParticipantMemberResponse.from(member, userRepository.findById(member.getUserId()).orElse(null));
    }

    private void requireMemberManagement(UUID actor, UUID competitionId, CompetitionParticipant participant) {
        if (!Objects.equals(participant.getRegisteredByUserId(), actor)) competitions.requireManage(actor, competitionId);
    }
    private CompetitionParticipant find(UUID competitionId, UUID id) {
        return repository.findByIdAndCompetitionId(id, competitionId)
                .orElseThrow(() -> notFound("Participant not found."));
    }
    private ResourceNotFoundException notFound(String message) {
        return new ResourceNotFoundException(ErrorCode.RESOURCE_NOT_FOUND, message);
    }
    private ConflictException invalid() {
        return new ConflictException(ErrorCode.INVALID_PARTICIPANT_STATE,
                "Participant operation is not allowed in its current state.");
    }
    private ConflictException membershipExists() {
        return new ConflictException(ErrorCode.MEMBERSHIP_ALREADY_EXISTS,
                "The user already belongs to this participant.");
    }
}
