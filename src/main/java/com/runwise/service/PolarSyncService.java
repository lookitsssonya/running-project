package com.runwise.service;

import com.runwise.entity.PolarToken;
import com.runwise.entity.User;
import com.runwise.entity.Workout;
import com.runwise.integration.polar.PolarClient;
import com.runwise.integration.polar.PolarExercise;
import com.runwise.repository.PolarTokenRepository;
import com.runwise.repository.UserRepository;
import com.runwise.repository.WorkoutRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class PolarSyncService {

    private final PolarTokenRepository tokenRepository;
    private final PolarClient polarClient;
    private final WorkoutRepository workoutRepository;
    private final UserRepository userRepository;

    @Transactional
    public SyncResult syncWorkouts(UUID userId, int count) {
        PolarToken token = tokenRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Polar not connected"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        polarClient.registerUser(token.getAccessToken(), userId.toString());

        List<PolarExercise> exercises = polarClient.getExercises(token.getAccessToken());
        log.info("Fetched {} exercises from Polar", exercises.size());

        int imported = 0;
        int skipped = 0;

        for (PolarExercise ex : exercises) {
            if (ex.getSport() == null || !ex.getSport().equalsIgnoreCase("RUNNING")) {
                skipped++;
                continue;
            }

            boolean exists = workoutRepository
                    .findByUserIdAndExternalId(userId, ex.getId())
                    .isPresent();

            if (exists) {
                skipped++;
                continue;
            }

            long movingTimeSeconds = 0;
            try {
                movingTimeSeconds = Duration.parse(ex.getDuration()).getSeconds();
            } catch (Exception e) {
                log.warn("Could not parse duration: {}", ex.getDuration());
            }

            int distanceMeters = ex.getDistance() != null ? ex.getDistance().intValue() : 0;
            
            int pace = 0;
            if (distanceMeters > 0) {
                pace = (int) (movingTimeSeconds / (distanceMeters / 1000.0));
            }

            Instant workoutDate = Instant.now();
            if (ex.getStartTime() != null) {
                try {
                    workoutDate = Instant.parse(ex.getStartTime());
                } catch (Exception e) {
                    log.warn("Could not parse date: {}", ex.getStartTime());
                }
            }

            Workout workout = Workout.builder()
                    .user(user)
                    .externalId(ex.getId())
                    .name("Polar Run")
                    .distance(distanceMeters)
                    .movingTime((int) movingTimeSeconds)
                    .averagePace(pace)
                    .workoutDate(workoutDate)
                    .type("easy")
                    .source("polar")
                    .build();

            workoutRepository.save(workout);
            imported++;
        }

        log.info("Polar sync complete: imported={}, skipped={}", imported, skipped);
        return new SyncResult(imported, skipped, exercises.size());
    }

    public record SyncResult(int imported, int skipped, int totalFetched) {}
}