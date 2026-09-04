package com.competitionhub.competitions.entities;
import jakarta.persistence.*; import java.time.Instant; import java.util.UUID;
import lombok.AccessLevel; import lombok.Getter; import lombok.NoArgsConstructor;
@Entity @Table(name="competition_stages") @Getter @NoArgsConstructor(access=AccessLevel.PROTECTED)
public class CompetitionStage {
 @Id @GeneratedValue(strategy=GenerationType.UUID) private UUID id;
 @Column(name="organization_id",nullable=false) private UUID organizationId;@Column(name="competition_id",nullable=false) private UUID competitionId;
 @Column(nullable=false,length=180) private String name;@Column(name="stage_type",nullable=false,length=50) private String stageType;
 @Column(name="sequence_number",nullable=false) private int sequence;@Column(name="start_at") private Instant startAt;@Column(name="end_at") private Instant endAt;
 @Enumerated(EnumType.STRING) @Column(nullable=false,length=20) private StageStatus status;
 public static CompetitionStage create(UUID orgId,UUID compId,String name,String type,int sequence,Instant start,Instant end){
  if(sequence<1||(start!=null&&end!=null&&!end.isAfter(start)))throw new IllegalArgumentException("Invalid stage values.");
  CompetitionStage s=new CompetitionStage();s.organizationId=orgId;s.competitionId=compId;s.name=name.trim();s.stageType=type.trim().toUpperCase();s.sequence=sequence;s.startAt=start;s.endAt=end;s.status=StageStatus.PLANNED;return s;
 }
}
