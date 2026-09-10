package com.runwise.controller;

import com.runwise.entity.User;
import com.runwise.entity.Workout;
import com.runwise.repository.UserRepository;
import com.runwise.repository.WorkoutRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.Random;
import java.util.UUID;

@RestController
@RequestMapping("/api/mock")
@RequiredArgsConstructor
public class MockController {

    private final WorkoutRepository workoutRepository;
    private final UserRepository userRepository;
    private final Random random = new Random();

    @PostMapping("/generate")
    public ResponseEntity<Map<String, Object>> generate(
            @RequestAttribute("userId") UUID userId,
            @RequestParam(defaultValue = "30") int count) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String[] types = {"easy", "long", "tempo", "interval", "recovery"};
        int created = 0;

        for (int i = 0; i < count; i++) {
            double distanceKm = 5 + random.nextDouble() * 15;
            int pace = 280 + random.nextInt(80);
            int movingTime = (int) (distanceKm * pace);

            Workout w = Workout.builder()
                    .user(user)
                    .externalId("mock-" + UUID.randomUUID())
                    .name("Mock Run " + (i + 1))
                    .distance((int) (distanceKm * 1000))
                    .movingTime(movingTime)
                    .averagePace(pace)
                    .averageHeartrate((float) (120 + random.nextInt(40)))
                    .maxHeartrate((float) (170 + random.nextInt(20)))
                    .totalElevationGain((float) (random.nextDouble() * 200))
                    .workoutDate(Instant.now().minus(i * 2L, ChronoUnit.DAYS))
                    .type(types[random.nextInt(types.length)])
                    .source("mock")
                    .build();

            workoutRepository.save(w);
            created++;
        }

        return ResponseEntity.ok(Map.of("created", created));
    }
}