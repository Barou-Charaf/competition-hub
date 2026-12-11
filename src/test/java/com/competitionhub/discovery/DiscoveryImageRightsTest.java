package com.competitionhub.discovery;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.ByteArrayResource;
import tools.jackson.databind.json.JsonMapper;

class DiscoveryImageRightsTest {
    @Test
    void invalidOptionalManifestFailsClosedWithoutStoppingThePlatform() {
        var rights = new DiscoveryImageRights(JsonMapper.builder().build(),
                new ByteArrayResource("invalid json".getBytes(StandardCharsets.UTF_8)));
        assertThat(rights.approved("https://images.example.org/photo.jpg")).isNull();
    }
}
