package com.competitionhub.resources.services;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import com.competitionhub.exceptions.ExternalServiceUnavailableException;
import com.competitionhub.resources.dtos.responses.VenueSuggestionResponse;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class GeoapifyClientTest {

    @Test
    void mapsAutocompleteResultsAndAppliesConfiguredSearchParameters() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        GeoapifyClient client = new GeoapifyClient(
                builder,
                "https://api.geoapify.test",
                "test-api-key",
                "ma");
        server.expect(requestTo(containsString("/v1/geocode/autocomplete")))
                .andExpect(requestTo(containsString("text=Stade")))
                .andExpect(requestTo(containsString("lang=fr")))
                .andExpect(requestTo(containsString("filter=countrycode:ma")))
                .andRespond(withSuccess("""
                        {
                          "results": [{
                            "place_id": "place-1",
                            "name": "Stade Municipal",
                            "formatted": "Stade Municipal, Beni Mellal, Maroc",
                            "address_line1": "Stade Municipal",
                            "city": "Beni Mellal",
                            "lat": 32.3373,
                            "lon": -6.3498
                          }]
                        }
                        """, MediaType.APPLICATION_JSON));

        List<VenueSuggestionResponse> suggestions = client.autocomplete("Stade", "fr");

        assertThat(suggestions).containsExactly(new VenueSuggestionResponse(
                "place-1",
                "Stade Municipal",
                "Stade Municipal, Beni Mellal, Maroc",
                "Beni Mellal",
                new java.math.BigDecimal("32.3373"),
                new java.math.BigDecimal("-6.3498")));
        server.verify();
    }

    @Test
    void reportsUnavailableWhenApiKeyIsMissing() {
        GeoapifyClient client = new GeoapifyClient(
                RestClient.builder(),
                "https://api.geoapify.test",
                "",
                "ma");

        assertThatThrownBy(() -> client.autocomplete("Stade", "fr"))
                .isInstanceOf(ExternalServiceUnavailableException.class)
                .hasMessageContaining("manually");
    }
}
