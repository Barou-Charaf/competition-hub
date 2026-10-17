package com.competitionhub.organizationapplications.storage;

import java.io.InputStream;

public interface PrivateDocumentStorage {
    String store(InputStream input, String extension);
    StoredContent read(String storageKey);
    void delete(String storageKey);
    record StoredContent(InputStream input, long size) { }
}
