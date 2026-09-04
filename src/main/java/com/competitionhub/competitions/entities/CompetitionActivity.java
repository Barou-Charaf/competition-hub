package com.competitionhub.competitions.entities;
import jakarta.persistence.*; import java.time.Instant; import java.util.UUID;
import lombok.AccessLevel; import lombok.Getter; import lombok.NoArgsConstructor;
@Entity @Table(name="competition_activities") @Getter @NoArgsConstructor(access=AccessLevel.PROTECTED)
public class CompetitionActivity {
 @Id @GeneratedValue(strategy=GenerationType.UUID) private UUID id;
 @Column(name="organization_id",nullable=false) private UUID organizationId;@Column(name="competition_id",nullable=false) private UUID competitionId;
 @Column(name="stage_id") private UUID stageId;@Enumerated(EnumType.STRING) @Column(nullable=false,length=40) private ActivityType type;@Column(name="required_resource_type",length=60)private String requiredResourceType;
 @Column(name="duration_minutes",nullable=false) private int durationMinutes;@Enumerated(EnumType.STRING) @Column(nullable=false,length=30) private ActivityStatus status;
 @Column(name="scheduled_start") private Instant scheduledStart;@Column(name="scheduled_end") private Instant scheduledEnd;
 @Column(name="assigned_resource_id") private UUID assignedResourceId;@Column(name="sequence_number",nullable=false) private int sequence;
 @Version private long version;
 public static CompetitionActivity create(UUID orgId,UUID compId,UUID stageId,ActivityType type,String requiredResourceType,int duration,int sequence){
  if(duration<1||sequence<1)throw new IllegalArgumentException("Invalid activity values.");
  CompetitionActivity a=new CompetitionActivity();a.organizationId=orgId;a.competitionId=compId;a.stageId=stageId;a.type=type;a.requiredResourceType=requiredResourceType==null?null:requiredResourceType.trim().toUpperCase();a.durationMinutes=duration;a.sequence=sequence;a.status=ActivityStatus.UNSCHEDULED;return a;
 }
 public void schedule(Instant start,UUID resourceId){scheduledStart=start;scheduledEnd=start.plusSeconds(durationMinutes*60L);assignedResourceId=resourceId;status=ActivityStatus.SCHEDULED;}
 public void clearSchedule(){scheduledStart=null;scheduledEnd=null;assignedResourceId=null;status=ActivityStatus.UNSCHEDULED;}
 public void start(){if(status!=ActivityStatus.SCHEDULED)throw new IllegalStateException("Activity is not scheduled.");status=ActivityStatus.IN_PROGRESS;}
 public void finish(){if(status!=ActivityStatus.IN_PROGRESS)throw new IllegalStateException("Activity is not in progress.");status=ActivityStatus.FINISHED;}
}
