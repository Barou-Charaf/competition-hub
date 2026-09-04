package com.competitionhub.competitions.services;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.competitionhub.competitions.dtos.requests.AssignStaffRequest;
import com.competitionhub.competitions.entities.Competition;
import com.competitionhub.competitions.entities.CompetitionStaff;
import com.competitionhub.competitions.entities.CompetitionStaffRole;
import com.competitionhub.competitions.entities.CompetitionType;
import com.competitionhub.competitions.repositories.CompetitionStaffAvailabilityRepository;
import com.competitionhub.competitions.repositories.CompetitionStaffRepository;
import com.competitionhub.exceptions.ConflictException;
import com.competitionhub.exceptions.ResourceNotFoundException;
import com.competitionhub.organizations.entities.MembershipStatus;
import com.competitionhub.organizations.entities.OrganizationMembership;
import com.competitionhub.organizations.repositories.OrganizationMembershipRepository;
import com.competitionhub.users.entities.User;
import com.competitionhub.users.repositories.UserRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class CompetitionStaffServiceTest {
    private static final UUID ACTOR = UUID.fromString("11111111-1111-1111-1111-111111111111");
    private static final UUID COMPETITION_ID = UUID.fromString("22222222-2222-2222-2222-222222222222");
    private static final UUID USER_ID = UUID.fromString("33333333-3333-3333-3333-333333333333");
    private static final Instant NOW = Instant.parse("2026-09-01T10:00:00Z");

    @Mock private CompetitionStaffRepository repository;
    @Mock private CompetitionStaffAvailabilityRepository availabilityRepository;
    @Mock private CompetitionService competitions;
    @Mock private UserRepository users;
    @Mock private OrganizationMembershipRepository memberships;
    @Mock private Competition competition;
    @Mock private OrganizationMembership membership;
    @Mock private User user;

    @Test
    void reactivatesAPreviouslyRemovedAssignment() {
        CompetitionStaff existing = CompetitionStaff.assign(UUID.randomUUID(), COMPETITION_ID, USER_ID,
                CompetitionStaffRole.REFEREE, NOW.minusSeconds(60));
        existing.remove();
        prepareVerifiedSportUser();
        when(repository.findByCompetitionIdAndUserIdAndRole(
                COMPETITION_ID, USER_ID, CompetitionStaffRole.REFEREE)).thenReturn(Optional.of(existing));

        var response = service().assign(ACTOR, COMPETITION_ID,
                new AssignStaffRequest(USER_ID, CompetitionStaffRole.REFEREE));

        assertThat(response.status()).isEqualTo("ACTIVE");
        assertThat(existing.getAssignedAt()).isEqualTo(NOW);
    }

    @Test
    void rejectsHackathonOnlyRolesForSportsCompetitions() {
        prepareVerifiedSportUser();

        assertThatThrownBy(() -> service().assign(ACTOR, COMPETITION_ID,
                new AssignStaffRequest(USER_ID, CompetitionStaffRole.JUDGE)))
                .isInstanceOf(ConflictException.class);
    }

    @Test
    void rejectsVerifiedUsersWhoAreNotActiveOrganizationMembers() {
        when(competitions.requireManage(ACTOR, COMPETITION_ID)).thenReturn(competition);
        when(competition.getOrganizationId()).thenReturn(UUID.randomUUID());
        when(users.findById(USER_ID)).thenReturn(Optional.of(user));
        when(user.isEnabled()).thenReturn(true);
        when(user.isEmailVerified()).thenReturn(true);

        assertThatThrownBy(() -> service().assign(ACTOR, COMPETITION_ID,
                new AssignStaffRequest(USER_ID, CompetitionStaffRole.REFEREE)))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void listsAvailabilityOnlyAfterAuthorizingCompetitionManagement() {
        CompetitionStaff staff = CompetitionStaff.assign(UUID.randomUUID(), COMPETITION_ID, USER_ID,
                CompetitionStaffRole.REFEREE, NOW);
        UUID staffId = UUID.randomUUID();
        when(competitions.requireManage(ACTOR, COMPETITION_ID)).thenReturn(competition);
        when(repository.findByIdAndCompetitionId(staffId, COMPETITION_ID)).thenReturn(Optional.of(staff));
        when(availabilityRepository.findByCompetitionStaffIdOrderByStartAt(staffId)).thenReturn(List.of());

        service().availabilities(ACTOR, COMPETITION_ID, staffId);

        verify(availabilityRepository).findByCompetitionStaffIdOrderByStartAt(staffId);
    }

    private void prepareVerifiedSportUser() {
        when(competitions.requireManage(ACTOR, COMPETITION_ID)).thenReturn(competition);
        when(competition.getType()).thenReturn(CompetitionType.SPORT);
        UUID organizationId = UUID.randomUUID();
        when(competition.getOrganizationId()).thenReturn(organizationId);
        when(users.findById(USER_ID)).thenReturn(Optional.of(user));
        when(user.isEnabled()).thenReturn(true);
        when(user.isEmailVerified()).thenReturn(true);
        when(memberships.findByOrganizationIdAndUserIdAndStatus(
                organizationId, USER_ID, MembershipStatus.ACTIVE)).thenReturn(Optional.of(membership));
    }

    private CompetitionStaffService service() {
        return new CompetitionStaffService(repository, availabilityRepository, competitions, users, memberships,
                Clock.fixed(NOW, ZoneOffset.UTC));
    }
}
