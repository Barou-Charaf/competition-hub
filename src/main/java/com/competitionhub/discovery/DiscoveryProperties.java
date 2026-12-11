package com.competitionhub.discovery;

import java.time.Duration;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("app.integrations.discovery")
public record DiscoveryProperties(
        boolean publicDeployment, boolean publicUsePermitted,
        Duration refreshInterval, Provider thesportsdb, Provider gnews, List<String> leagueIds) {
    public record Provider(boolean enabled, String apiKey) {}

    public boolean allowed(Provider provider) {
        return provider != null && provider.enabled() && provider.apiKey() != null
                && !provider.apiKey().isBlank() && (!publicDeployment || publicUsePermitted);
    }

    public Duration interval() {
        // Never allow configuration to exceed the free-tier budget via frequent refreshes.
        return refreshInterval == null || refreshInterval.compareTo(Duration.ofHours(6)) < 0
                ? Duration.ofHours(6) : refreshInterval;
    }

    public List<String> leagues() {
        return leagueIds == null ? List.of() : leagueIds.stream().filter(id -> id.matches("[0-9]{1,10}"))
                .distinct().limit(4).toList();
    }
}
