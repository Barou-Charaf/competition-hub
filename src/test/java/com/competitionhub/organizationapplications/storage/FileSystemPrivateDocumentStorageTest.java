package com.competitionhub.organizationapplications.storage;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class FileSystemPrivateDocumentStorageTest {

    @TempDir
    Path temporaryDirectory;

    @Test
    void storesReadsAndDeletesPrivateContent() throws Exception {
        FileSystemPrivateDocumentStorage storage =
                new FileSystemPrivateDocumentStorage(temporaryDirectory.toString());
        byte[] content = "%PDF-test".getBytes(StandardCharsets.UTF_8);

        String key = storage.store(new ByteArrayInputStream(content), ".pdf");
        PrivateDocumentStorage.StoredContent stored = storage.read(key);

        assertThat(stored.input().readAllBytes()).isEqualTo(content);
        assertThat(stored.size()).isEqualTo(content.length);
        storage.delete(key);
        assertThat(Files.exists(temporaryDirectory.resolve(key))).isFalse();
    }
}
