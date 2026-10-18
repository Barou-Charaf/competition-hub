package com.competitionhub.resources.services;

import com.competitionhub.exceptions.ExternalServiceUnavailableException;
import com.competitionhub.resources.dtos.responses.VenueSuggestionResponse;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Stream;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.util.UriBuilder;

@Component
public class GeoapifyClient {

    private static final int RESULT_LIMIT = 6;

    private final RestClient restClient;
    private final String apiKey;
    private final String countryCode;

    public GeoapifyClient(
            RestClient.Builder restClientBuilder,
            @Value("${app.integrations.geoapify.base-url}") String baseUrl,
            @Value("${app.integrations.geoapify.api-key:}") String apiKey,
            @Value("${app.integrations.geoapify.country-code:}") String countryCode) {
        this.restClient = restClientBuilder.baseUrl(baseUrl).build();
        this.apiKey = apiKey;
        this.countryCode = countryCode;
    }

    public List<VenueSuggestionResponse> autocomplete(String query, String language) {
        if (apiKey == null || apiKey.isBlank()) {
            throw unavailable();
        }

        try {
            GeoapifyResponse response = restClient.get()
                    .uri(uriBuilder -> buildUri(uriBuilder, query, language))
                    .retrieve()
                    .body(GeoapifyResponse.class);
            if (response == null || response.results() == null) {
                return List.of();
            }
            return response.results().stream()
                    .filter(result -> result.latitude() != null && result.longitude() != null)
                    .map(this::toSuggestion)
                    .filter(suggestion -> !suggestion.name().isBlank()
                            && !suggestion.formattedAddress().isBlank()
                            && !suggestion.city().isBlank())
                    .toList();
        } catch (RestClientException exception) {
            throw unavailable();
        }
    }

    private java.net.URI buildUri(UriBuilder uriBuilder, String query, String language) {
        uriBuilder.path("/v1/geocode/autocomplete")
                .queryParam("text", query)
                .queryParam("format", "json")
                .queryParam("lang", language)
                .queryParam("limit", RESULT_LIMIT)
                .queryParam("apiKey", apiKey);
        if (countryCode != null && !countryCode.isBlank()) {
            uriBuilder.queryParam("filter", "countrycode:" + countryCode.trim().toLowerCase());
        }
        return uriBuilder.build();
    }

    private VenueSuggestionResponse toSuggestion(GeoapifyResult result) {
        String name = firstNonBlank(result.name(), result.addressLine1(), result.formatted());
        String address = firstNonBlank(result.formatted(), result.addressLine1(), name);
        String city = firstNonBlank(result.city(), result.county(), result.state());
        String id = firstNonBlank(
                result.placeId(),
                result.latitude().toPlainString() + "," + result.longitude().toPlainString());
        return new VenueSuggestionResponse(
                id,
                name,
                address,
                city,
                result.latitude(),
                result.longitude());
    }

    private String firstNonBlank(String... values) {
        return Stream.of(values)
                .filter(value -> value != null && !value.isBlank())
                .findFirst()
                .orElse("");
    }

    private ExternalServiceUnavailableException unavailable() {
        return new ExternalServiceUnavailableException(
                "Place suggestions are temporarily unavailable. Enter the venue details manually.");
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    record GeoapifyResponse(List<GeoapifyResult> results) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    record GeoapifyResult(
            @JsonProperty("place_id") String placeId,
            String name,
            String formatted,
            @JsonProperty("address_line1") String addressLine1,
            String city,
            String county,
            String state,
            @JsonProperty("lat") BigDecimal latitude,
            @JsonProperty("lon") BigDecimal longitude) {
    }
}
