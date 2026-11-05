package com.runwise.integration;

import com.runwise.dto.PredictPaceRequest;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class MlPredictorClientTest {

    private final MlPredictorClient client = new MlPredictorClient("http://localhost:9999");

    @Test
    void isHealthy_WhenServiceDown_ReturnsFalse() {
        assertFalse(client.isHealthy());
    }

    @Test
    void predictPace_WhenServiceDown_ThrowsRuntimeException() {
        PredictPaceRequest request = new PredictPaceRequest(
                10.0, 150.0, 20.0, 10, 1, "easy", null, null
        );

        RuntimeException ex = assertThrows(RuntimeException.class, () -> 
            client.predictPace(request)
        );
        assertTrue(ex.getMessage().contains("ML service unavailable"));
    }
}