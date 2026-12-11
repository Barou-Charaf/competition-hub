package com.competitionhub.competitions.entities;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity @Table(name = "competitions") @Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Competition {
    @Id @GeneratedValue(strategy = GenerationType.UUID) private UUID id;
    @Column(name="organization_id",nullable=false) private UUID organizationId;
    @Column(nullable=false,length=180) private String name;
    @Column(nullable=false,length=200) private String slug;
    @Column(nullable=false,length=5000) private String description;
    @Enumerated(EnumType.STRING) @Column(nullable=false,length=30) private CompetitionType type;
    @Column(name="start_date",nullable=false) private LocalDate startDate;
    @Column(name="end_date",nullable=false) private LocalDate endDate;
    @Column(name="registration_start",nullable=false) private Instant registrationStart;
    @Column(name="registration_end",nullable=false) private Instant registrationEnd;
    @Column(name="max_participants") private Integer maxParticipants;
    @Enumerated(EnumType.STRING) @Column(nullable=false,length=20) private CompetitionVisibility visibility;
    @Enumerated(EnumType.STRING) @Column(nullable=false,length=40) private CompetitionStatus status;
    @Column(name="created_by_user_id",nullable=false) private UUID createdByUserId;
    @Column(name="created_at",nullable=false,updatable=false) private Instant createdAt;
    @Column(name="updated_at",nullable=false) private Instant updatedAt;
    @Column(name="published_at") private Instant publishedAt;
    @Version @Column(nullable=false) private long version;

    public static Competition create(UUID organizationId, UUID creatorId, String name, String slug,
            String description, CompetitionType type, LocalDate startDate, LocalDate endDate,
            Instant registrationStart, Instant registrationEnd, Integer maxParticipants,
            CompetitionVisibility visibility, Instant now) {
        if (endDate.isBefore(startDate) || !registrationEnd.isAfter(registrationStart))
            throw new IllegalArgumentException("Invalid competition date range.");
        Competition value = new Competition();
        value.organizationId=organizationId; value.createdByUserId=creatorId; value.name=name.trim();
        value.slug=slug; value.description=description.trim(); value.type=type; value.startDate=startDate;
        value.endDate=endDate; value.registrationStart=registrationStart; value.registrationEnd=registrationEnd;
        value.maxParticipants=maxParticipants; value.visibility=visibility; value.status=CompetitionStatus.DRAFT;
        value.createdAt=now; value.updatedAt=now; return value;
    }
    public void openRegistration(Instant now) {
        require(CompetitionStatus.DRAFT);
        status = CompetitionStatus.REGISTRATION_OPEN;
        if (visibility == CompetitionVisibility.PUBLIC && publishedAt == null) publishedAt = now;
        updatedAt = now;
    }
    public void updateDraft(String name,String description,LocalDate startDate,LocalDate endDate,
            Instant registrationStart,Instant registrationEnd,Integer maxParticipants,CompetitionVisibility visibility,Instant now){
        require(CompetitionStatus.DRAFT);
        if(endDate.isBefore(startDate)||!registrationEnd.isAfter(registrationStart))throw new IllegalArgumentException("Invalid competition date range.");
        this.name=name.trim();this.description=description.trim();this.startDate=startDate;this.endDate=endDate;
        this.registrationStart=registrationStart;this.registrationEnd=registrationEnd;this.maxParticipants=maxParticipants;this.visibility=visibility;this.updatedAt=now;
    }
    public void closeRegistration(Instant now) { require(CompetitionStatus.REGISTRATION_OPEN); status=CompetitionStatus.REGISTRATION_CLOSED; updatedAt=now; }
    public void publish(Instant now) {
        if (status != CompetitionStatus.SCHEDULE_PUBLISHED && status != CompetitionStatus.REGISTRATION_OPEN)
            throw new IllegalStateException("Competition is not ready to publish.");
        visibility=CompetitionVisibility.PUBLIC; publishedAt=now; updatedAt=now;
    }
    public void cancel(Instant now) {
        if (status == CompetitionStatus.FINISHED || status == CompetitionStatus.CANCELLED)
            throw new IllegalStateException("Competition cannot be cancelled.");
        status=CompetitionStatus.CANCELLED; updatedAt=now;
    }
    public boolean registrationAcceptsAt(Instant now) {
        return status == CompetitionStatus.REGISTRATION_OPEN
                && !now.isBefore(registrationStart) && now.isBefore(registrationEnd);
    }
    public boolean isPubliclyPublished() {
        return visibility == CompetitionVisibility.PUBLIC && publishedAt != null;
    }
    public boolean isPubliclyVisibleOn(LocalDate today) {
        return isPubliclyPublished()
                && status != CompetitionStatus.CANCELLED
                && endDate.plusDays(3).isAfter(today);
    }
    public void beginScheduling(Instant now) { require(CompetitionStatus.REGISTRATION_CLOSED); status=CompetitionStatus.SCHEDULING; updatedAt=now; }
    public void markSchedulePublished(Instant now) {
        if (status != CompetitionStatus.SCHEDULING && status != CompetitionStatus.REGISTRATION_CLOSED
                && status != CompetitionStatus.SCHEDULE_PUBLISHED)
            throw new IllegalStateException("Schedule cannot be published in this state.");
        status=CompetitionStatus.SCHEDULE_PUBLISHED; updatedAt=now;
    }
    public void beginCompetition(Instant now) {
        if (status == CompetitionStatus.SCHEDULE_PUBLISHED) {
            status = CompetitionStatus.IN_PROGRESS;
            updatedAt = now;
        } else if (status != CompetitionStatus.IN_PROGRESS) {
            throw new IllegalStateException("Competition cannot start in this state.");
        }
    }
    public void finishCompetition(Instant now) {
        require(CompetitionStatus.IN_PROGRESS);
        status = CompetitionStatus.FINISHED;
        updatedAt = now;
    }
    private void require(CompetitionStatus expected) {
        if(status!=expected) throw new IllegalStateException("Invalid competition state transition.");
    }
}
