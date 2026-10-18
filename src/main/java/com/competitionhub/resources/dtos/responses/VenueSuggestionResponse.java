package com.competitionhub.resources.dtos.responses;

import java.math.BigDecimal;

public record VenueSuggestionResponse(
        String id,
        String name,
        String formattedAddress,
        String city,
        BigDecimal latitude,
        BigDecimal longitude) {
}
