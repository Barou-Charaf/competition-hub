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
    @Query("select user from User user where lower(user.email) = lower(:email)")
    Optional<User> findByEmail(@Param("email") String email);

    @EntityGraph(attributePaths = "platformRoles")
    @Query("select user from User user where user.id = :id")
    Optional<User> findByIdWithPlatformRoles(@Param("id") UUID id);

    @Query("select case when count(user) > 0 then true else false end "
            + "from User user where lower(user.email) = lower(:email)")
    boolean existsByEmail(@Param("email") String email);
}
