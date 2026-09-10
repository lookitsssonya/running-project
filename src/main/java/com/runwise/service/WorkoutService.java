package com.runwise.service;

import com.runwise.dto.CreateWorkoutRequest;
import com.runwise.dto.WorkoutDto;
import com.runwise.entity.User;
import com.runwise.entity.Workout;
import com.runwise.mapper.WorkoutMapper;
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
public class WorkoutService {

    private final WorkoutRepository workoutRepository;
    private final UserRepository userRepository;
    private final WorkoutMapper workoutMapper;

    @Transactional(readOnly = true)
    public List<WorkoutDto> getUserWorkouts(UUID userId) {
        return workoutRepository.findByUserIdOrderByWorkoutDateDesc(userId)
                .stream()
                .map(workoutMapper::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public WorkoutDto getWorkout(UUID workoutId, UUID userId) {
        Workout workout = workoutRepository.findById(workoutId)
                .orElseThrow(() -> new RuntimeException("Workout not found"));

        if (!workout.getUser().getId().equals(userId)) {
            throw new RuntimeException("Access denied");
        }

        return workoutMapper.toDto(workout);
    }

    @Transactional
    public WorkoutDto createWorkout(CreateWorkoutRequest request, UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Integer pace = WorkoutMapper.calculatePace(request.distance(), request.movingTime());

        Workout workout = Workout.builder()
                .user(user)
                .name(request.name())
                .distance(request.distance())
                .movingTime(request.movingTime())
                .averagePace(pace)
                .averageHeartrate(request.averageHeartrate())
                .maxHeartrate(request.maxHeartrate())
                .totalElevationGain(request.totalElevationGain() != null ? request.totalElevationGain() : 0f)
                .workoutDate(request.workoutDate())
                .type(request.type() != null ? request.type() : "easy")
                .source("manual")
                .build();

        Workout saved = workoutRepository.save(workout);
        log.info("Created workout {} for user {}", saved.getId(), userId);

        return workoutMapper.toDto(saved);
    }

    @Transactional
    public void deleteWorkout(UUID workoutId, UUID userId) {
        Workout workout = workoutRepository.findById(workoutId)
                .orElseThrow(() -> new RuntimeException("Workout not found"));

        if (!workout.getUser().getId().equals(userId)) {
            throw new RuntimeException("Access denied");
        }

        workoutRepository.delete(workout);
        log.info("Deleted workout {}", workoutId);
    }
}