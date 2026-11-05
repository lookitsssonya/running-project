package com.runwise.controller;

import com.runwise.dto.PredictPaceRequest;
import com.runwise.dto.PredictPaceResponse;
import com.runwise.service.PredictionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

import java.util.Map;

@RestController
@RequestMapping("/api/predictions")
@RequiredArgsConstructor
public class PredictionController {

    private final PredictionService predictionService;

    @PostMapping("/pace")
    public ResponseEntity<PredictPaceResponse> predictPace(
            @Valid @RequestBody PredictPaceRequest request,
            @RequestAttribute("userId") UUID userId) {
        return ResponseEntity.ok(predictionService.predictPace(request, userId));
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        boolean ok = predictionService.isMlServiceHealthy();
        return ResponseEntity.ok(Map.of(
                "ml_service_available", ok,
                "status", ok ? "ok" : "unavailable"
        ));
    }
}