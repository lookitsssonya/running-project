package com.runwise.integration.polar;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class PolarExerciseTest {

    @Test
    void polarExercise_GetterSetterTest() {
        PolarExercise ex = new PolarExercise();
        ex.setId("123");
        ex.setSport("RUNNING");
        ex.setDistance(5000.0);
        ex.setDuration("PT30M");
        ex.setStartTime("2026-11-05T10:00:00Z");

        assertEquals("123", ex.getId());
        assertEquals("RUNNING", ex.getSport());
        assertEquals(5000.0, ex.getDistance());
        assertEquals("PT30M", ex.getDuration());
        assertEquals("2026-11-05T10:00:00Z", ex.getStartTime());
    }
}