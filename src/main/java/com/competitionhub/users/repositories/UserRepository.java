package com.competitionhub.users.repositories;

import com.competitionhub.users.entities.User;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserRepository extends JpaRepository<User, UUID> {

    @EntityGraph(attributePaths = "platformRoles")
    Optional<User> findByEmail(String email);

    @EntityGraph(attributePaths = "platformRoles")
    @Query("select user from User user where user.id = :id")
    Optional<User> findByIdWithPlatformRoles(@Param("id") UUID id);

    boolean existsByEmail(String email);
}
