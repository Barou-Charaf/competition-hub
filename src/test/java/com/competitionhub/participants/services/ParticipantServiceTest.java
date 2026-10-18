package com.competitionhub.participants.services;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.assertj.core.api.Assertions.assertThat;

import com.competitionhub.audit.services.AuditService;
import com.competitionhub.competitions.services.CompetitionService;
import com.competitionhub.participants.entities.CompetitionParticipant;
import com.competitionhub.participants.entities.ParticipantMember;
import com.competitionhub.participants.entities.ParticipantType;
import com.competitionhub.participants.dtos.requests.AddParticipantMemberRequest;
import com.competitionhub.participants.repositories.CompetitionParticipantRepository;
import com.competitionhub.participants.repositories.ParticipantMemberRepository;
import com.competitionhub.users.repositories.UserRepository;
import com.competitionhub.users.entities.User;
import java.time.Clock;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;

@ExtendWith(MockitoExtension.class)
class ParticipantServiceTest {
    @Mock private CompetitionParticipantRepository repository;
    @Mock private ParticipantMemberRepository memberRepository;
    @Mock private UserRepository userRepository;
    @Mock private CompetitionService competitions;
    @Mock private AuditService audit;
    @Mock private Clock clock;
    @Mock private User memberUser;

    @Test
    void listsOnlyRegistrationsCreatedByTheAuthenticatedUser() {
        UUID userId = UUID.fromString("11111111-1111-1111-1111-111111111111");
        PageRequest pageable = PageRequest.of(0, 20);
        when(repository.findByRegisteredByUserIdOrderByRegisteredAtDesc(userId, pageable))
                .thenReturn(Page.<CompetitionParticipant>empty());

        new ParticipantService(repository, memberRepository, userRepository, competitions, audit, clock)
                .listMine(userId, pageable);

        verify(repository).findByRegisteredByUserIdOrderByRegisteredAtDesc(userId, pageable);
    }

    @Test
    void addsAndReturnsATeamMemberByVerifiedEmailInsteadOfRequiringAUuid() {
        UUID actorId = UUID.fromString("11111111-1111-1111-1111-111111111111");
        UUID competitionId = UUID.fromString("22222222-2222-2222-2222-222222222222");
        UUID participantId = UUID.fromString("33333333-3333-3333-3333-333333333333");
        UUID memberUserId = UUID.fromString("44444444-4444-4444-4444-444444444444");
        Instant now = Instant.parse("2026-10-18T10:00:00Z");
        CompetitionParticipant participant = org.mockito.Mockito.mock(CompetitionParticipant.class);
        when(repository.findByIdAndCompetitionId(participantId, competitionId))
                .thenReturn(Optional.of(participant));
        when(participant.getRegisteredByUserId()).thenReturn(actorId);
        when(participant.getType()).thenReturn(ParticipantType.TEAM);
        when(userRepository.findByEmail("member@example.com")).thenReturn(Optional.of(memberUser));
        when(memberUser.isEnabled()).thenReturn(true);
        when(memberUser.isEmailVerified()).thenReturn(true);
        when(memberUser.getId()).thenReturn(memberUserId);
        when(memberUser.getName()).thenReturn("Youssef Player");
        when(memberUser.getEmail()).thenReturn("member@example.com");
        when(memberRepository.existsByParticipantIdAndUserId(participantId, memberUserId)).thenReturn(false);
        when(clock.instant()).thenReturn(now);
        when(memberRepository.save(org.mockito.ArgumentMatchers.any(ParticipantMember.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        var response = new ParticipantService(
                repository, memberRepository, userRepository, competitions, audit, clock)
                .addMember(actorId, competitionId, participantId,
                        new AddParticipantMemberRequest("member@example.com", "PLAYER"));

        assertThat(response.userId()).isEqualTo(memberUserId);
        assertThat(response.userName()).isEqualTo("Youssef Player");
        assertThat(response.userEmail()).isEqualTo("member@example.com");
    }
}
