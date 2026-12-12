package com.competitionhub.users.services;

import com.competitionhub.exceptions.BadRequestException;
import com.competitionhub.exceptions.ErrorCode;
import com.competitionhub.exceptions.ResourceNotFoundException;
import com.competitionhub.exceptions.UnauthorizedException;
import com.competitionhub.organizationapplications.storage.PrivateDocumentStorage;
import com.competitionhub.users.dtos.responses.UserResponse;
import com.competitionhub.users.entities.User;
import com.competitionhub.users.repositories.UserRepository;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.*;
import java.time.Clock;
import java.util.Locale;
import java.util.UUID;
import javax.imageio.ImageIO;
import lombok.RequiredArgsConstructor;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class ProfilePhotoService {
    private static final int MAX_BYTES = 5 * 1024 * 1024;
    private final UserRepository users;
    private final PrivateDocumentStorage storage;
    private final Clock clock;

    @Transactional(readOnly = true)
    public PrivateDocumentStorage.StoredContent content(UUID userId) {
        User user = requireUser(userId);
        if (user.getProfilePhotoKey() == null) throw new ResourceNotFoundException(ErrorCode.RESOURCE_NOT_FOUND, "No profile photo has been uploaded.");
        return storage.read(user.getProfilePhotoKey());
    }

    @Transactional
    public UserResponse replace(UUID userId, MultipartFile file) {
        User user = requireUser(userId);
        byte[] image = normalizedImage(file);
        String previous = user.getProfilePhotoKey();
        String key = storage.store(new ByteArrayInputStream(image), ".png");
        boolean synchronizedTransaction = TransactionSynchronizationManager.isSynchronizationActive();
        if (synchronizedTransaction) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override public void afterCompletion(int status) {
                    if (status == STATUS_COMMITTED) deleteQuietly(previous);
                    else deleteQuietly(key);
                }
            });
        }
        try {
            user.updateProfilePhoto(key, clock.instant());
            users.saveAndFlush(user);
            if (!synchronizedTransaction) deleteQuietly(previous);
            return UserResponse.from(user);
        } catch (RuntimeException exception) {
            if (!synchronizedTransaction) deleteQuietly(key);
            throw exception;
        }
    }

    @Transactional
    public UserResponse remove(UUID userId) {
        User user = requireUser(userId);
        String previous = user.getProfilePhotoKey();
        if (previous == null) return UserResponse.from(user);
        user.updateProfilePhoto(null, clock.instant());
        users.saveAndFlush(user);
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override public void afterCommit() { deleteQuietly(previous); }
            });
        } else deleteQuietly(previous);
        return UserResponse.from(user);
    }

    private User requireUser(UUID id) {
        return users.findByIdWithPlatformRoles(id).filter(User::isEnabled)
                .orElseThrow(() -> new UnauthorizedException(ErrorCode.AUTHENTICATION_REQUIRED, "Authentication is required."));
    }

    private void deleteQuietly(String key) {
        if (key == null) return;
        try { storage.delete(key); }
        catch (RuntimeException exception) { LoggerFactory.getLogger(ProfilePhotoService.class).warn("An obsolete profile photo could not be removed from storage"); }
    }

    private byte[] normalizedImage(MultipartFile file) {
        if (file == null || file.isEmpty() || file.getSize() > MAX_BYTES) throw invalid();
        try (var input = file.getInputStream()) {
            byte[] bytes = input.readNBytes(MAX_BYTES + 1);
            if (bytes.length > MAX_BYTES) throw invalid();
            try (var imageInput = ImageIO.createImageInputStream(new ByteArrayInputStream(bytes))) {
                if (imageInput == null) throw invalid();
                var readers = ImageIO.getImageReaders(imageInput);
                if (!readers.hasNext()) throw invalid();
                var reader = readers.next();
                try {
                    String format = reader.getFormatName().toLowerCase(Locale.ROOT);
                    if (!format.equals("png") && !format.equals("jpeg") && !format.equals("jpg")) throw invalid();
                    reader.setInput(imageInput, true, true);
                    int width = reader.getWidth(0), height = reader.getHeight(0);
                    if (width < 1 || height < 1 || width > 4096 || height > 4096) throw invalid();
                    BufferedImage source = reader.read(0);
                    double scale = Math.min(1.0, 512.0 / Math.max(width, height));
                    var normalized = new BufferedImage(Math.max(1, (int) (width * scale)), Math.max(1, (int) (height * scale)), BufferedImage.TYPE_INT_ARGB);
                    var graphics = normalized.createGraphics();
                    try {
                        graphics.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
                        graphics.drawImage(source, 0, 0, normalized.getWidth(), normalized.getHeight(), null);
                    } finally { graphics.dispose(); }
                    var output = new ByteArrayOutputStream();
                    ImageIO.write(normalized, "png", output);
                    return output.toByteArray();
                } finally { reader.dispose(); }
            }
        } catch (IOException exception) { throw invalid(); }
    }

    private BadRequestException invalid() {
        return new BadRequestException(ErrorCode.VALIDATION_ERROR, "Choose a PNG or JPEG photo up to 5 MB and 4096 × 4096 pixels.");
    }
}
