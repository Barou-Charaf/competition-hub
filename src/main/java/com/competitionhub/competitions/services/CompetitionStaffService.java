package com.competitionhub.competitions.services;

import com.competitionhub.competitions.dtos.requests.AssignStaffRequest;
import com.competitionhub.competitions.dtos.requests.StaffAvailabilityRequest;
import com.competitionhub.competitions.dtos.responses.StaffAvailabilityResponse;
import com.competitionhub.competitions.dtos.responses.StaffResponse;
import com.competitionhub.competitions.entities.Competition;
import com.competitionhub.competitions.entities.CompetitionStaff;
import com.competitionhub.competitions.entities.CompetitionStaffAvailability;
import com.competitionhub.competitions.repositories.CompetitionStaffAvailabilityRepository;
import com.competitionhub.competitions.repositories.CompetitionStaffRepository;
import com.competitionhub.exceptions.ConflictException;
import com.competitionhub.exceptions.ErrorCode;
import com.competitionhub.exceptions.ResourceNotFoundException;
import com.competitionhub.organizations.entities.MembershipStatus;
import com.competitionhub.organizations.repositories.OrganizationMembershipRepository;
import com.competitionhub.users.entities.User;
import com.competitionhub.users.repositories.UserRepository;
import java.time.Clock;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CompetitionStaffService {
    private final CompetitionStaffRepository repository;
    private final CompetitionStaffAvailabilityRepository availabilityRepository;
    private final CompetitionService competitions;
    private final UserRepository users;
    private final OrganizationMembershipRepository memberships;
    private final Clock clock;

    @Transactional
    public StaffResponse assign(UUID actor, UUID competitionId, AssignStaffRequest request) {
        Competition competition = competitions.requireManage(actor, competitionId);
        User user = users.findById(request.userId())
                .filter(value -> value.isEnabled() && value.isEmailVerified())
                .orElseThrow(() -> new ResourceNotFoundException(
                        ErrorCode.RESOURCE_NOT_FOUND, "Organization member not found."));
        memberships.findByOrganizationIdAndUserIdAndStatus(
                        competition.getOrganizationId(), request.userId(), MembershipStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException(
                        ErrorCode.RESOURCE_NOT_FOUND, "Organization member not found."));
        Optional<CompetitionStaff> existing = repository.findByCompetitionIdAndUserIdAndRole(
                competitionId, request.userId(), request.role());
        if (existing.isPresent()) {
            CompetitionStaff assignment = existing.get();
            if ("ACTIVE".equals(assignment.getStatus())) {
                throw new ConflictException(ErrorCode.CONFLICT, "Staff assignment already exists.");
            }
            assignment.reactivate(clock.instant());
            return StaffResponse.from(assignment, user);
        }
        CompetitionStaff assignment = repository.save(CompetitionStaff.assign(
                competition.getOrganizationId(), competitionId, request.userId(), request.role(), clock.instant()));
        return StaffResponse.from(assignment, user);
    }

    @Transactional(readOnly = true)
    public Page<StaffResponse> list(UUID actor, UUID competitionId, Pageable pageable) {
        competitions.requireManage(actor, competitionId);
        Page<CompetitionStaff> assignments = repository.findByCompetitionId(competitionId, pageable);
        Map<UUID, User> usersById = users.findAllById(
                        assignments.getContent().stream().map(CompetitionStaff::getUserId)
                                .collect(Collectors.toSet()))
                .stream().collect(Collectors.toMap(User::getId, Function.identity()));
        return assignments.map(assignment -> StaffResponse.from(
                assignment, usersById.get(assignment.getUserId())));
    }

    @Transactional
    public void remove(UUID actor, UUID competitionId, UUID id) {
        competitions.requireManage(actor, competitionId);
        CompetitionStaff staff = repository.findByIdAndCompetitionId(id, competitionId)
                .orElseThrow(this::notFound);
        staff.remove();
    }

    @Transactional
    public void availability(
            UUID actor, UUID competitionId, UUID id, StaffAvailabilityRequest request) {
        Competition competition = competitions.requireManage(actor, competitionId);
        CompetitionStaff staff = repository.findByIdAndCompetitionId(id, competitionId)
                .orElseThrow(this::notFound);
        if (!"ACTIVE".equals(staff.getStatus())) {
            throw new ConflictException(
                    ErrorCode.CONFLICT, "Availability cannot be added to a removed staff assignment.");
        }
        availabilityRepository.save(CompetitionStaffAvailability.create(
                competition.getOrganizationId(), id, request.startAt(), request.endAt(), request.type()));
    }

    @Transactional(readOnly = true)
    public List<StaffAvailabilityResponse> availabilities(
            UUID actor, UUID competitionId, UUID id) {
        competitions.requireManage(actor, competitionId);
        repository.findByIdAndCompetitionId(id, competitionId).orElseThrow(this::notFound);
        return availabilityRepository.findByCompetitionStaffIdOrderByStartAt(id).stream()
                .map(StaffAvailabilityResponse::from).toList();
    }

    private ResourceNotFoundException notFound() {
        return new ResourceNotFoundException(
                ErrorCode.RESOURCE_NOT_FOUND, "Competition staff assignment not found.");
    }
}
