package com.competitionhub.discovery;

import com.competitionhub.discovery.DiscoveryFeed.Item;
import java.net.http.HttpClient;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import tools.jackson.databind.JsonNode;

@Component
public class DiscoveryClient {
    private final RestClient sports;
    private final RestClient news;
    private final DiscoveryProperties properties;
    private final DiscoveryImageRights rights;
    private final Clock clock;

    @Autowired
    public DiscoveryClient(DiscoveryProperties properties, DiscoveryImageRights rights, Clock clock) {
        this(client("https://www.thesportsdb.com/api/v1/json"), client("https://gnews.io/api/v4"),
                properties, rights, clock);
    }

    DiscoveryClient(RestClient sports, RestClient news, DiscoveryProperties properties,
                    DiscoveryImageRights rights, Clock clock) {
        this.sports = sports; this.news = news; this.properties = properties; this.rights = rights; this.clock = clock;
    }

    private static RestClient client(String baseUrl) {
        var http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3))
                .followRedirects(HttpClient.Redirect.NEVER).build();
        var factory = new JdkClientHttpRequestFactory(http);
        factory.setReadTimeout(Duration.ofSeconds(5));
        return RestClient.builder().baseUrl(baseUrl).requestFactory(factory).build();
    }

    public List<Item> internationalSports() {
        List<Item> items = new ArrayList<>();
        for (String id : properties.leagues()) {
            String key = properties.thesportsdb().apiKey();
            JsonNode leagueRoot = get(sports.get().uri("/{key}/lookupleague.php?id={id}", key, id));
            for (JsonNode league : array(leagueRoot, "leagues")) {
                String title = text(league, "strLeague", 180);
                if (title.isBlank()) continue;
                items.add(new Item(id, "LEAGUE", title, text(league, "strCountry", 100),
                        text(league, "strSport", 80), title, null, null,
                        "https://www.thesportsdb.com/league/" + id, "TheSportsDB",
                        rights.approved(raw(league, "strBanner"), raw(league, "strFanart1"), raw(league, "strBadge"))));
            }
            JsonNode events = get(sports.get().uri("/{key}/eventsnextleague.php?id={id}", key, id));
            for (JsonNode event : array(events, "events")) {
                String eventId = text(event, "idEvent", 20);
                String title = text(event, "strEvent", 180);
                String date = eventDate(event);
                if (!eventId.matches("[0-9]+") || title.isBlank() || date == null
                        || "Cancelled".equalsIgnoreCase(raw(event, "strStatus"))
                        || "Match Finished".equalsIgnoreCase(raw(event, "strStatus"))) continue;
                items.add(new Item(eventId, "EVENT", title, "", text(event, "strSport", 80),
                        text(event, "strLeague", 180), date, text(event, "strVenue", 160),
                        "https://www.thesportsdb.com/event/" + eventId, "TheSportsDB",
                        rights.approved(raw(event, "strThumb"), raw(event, "strPoster"))));
            }
        }
        return items.stream().distinct().limit(12).toList();
    }

    public List<Item> headlines(String language) {
        if (!List.of("en", "fr", "ar").contains(language)) throw new IllegalArgumentException("Unsupported language");
        JsonNode response = get(news.get().uri(builder -> builder.path("/top-headlines")
                .queryParam("category", "sports").queryParam("lang", language).queryParam("max", 6)
                .queryParam("apikey", properties.gnews().apiKey()).build()));
        Map<String, Item> items = new LinkedHashMap<>();
        for (JsonNode article : array(response, "articles")) {
            String url = DiscoveryUrls.safe(raw(article, "url"));
            String title = text(article, "title", 200);
            String date = text(article, "publishedAt", 50);
            try {
                Instant published = Instant.parse(date);
                if (published.isAfter(clock.instant()) || published.isBefore(clock.instant().minus(Duration.ofDays(7)))) continue;
            } catch (DateTimeException exception) { continue; }
            if (url == null || title.isBlank()) continue;
            items.putIfAbsent(url, new Item(url, "ARTICLE", title, text(article, "description", 220),
                    "", "", date, "", url, text(article.path("source"), "name", 100),
                    rights.approved(raw(article, "image"))));
        }
        return items.values().stream().limit(6).toList();
    }

    private JsonNode get(RestClient.RequestHeadersSpec<?> request) {
        try {
            JsonNode response = request.retrieve().body(JsonNode.class);
            if (response == null || !response.isObject() || response.has("errors")) throw unavailable();
            return response;
        } catch (RestClientResponseException exception) {
            Duration delay = exception.getStatusCode().value() == 429 ? Duration.ofHours(24) : properties.interval();
            String retry = exception.getResponseHeaders() == null ? null : exception.getResponseHeaders().getFirst("Retry-After");
            if (retry != null) {
                try {
                    Duration requested = retry.matches("[0-9]+") ? Duration.ofSeconds(Long.parseLong(retry))
                            : Duration.between(clock.instant(), ZonedDateTime.parse(retry, DateTimeFormatter.RFC_1123_DATE_TIME).toInstant());
                    if (requested.compareTo(delay) > 0) delay = requested;
                } catch (DateTimeException | ArithmeticException | NumberFormatException ignored) { /* Keep conservative backoff. */ }
            }
            throw new DiscoveryProviderException(delay);
        } catch (RestClientException exception) { throw unavailable(); }
    }

    private DiscoveryProviderException unavailable() { return new DiscoveryProviderException(properties.interval()); }

    private List<JsonNode> array(JsonNode root, String name) {
        JsonNode value = root.path(name);
        if (value.isMissingNode()) throw unavailable();
        if (value.isNull()) return List.of();
        if (!value.isArray()) throw unavailable();
        List<JsonNode> result = new ArrayList<>();
        value.forEach(result::add);
        return result;
    }

    private String eventDate(JsonNode event) {
        String timestamp = raw(event, "strTimestamp");
        if (timestamp != null && !timestamp.isBlank()) {
            try {
                Instant start = OffsetDateTime.parse(timestamp).toInstant();
                return start.isBefore(clock.instant()) ? null : start.toString();
            } catch (DateTimeException ignored) { /* Date-only schedules are valid too. */ }
        }
        try {
            LocalDate date = LocalDate.parse(raw(event, "dateEvent"));
            return date.isBefore(LocalDate.now(clock)) ? null : date.toString();
        } catch (DateTimeException | NullPointerException exception) { return null; }
    }

    private static String raw(JsonNode node, String key) {
        JsonNode value = node.path(key);
        return value.isString() ? value.asText() : null;
    }

    private static String text(JsonNode node, String key, int max) {
        String value = raw(node, key);
        if (value == null) return "";
        value = value.replaceAll("<[^>]*>", "").strip();
        return value.length() > max ? value.substring(0, max - 1) + "…" : value;
    }
}
