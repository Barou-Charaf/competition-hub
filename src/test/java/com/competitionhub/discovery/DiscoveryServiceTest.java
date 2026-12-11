package com.competitionhub.discovery;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.time.*;
import java.util.*;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class DiscoveryServiceTest {
    private final Instant now = Instant.parse("2026-12-11T12:00:00Z");
    private final DiscoveryCache cache = mock(DiscoveryCache.class);
    private final DiscoveryClient client = mock(DiscoveryClient.class);
    private final JsonMapper mapper = JsonMapper.builder().build();
    private final DiscoveryImageRights rights = new DiscoveryImageRights(List.of());
    private final DiscoveryProperties.Provider enabled = new DiscoveryProperties.Provider(true, "secret");
    private final DiscoveryProperties.Provider disabled = new DiscoveryProperties.Provider(false, "");

    private DiscoveryService service(boolean publicDeployment, boolean permitted) {
        var properties = new DiscoveryProperties(publicDeployment, permitted, Duration.ofMinutes(1), enabled, disabled, List.of("4328"));
        return new DiscoveryService(properties, cache, client, rights, mapper, Clock.fixed(now, ZoneOffset.UTC));
    }

    @Test
    void publicUseRequiresExplicitRightsAndMissingKeysNeverCallProvider() {
        var service = service(true, false);
        assertThat(service.sports().status()).isEqualTo("DISABLED");
        service.refreshDue();
        assertThat(service.news("en").status()).isEqualTo("DISABLED");
        verifyNoInteractions(cache, client);
        assertThat(new DiscoveryProperties(false, false, null, null, null, null)
                .allowed(new DiscoveryProperties.Provider(true, ""))).isFalse();
    }

    @Test
    void visitorsOnlyReadCacheAndExpiredEventsAndUnapprovedImagesAreRemoved() {
        var image = new DiscoveryFeed.ImageCredit("https://images.test/revoked.jpg", "Artist", "https://source.test/", "CC BY", "https://license.test/", "");
        var league = new DiscoveryFeed.Item("1", "LEAGUE", "League", "", "Soccer", "League", null, "", "https://source.test/league", "TheSportsDB", image);
        var event = new DiscoveryFeed.Item("2", "EVENT", "Old", "", "Soccer", "League", "2026-12-11T08:00:00Z", "", "https://source.test/event", "TheSportsDB", null);
        when(cache.read("sports")).thenReturn(Optional.of(new DiscoveryCache.Snapshot(mapper.writeValueAsString(List.of(league, event)), now.minusSeconds(3600), false)));
        var feed = service(false, false).sports();
        assertThat(feed.status()).isEqualTo("READY");
        assertThat(feed.items()).hasSize(1);
        assertThat(feed.items().get(0).image()).isNull();
        verifyNoInteractions(client);
    }

    @Test
    void brokenCacheReturnsAnUnavailableFeedWithoutCallingProviders() {
        when(cache.read("sports")).thenThrow(new IllegalStateException("offline"));
        assertThat(service(false, false).sports().status()).isEqualTo("UNAVAILABLE");
        verifyNoInteractions(client);
    }

    @Test
    void failureUsesStaleCacheButNeverServesContentOlderThan24Hours() {
        var service = service(false, false);
        when(cache.read("sports")).thenReturn(Optional.of(new DiscoveryCache.Snapshot("[]", now.minusSeconds(3600), true)));
        assertThat(service.sports().status()).isEqualTo("STALE");
        when(cache.read("sports")).thenReturn(Optional.of(new DiscoveryCache.Snapshot("[]", now.minus(Duration.ofHours(25)), true)));
        assertThat(service.sports().status()).isEqualTo("UNAVAILABLE");
        assertThat(service.sports().items()).isEmpty();
    }

    @Test
    void scheduledRefreshRequiresLeaseAndMinimumSixHourBudgetEvenOnFailure() {
        var service = service(false, false);
        when(cache.claim("sports", now)).thenReturn(true, false);
        when(client.internationalSports()).thenThrow(new DiscoveryProviderException(Duration.ofHours(24)));
        service.refreshDue();
        service.refreshDue();
        verify(client, times(1)).internationalSports();
        verify(cache).failed("sports", now, now.plus(Duration.ofHours(24)));
        verify(cache, never()).save(anyString(), anyString(), any(), any());
        var properties = new DiscoveryProperties(false, false, Duration.ofSeconds(1), enabled, enabled, List.of("1", "2", "3", "4", "5", "invalid"));
        assertThat(properties.interval()).isEqualTo(Duration.ofHours(6));
        assertThat(properties.leagues()).containsExactly("1", "2", "3", "4");
    }

    @Test
    void successfulEmptyResponseReplacesOldCacheAndInvalidLanguagesCannotCreateExtraKeys() {
        var service = service(false, false);
        when(cache.claim("sports", now)).thenReturn(true);
        when(client.internationalSports()).thenReturn(List.of());
        service.refreshDue();
        verify(cache).save("sports", "[]", now, now.plus(Duration.ofHours(6)));
        assertThat(service.news("anything").status()).isEqualTo("DISABLED");
    }
}
