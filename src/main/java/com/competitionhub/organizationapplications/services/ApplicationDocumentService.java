package com.competitionhub.organizationapplications.services;

import com.competitionhub.exceptions.BadRequestException;
import com.competitionhub.exceptions.ConflictException;
import com.competitionhub.exceptions.ErrorCode;
import com.competitionhub.exceptions.ResourceNotFoundException;
import com.competitionhub.organizationapplications.dtos.responses.ApplicationDocumentResponse;
import com.competitionhub.organizationapplications.entities.OrganizationApplication;
import com.competitionhub.organizationapplications.entities.OrganizationApplicationDocument;
import com.competitionhub.organizationapplications.repositories.OrganizationApplicationDocumentRepository;
import com.competitionhub.organizationapplications.repositories.OrganizationApplicationRepository;
import com.competitionhub.organizationapplications.storage.PrivateDocumentStorage;
import com.competitionhub.security.TokenHasher;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.time.Clock;
import java.util.Locale;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class ApplicationDocumentService {
    private static final long MAX_SIZE = 10L * 1024 * 1024;
    private static final long MAX_DOCUMENTS = 3;
    private static final Set<String> TYPES = Set.of("LEGAL_REGISTRATION", "AFFILIATION_PROOF", "AUTHORIZATION", "OTHER");
    private final OrganizationApplicationRepository applicationRepository;
    private final OrganizationApplicationDocumentRepository documentRepository;
    private final PrivateDocumentStorage storage;
    private final TokenHasher tokenHasher;
    private final Clock clock;

    @Transactional
    public ApplicationDocumentResponse upload(
            UUID userId, UUID applicationId, String documentType, MultipartFile file) {
        OrganizationApplication application = applicationRepository.findMineByIdForUpdate(applicationId, userId)
                .orElseThrow(this::notFound);
        if (!application.isEditable()) throw invalidState();
        if (documentRepository.countByApplicationId(applicationId) >= MAX_DOCUMENTS) {
            throw new ConflictException(ErrorCode.APPLICATION_DOCUMENT_LIMIT_REACHED,
                    "A maximum of 3 verification documents is allowed.");
        }
        String type = documentType == null ? "" : documentType.trim().toUpperCase(Locale.ROOT);
        if (!TYPES.contains(type)) throw invalidDocument("Unsupported document type.");
        byte[] bytes = readAndValidate(file);
        DetectedFile detected = detect(bytes);
        String key = storage.store(new ByteArrayInputStream(bytes), detected.extension());
        try {
            OrganizationApplicationDocument document = documentRepository.save(
                    OrganizationApplicationDocument.create(applicationId, type, key,
                            safeFilename(file.getOriginalFilename()), detected.contentType(), bytes.length,
                            tokenHasher.hashBytes(bytes), clock.instant()));
            return ApplicationDocumentResponse.from(document);
        } catch (RuntimeException exception) {
            storage.delete(key);
            throw exception;
        }
    }

    @Transactional(readOnly = true)
    public List<ApplicationDocumentResponse> listForApplicant(UUID userId, UUID applicationId) {
        findMine(userId, applicationId);
        return list(applicationId);
    }

    @Transactional(readOnly = true)
    public List<ApplicationDocumentResponse> listForReviewer(UUID applicationId) {
        if (!applicationRepository.existsById(applicationId)) throw notFound();
        return list(applicationId);
    }

    @Transactional(readOnly = true)
    public DocumentDownload downloadForApplicant(UUID userId, UUID applicationId, UUID documentId) {
        findMine(userId, applicationId);
        return download(applicationId, documentId);
    }

    @Transactional(readOnly = true)
    public DocumentDownload downloadForReviewer(UUID applicationId, UUID documentId) {
        if (!applicationRepository.existsById(applicationId)) throw notFound();
        return download(applicationId, documentId);
    }

    @Transactional
    public void delete(UUID userId, UUID applicationId, UUID documentId) {
        OrganizationApplication application = findMine(userId, applicationId);
        if (!application.isEditable()) throw invalidState();
        OrganizationApplicationDocument document = documentRepository
                .findByIdAndApplicationId(documentId, applicationId).orElseThrow(this::notFound);
        storage.delete(document.getStorageKey());
        documentRepository.delete(document);
    }

    private DocumentDownload download(UUID applicationId, UUID documentId) {
        OrganizationApplicationDocument document = documentRepository
                .findByIdAndApplicationId(documentId, applicationId).orElseThrow(this::notFound);
        PrivateDocumentStorage.StoredContent content = storage.read(document.getStorageKey());
        return new DocumentDownload(new InputStreamResource(content.input()),
                document.getContentType(), document.getOriginalFilename(), content.size());
    }
    private List<ApplicationDocumentResponse> list(UUID applicationId) {
        return documentRepository.findByApplicationIdOrderByUploadedAt(applicationId).stream()
                .map(ApplicationDocumentResponse::from).toList();
    }
    private OrganizationApplication findMine(UUID userId, UUID applicationId) {
        return applicationRepository.findByIdAndApplicantUserId(applicationId, userId).orElseThrow(this::notFound);
    }
    private byte[] readAndValidate(MultipartFile file) {
        if (file == null || file.isEmpty() || file.getSize() > MAX_SIZE) {
            throw invalidDocument("Document must contain 1 byte to 10 MB.");
        }
        try { return file.getBytes(); }
        catch (IOException exception) { throw invalidDocument("Document could not be read."); }
    }
    private DetectedFile detect(byte[] bytes) {
        if (bytes.length >= 5 && bytes[0] == '%' && bytes[1] == 'P' && bytes[2] == 'D' && bytes[3] == 'F' && bytes[4] == '-')
            return new DetectedFile(MediaType.APPLICATION_PDF_VALUE, ".pdf");
        if (bytes.length >= 8 && bytes[0] == (byte) 0x89 && bytes[1] == 'P' && bytes[2] == 'N' && bytes[3] == 'G')
            return new DetectedFile(MediaType.IMAGE_PNG_VALUE, ".png");
        if (bytes.length >= 3 && bytes[0] == (byte) 0xff && bytes[1] == (byte) 0xd8 && bytes[2] == (byte) 0xff)
            return new DetectedFile(MediaType.IMAGE_JPEG_VALUE, ".jpg");
        throw invalidDocument("Only genuine PDF, PNG, and JPEG documents are accepted.");
    }
    private String safeFilename(String filename) {
        String value = filename == null ? "document" : filename.replaceAll("[^a-zA-Z0-9._ -]", "_");
        return value.length() > 255 ? value.substring(0, 255) : value;
    }
    private ConflictException invalidState() {
        return new ConflictException(ErrorCode.INVALID_APPLICATION_STATE, "Application documents cannot be changed now.");
    }
    private BadRequestException invalidDocument(String message) {
        return new BadRequestException(ErrorCode.VALIDATION_ERROR, message);
    }
    private ResourceNotFoundException notFound() {
        return new ResourceNotFoundException(ErrorCode.RESOURCE_NOT_FOUND, "Document not found.");
    }
    private record DetectedFile(String contentType, String extension) { }
    public record DocumentDownload(InputStreamResource resource, String contentType, String filename, long size) { }
}
