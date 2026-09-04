package com.competitionhub.hackathons.services;

import com.competitionhub.audit.services.AuditService;
import com.competitionhub.competitions.entities.*;
import com.competitionhub.competitions.repositories.*;
import com.competitionhub.competitions.services.CompetitionService;
import com.competitionhub.exceptions.*;
import com.competitionhub.hackathons.dtos.requests.*;
import com.competitionhub.hackathons.dtos.responses.*;
import com.competitionhub.hackathons.entities.*;
import com.competitionhub.hackathons.repositories.*;
import com.competitionhub.organizations.entities.*;
import com.competitionhub.organizations.repositories.OrganizationMembershipRepository;
import com.competitionhub.participants.entities.*;
import com.competitionhub.participants.repositories.*;
import java.math.*;
import java.time.Clock;
import java.util.*;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class HackathonService {
    private static final BigDecimal TOTAL_WEIGHT = new BigDecimal("100");

    private final CompetitionService competitions;
    private final HackathonConfigRepository configs;
    private final HackathonProjectRepository projects;
    private final EvaluationCriterionRepository criteria;
    private final EvaluationRepository evaluations;
    private final CompetitionParticipantRepository participants;
    private final ParticipantMemberRepository participantMembers;
    private final CompetitionStaffRepository staff;
    private final CompetitionActivityRepository activities;
    private final OrganizationMembershipRepository memberships;
    private final AuditService audit;
    private final Clock clock;

    @Transactional
    public HackathonConfigResponse configure(UUID actor, UUID competitionId, HackathonConfigRequest request) {
        Competition competition = competitions.requireManage(actor, competitionId);
        if (competition.getType() != CompetitionType.HACKATHON
                || competition.getStatus() != CompetitionStatus.DRAFT) {
            throw conflict("Configuration requires a draft hackathon.");
        }
        HackathonConfig config = HackathonConfig.create(competitionId, competition.getOrganizationId(),
                request.minTeamSize(), request.maxTeamSize(), request.projectSubmissionDeadline(),
                request.pitchDurationMinutes(), request.judgingMode().toUpperCase(), request.mentorsEnabled());
        return HackathonConfigResponse.from(configs.save(config));
    }

    @Transactional(readOnly = true)
    public HackathonConfigResponse config(UUID actor, UUID competitionId) {
        Competition competition = hackathon(competitionId);
        requireAccess(actor, competition);
        return HackathonConfigResponse.from(configs.findById(competitionId).orElseThrow(this::notFound));
    }

    @Transactional(readOnly = true)
    public HackathonAccessResponse access(UUID actor, UUID competitionId) {
        Competition competition = hackathon(competitionId);
        boolean manager = isManager(actor, competition);
        boolean judge = isStaff(actor, competitionId, CompetitionStaffRole.JUDGE);
        boolean owner = ownsParticipant(actor, competitionId);
        if (!manager && !judge && !owner && !isMember(actor, competition)) throw notFound();
        return new HackathonAccessResponse(manager, judge, owner);
    }

    @Transactional
    public ProjectResponse createProject(UUID actor, UUID competitionId, ProjectRequest request) {
        Competition competition = hackathon(competitionId);
        HackathonConfig config = configs.findById(competitionId)
                .orElseThrow(() -> conflict("Configure the hackathon first."));
        CompetitionParticipant participant = participants
                .findByIdAndCompetitionId(request.participantId(), competitionId)
                .filter(value -> value.getStatus() == ParticipantStatus.APPROVED
                        && Objects.equals(value.getRegisteredByUserId(), actor))
                .orElseThrow(this::notFound);
        validateTeamSize(participant, config);
        if (projects.findByParticipantId(participant.getId()).isPresent())
            throw conflict("This participant already has a project.");
        return response(projects.save(HackathonProject.create(competition.getOrganizationId(), competitionId,
                participant.getId(), request.title(), request.description(), request.repositoryUrl(),
                request.demoUrl(), clock.instant())));
    }

    @Transactional
    public ProjectResponse updateProject(UUID actor, UUID projectId, ProjectRequest request) {
        HackathonProject project = projects.findById(projectId).orElseThrow(this::notFound);
        requireOwned(actor, project);
        if (!project.getParticipantId().equals(request.participantId())) throw notFound();
        try {
            project.update(request.title(), request.description(), request.repositoryUrl(),
                    request.demoUrl(), clock.instant());
        } catch (IllegalStateException exception) {
            throw conflict("Submitted projects cannot be edited.");
        }
        return response(project);
    }

    @Transactional
    public ProjectResponse submit(UUID actor, UUID projectId) {
        HackathonProject project = projects.findById(projectId).orElseThrow(this::notFound);
        requireOwned(actor, project);
        HackathonConfig config = configs.findById(project.getCompetitionId())
                .orElseThrow(() -> conflict("Configure the hackathon first."));
        validateTeamSize(participants.findById(project.getParticipantId()).orElseThrow(this::notFound), config);
        try {
            project.submit(clock.instant(), config.getProjectSubmissionDeadline());
        } catch (IllegalStateException exception) {
            throw conflict("Project cannot be submitted or the deadline has passed.");
        }
        audit.record(project.getOrganizationId(), actor, "HACKATHON_PROJECT_SUBMITTED",
                "HACKATHON_PROJECT", projectId);
        return response(project);
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> projectList(UUID actor, UUID competitionId) {
        Competition competition = hackathon(competitionId);
        if (isManager(actor, competition))
            return projects.findByCompetitionId(competitionId).stream().map(this::response).toList();
        if (isMember(actor, competition) || isStaff(actor, competitionId, CompetitionStaffRole.JUDGE))
            return projects.findByCompetitionIdAndStatus(competitionId, ProjectStatus.SUBMITTED)
                    .stream().map(this::response).toList();
        List<ProjectResponse> owned = projects.findByCompetitionId(competitionId).stream()
                .filter(project -> isOwned(actor, project)).map(this::response).toList();
        if (owned.isEmpty() && !ownsParticipant(actor, competitionId)) throw notFound();
        return owned;
    }

    @Transactional
    public CriterionResponse criterion(UUID actor, UUID competitionId, CriterionRequest request) {
        Competition competition = competitions.requireManage(actor, competitionId);
        if (competition.getType() != CompetitionType.HACKATHON) throw conflict("Not a hackathon.");
        HackathonConfig config = configs.findById(competitionId).orElseThrow(this::notFound);
        if (config.getResultsPublishedAt() != null)
            throw conflict("The judging rubric is locked because results were published.");
        if (criteria.totalWeight(competitionId).add(request.weight()).compareTo(TOTAL_WEIGHT) > 0)
            throw conflict("Criterion weights cannot exceed 100%.");
        return CriterionResponse.from(criteria.save(EvaluationCriterion.create(competition.getOrganizationId(),
                competitionId, request.name(), request.description(), request.weight(), request.maxScore())));
    }

    @Transactional(readOnly = true)
    public List<CriterionResponse> criteria(UUID actor, UUID competitionId) {
        Competition competition = hackathon(competitionId);
        requireAccess(actor, competition);
        return criteria.findByCompetitionId(competitionId).stream().map(CriterionResponse::from).toList();
    }

    @Transactional
    public EvaluationResponse evaluate(UUID judge, UUID projectId, EvaluationRequest request) {
        HackathonProject project = projects.findById(projectId).orElseThrow(this::notFound);
        if (project.getStatus() != ProjectStatus.SUBMITTED
                || !isStaff(judge, project.getCompetitionId(), CompetitionStaffRole.JUDGE)) throw notFound();
        CompetitionParticipant participant = participants.findById(project.getParticipantId())
                .orElseThrow(this::notFound);
        if (Objects.equals(participant.getRegisteredByUserId(), judge))
            throw conflict("A judge cannot evaluate their own participant project.");
        HackathonConfig config = configs.findById(project.getCompetitionId()).orElseThrow(this::notFound);
        if (config.getResultsPublishedAt() != null)
            throw conflict("Evaluations are closed because results were published.");
        if ("SINGLE_JUDGE".equals(config.getJudgingMode())
                && evaluations.existsByProjectIdAndJudgeUserIdNot(projectId, judge))
            throw conflict("This project is already assigned to its single scoring judge.");
        EvaluationCriterion criterion = criteria
                .findByIdAndCompetitionId(request.criterionId(), project.getCompetitionId())
                .orElseThrow(this::notFound);
        if (request.score().compareTo(criterion.getMaxScore()) > 0)
            throw conflict("Score exceeds the criterion maximum.");
        if (evaluations.existsByProjectIdAndJudgeUserIdAndCriterionId(projectId, judge, criterion.getId()))
            throw conflict("This criterion was already evaluated by this judge.");
        return EvaluationResponse.from(evaluations.save(Evaluation.create(project.getOrganizationId(),
                project.getCompetitionId(), projectId, judge, criterion.getId(), request.score(),
                request.comment(), clock.instant())));
    }

    @Transactional(readOnly = true)
    public List<EvaluationResponse> evaluationList(UUID actor, UUID projectId) {
        HackathonProject project = projects.findById(projectId).orElseThrow(this::notFound);
        if (isManager(actor, hackathon(project.getCompetitionId())))
            return evaluations.findByProjectId(projectId).stream().map(EvaluationResponse::from).toList();
        if (!isStaff(actor, project.getCompetitionId(), CompetitionStaffRole.JUDGE)) throw notFound();
        return evaluations.findByProjectIdAndJudgeUserId(projectId, actor)
                .stream().map(EvaluationResponse::from).toList();
    }

    @Transactional
    public ProjectResponse assignMentor(UUID actor, UUID projectId, MentorAssignmentRequest request) {
        HackathonProject project = projects.findById(projectId).orElseThrow(this::notFound);
        competitions.requireManage(actor, project.getCompetitionId());
        HackathonConfig config = configs.findById(project.getCompetitionId()).orElseThrow(this::notFound);
        if (!config.isMentorsEnabled()) throw conflict("Mentors are disabled for this hackathon.");
        CompetitionStaff mentor = staff.findByIdAndCompetitionId(request.staffId(), project.getCompetitionId())
                .filter(value -> value.getRole() == CompetitionStaffRole.MENTOR
                        && "ACTIVE".equals(value.getStatus())).orElseThrow(this::notFound);
        project.assignMentor(mentor.getId(), clock.instant());
        audit.record(project.getOrganizationId(), actor, "HACKATHON_MENTOR_ASSIGNED",
                "HACKATHON_PROJECT", projectId);
        return response(project);
    }

    @Transactional
    public List<UUID> generatePitches(UUID actor, UUID competitionId) {
        Competition competition = competitions.requireManage(actor, competitionId);
        if (competition.getType() != CompetitionType.HACKATHON) throw conflict("Not a hackathon.");
        HackathonConfig config = configs.findById(competitionId).orElseThrow(this::notFound);
        int sequence = activities.findByCompetitionIdOrderBySequence(competitionId).size() + 1;
        List<UUID> ids = new ArrayList<>();
        for (HackathonProject project : projects.findByCompetitionId(competitionId)) {
            if (project.getStatus() == ProjectStatus.SUBMITTED && project.getPitchActivityId() == null) {
                CompetitionActivity activity = activities.save(CompetitionActivity.create(
                        competition.getOrganizationId(), competitionId, null, ActivityType.HACKATHON_PITCH,
                        "PRESENTATION_ROOM", config.getPitchDurationMinutes(), sequence++));
                project.assignPitch(activity.getId());
                ids.add(activity.getId());
            }
        }
        return ids;
    }

    @Transactional(readOnly = true)
    public List<HackathonRankingResponse> ranking(UUID actor, UUID competitionId) {
        Competition competition = hackathon(competitionId);
        requireAccess(actor, competition);
        return calculateRanking(competitionId);
    }

    @Transactional
    public HackathonConfigResponse publishResults(UUID actor, UUID competitionId) {
        Competition competition = competitions.requireManage(actor, competitionId);
        if (competition.getType() != CompetitionType.HACKATHON) throw conflict("Not a hackathon.");
        HackathonConfig config = configs.findById(competitionId).orElseThrow(this::notFound);
        validateCompleteEvaluation(competitionId);
        if (config.getResultsPublishedAt() == null) {
            config.publishResults(clock.instant());
            audit.record(competition.getOrganizationId(), actor, "HACKATHON_RESULTS_PUBLISHED",
                    "COMPETITION", competitionId);
        }
        return HackathonConfigResponse.from(config);
    }

    @Transactional(readOnly = true)
    public List<HackathonRankingResponse> publicRanking(UUID competitionId) {
        Competition competition = hackathon(competitionId);
        HackathonConfig config = configs.findById(competitionId).orElseThrow(this::notFound);
        if (!competition.isPubliclyPublished()
                || config.getResultsPublishedAt() == null) throw notFound();
        return calculateRanking(competitionId);
    }

    private List<HackathonRankingResponse> calculateRanking(UUID competitionId) {
        Map<UUID, EvaluationCriterion> criterionMap = criteria.findByCompetitionId(competitionId)
                .stream().collect(Collectors.toMap(EvaluationCriterion::getId, value -> value));
        if (criterionMap.values().stream().map(EvaluationCriterion::getWeight)
                .reduce(BigDecimal.ZERO, BigDecimal::add).compareTo(TOTAL_WEIGHT) != 0)
            throw conflict("Criterion weights must total 100% before ranking.");
        Map<UUID, List<Evaluation>> byProject = evaluations.findByCompetitionId(competitionId)
                .stream().collect(Collectors.groupingBy(Evaluation::getProjectId));
        List<Score> scores = new ArrayList<>();
        for (HackathonProject project : projects.findByCompetitionIdAndStatus(
                competitionId, ProjectStatus.SUBMITTED)) {
            Map<UUID, List<Evaluation>> perCriterion = byProject.getOrDefault(project.getId(), List.of())
                    .stream().collect(Collectors.groupingBy(Evaluation::getCriterionId));
            BigDecimal total = BigDecimal.ZERO;
            for (EvaluationCriterion criterion : criterionMap.values()) {
                List<Evaluation> values = perCriterion.getOrDefault(criterion.getId(), List.of());
                if (!values.isEmpty()) {
                    BigDecimal average = values.stream().map(Evaluation::getScore)
                            .reduce(BigDecimal.ZERO, BigDecimal::add)
                            .divide(BigDecimal.valueOf(values.size()), 6, RoundingMode.HALF_UP);
                    total = total.add(average.divide(criterion.getMaxScore(), 6, RoundingMode.HALF_UP)
                            .multiply(criterion.getWeight()));
                }
            }
            scores.add(new Score(project.getId(), project.getTitle(),
                    total.setScale(2, RoundingMode.HALF_UP)));
        }
        scores.sort(Comparator.comparing(Score::score).reversed().thenComparing(Score::title));
        List<HackathonRankingResponse> result = new ArrayList<>();
        for (int index = 0; index < scores.size(); index++) {
            Score score = scores.get(index);
            result.add(new HackathonRankingResponse(index + 1, score.id(), score.title(), score.score()));
        }
        return result;
    }

    private void validateCompleteEvaluation(UUID competitionId) {
        HackathonConfig config = configs.findById(competitionId).orElseThrow(this::notFound);
        List<EvaluationCriterion> configured = criteria.findByCompetitionId(competitionId);
        if (configured.isEmpty() || configured.stream().map(EvaluationCriterion::getWeight)
                .reduce(BigDecimal.ZERO, BigDecimal::add).compareTo(TOTAL_WEIGHT) != 0)
            throw conflict("Criterion weights must total 100% before publishing results.");
        List<HackathonProject> submitted = projects.findByCompetitionIdAndStatus(
                competitionId, ProjectStatus.SUBMITTED);
        if (submitted.isEmpty())
            throw conflict("At least one submitted project is required before publishing results.");
        List<CompetitionStaff> judges = staff.findByCompetitionIdAndStatus(competitionId, "ACTIVE").stream()
                .filter(value -> value.getRole() == CompetitionStaffRole.JUDGE).toList();
        if (judges.isEmpty()) throw conflict("At least one active judge is required before publishing results.");
        for (HackathonProject project : submitted) {
            List<Evaluation> projectEvaluations = evaluations.findByProjectId(project.getId());
            List<UUID> requiredJudges = "PANEL".equals(config.getJudgingMode())
                    ? judges.stream().map(CompetitionStaff::getUserId).toList()
                    : projectEvaluations.stream().map(Evaluation::getJudgeUserId).distinct().limit(1).toList();
            if (requiredJudges.isEmpty())
                throw conflict("Every submitted project must be evaluated against every criterion.");
            for (UUID judge : requiredJudges) {
                for (EvaluationCriterion criterion : configured) {
                    if (projectEvaluations.stream().noneMatch(evaluation ->
                            evaluation.getJudgeUserId().equals(judge)
                                    && evaluation.getCriterionId().equals(criterion.getId())))
                        throw conflict("Every required judge must evaluate every submitted project against every criterion.");
                }
            }
        }
    }

    private ProjectResponse response(HackathonProject project) {
        CompetitionParticipant participant = participants.findById(project.getParticipantId())
                .orElseThrow(this::notFound);
        UUID mentorUserId = project.getMentorStaffId() == null ? null
                : staff.findById(project.getMentorStaffId()).map(CompetitionStaff::getUserId).orElse(null);
        return ProjectResponse.from(project, participant.getDisplayName(), mentorUserId);
    }

    private Competition hackathon(UUID competitionId) {
        Competition competition = competitions.find(competitionId);
        if (competition.getType() != CompetitionType.HACKATHON) throw notFound();
        return competition;
    }

    private void validateTeamSize(CompetitionParticipant participant, HackathonConfig config) {
        long memberCount = participantMembers.countByParticipantIdAndStatus(
                participant.getId(), ParticipantMemberStatus.ACTIVE);
        long size = participant.getRegisteredByUserId() == null
                ? participant.getDeclaredTeamSize() : Math.max(1, memberCount);
        if (size < config.getMinTeamSize() || size > config.getMaxTeamSize())
            throw conflict("The participant team size must be between " + config.getMinTeamSize()
                    + " and " + config.getMaxTeamSize() + ".");
    }

    private void requireAccess(UUID actor, Competition competition) {
        if (!isManager(actor, competition) && !isMember(actor, competition)
                && !isStaff(actor, competition.getId(), CompetitionStaffRole.JUDGE)
                && !ownsParticipant(actor, competition.getId())) throw notFound();
    }

    private boolean isManager(UUID actor, Competition competition) {
        return memberships.findByOrganizationIdAndUserIdAndStatus(
                        competition.getOrganizationId(), actor, MembershipStatus.ACTIVE)
                .map(OrganizationMembership::getRole).map(OrganizationRole::canManageCompetitions)
                .orElse(false);
    }

    private boolean isMember(UUID actor, Competition competition) {
        return memberships.findByOrganizationIdAndUserIdAndStatus(
                competition.getOrganizationId(), actor, MembershipStatus.ACTIVE).isPresent();
    }

    private boolean isStaff(UUID actor, UUID competitionId, CompetitionStaffRole role) {
        return staff.existsByCompetitionIdAndUserIdAndRoleAndStatus(competitionId, actor, role, "ACTIVE");
    }

    private boolean ownsParticipant(UUID actor, UUID competitionId) {
        return participants.findByCompetitionIdAndRegisteredByUserId(competitionId, actor).stream()
                .anyMatch(participant -> participant.getStatus() == ParticipantStatus.APPROVED);
    }

    private void requireOwned(UUID actor, HackathonProject project) {
        if (!isOwned(actor, project)) throw notFound();
    }

    private boolean isOwned(UUID actor, HackathonProject project) {
        return participants.findById(project.getParticipantId())
                .map(participant -> Objects.equals(participant.getRegisteredByUserId(), actor)).orElse(false);
    }

    private ResourceNotFoundException notFound() {
        return new ResourceNotFoundException(ErrorCode.RESOURCE_NOT_FOUND, "Hackathon resource not found.");
    }

    private ConflictException conflict(String message) {
        return new ConflictException(ErrorCode.CONFLICT, message);
    }

    private record Score(UUID id, String title, BigDecimal score) {}
}
