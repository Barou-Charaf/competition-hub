package com.competitionhub.resources.entities;

import jakarta.persistence.*; import java.time.Instant; import java.util.UUID;
import lombok.AccessLevel; import lombok.Getter; import lombok.NoArgsConstructor;
@Entity @Table(name="resources") @Getter @NoArgsConstructor(access=AccessLevel.PROTECTED)
public class Resource {
 @Id @GeneratedValue(strategy=GenerationType.UUID) private UUID id;
 @Column(name="organization_id",nullable=false) private UUID organizationId;
 @Column(name="venue_id",nullable=false) private UUID venueId; @Column(nullable=false,length=180) private String name;
 @Column(nullable=false,length=60) private String type; private Integer capacity;
 @Enumerated(EnumType.STRING) @Column(nullable=false,length=20) private ResourceStatus status;
 @Column(name="created_at",nullable=false,updatable=false) private Instant createdAt;
 @Column(name="updated_at",nullable=false) private Instant updatedAt; @Version private long version;
 public static Resource create(UUID orgId,UUID venueId,String name,String type,Integer capacity,Instant now){
  Resource r=new Resource();r.organizationId=orgId;r.venueId=venueId;r.name=name.trim();r.type=type.trim().toUpperCase();
  r.capacity=capacity;r.status=ResourceStatus.ACTIVE;r.createdAt=now;r.updatedAt=now;return r;
 }
 public void changeStatus(ResourceStatus value,Instant now){status=value;updatedAt=now;}
}
