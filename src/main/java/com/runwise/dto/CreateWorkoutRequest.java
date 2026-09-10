package com.runwise.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;

public record CreateWorkoutRequest(
        String name,

        @NotNull(message = "Distance is required")
        @Min(value = 0, message = "Distance must be >= 0")
        Integer distance,

        @NotNull(message = "Moving time is required")
        @Min(value = 0, message = "Moving time must be >= 0")
        Integer movingTime,

        Float averageHeartrate,
        Float maxHeartrate,
        Float totalElevationGain,

        @NotNull(message = "Workout date is required")
        Instant workoutDate,

        String type
) {}