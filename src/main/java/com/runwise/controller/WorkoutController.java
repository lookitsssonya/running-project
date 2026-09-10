package com.runwise.controller;

import com.runwise.dto.CreateWorkoutRequest;
import com.runwise.dto.WorkoutDto;
import com.runwise.service.WorkoutService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/workouts")
@RequiredArgsConstructor
public class WorkoutController {

    private final WorkoutService workoutService;

    @GetMapping
    public ResponseEntity<List<WorkoutDto>> getWorkouts(@RequestAttribute("userId") UUID userId) {
        return ResponseEntity.ok(workoutService.getUserWorkouts(userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<WorkoutDto> getWorkout(
            @PathVariable UUID id,
            @RequestAttribute("userId") UUID userId) {
        return ResponseEntity.ok(workoutService.getWorkout(id, userId));
    }

    @PostMapping
    public ResponseEntity<WorkoutDto> createWorkout(
            @Valid @RequestBody CreateWorkoutRequest request,
            @RequestAttribute("userId") UUID userId) {
        WorkoutDto created = workoutService.createWorkout(request, userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteWorkout(
            @PathVariable UUID id,
            @RequestAttribute("userId") UUID userId) {
        workoutService.deleteWorkout(id, userId);
        return ResponseEntity.noContent().build();
    }
}