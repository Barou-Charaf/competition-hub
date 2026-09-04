package com.competitionhub.config;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;
import org.junit.jupiter.api.Test;

class ProductionSecurityValidatorTest {
    @Test
    void rejectsDevelopmentDefaultsWithoutExposingTheirValues() {
        ProductionSecurityValidator validator = new ProductionSecurityValidator(
                ProductionSecurityValidator.DEVELOPMENT_JWT_SECRET,
                false,
                List.of("http://localhost:5173"),
                "/tmp/competition-hub-private-documents",
                "gogolol123");

        assertThatThrownBy(() -> validator.run(null))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("JWT_SECRET")
                .hasMessageContaining("REFRESH_COOKIE_SECURE")
                .hasMessageContaining("FRONTEND_URL")
                .hasMessageContaining("PRIVATE_DOCUMENTS_ROOT")
                .hasMessageContaining("DB_PASSWORD")
                .hasMessageNotContaining("gogolol123")
                .hasMessageNotContaining(ProductionSecurityValidator.DEVELOPMENT_JWT_SECRET);
    }

    @Test
    void acceptsAProductionReadyConfiguration() {
        ProductionSecurityValidator validator = new ProductionSecurityValidator(
                "bm90LXRoZS1kZXZlbG9wbWVudC1rZXktMzItYnl0ZXMtbG9uZw==",
                true,
                List.of("https://competition.example.com"),
                "/srv/competition-hub/documents",
                "managed-secret-value");

        assertThatCode(() -> validator.run(null)).doesNotThrowAnyException();
    }
}
