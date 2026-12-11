package com.competitionhub.discovery;

import static org.assertj.core.api.Assertions.*;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

import java.time.*;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class DiscoveryClientTest {
    private final Clock clock = Clock.fixed(Instant.parse("2026-12-11T12:00:00Z"), ZoneOffset.UTC);
    private final DiscoveryProperties properties = new DiscoveryProperties(false, false, Duration.ofHours(6),
            new DiscoveryProperties.Provider(true, "sports-secret"), new DiscoveryProperties.Provider(true, "news-secret"), List.of("4328"));

    @Test
    void newsUsesSportsCategoryLanguageAndFreeLimitAndDropsInvalidOrDuplicateArticles() {
        var builder = RestClient.builder().baseUrl("https://gnews.test");
        var server = MockRestServiceServer.bindTo(builder).build();
        var client = new DiscoveryClient(RestClient.create(), builder.build(), properties, new DiscoveryImageRights(List.of()), clock);
        server.expect(requestTo(containsString("category=sports&lang=fr&max=6&apikey=news-secret")))
                .andRespond(withSuccess("""
                        {"articles":[
                          {"title":"Final starts soon","description":"<b>A sporting story</b>","url":"https://publisher.test/sport","image":"https://images.test/unlicensed.jpg","publishedAt":"2026-12-10T12:00:00Z","source":{"name":"Publisher"}},
                          {"title":"Duplicate","url":"https://publisher.test/sport","publishedAt":"2026-12-10T12:00:00Z"},
                          {"title":"Unsafe","url":"javascript:alert(1)","publishedAt":"2026-12-10T12:00:00Z"},
                          {"title":"Old","url":"https://publisher.test/old","publishedAt":"2026-10-10T12:00:00Z"},
                          {"title":"Future","url":"https://publisher.test/future","publishedAt":"2027-01-10T12:00:00Z"},
                          {"title":"Bad date","url":"https://publisher.test/bad","publishedAt":"not-a-date"}
                        ]}
                        """, MediaType.APPLICATION_JSON));
        var result = client.headlines("fr");
        assertThat(result).hasSize(1);
        assertThat(result.get(0).description()).isEqualTo("A sporting story");
        assertThat(result.get(0).image()).isNull();
        assertThat(result.toString()).doesNotContain("news-secret");
        server.verify();
    }

    @Test
    void sportsMapsLeaguesAndOnlyUpcomingEventsWithApprovedArtwork() {
        var builder = RestClient.builder().baseUrl("https://sports.test");
        var server = MockRestServiceServer.bindTo(builder).build();
        var image = new DiscoveryFeed.ImageCredit("https://images.test/banner.jpg", "Artist", "https://source.test/photo", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/", "Unmodified");
        var client = new DiscoveryClient(builder.build(), RestClient.create(), properties, new DiscoveryImageRights(List.of(image)), clock);
        server.expect(requestTo("https://sports.test/sports-secret/lookupleague.php?id=4328")).andRespond(withSuccess("""
                {"leagues":[{"strLeague":"League","strSport":"Soccer","strCountry":"England","strBanner":"https://images.test/banner.jpg"}]}
                """, MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://sports.test/sports-secret/eventsnextleague.php?id=4328")).andRespond(withSuccess("""
                {"events":[
                  {"idEvent":"123","strEvent":"Next game","strSport":"Soccer","dateEvent":"2026-12-12","strTimestamp":"2026-12-12T16:00:00+00:00"},
                  {"idEvent":"124","strEvent":"Past game","dateEvent":"2026-12-10"},
                  {"idEvent":"125","strEvent":"Past today","dateEvent":"2026-12-11","strTimestamp":"2026-12-11T09:00:00+00:00"},
                  {"idEvent":"126","strEvent":"Cancelled game","dateEvent":"2026-12-15","strStatus":"Cancelled"}
                ]}
                """, MediaType.APPLICATION_JSON));
        var result = client.internationalSports();
        assertThat(result).hasSize(2);
        assertThat(result.get(0).image()).isEqualTo(image);
        assertThat(result.get(1).url()).isEqualTo("https://www.thesportsdb.com/event/123");
        assertThat(result.get(1).date()).isEqualTo("2026-12-12T16:00:00Z");
        server.verify();
    }

    @Test
    void rateLimitRespectsRetryAfterAndDoesNotExposeCredentials() {
        var builder = RestClient.builder().baseUrl("https://gnews.test");
        var server = MockRestServiceServer.bindTo(builder).build();
        var client = new DiscoveryClient(RestClient.create(), builder.build(), properties, new DiscoveryImageRights(List.of()), clock);
        server.expect(requestTo(containsString("apikey=news-secret")))
                .andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS).header("Retry-After", "172800"));
        assertThatThrownBy(() -> client.headlines("en")).isInstanceOfSatisfying(DiscoveryProviderException.class, error -> {
            assertThat(error.retryAfter()).isEqualTo(Duration.ofDays(2));
            assertThat(error.getCause()).isNull();
            assertThat(error.getMessage()).doesNotContain("news-secret", "gnews.test");
        });
    }

    @Test
    void distinguishesEmptyFeedsFromMalformedResponses() {
        var builder = RestClient.builder().baseUrl("https://gnews.test");
        var server = MockRestServiceServer.bindTo(builder).build();
        var client = new DiscoveryClient(RestClient.create(), builder.build(), properties, new DiscoveryImageRights(List.of()), clock);
        server.expect(requestTo(containsString("/top-headlines"))).andRespond(withSuccess("{\"articles\":[]}", MediaType.APPLICATION_JSON));
        server.expect(requestTo(containsString("/top-headlines"))).andRespond(withSuccess("{\"error\":\"invalid key\"}", MediaType.APPLICATION_JSON));
        assertThat(client.headlines("ar")).isEmpty();
        assertThatThrownBy(() -> client.headlines("ar")).isInstanceOf(DiscoveryProviderException.class);
    }
}
