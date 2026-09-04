package com.competitionhub.exceptions;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

class GlobalExceptionHandlerTest {

    private static final Instant NOW = Instant.parse("2026-08-30T10:15:30Z");

    private final GlobalExceptionHandler handler =
            new GlobalExceptionHandler(Clock.fixed(NOW, ZoneOffset.UTC));

    @Test
    void domainExceptionUsesConsistentSafeResponse() {
        MockHttpServletRequest request = new MockHttpServletRequest("POST", "/api/example");
        ConflictException exception = new ConflictException(
                ErrorCode.CONFLICT,
                "The operation conflicts with the current state.");

        ResponseEntity<ApiErrorResponse> response =
                handler.handleDomainException(exception, request);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().timestamp()).isEqualTo(NOW);
        assertThat(response.getBody().status()).isEqualTo(409);
        assertThat(response.getBody().code()).isEqualTo("CONFLICT");
        assertThat(response.getBody().message())
                .isEqualTo("The operation conflicts with the current state.");
        assertThat(response.getBody().path()).isEqualTo("/api/example");
        assertThat(response.getBody().details()).isEmpty();
    }

    @Test
    void unexpectedExceptionDoesNotExposeItsMessage() {
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/example");

        ResponseEntity<ApiErrorResponse> response =
                handler.handleUnexpectedException(
                        new IllegalStateException("database password was secret"),
                        request);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().code()).isEqualTo("INTERNAL_ERROR");
        assertThat(response.getBody().message()).isEqualTo("An unexpected error occurred.");
        assertThat(response.getBody().message()).doesNotContain("secret");
    }

    @Test
    void methodSecurityAccessDeniedUsesSafeForbiddenResponse() {
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/platform/organizations");

        ResponseEntity<ApiErrorResponse> response =
                handler.handleAccessDenied(new AccessDeniedException("internal policy detail"), request);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().code()).isEqualTo("ACCESS_DENIED");
        assertThat(response.getBody().message())
                .isEqualTo("You do not have permission to perform this action.");
        assertThat(response.getBody().message()).doesNotContain("internal policy detail");
    }

    @Test
    void oversizedMultipartUploadUsesMeaningfulPayloadTooLargeResponse() {
        MockHttpServletRequest request = new MockHttpServletRequest(
                "POST", "/api/organization-applications/application-id/documents");

        ResponseEntity<ApiErrorResponse> response = handler.handleMaxUploadSizeExceeded(
                new MaxUploadSizeExceededException(10L * 1024 * 1024), request);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.PAYLOAD_TOO_LARGE);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().code()).isEqualTo("UPLOAD_TOO_LARGE");
        assertThat(response.getBody().message()).contains("10 MB");
    }
}
