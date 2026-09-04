package com.competitionhub.participants.entities;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity @Table(name="competition_participants") @Getter
@NoArgsConstructor(access=AccessLevel.PROTECTED)
public class CompetitionParticipant {
    @Id @GeneratedValue(strategy=GenerationType.UUID) private UUID id;
    @Column(name="competition_id",nullable=false) private UUID competitionId;
    @Enumerated(EnumType.STRING) @Column(nullable=false,length=20) private ParticipantType type;
    @Column(name="display_name",nullable=false,length=180) private String displayName;
    @Enumerated(EnumType.STRING) @Column(nullable=false,length=20) private ParticipantStatus status;
    @Column(name="rejection_reason",length=1000) private String rejectionReason;
    @Column(name="registered_by_user_id") private UUID registeredByUserId;
    @Column(name="guest_contact_name",length=150) private String guestContactName;
    @Column(name="guest_contact_email",columnDefinition="citext",length=320) private String guestContactEmail;
    @Column(name="guest_email_verified",nullable=false) private boolean guestEmailVerified;
    @Column(name="declared_team_size",nullable=false) private int declaredTeamSize;
    @Column(name="registered_at",nullable=false,updatable=false) private Instant registeredAt;
    @Column(name="updated_at",nullable=false) private Instant updatedAt;
    @Version @Column(nullable=false) private long version;
    public static CompetitionParticipant register(UUID competitionId, ParticipantType type,
            String displayName, UUID userId, Instant now) {
        CompetitionParticipant value=new CompetitionParticipant(); value.competitionId=competitionId;
        value.type=type; value.displayName=displayName.trim(); value.registeredByUserId=userId;
        value.status=ParticipantStatus.PENDING; value.declaredTeamSize=1; value.registeredAt=now; value.updatedAt=now; return value;
    }
    public static CompetitionParticipant registerGuest(UUID competitionId, ParticipantType type,
            String displayName, String contactName, String contactEmail, int teamSize, Instant now) {
        CompetitionParticipant value=new CompetitionParticipant(); value.competitionId=competitionId;
        value.type=type; value.displayName=displayName.trim(); value.guestContactName=contactName.trim();
        value.guestContactEmail=contactEmail; value.declaredTeamSize=teamSize; value.status=ParticipantStatus.PENDING;
        value.registeredAt=now; value.updatedAt=now; return value;
    }
    public void verifyGuestEmail(Instant now){guestEmailVerified=true;updatedAt=now;}
    public void approve(Instant now){ requirePending(); if(registeredByUserId==null&&!guestEmailVerified)throw new IllegalStateException("Guest email is not verified."); status=ParticipantStatus.APPROVED; updatedAt=now; }
    public void reject(String reason, Instant now){ requirePending(); status=ParticipantStatus.REJECTED; rejectionReason=reason.trim(); updatedAt=now; }
    public void withdraw(UUID actorId, Instant now){
        if(!java.util.Objects.equals(registeredByUserId,actorId) || status==ParticipantStatus.WITHDRAWN) throw new IllegalStateException("Cannot withdraw participant.");
        status=ParticipantStatus.WITHDRAWN; updatedAt=now;
    }
    private void requirePending(){ if(status!=ParticipantStatus.PENDING) throw new IllegalStateException("Participant is not pending."); }
}
