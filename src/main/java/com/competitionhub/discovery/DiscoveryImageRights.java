package com.competitionhub.discovery;

import com.competitionhub.discovery.DiscoveryFeed.ImageCredit;
import java.io.IOException;
import java.util.Arrays;
import java.util.List;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

@Component
public class DiscoveryImageRights {
    private final List<ImageCredit> images;

    @Autowired
    public DiscoveryImageRights(ObjectMapper mapper,
            @Value("${app.integrations.discovery.image-rights:classpath:discovery-image-rights.json}") Resource resource)
            {
        List<ImageCredit> approved = List.of();
        try (var stream = resource.getInputStream()) {
            approved = Arrays.stream(mapper.readValue(stream, ImageCredit[].class))
                    .filter(java.util.Objects::nonNull).toList();
        } catch (IOException | RuntimeException exception) {
            LoggerFactory.getLogger(DiscoveryImageRights.class)
                    .warn("Discovery image rights unavailable; using local image fallbacks");
        }
        images = approved;
    }

    DiscoveryImageRights(List<ImageCredit> images) { this.images = List.copyOf(images); }

    public ImageCredit approved(String... candidates) {
        // API access is not an image licence. Only exact, reviewed image URLs may be displayed.
        for (String candidate : candidates) {
            String safe = DiscoveryUrls.safe(candidate);
            if (safe == null) continue;
            for (ImageCredit image : images) {
                if (safe.equals(image.url()) && image.creator() != null && !image.creator().isBlank()
                        && image.license() != null && !image.license().isBlank()
                        && DiscoveryUrls.safe(image.sourceUrl()) != null
                        && DiscoveryUrls.safe(image.licenseUrl()) != null) return image;
            }
        }
        return null;
    }
}
