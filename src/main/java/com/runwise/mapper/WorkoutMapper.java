package com.runwise.mapper;

import com.runwise.dto.WorkoutDto;
import com.runwise.entity.Workout;
import org.springframework.stereotype.Component;

@Component
public class WorkoutMapper {

    public WorkoutDto toDto(Workout workout) {
        return new WorkoutDto(
                workout.getId(),
                workout.getName(),
                workout.getDistance(),
                workout.getMovingTime(),
                workout.getAveragePace(),
                workout.getAverageHeartrate(),
                workout.getMaxHeartrate(),
                workout.getTotalElevationGain(),
                workout.getWorkoutDate(),
                workout.getType(),
                workout.getSource()
        );
    }

    public static Integer calculatePace(int distanceMeters, int movingTimeSeconds) {
        if (distanceMeters <= 0 || movingTimeSeconds <= 0) return null;
        return Math.round((float) movingTimeSeconds / (distanceMeters / 1000f));
    }
}