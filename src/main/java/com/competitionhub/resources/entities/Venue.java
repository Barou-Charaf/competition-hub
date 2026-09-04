package com.competitionhub.resources.entities;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;
import lombok.AccessLevel; import lombok.Getter; import lombok.NoArgsConstructor;

@Entity @Table(name="venues") @Getter @NoArgsConstructor(access=AccessLevel.PROTECTED)
public class Venue {
 @Id @GeneratedValue(strategy=GenerationType.UUID) private UUID id;
 @Column(name="organization_id",nullable=false) private UUID organizationId;
 @Column(nullable=false,length=180) private String name; @Column(nullable=false,length=300) private String address;
 @Column(nullable=false,length=120) private String city; @Column(precision=9,scale=6)private BigDecimal latitude; @Column(precision=9,scale=6)private BigDecimal longitude;
 @Column(length=2000) private String description; @Column(name="created_at",nullable=false,updatable=false) private Instant createdAt;
 @Column(name="updated_at",nullable=false) private Instant updatedAt; @Version private long version;
 public static Venue create(UUID orgId,String name,String address,String city,BigDecimal lat,BigDecimal lon,String description,Instant now){
  Venue v=new Venue();v.organizationId=orgId;v.name=name.trim();v.address=address.trim();v.city=city.trim();v.latitude=lat;v.longitude=lon;
  v.description=description;v.createdAt=now;v.updatedAt=now;return v;
 }
}
