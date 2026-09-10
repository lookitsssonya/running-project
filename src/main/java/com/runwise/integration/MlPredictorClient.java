package com.runwise.integration;

import com.runwise.dto.PredictPaceRequest;
import com.runwise.dto.PredictPaceResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.time.Duration;
import java.util.Map;

@Component
@Slf4j
public class MlPredictorClient {

    private final WebClient webClient;

    public MlPredictorClient(@Value("${ml.predictor-url}") String baseUrl) {
        this.webClient = WebClient.builder()
                .baseUrl(baseUrl)
                .build();
    }

    public PredictPaceResponse predictPace(PredictPaceRequest request) {
        try {
            Map response = webClient.post()
                    .uri("/predict")
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .timeout(Duration.ofSeconds(10))
                    .block();

            if (response == null) {
                throw new RuntimeException("Empty response from ML service");
            }

            Number paceSec = (Number) response.get("predicted_pace_seconds");
            String paceFmt = (String) response.get("predicted_pace_formatted");

            return new PredictPaceResponse(paceSec.doubleValue(), paceFmt);
        } catch (WebClientResponseException e) {
            log.error("ML service error: {} {}", e.getStatusCode(), e.getResponseBodyAsString());
            throw new RuntimeException("ML service failed: " + e.getStatusText());
        } catch (Exception e) {
            log.error("ML service connection error", e);
            throw new RuntimeException("ML service unavailable: " + e.getMessage());
        }
    }

    public boolean isHealthy() {
        try {
            Map response = webClient.get()
                    .uri("/health")
                    .retrieve()
                    .bodyToMono(Map.class)
                    .timeout(Duration.ofSeconds(3))
                    .block();
            return response != null && "ok".equals(response.get("status"));
        } catch (Exception e) {
            return false;
        }
    }
}