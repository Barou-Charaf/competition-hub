package com.competitionhub.discovery;

import java.time.Instant;
import java.util.List;

public record DiscoveryFeed(String provider, String status, Instant updatedAt, List<Item> items) {
    public record ImageCredit(String url, String creator, String sourceUrl, String license,
                              String licenseUrl, String changes) {}
    public record Item(String id, String kind, String title, String description, String sport,
                       String league, String date, String venue, String url, String source,
                       ImageCredit image) {}
}
