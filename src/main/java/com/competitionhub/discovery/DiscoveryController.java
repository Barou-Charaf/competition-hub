package com.competitionhub.discovery;

import java.time.Duration;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public/discovery")
public class DiscoveryController {
    private final DiscoveryService service;
    public DiscoveryController(DiscoveryService service) { this.service = service; }

    @GetMapping("/sports")
    public ResponseEntity<DiscoveryFeed> sports() { return response(service.sports()); }

    @GetMapping("/news")
    public ResponseEntity<DiscoveryFeed> news(@RequestParam(defaultValue = "en") String language) {
        return response(service.news(language));
    }

    private ResponseEntity<DiscoveryFeed> response(DiscoveryFeed feed) {
        return ResponseEntity.ok().cacheControl(CacheControl.maxAge(Duration.ofMinutes(5)).cachePublic()).body(feed);
    }
}
