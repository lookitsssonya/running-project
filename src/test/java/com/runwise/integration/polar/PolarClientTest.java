package com.runwise.integration.polar;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class PolarClientTest {

    private final PolarClient polarClient = new PolarClient();

    @Test
    void getExercises_WithInvalidToken_ReturnsEmptyList() {
        var result = polarClient.getExercises("invalid-token");
        assertNotNull(result);
        assertTrue(result.isEmpty());
    }

    @Test
    void registerUser_WithInvalidToken_DoesNotThrowException() {
        assertDoesNotThrow(() -> {
            polarClient.registerUser("invalid-token", "some-user-id");
        });
    }
}