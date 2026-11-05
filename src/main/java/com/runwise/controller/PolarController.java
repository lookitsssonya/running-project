package com.runwise.controller;

import com.runwise.service.PolarSyncService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/polar")
@RequiredArgsConstructor
public class PolarController {

    private final PolarSyncService polarSyncService;

    @PostMapping("/sync")
    public ResponseEntity<PolarSyncService.SyncResult> sync(
            @RequestAttribute("userId") UUID userId,
            @RequestParam(defaultValue = "50") int count) {
        return ResponseEntity.ok(polarSyncService.syncWorkouts(userId, count));
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(Map.of(
                "polar_available", true,
                "status", "ok"
        ));
    }
}