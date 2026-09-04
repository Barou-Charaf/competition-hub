package com.competitionhub.resources.entities;

import jakarta.persistence.*; import java.time.Instant; import java.util.UUID;
import lombok.AccessLevel; import lombok.Getter; import lombok.NoArgsConstructor;
@Entity @Table(name="resource_availabilities") @Getter @NoArgsConstructor(access=AccessLevel.PROTECTED)
public class ResourceAvailability {
 @Id @GeneratedValue(strategy=GenerationType.UUID) private UUID id;
 @Column(name="organization_id",nullable=false) private UUID organizationId;
 @Column(name="resource_id",nullable=false) private UUID resourceId;
 @Column(name="start_at",nullable=false) private Instant startAt; @Column(name="end_at",nullable=false) private Instant endAt;
 @Enumerated(EnumType.STRING) @Column(name="availability_type",nullable=false,length=20) private AvailabilityType availabilityType;
 @Column(length=500) private String reason;
 public static ResourceAvailability create(UUID orgId,UUID resourceId,Instant start,Instant end,AvailabilityType type,String reason){
  if(!end.isAfter(start))throw new IllegalArgumentException("Availability end must be after start.");
  ResourceAvailability a=new ResourceAvailability();a.organizationId=orgId;a.resourceId=resourceId;a.startAt=start;a.endAt=end;a.availabilityType=type;a.reason=reason;return a;
 }
}
