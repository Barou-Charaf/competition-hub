package com.competitionhub.config;

import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

@Component
@Profile("prod")
public class ProductionSecurityValidator implements ApplicationRunner {
    static final String DEVELOPMENT_JWT_SECRET =
            "Y29tcGV0aXRpb24taHViLWxvY2FsLWRldi1zZWNyZXQtMzItYnl0ZXM=";

    private final String jwtSecret;
    private final boolean refreshCookieSecure;
    private final List<String> allowedOrigins;
    private final String documentsRoot;
    private final String databasePassword;

    public ProductionSecurityValidator(
            @Value("${app.security.jwt.secret}") String jwtSecret,
            @Value("${app.security.refresh.cookie-secure}") boolean refreshCookieSecure,
            @Value("${app.cors.allowed-origins}") List<String> allowedOrigins,
            @Value("${app.storage.private-documents-root}") String documentsRoot,
            @Value("${spring.datasource.password}") String databasePassword) {
        this.jwtSecret = jwtSecret;
        this.refreshCookieSecure = refreshCookieSecure;
        this.allowedOrigins = List.copyOf(allowedOrigins);
        this.documentsRoot = documentsRoot;
        this.databasePassword = databasePassword;
    }

    @Override
    public void run(ApplicationArguments args) {
        List<String> failures = new ArrayList<>();
        if (DEVELOPMENT_JWT_SECRET.equals(jwtSecret) || jwtSecret.isBlank()) failures.add("JWT_SECRET");
        if (!refreshCookieSecure) failures.add("REFRESH_COOKIE_SECURE");
        if (allowedOrigins.isEmpty() || allowedOrigins.stream().anyMatch(origin -> !origin.startsWith("https://"))) {
            failures.add("FRONTEND_URL");
        }
        Path root = Path.of(documentsRoot).toAbsolutePath().normalize();
        if (root.startsWith(Path.of("/tmp")) || documentsRoot.isBlank()) failures.add("PRIVATE_DOCUMENTS_ROOT");
        if (databasePassword.isBlank() || "gogolol123".equals(databasePassword) || "change-me".equals(databasePassword)) {
            failures.add("DB_PASSWORD");
        }
        if (!failures.isEmpty()) {
            throw new IllegalStateException(
                    "Production security configuration is incomplete. Set secure values for: "
                            + String.join(", ", failures));
        }
    }
}
