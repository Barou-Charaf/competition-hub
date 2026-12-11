package com.competitionhub.discovery;

import java.net.URI;
import java.util.Locale;

final class DiscoveryUrls {
    private DiscoveryUrls() {}

    static String safe(String value) {
        if (value == null || value.isBlank() || value.length() > 2048) return null;
        try {
            URI uri = URI.create(value.trim());
            String host = uri.getHost();
            if (!"https".equalsIgnoreCase(uri.getScheme()) || host == null || uri.getUserInfo() != null) return null;
            host = host.toLowerCase(Locale.ROOT);
            if (!host.contains(".") || host.equals("localhost") || host.endsWith(".local")
                    || host.matches("[0-9.]+") || host.contains(":")) return null;
            return uri.toASCIIString();
        } catch (IllegalArgumentException exception) {
            return null;
        }
    }
}
