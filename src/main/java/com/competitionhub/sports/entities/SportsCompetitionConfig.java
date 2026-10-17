package com.competitionhub.sports.entities;

import com.competitionhub.sports.dtos.requests.CombatRulesRequest;
import jakarta.persistence.*;
import java.util.*;
import lombok.*;

@Entity
@Table(name="sports_competition_configs")
@Getter
@NoArgsConstructor(access=AccessLevel.PROTECTED)
public class SportsCompetitionConfig {
    @Id @Column(name="competition_id") private UUID competitionId;
    @Column(name="organization_id",nullable=false) private UUID organizationId;
    @Column(name="sport_id",nullable=false) private UUID sportId;
    @Enumerated(EnumType.STRING) @Column(nullable=false,length=40) private CompetitionFormat format;
    @Column(name="match_duration_minutes",nullable=false) private int matchDurationMinutes;
    @Column(name="minimum_rest_minutes",nullable=false) private int minimumRestMinutes;
    @Column(name="win_points",nullable=false) private int winPoints;
    @Column(name="draw_points",nullable=false) private int drawPoints;
    @Column(name="loss_points",nullable=false) private int lossPoints;
    @Column(name="ruleset_name",length=120) private String rulesetName;
    @Enumerated(EnumType.STRING) @Column(name="combat_scoring_system",length=40)
    private CombatScoringSystem combatScoringSystem;
    @Enumerated(EnumType.STRING) @Column(name="combat_draw_resolution",length=40)
    private CombatDrawResolution combatDrawResolution;
    @Column(name="bout_rounds") private Integer boutRounds;
    @Column(name="round_duration_seconds") private Integer roundDurationSeconds;
    @Column(name="break_duration_seconds") private Integer breakDurationSeconds;
    @Column(name="weigh_in_required") private Boolean weighInRequired;
    @Column(name="protective_equipment_required") private Boolean protectiveEquipmentRequired;

    @ElementCollection(fetch=FetchType.EAGER)
    @CollectionTable(name="sports_weight_divisions",joinColumns=@JoinColumn(name="competition_id"))
    @OrderColumn(name="display_order")
    @Column(name="division_name",nullable=false,length=60)
    private List<String> weightDivisions = new ArrayList<>();

    public static SportsCompetitionConfig create(UUID competitionId, UUID organizationId, UUID sportId,
            CompetitionFormat format, int duration, int rest, int win, int draw, int loss,
            CombatRulesRequest combatRules) {
        SportsCompetitionConfig config = new SportsCompetitionConfig();
        config.competitionId=competitionId; config.organizationId=organizationId; config.sportId=sportId;
        config.format=format; config.matchDurationMinutes=duration; config.minimumRestMinutes=rest;
        config.winPoints=win; config.drawPoints=draw; config.lossPoints=loss;
        if (combatRules != null) {
            config.rulesetName=combatRules.rulesetName().trim();
            config.combatScoringSystem=combatRules.scoringSystem();
            config.combatDrawResolution=combatRules.drawResolution();
            config.boutRounds=combatRules.rounds();
            config.roundDurationSeconds=combatRules.roundDurationSeconds();
            config.breakDurationSeconds=combatRules.breakDurationSeconds();
            config.weighInRequired=combatRules.weighInRequired();
            config.protectiveEquipmentRequired=combatRules.protectiveEquipmentRequired();
            config.weightDivisions=new ArrayList<>(combatRules.weightDivisions().stream()
                    .map(String::trim).distinct().toList());
        }
        return config;
    }
}
