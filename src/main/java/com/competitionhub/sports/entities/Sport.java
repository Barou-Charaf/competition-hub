package com.competitionhub.sports.entities;

import jakarta.persistence.*;
import java.util.UUID;
import lombok.*;

@Entity @Table(name="sports") @Getter @NoArgsConstructor(access=AccessLevel.PROTECTED)
public class Sport {
    @Id private UUID id;
    @Column(nullable=false,unique=true,length=40) private String code;
    @Column(nullable=false,length=100) private String name;
    @Enumerated(EnumType.STRING) @Column(nullable=false,length=20) private SportCategory category;
    @Column(name="default_resource_type",nullable=false,length=60) private String defaultResourceType;
}
