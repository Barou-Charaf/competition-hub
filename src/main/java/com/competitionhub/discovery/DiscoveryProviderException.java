package com.competitionhub.discovery;

import java.time.Duration;

final class DiscoveryProviderException extends RuntimeException {
    private final Duration retryAfter;
    DiscoveryProviderException(Duration retryAfter) {
        // Do not retain upstream exceptions: their URLs may contain API credentials.
        super("Sports content provider unavailable");
        this.retryAfter = retryAfter;
    }
    Duration retryAfter() { return retryAfter; }
}
