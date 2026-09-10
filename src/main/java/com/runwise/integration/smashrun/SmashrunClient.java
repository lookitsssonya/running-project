package com.runwise.integration.smashrun;

import com.runwise.integration.smashrun.dto.SmashrunActivity;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.time.Duration;
import java.util.List;

@Component
@Slf4j
public class SmashrunClient {

    private final WebClient webClient;
    private final String accessToken;

    public SmashrunClient(
            @Value("${smashrun.base-url}") String baseUrl,
            @Value("${smashrun.access-token}") String accessToken) {
        this.accessToken = accessToken;
        this.webClient = WebClient.builder()
                .baseUrl(baseUrl)
                .build();

        if (accessToken == null || accessToken.isBlank()) {
            log.warn("Smashrun access token is EMPTY — .env not loaded or variable not set");
        } else {
            log.info("Smashrun client initialized. Token length: {}, prefix: {}...",
                    accessToken.length(),
                    accessToken.substring(0, Math.min(20, accessToken.length())));
        }
    }

    public List<SmashrunActivity> getActivities(int count, int offset) {
        if (accessToken == null || accessToken.isBlank()) {
            throw new RuntimeException("Smashrun token not configured");
        }

        try {
            List<SmashrunActivity> result = webClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/my/activities/search")
                            .queryParam("count", count)
                            .queryParam("offset", offset)
                            .build())
                    .header("Authorization", "Bearer " + accessToken)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<List<SmashrunActivity>>() {})
                    .timeout(Duration.ofSeconds(30))
                    .block();

            log.info("Smashrun returned {} activities", result != null ? result.size() : 0);
            return result != null ? result : List.of();

        } catch (WebClientResponseException e) {
            log.error("Smashrun API error: {} {}", e.getStatusCode(), e.getResponseBodyAsString());
            throw new RuntimeException("Smashrun API failed: " + e.getStatusText());
        } catch (Exception e) {
            log.error("Smashrun connection error", e);
            throw new RuntimeException("Smashrun unavailable: " + e.getMessage());
        }
    }

    public boolean isHealthy() {
        if (accessToken == null || accessToken.isBlank()) {
            return false;
        }
        try {
            getActivities(1, 0);
            return true;
        } catch (Exception e) {
            log.warn("Smashrun health check failed: {}", e.getMessage());
            return false;
        }
    }
}