package com.competitionhub.competitions.controllers;

import com.competitionhub.competitions.dtos.responses.CompetitionResponse;
import com.competitionhub.competitions.services.PublicCompetitionCatalog;
import org.springframework.web.bind.annotation.RequestParam;
import com.competitionhub.scheduling.dtos.responses.ScheduleResponse;
import com.competitionhub.scheduling.services.SchedulingApplicationService;
import com.competitionhub.sports.dtos.responses.StandingResponse;
import com.competitionhub.sports.dtos.responses.MatchResponse;
import com.competitionhub.sports.services.SportsService;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/competitions")
@RequiredArgsConstructor
public class PublicCompetitionController {
    private final PublicCompetitionCatalog catalog;
    private final SchedulingApplicationService schedules;
    private final SportsService sports;

    @GetMapping
    public Page<CompetitionResponse> list(@PageableDefault Pageable pageable, @RequestParam(required = false) String sport) {
        return catalog.list(pageable, sport);
    }

    @GetMapping("/{slug}")
    public CompetitionResponse get(@PathVariable String slug) {
        return catalog.get(slug);
    }

    @GetMapping("/{id}/schedule")
    public ScheduleResponse schedule(@PathVariable UUID id) {
        return schedules.publicCurrent(id);
    }

    @GetMapping("/{id}/standings")
    public List<StandingResponse> standings(@PathVariable UUID id) {
        return sports.publicStandings(id);
    }

    @GetMapping("/{id}/matches")
    public List<MatchResponse> matches(@PathVariable UUID id) {
        return sports.publicMatches(id);
    }
}
