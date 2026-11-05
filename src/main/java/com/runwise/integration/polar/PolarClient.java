package com.runwise.integration.polar;

import lombok.extern.slf4j.Slf4j;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.time.Duration;
import java.util.List;

@Component
@Slf4j
public class PolarClient {

    private final WebClient webClient;

    public PolarClient() {
        this.webClient = WebClient.builder()
                .baseUrl("https://www.polaraccesslink.com")
                .build();
    }

    public void registerUser(String accessToken, String memberId) {
        try {
            webClient.post()
                    .uri("/v3/users")
                    .header("Authorization", "Bearer " + accessToken)
                    .header("Content-Type", "application/json")
                    .bodyValue("{\"member-id\":\"" + memberId + "\"}")
                    .retrieve()
                    .bodyToMono(String.class)
                    .timeout(Duration.ofSeconds(10))
                    .block();
            log.info("Polar user registered: {}", memberId);
        } catch (WebClientResponseException.Conflict e) {
            log.info("Polar user already registered: {}", memberId);
        } catch (Exception e) {
            log.error("Failed to register Polar user", e);
        }
    }

    public List<PolarExercise> getExercises(String accessToken) {
        try {
            return webClient.get()
                    .uri("/v3/exercises")
                    .header("Authorization", "Bearer " + accessToken)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<List<PolarExercise>>() {})
                    .timeout(Duration.ofSeconds(10))
                    .block();
        } catch (Exception e) {
            log.error("Failed to fetch Polar exercises", e);
            return List.of();
        }
    }
}