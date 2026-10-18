package com.competitionhub.resources.services;

import com.competitionhub.organizations.services.TenantAuthorizationService;
import com.competitionhub.resources.dtos.responses.VenueSuggestionResponse;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class VenueSuggestionService {

    private final TenantAuthorizationService authorization;
    private final GeoapifyClient geoapifyClient;

    public List<VenueSuggestionResponse> autocomplete(
            UUID actorId,
            UUID organizationId,
            String query,
            String language) {
        authorization.requireCompetitionManager(actorId, organizationId);
        return geoapifyClient.autocomplete(query.trim(), language);
    }
}
