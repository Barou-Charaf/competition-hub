package com.competitionhub.organizations.services;

import com.competitionhub.audit.services.AuditService;
import com.competitionhub.exceptions.ConflictException;
import com.competitionhub.exceptions.ErrorCode;
import com.competitionhub.exceptions.ResourceNotFoundException;
import com.competitionhub.notifications.services.NotificationService;
import com.competitionhub.organizations.dtos.requests.CreateInvitationRequest;
import com.competitionhub.organizations.dtos.responses.InvitationAcceptanceResponse;
import com.competitionhub.organizations.dtos.responses.InvitationPreviewResponse;
import com.competitionhub.organizations.dtos.responses.InvitationResponse;
import com.competitionhub.organizations.dtos.responses.MembershipResponse;
import com.competitionhub.organizations.dtos.responses.OrganizationResponse;
import com.competitionhub.organizations.entities.InvitationStatus;
import com.competitionhub.organizations.entities.Organization;
import com.competitionhub.organizations.entities.OrganizationInvitation;
import com.competitionhub.organizations.entities.OrganizationMembership;
import com.competitionhub.organizations.entities.OrganizationRole;
import com.competitionhub.organizations.entities.OrganizationStatus;
import com.competitionhub.organizations.repositories.OrganizationInvitationRepository;
import com.competitionhub.organizations.repositories.OrganizationMembershipRepository;
import com.competitionhub.organizations.repositories.OrganizationRepository;
import com.competitionhub.security.SecureTokenGenerator;
import com.competitionhub.security.TokenHasher;
import com.competitionhub.users.entities.User;
import com.competitionhub.users.repositories.UserRepository;
import com.competitionhub.users.services.EmailNormalizer;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class OrganizationInvitationService {
    private final OrganizationInvitationRepository invitationRepository;
    private final OrganizationMembershipRepository membershipRepository;
    private final OrganizationRepository organizationRepository;
    private final UserRepository userRepository;
    private final TenantAuthorizationService authorization;
    private final EmailNormalizer emailNormalizer;
    private final SecureTokenGenerator tokenGenerator;
    private final TokenHasher tokenHasher;
    private final ApplicationEventPublisher eventPublisher;
    private final NotificationService notificationService;
    private final AuditService auditService;
    private final Clock clock;
    @Value("${app.security.invitation.ttl}") private Duration invitationTtl;

    @Transactional
    public InvitationResponse create(UUID actorId, UUID organizationId, CreateInvitationRequest request) {
        OrganizationMembership actor = authorization.requireManager(actorId, organizationId);
        authorization.requireMayManageRole(actor, request.targetRole());
        if (request.targetRole() == OrganizationRole.ORGANIZATION_OWNER) throw invalid();
        String email = emailNormalizer.normalize(request.email());
        userRepository.findByEmail(email).ifPresent(user -> {
            if (membershipRepository.existsByOrganizationIdAndUserId(organizationId, user.getId())) {
                throw new ConflictException(ErrorCode.MEMBERSHIP_ALREADY_EXISTS,
                        "This user already has a membership record.");
            }
        });
        if (invitationRepository.existsByOrganizationIdAndEmailAndStatus(
                organizationId, email, InvitationStatus.PENDING)) {
            throw new ConflictException(ErrorCode.CONFLICT, "A pending invitation already exists.");
        }
        Organization organization = organizationRepository.findByIdAndStatus(organizationId, OrganizationStatus.ACTIVE)
                .orElseThrow(this::invalid);
        Instant now = clock.instant();
        String rawToken = tokenGenerator.generate();
        OrganizationInvitation invitation = invitationRepository.save(OrganizationInvitation.issue(
                organizationId, email, request.targetRole(), tokenHasher.hash(rawToken),
                actorId, now, now.plus(invitationTtl)));
        eventPublisher.publishEvent(new InvitationEmailRequested(email, organization.getName(), rawToken));
        auditService.record(organizationId, actorId, "ORGANIZATION_INVITATION_CREATED",
                "ORGANIZATION_INVITATION", invitation.getId());
        return InvitationResponse.from(invitation);
    }

    @Transactional(readOnly = true)
    public Page<InvitationResponse> list(UUID actorId, UUID organizationId, Pageable pageable) {
        authorization.requireManager(actorId, organizationId);
        return invitationRepository.findByOrganizationId(organizationId, pageable).map(InvitationResponse::from);
    }

    @Transactional
    public void revoke(UUID actorId, UUID organizationId, UUID invitationId) {
        authorization.requireManager(actorId, organizationId);
        OrganizationInvitation invitation = invitationRepository.findByIdAndOrganizationId(invitationId, organizationId)
                .orElseThrow(this::invalid);
        invitation.revoke(clock.instant());
        auditService.record(organizationId, actorId, "ORGANIZATION_INVITATION_REVOKED",
                "ORGANIZATION_INVITATION", invitationId);
    }

    @Transactional(readOnly = true)
    public InvitationPreviewResponse preview(String rawToken) {
        OrganizationInvitation invitation = invitationRepository.findByTokenHash(tokenHasher.hash(rawToken))
                .filter(value -> value.isUsableAt(clock.instant())).orElseThrow(this::invalid);
        Organization organization = organizationRepository.findByIdAndStatus(
                invitation.getOrganizationId(), OrganizationStatus.ACTIVE).orElseThrow(this::invalid);
        return new InvitationPreviewResponse(organization.getName(), invitation.getTargetRole(),
                mask(invitation.getEmail()), invitation.getExpiresAt());
    }

    @Transactional
    public InvitationAcceptanceResponse accept(UUID userId, String rawToken) {
        Instant now = clock.instant();
        OrganizationInvitation invitation = invitationRepository.findByTokenHashForUpdate(tokenHasher.hash(rawToken))
                .orElseThrow(this::invalid);
        if (!invitation.isUsableAt(now)) throw invalid();
        User user = userRepository.findById(userId).filter(User::isEnabled).filter(User::isEmailVerified)
                .orElseThrow(this::invalid);
        if (!user.getEmail().equals(invitation.getEmail())) {
            throw new ConflictException(ErrorCode.INVITATION_EMAIL_MISMATCH,
                    "Sign in using the email address that received this invitation.");
        }
        Organization organization = organizationRepository.findByIdAndStatus(
                invitation.getOrganizationId(), OrganizationStatus.ACTIVE).orElseThrow(this::invalid);
        if (membershipRepository.existsByOrganizationIdAndUserId(organization.getId(), userId)) {
            throw new ConflictException(ErrorCode.MEMBERSHIP_ALREADY_EXISTS,
                    "A membership already exists for this organization.");
        }
        OrganizationMembership membership = membershipRepository.save(OrganizationMembership.invited(
                organization.getId(), userId, invitation.getTargetRole(), invitation.getInvitedByUserId(), now));
        invitation.accept(userId, now);
        notificationService.create(userId, "ORGANIZATION_INVITATION_ACCEPTED", "Invitation accepted",
                "You joined " + organization.getName() + ".", "ORGANIZATION", organization.getId());
        auditService.record(organization.getId(), userId, "ORGANIZATION_INVITATION_ACCEPTED",
                "ORGANIZATION_INVITATION", invitation.getId());
        return new InvitationAcceptanceResponse(
                OrganizationResponse.from(organization), MembershipResponse.from(membership));
    }

    private String mask(String email) { return email.charAt(0) + "***" + email.substring(email.indexOf('@')); }
    private ResourceNotFoundException invalid() {
        return new ResourceNotFoundException(ErrorCode.INVITATION_INVALID, "Invitation is invalid or expired.");
    }
}
