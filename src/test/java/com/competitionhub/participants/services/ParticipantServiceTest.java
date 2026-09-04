package com.competitionhub.participants.services;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.competitionhub.audit.services.AuditService;
import com.competitionhub.competitions.services.CompetitionService;
import com.competitionhub.participants.entities.CompetitionParticipant;
import com.competitionhub.participants.repositories.CompetitionParticipantRepository;
import com.competitionhub.participants.repositories.ParticipantMemberRepository;
import com.competitionhub.users.repositories.UserRepository;
import java.time.Clock;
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
}
