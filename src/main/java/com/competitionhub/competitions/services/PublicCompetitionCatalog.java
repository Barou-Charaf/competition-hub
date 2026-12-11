package com.competitionhub.competitions.services;

import com.competitionhub.competitions.dtos.responses.CompetitionResponse;
import com.competitionhub.sports.repositories.SportsCompetitionConfigRepository;
import java.util.List;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PublicCompetitionCatalog {
    private final CompetitionService competitions;
    private final SportsCompetitionConfigRepository configurations;
    public PublicCompetitionCatalog(CompetitionService competitions, SportsCompetitionConfigRepository configurations) {
        this.competitions = competitions; this.configurations = configurations;
    }

    @Transactional(readOnly = true)
    public Page<CompetitionResponse> list(Pageable pageable, String sport) {
        var page = competitions.publicList(pageable, sport);
        if (page.isEmpty()) return page;
        var sports = configurations.findSportSummaries(page.map(CompetitionResponse::id).getContent()).stream()
                .collect(Collectors.toMap(SportsCompetitionConfigRepository.SportSummary::getCompetitionId, Function.identity()));
        return page.map(competition -> {
            var summary = sports.get(competition.id());
            return summary == null ? competition : competition.withSport(summary.getSportCode(), summary.getSportName());
        });
    }

    @Transactional(readOnly = true)
    public CompetitionResponse get(String slug) {
        var competition = competitions.publicBySlug(slug);
        return configurations.findSportSummaries(List.of(competition.id())).stream().findFirst()
                .map(sport -> competition.withSport(sport.getSportCode(), sport.getSportName())).orElse(competition);
    }
}
