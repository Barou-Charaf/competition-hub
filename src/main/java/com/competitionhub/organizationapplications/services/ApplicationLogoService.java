package com.competitionhub.organizationapplications.services;

import com.competitionhub.exceptions.BadRequestException;
import com.competitionhub.exceptions.ConflictException;
import com.competitionhub.exceptions.ErrorCode;
import com.competitionhub.exceptions.ResourceNotFoundException;
import com.competitionhub.organizationapplications.dtos.responses.ApplicationLogoResponse;
import com.competitionhub.organizationapplications.entities.OrganizationApplication;
import com.competitionhub.organizationapplications.entities.OrganizationApplicationLogo;
import com.competitionhub.organizationapplications.repositories.OrganizationApplicationLogoRepository;
import com.competitionhub.organizationapplications.repositories.OrganizationApplicationRepository;
import com.competitionhub.organizationapplications.storage.PrivateDocumentStorage;
import com.competitionhub.security.TokenHasher;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.time.Clock;
import java.util.Optional;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class ApplicationLogoService {
    private static final long MAX_SIZE = 5L * 1024 * 1024;
    private final OrganizationApplicationRepository applicationRepository;
    private final OrganizationApplicationLogoRepository logoRepository;
    private final PrivateDocumentStorage storage;
    private final TokenHasher tokenHasher;
    private final Clock clock;

    @Transactional
    public ApplicationLogoResponse upload(UUID userId, UUID applicationId, MultipartFile file) {
        OrganizationApplication application = applicationRepository.findMineByIdForUpdate(applicationId, userId)
                .orElseThrow(this::notFound);
        if (!application.isEditable()) throw invalidState();
        byte[] bytes = readAndValidate(file);
        DetectedImage detected = detect(bytes);
        String newKey = storage.store(new ByteArrayInputStream(bytes), detected.extension());
        Optional<OrganizationApplicationLogo> previous = logoRepository.findByApplicationId(applicationId);
        try {
            previous.ifPresent(logoRepository::delete);
            if (previous.isPresent()) logoRepository.flush();
            OrganizationApplicationLogo logo = logoRepository.saveAndFlush(
                    OrganizationApplicationLogo.create(applicationId, newKey,
                            safeFilename(file.getOriginalFilename()), detected.contentType(), bytes.length,
                            tokenHasher.hashBytes(bytes), clock.instant()));
            previous.ifPresent(value -> storage.delete(value.getStorageKey()));
            return ApplicationLogoResponse.from(logo);
        } catch (RuntimeException exception) {
            storage.delete(newKey);
            throw exception;
        }
    }

    @Transactional(readOnly = true)
    public ApplicationLogoResponse getForApplicant(UUID userId, UUID applicationId) {
        findMine(userId, applicationId);
        return ApplicationLogoResponse.from(findLogo(applicationId));
    }

    @Transactional(readOnly = true)
    public ApplicationLogoResponse getForReviewer(UUID applicationId) {
        requireApplication(applicationId);
        return ApplicationLogoResponse.from(findLogo(applicationId));
    }

    @Transactional(readOnly = true)
    public LogoDownload downloadForApplicant(UUID userId, UUID applicationId) {
        findMine(userId, applicationId);
        return download(applicationId);
    }

    @Transactional(readOnly = true)
    public LogoDownload downloadForReviewer(UUID applicationId) {
        requireApplication(applicationId);
        return download(applicationId);
    }

    @Transactional
    public void delete(UUID userId, UUID applicationId) {
        OrganizationApplication application = applicationRepository.findMineByIdForUpdate(applicationId, userId)
                .orElseThrow(this::notFound);
        if (!application.isEditable()) throw invalidState();
        OrganizationApplicationLogo logo = findLogo(applicationId);
        storage.delete(logo.getStorageKey());
        logoRepository.delete(logo);
    }

    private OrganizationApplication findMine(UUID userId, UUID applicationId) {
        return applicationRepository.findByIdAndApplicantUserId(applicationId, userId)
                .orElseThrow(this::notFound);
    }
    private void requireApplication(UUID applicationId) {
        if (!applicationRepository.existsById(applicationId)) throw notFound();
    }
    private OrganizationApplicationLogo findLogo(UUID applicationId) {
        return logoRepository.findByApplicationId(applicationId).orElseThrow(this::logoNotFound);
    }
    private LogoDownload download(UUID applicationId) {
        OrganizationApplicationLogo logo = findLogo(applicationId);
        PrivateDocumentStorage.StoredContent content = storage.read(logo.getStorageKey());
        return new LogoDownload(new InputStreamResource(content.input()), logo.getContentType(),
                logo.getOriginalFilename(), content.size());
    }
    private byte[] readAndValidate(MultipartFile file) {
        if (file == null || file.isEmpty() || file.getSize() > MAX_SIZE) {
            throw invalidLogo("Logo must contain 1 byte to 5 MB.");
        }
        try { return file.getBytes(); }
        catch (IOException exception) { throw invalidLogo("Logo could not be read."); }
    }
    private DetectedImage detect(byte[] bytes) {
        if (bytes.length >= 8 && bytes[0] == (byte) 0x89 && bytes[1] == 'P'
                && bytes[2] == 'N' && bytes[3] == 'G') {
            return new DetectedImage(MediaType.IMAGE_PNG_VALUE, ".png");
        }
        if (bytes.length >= 3 && bytes[0] == (byte) 0xff && bytes[1] == (byte) 0xd8
                && bytes[2] == (byte) 0xff) {
            return new DetectedImage(MediaType.IMAGE_JPEG_VALUE, ".jpg");
        }
        if (bytes.length >= 12 && bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F'
                && bytes[3] == 'F' && bytes[8] == 'W' && bytes[9] == 'E'
                && bytes[10] == 'B' && bytes[11] == 'P') {
            return new DetectedImage("image/webp", ".webp");
        }
        throw invalidLogo("Only genuine PNG, JPEG, and WEBP images are accepted as logos.");
    }
    private String safeFilename(String filename) {
        String value = filename == null ? "logo" : filename.replaceAll("[^a-zA-Z0-9._ -]", "_");
        return value.length() > 255 ? value.substring(0, 255) : value;
    }
    private ConflictException invalidState() {
        return new ConflictException(ErrorCode.INVALID_APPLICATION_STATE,
                "The application logo cannot be changed now.");
    }
    private BadRequestException invalidLogo(String message) {
        return new BadRequestException(ErrorCode.VALIDATION_ERROR, message);
    }
    private ResourceNotFoundException notFound() {
        return new ResourceNotFoundException(ErrorCode.RESOURCE_NOT_FOUND, "Application not found.");
    }
    private ResourceNotFoundException logoNotFound() {
        return new ResourceNotFoundException(ErrorCode.RESOURCE_NOT_FOUND, "Application logo not found.");
    }
    private record DetectedImage(String contentType, String extension) { }
    public record LogoDownload(InputStreamResource resource, String contentType, String filename, long size) { }
}
