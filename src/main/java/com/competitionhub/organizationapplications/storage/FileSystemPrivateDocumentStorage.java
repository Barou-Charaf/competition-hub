package com.competitionhub.organizationapplications.storage;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class FileSystemPrivateDocumentStorage implements PrivateDocumentStorage {
    private final Path root;

    public FileSystemPrivateDocumentStorage(
            @Value("${app.storage.private-documents-root}") String configuredRoot) {
        root = Path.of(configuredRoot).toAbsolutePath().normalize();
    }

    @Override
    public String store(InputStream input, String extension) {
        String key = UUID.randomUUID() + extension;
        Path target = resolve(key);
        try {
            Files.createDirectories(root);
            Files.copy(input, target);
            return key;
        } catch (IOException exception) {
            throw new IllegalStateException("Could not store private document.", exception);
        }
    }

    @Override
    public StoredContent read(String storageKey) {
        Path target = resolve(storageKey);
        try {
            return new StoredContent(Files.newInputStream(target), Files.size(target));
        } catch (IOException exception) {
            throw new IllegalStateException("Could not read private document.", exception);
        }
    }

    @Override
    public void delete(String storageKey) {
        try {
            Files.deleteIfExists(resolve(storageKey));
        } catch (IOException exception) {
            throw new IllegalStateException("Could not delete private document.", exception);
        }
    }

    private Path resolve(String key) {
        Path result = root.resolve(key).normalize();
        if (!result.getParent().equals(root)) {
            throw new IllegalArgumentException("Invalid storage key.");
        }
        return result;
    }
}
