package com.competitionhub.auth.repositories;

import com.competitionhub.auth.entities.EmailVerificationToken;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface EmailVerificationTokenRepository
        extends JpaRepository<EmailVerificationToken, UUID> {

    Optional<EmailVerificationToken> findByTokenHash(String tokenHash);

    @Modifying
    @Query("""
            update EmailVerificationToken token
               set token.invalidatedAt = :now
             where token.user.id = :userId
               and token.consumedAt is null
               and token.invalidatedAt is null
            """)
    int invalidateActiveForUser(@Param("userId") UUID userId, @Param("now") Instant now);
}
