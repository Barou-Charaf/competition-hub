package com.competitionhub.competitions.entities;
import com.competitionhub.resources.entities.AvailabilityType;
import jakarta.persistence.*; import java.time.Instant; import java.util.UUID;
import lombok.AccessLevel; import lombok.Getter; import lombok.NoArgsConstructor;
@Entity @Table(name="competition_staff_availabilities") @Getter @NoArgsConstructor(access=AccessLevel.PROTECTED)
public class CompetitionStaffAvailability {
 @Id @GeneratedValue(strategy=GenerationType.UUID) private UUID id;
 @Column(name="organization_id",nullable=false) private UUID organizationId;
 @Column(name="competition_staff_id",nullable=false) private UUID competitionStaffId;
 @Column(name="start_at",nullable=false) private Instant startAt;@Column(name="end_at",nullable=false) private Instant endAt;
 @Enumerated(EnumType.STRING) @Column(name="availability_type",nullable=false,length=20) private AvailabilityType availabilityType;
 public static CompetitionStaffAvailability create(UUID orgId,UUID staffId,Instant start,Instant end,AvailabilityType type){
  if(!end.isAfter(start))throw new IllegalArgumentException("Availability end must be after start.");
  CompetitionStaffAvailability a=new CompetitionStaffAvailability();a.organizationId=orgId;a.competitionStaffId=staffId;a.startAt=start;a.endAt=end;a.availabilityType=type;return a;
 }
}
