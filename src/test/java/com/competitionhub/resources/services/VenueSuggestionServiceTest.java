package com.competitionhub.resources.services;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.competitionhub.organizations.services.TenantAuthorizationService;
import com.competitionhub.resources.dtos.responses.VenueSuggestionResponse;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class VenueSuggestionServiceTest {

    private static final UUID ACTOR_ID = UUID.fromString("11111111-1111-4111-8111-111111111111");
    private static final UUID ORGANIZATION_ID = UUID.fromString("22222222-2222-4222-8222-222222222222");

    @Mock
    private TenantAuthorizationService authorization;

    @Mock
    private GeoapifyClient geoapifyClient;

    @InjectMocks
    private VenueSuggestionService service;

    @Test
    void authorizesCompetitionManagerBeforeSearching() {
        VenueSuggestionResponse suggestion = new VenueSuggestionResponse(
                "place-1",
                "Stade Municipal",
                "Stade Municipal, Beni Mellal, Maroc",
                "Beni Mellal",
                new BigDecimal("32.3373"),
                new BigDecimal("-6.3498"));
        when(geoapifyClient.autocomplete("Stade", "fr")).thenReturn(List.of(suggestion));

        List<VenueSuggestionResponse> result = service.autocomplete(
                ACTOR_ID,
                ORGANIZATION_ID,
                "  Stade  ",
                "fr");

        verify(authorization).requireCompetitionManager(ACTOR_ID, ORGANIZATION_ID);
        assertThat(result).containsExactly(suggestion);
    }
}
