package com.competitionhub.discovery;

import com.competitionhub.discovery.DiscoveryFeed.Item;
import java.time.*;
import java.util.*;
import java.util.function.Supplier;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

@Service
public class DiscoveryService {
    private static final Logger log = LoggerFactory.getLogger(DiscoveryService.class);
    private static final Duration MAX_AGE = Duration.ofHours(24);
    private final DiscoveryProperties properties;
    private final DiscoveryCache cache;
    private final DiscoveryClient client;
    private final DiscoveryImageRights rights;
    private final ObjectMapper mapper;
    private final Clock clock;

    public DiscoveryService(DiscoveryProperties properties, DiscoveryCache cache, DiscoveryClient client,
                            DiscoveryImageRights rights, ObjectMapper mapper, Clock clock) {
        this.properties = properties; this.cache = cache; this.client = client;
        this.rights = rights; this.mapper = mapper; this.clock = clock;
    }

    // No visitor-triggered upstream requests. A slow/down provider cannot hold up the landing page.
    public DiscoveryFeed sports() {
        return read("sports", "TheSportsDB", properties.allowed(properties.thesportsdb()));
    }

    public DiscoveryFeed news(String language) {
        String locale = List.of("en", "fr", "ar").contains(language) ? language : "en";
        return read("news:" + locale, "GNews", properties.allowed(properties.gnews()));
    }

    private DiscoveryFeed read(String key, String provider, boolean enabled) {
        if (!enabled) return new DiscoveryFeed(provider, "DISABLED", null, List.of());
        DiscoveryCache.Snapshot snapshot;
        try {
            snapshot = cache.read(key).orElse(null);
        } catch (RuntimeException exception) {
            return new DiscoveryFeed(provider, "UNAVAILABLE", null, List.of());
        }
        if (snapshot == null) return new DiscoveryFeed(provider, "PENDING", null, List.of());
        if (snapshot.fetchedAt() == null || snapshot.payload() == null
                || !snapshot.fetchedAt().plus(MAX_AGE).isAfter(clock.instant())) {
            return new DiscoveryFeed(provider, snapshot.failed() || snapshot.fetchedAt() != null ? "UNAVAILABLE" : "PENDING", null, List.of());
        }
        try {
            List<Item> items = Arrays.stream(mapper.readValue(snapshot.payload(), Item[].class))
                    .filter(this::stillRelevant)
                    // Honour rights removals even before cached content expires.
                    .map(item -> new Item(item.id(), item.kind(), item.title(), item.description(), item.sport(),
                            item.league(), item.date(), item.venue(), item.url(), item.source(),
                            item.image() == null ? null : rights.approved(item.image().url())))
                    .toList();
            boolean stale = snapshot.failed() || !snapshot.fetchedAt().plus(properties.interval()).isAfter(clock.instant());
            return new DiscoveryFeed(provider, stale ? "STALE" : items.isEmpty() ? "EMPTY" : "READY", snapshot.fetchedAt(), items);
        } catch (RuntimeException exception) {
            return new DiscoveryFeed(provider, "UNAVAILABLE", null, List.of());
        }
    }

    private boolean stillRelevant(Item item) {
        if (!"EVENT".equals(item.kind())) return true;
        try {
            return item.date().length() == 10 ? !LocalDate.parse(item.date()).isBefore(LocalDate.now(clock))
                    : !Instant.parse(item.date()).isBefore(clock.instant());
        } catch (DateTimeException | NullPointerException exception) { return false; }
    }

    @Scheduled(fixedDelay = 60000, initialDelay = 10000)
    public void refreshDue() {
        if (properties.allowed(properties.thesportsdb())) refresh("sports", client::internationalSports);
        if (properties.allowed(properties.gnews())) {
            for (String language : List.of("en", "fr", "ar")) refresh("news:" + language, () -> client.headlines(language));
        }
    }

    private void refresh(String key, Supplier<List<Item>> fetch) {
        Instant now = clock.instant();
        try {
            if (!cache.claim(key, now)) return;
            try {
                var items = fetch.get();
                Instant fetchedAt = clock.instant();
                cache.save(key, mapper.writeValueAsString(items), fetchedAt, fetchedAt.plus(properties.interval()));
            } catch (RuntimeException exception) {
                Duration backoff = exception instanceof DiscoveryProviderException provider ? provider.retryAfter() : properties.interval();
                cache.failed(key, clock.instant(), clock.instant().plus(backoff));
                log.warn("Discovery feed {} could not refresh; retaining bounded cached content", key);
            }
        } catch (RuntimeException exception) {
            // A failed cache operation must not prevent other feeds from being refreshed.
            log.warn("Discovery cache unavailable for {}", key);
        }
    }
}
