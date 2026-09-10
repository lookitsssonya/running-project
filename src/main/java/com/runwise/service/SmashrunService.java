package com.runwise.service;

import com.runwise.entity.User;
import com.runwise.entity.Workout;
import com.runwise.integration.smashrun.SmashrunClient;
import com.runwise.integration.smashrun.SmashrunMapper;
import com.runwise.integration.smashrun.dto.SmashrunActivity;
import com.runwise.repository.UserRepository;
import com.runwise.repository.WorkoutRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class SmashrunService {

    private final SmashrunClient smashrunClient;
    private final SmashrunMapper smashrunMapper;
    private final WorkoutRepository workoutRepository;
    private final UserRepository userRepository;

    @Transactional
    public SyncResult syncWorkouts(UUID userId, int count) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<SmashrunActivity> activities = smashrunClient.getActivities(count, 0);
        log.info("Fetched {} activities from Smashrun for user {}", activities.size(), userId);

        int imported = 0;
        int skipped = 0;

        for (SmashrunActivity activity : activities) {
            Workout workout = smashrunMapper.toWorkout(activity, user);
            if (workout == null) {
                skipped++;
                continue;
            }

            boolean exists = workoutRepository
                    .findByUserIdAndExternalId(userId, workout.getExternalId())
                    .isPresent();

            if (exists) {
                skipped++;
                continue;
            }

            workoutRepository.save(workout);
            imported++;
        }

        log.info("Smashrun sync complete: imported={}, skipped={}", imported, skipped);
        return new SyncResult(imported, skipped, activities.size());
    }

    public boolean isHealthy() {
        return smashrunClient.isHealthy();
    }

    public record SyncResult(int imported, int skipped, int totalFetched) {}
}