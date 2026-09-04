package com.competitionhub.organizations.services;

import com.competitionhub.audit.services.AuditService;
import com.competitionhub.exceptions.ErrorCode;
import com.competitionhub.exceptions.ResourceNotFoundException;
import com.competitionhub.organizations.dtos.requests.UpdateMembershipRequest;
import com.competitionhub.organizations.dtos.requests.UpdateOrganizationRequest;
import com.competitionhub.organizations.dtos.responses.MembershipResponse;
import com.competitionhub.organizations.dtos.responses.OrganizationResponse;
import com.competitionhub.organizations.dtos.responses.OrganizationWorkspaceResponse;
import com.competitionhub.organizations.dtos.responses.OrganizationLogoResponse;
import com.competitionhub.organizations.dtos.responses.OrganizationMemberResponse;
import com.competitionhub.organizationapplications.storage.PrivateDocumentStorage;
import com.competitionhub.organizations.entities.Organization;
import com.competitionhub.organizations.entities.OrganizationMembership;
import com.competitionhub.organizations.repositories.OrganizationMembershipRepository;
import com.competitionhub.organizations.repositories.OrganizationRepository;
import java.time.Clock;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.UUID;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import com.competitionhub.users.entities.User;
import com.competitionhub.users.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.core.io.InputStreamResource;
import org.springframework.data.domain.PageImpl;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class OrganizationService {
    private final OrganizationRepository organizationRepository;
    private final OrganizationMembershipRepository membershipRepository;
    private final TenantAuthorizationService authorization;
    private final AuditService auditService;
    private final Clock clock;
    private final PrivateDocumentStorage storage;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public Page<OrganizationWorkspaceResponse> listMine(UUID userId, Pageable pageable) {
        return membershipRepository.findAccessibleByUserId(
                        userId,
                        com.competitionhub.organizations.entities.MembershipStatus.ACTIVE,
                        com.competitionhub.organizations.entities.OrganizationStatus.ACTIVE,
                        pageable)
                .map(membership -> OrganizationWorkspaceResponse.from(
                        organizationRepository.findByIdAndStatus(
                                        membership.getOrganizationId(),
                                        com.competitionhub.organizations.entities.OrganizationStatus.ACTIVE)
                                .orElseThrow(this::notFound), membership));
    }
    @Transactional(readOnly = true)
    public OrganizationWorkspaceResponse get(UUID userId, UUID organizationId) {
        OrganizationMembership membership = authorization.requireMember(userId, organizationId);
        return OrganizationWorkspaceResponse.from(find(organizationId), membership);
    }
    @Transactional(readOnly = true)
    public OrganizationLogoResponse logoMetadata(UUID userId, UUID organizationId) {
        authorization.requireMember(userId, organizationId);
        Organization organization = find(organizationId);
        requireStoredLogo(organization);
        return new OrganizationLogoResponse(organization.getLogoFilename(),
                organization.getLogoContentType(), organization.getLogoSizeBytes());
    }
    @Transactional(readOnly = true)
    public LogoDownload logoContent(UUID userId, UUID organizationId) {
        authorization.requireMember(userId, organizationId);
        Organization organization = find(organizationId);
        requireStoredLogo(organization);
        PrivateDocumentStorage.StoredContent content = storage.read(organization.getLogoStorageKey());
        return new LogoDownload(new InputStreamResource(content.input()), organization.getLogoContentType(),
                organization.getLogoFilename(), content.size());
    }
    @Transactional
    public OrganizationLogoResponse replaceLogo(UUID userId, UUID organizationId, MultipartFile file) {
        authorization.requireManager(userId, organizationId);
        Organization organization = find(organizationId);
        byte[] bytes = readLogo(file);
        DetectedImage detected = detectImage(bytes);
        String newKey = storage.store(new ByteArrayInputStream(bytes), detected.extension());
        String previousKey = organization.getLogoStorageKey();
        try {
            organization.replaceStoredLogo(newKey, safeFilename(file.getOriginalFilename()),
                    detected.contentType(), bytes.length, clock.instant());
            organizationRepository.saveAndFlush(organization);
            if (previousKey != null && !previousKey.equals(newKey)) storage.delete(previousKey);
            auditService.record(organizationId, userId, "ORGANIZATION_LOGO_REPLACED", "ORGANIZATION", organizationId);
            return new OrganizationLogoResponse(organization.getLogoFilename(),
                    organization.getLogoContentType(), organization.getLogoSizeBytes());
        } catch (RuntimeException exception) {
            storage.delete(newKey);
            throw exception;
        }
    }
    @Transactional
    public OrganizationResponse update(UUID userId, UUID organizationId, UpdateOrganizationRequest request) {
        authorization.requireManager(userId, organizationId);
        Organization organization = find(organizationId);
        organization.updateProfile(request.description(), request.email(), request.phone(), request.address(),
                request.city(), request.website(), request.logoUrl(), clock.instant());
        auditService.record(organizationId, userId, "ORGANIZATION_PROFILE_UPDATED", "ORGANIZATION", organizationId);
        return OrganizationResponse.from(organization);
    }
    @Transactional(readOnly = true)
    public Page<OrganizationMemberResponse> members(UUID userId, UUID organizationId, Pageable pageable) {
        authorization.requireMember(userId, organizationId);
        Page<OrganizationMembership> memberships = membershipRepository.findByOrganizationId(organizationId, pageable);
        Map<UUID, User> users = userRepository.findAllById(
                        memberships.getContent().stream().map(OrganizationMembership::getUserId).toList())
                .stream().collect(Collectors.toMap(User::getId, Function.identity()));
        return new PageImpl<>(memberships.getContent().stream()
                .map(membership -> OrganizationMemberResponse.from(
                        membership, users.get(membership.getUserId())))
                .toList(), pageable, memberships.getTotalElements());
    }
    @Transactional
    public MembershipResponse changeRole(UUID userId, UUID organizationId, UUID membershipId,
                                         UpdateMembershipRequest request) {
        OrganizationMembership actor = authorization.requireManager(userId, organizationId);
        authorization.requireMayManageRole(actor, request.role());
        OrganizationMembership target = membershipRepository.findByIdAndOrganizationId(membershipId, organizationId)
                .orElseThrow(this::notFound);
        if (target.getRole().ordinal() < actor.getRole().ordinal()) throw notFound();
        target.changeRole(request.role(), clock.instant());
        auditService.record(organizationId, userId, "MEMBERSHIP_ROLE_CHANGED", "MEMBERSHIP", membershipId);
        return MembershipResponse.from(target);
    }
    @Transactional
    public void remove(UUID userId, UUID organizationId, UUID membershipId) {
        OrganizationMembership actor = authorization.requireManager(userId, organizationId);
        OrganizationMembership target = membershipRepository.findByIdAndOrganizationId(membershipId, organizationId)
                .orElseThrow(this::notFound);
        if (target.getRole().ordinal() < actor.getRole().ordinal()) throw notFound();
        target.remove(clock.instant());
        auditService.record(organizationId, userId, "MEMBERSHIP_REMOVED", "MEMBERSHIP", membershipId);
    }
    private Organization find(UUID id) { return organizationRepository.findById(id).orElseThrow(this::notFound); }
    private void requireStoredLogo(Organization organization) {
        if (organization.getLogoStorageKey() == null) throw notFound();
    }
    private byte[] readLogo(MultipartFile file) {
        if (file == null || file.isEmpty() || file.getSize() > 5L * 1024 * 1024) {
            throw new com.competitionhub.exceptions.BadRequestException(
                    ErrorCode.VALIDATION_ERROR, "Logo must contain 1 byte to 5 MB.");
        }
        try { return file.getBytes(); }
        catch (IOException exception) {
            throw new com.competitionhub.exceptions.BadRequestException(
                    ErrorCode.VALIDATION_ERROR, "Logo could not be read.");
        }
    }
    private DetectedImage detectImage(byte[] bytes) {
        if (bytes.length >= 8 && bytes[0] == (byte) 0x89 && bytes[1] == 'P' && bytes[2] == 'N' && bytes[3] == 'G')
            return new DetectedImage(MediaType.IMAGE_PNG_VALUE, ".png");
        if (bytes.length >= 3 && bytes[0] == (byte) 0xff && bytes[1] == (byte) 0xd8 && bytes[2] == (byte) 0xff)
            return new DetectedImage(MediaType.IMAGE_JPEG_VALUE, ".jpg");
        if (bytes.length >= 12 && bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F'
                && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P')
            return new DetectedImage("image/webp", ".webp");
        throw new com.competitionhub.exceptions.BadRequestException(
                ErrorCode.VALIDATION_ERROR, "Only genuine PNG, JPEG, and WEBP images are accepted as logos.");
    }
    private String safeFilename(String filename) {
        String value = filename == null ? "logo" : filename.replaceAll("[^a-zA-Z0-9._ -]", "_");
        return value.length() > 255 ? value.substring(0, 255) : value;
    }
    private ResourceNotFoundException notFound() {
        return new ResourceNotFoundException(ErrorCode.ORGANIZATION_ACCESS_DENIED, "Organization resource not found.");
    }
    public record LogoDownload(InputStreamResource resource, String contentType, String filename, long size) { }
    private record DetectedImage(String contentType, String extension) { }
}
