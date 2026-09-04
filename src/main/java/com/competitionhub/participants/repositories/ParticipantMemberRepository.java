package com.competitionhub.participants.repositories;

import com.competitionhub.participants.entities.ParticipantMember;
import com.competitionhub.participants.entities.ParticipantMemberStatus;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ParticipantMemberRepository extends JpaRepository<ParticipantMember, UUID> {
    List<ParticipantMember> findByParticipantIdOrderByJoinedAt(UUID participantId);
    Optional<ParticipantMember> findByIdAndParticipantId(UUID id, UUID participantId);
    boolean existsByParticipantIdAndUserId(UUID participantId, UUID userId);
    long countByParticipantIdAndStatus(UUID participantId, ParticipantMemberStatus status);
}
