package com.runwise.service;

import com.runwise.dto.PredictPaceRequest;
import com.runwise.dto.PredictPaceResponse;
import com.runwise.entity.Workout;
import com.runwise.integration.MlPredictorClient;
import com.runwise.repository.WorkoutRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class PredictionService {

    private final MlPredictorClient mlPredictorClient;
    private final WorkoutRepository workoutRepository;

    public PredictPaceResponse predictPace(PredictPaceRequest request, UUID userId) {
        
        List<Workout> workouts = workoutRepository.findByUserIdOrderByWorkoutDateDesc(userId);
        
        Double userAvgPace = null;
        Double userAvgHr = null;

        if (!workouts.isEmpty()) {
            double totalPace = 0;
            int paceCount = 0;
            double totalHr = 0;
            int hrCount = 0;

            for (Workout w : workouts) {
                if (w.getAveragePace() != null && w.getAveragePace() > 0) {
                    totalPace += w.getAveragePace();
                    paceCount++;
                }
                if (w.getAverageHeartrate() != null && w.getAverageHeartrate() > 0) {
                    totalHr += w.getAverageHeartrate();
                    hrCount++;
                }
            }

            if (paceCount > 0) userAvgPace = totalPace / paceCount;
            if (hrCount > 0) userAvgHr = totalHr / hrCount;
        }

        PredictPaceRequest personalizedRequest = new PredictPaceRequest(
                request.distance_km(),
                request.average_heartrate(),
                request.total_elevation_gain(),
                request.hour_of_day(),
                request.day_of_week(),
                request.type(),
                userAvgPace,
                userAvgHr
        );

        return mlPredictorClient.predictPace(personalizedRequest);
    }

    public boolean isMlServiceHealthy() {
        return mlPredictorClient.isHealthy();
    }
}