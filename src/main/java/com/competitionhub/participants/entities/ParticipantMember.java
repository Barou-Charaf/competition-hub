package com.competitionhub.participants.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "participant_members")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ParticipantMember {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "participant_id", nullable = false)
    private UUID participantId;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(nullable = false, length = 30)
    private String role;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ParticipantMemberStatus status;

    @Column(name = "joined_at", nullable = false, updatable = false)
    private Instant joinedAt;

    public static ParticipantMember add(UUID participantId, UUID userId, String role, Instant now) {
        ParticipantMember member = new ParticipantMember();
        member.participantId = participantId;
        member.userId = userId;
        member.role = role.trim().toUpperCase();
        member.status = ParticipantMemberStatus.ACTIVE;
        member.joinedAt = now;
        return member;
    }

    public void remove() {
        status = ParticipantMemberStatus.REMOVED;
    }
}
