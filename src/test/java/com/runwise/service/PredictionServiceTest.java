package com.runwise.service;

import com.runwise.dto.PredictPaceRequest;
import com.runwise.dto.PredictPaceResponse;
import com.runwise.entity.Workout;
import com.runwise.integration.MlPredictorClient;
import com.runwise.repository.WorkoutRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PredictionServiceTest {

    @Mock private MlPredictorClient mlPredictorClient;
    @Mock private WorkoutRepository workoutRepository;
    @InjectMocks private PredictionService predictionService;

    @Test
    void predictPace_WithHistory_CalculatesAverages() {
        UUID userId = UUID.randomUUID();
        PredictPaceRequest req = new PredictPaceRequest(
                10.0, 150.0, 20.0, 10, 1, "easy", null, null
        );
        
        Workout w1 = Workout.builder()
                .averagePace(300)
                .averageHeartrate(150.0f) 
                .build();
        
        when(workoutRepository.findByUserIdOrderByWorkoutDateDesc(userId)).thenReturn(List.of(w1));
        when(mlPredictorClient.predictPace(any())).thenReturn(new PredictPaceResponse(320.0, "5:20"));

        PredictPaceResponse response = predictionService.predictPace(req, userId);

        assertNotNull(response);
        verify(mlPredictorClient).predictPace(argThat(r -> 
            r.user_avg_pace() == 300.0 && r.user_avg_hr() == 150.0
        ));
    }
}