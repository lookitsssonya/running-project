package com.runwise.dto;

import java.time.Instant;
import java.util.UUID;

public record WorkoutDto(
        UUID id,
        String name,
        Integer distance,
        Integer movingTime,
        Integer averagePace,
        Float averageHeartrate,
        Float maxHeartrate,
        Float totalElevationGain,
        Instant workoutDate,
        String type,
        String source
) {}