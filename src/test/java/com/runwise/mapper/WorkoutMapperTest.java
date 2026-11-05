package com.runwise.mapper;

import com.runwise.dto.WorkoutDto;
import com.runwise.entity.Workout;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class WorkoutMapperTest {

    private final WorkoutMapper mapper = new WorkoutMapper();

    @Test
    void toDto_ShouldMapAllFields() {
        UUID id = UUID.randomUUID();
        Instant date = Instant.now();
        Workout workout = Workout.builder()
                .id(id)
                .name("Test Run")
                .distance(5000)
                .movingTime(1800)
                .averagePace(360)
                .averageHeartrate(150f)
                .maxHeartrate(180f)
                .totalElevationGain(20f)
                .workoutDate(date)
                .type("easy")
                .source("polar")
                .build();

        WorkoutDto dto = mapper.toDto(workout);

        assertEquals(id, dto.id());
        assertEquals("Test Run", dto.name());
        assertEquals(5000, dto.distance());
        assertEquals(1800, dto.movingTime());
        assertEquals(360, dto.averagePace());
        assertEquals(150f, dto.averageHeartrate());
        assertEquals(180f, dto.maxHeartrate());
        assertEquals(20f, dto.totalElevationGain());
        assertEquals(date, dto.workoutDate());
        assertEquals("easy", dto.type());
        assertEquals("polar", dto.source());
    }
}