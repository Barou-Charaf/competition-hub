package com.competitionhub.participants.repositories;

import com.competitionhub.participants.entities.GuestRegistrationToken;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GuestRegistrationTokenRepository extends JpaRepository<GuestRegistrationToken, UUID> {
    Optional<GuestRegistrationToken> findByTokenHash(String tokenHash);
}
