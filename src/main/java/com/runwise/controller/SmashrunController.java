package com.runwise.controller;

import com.runwise.service.SmashrunService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/smashrun")
@RequiredArgsConstructor
public class SmashrunController {

    private final SmashrunService smashrunService;

    @PostMapping("/sync")
    public ResponseEntity<SmashrunService.SyncResult> sync(
            @RequestAttribute("userId") UUID userId,
            @RequestParam(defaultValue = "50") int count) {
        return ResponseEntity.ok(smashrunService.syncWorkouts(userId, count));
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        boolean ok = smashrunService.isHealthy();
        return ResponseEntity.ok(Map.of(
                "smashrun_available", ok,
                "status", ok ? "ok" : "unavailable"
        ));
    }
}