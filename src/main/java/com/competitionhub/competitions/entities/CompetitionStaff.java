package com.competitionhub.competitions.entities;

import jakarta.persistence.*; import java.time.Instant; import java.util.UUID;
import lombok.AccessLevel; import lombok.Getter; import lombok.NoArgsConstructor;
@Entity @Table(name="competition_staff") @Getter @NoArgsConstructor(access=AccessLevel.PROTECTED)
public class CompetitionStaff {
 @Id @GeneratedValue(strategy=GenerationType.UUID) private UUID id;
 @Column(name="organization_id",nullable=false) private UUID organizationId;
 @Column(name="competition_id",nullable=false) private UUID competitionId; @Column(name="user_id",nullable=false) private UUID userId;
 @Enumerated(EnumType.STRING) @Column(nullable=false,length=30) private CompetitionStaffRole role;
 @Column(nullable=false,length=20) private String status; @Column(name="assigned_at",nullable=false) private Instant assignedAt;
 public static CompetitionStaff assign(UUID orgId,UUID competitionId,UUID userId,CompetitionStaffRole role,Instant now){
  CompetitionStaff s=new CompetitionStaff();s.organizationId=orgId;s.competitionId=competitionId;s.userId=userId;s.role=role;s.status="ACTIVE";s.assignedAt=now;return s;
 }
 public void remove(){status="REMOVED";}
 public void reactivate(Instant now){status="ACTIVE";assignedAt=now;}
}
