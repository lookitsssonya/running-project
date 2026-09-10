package com.runwise.service;

import com.runwise.dto.PredictPaceRequest;
import com.runwise.dto.PredictPaceResponse;
import com.runwise.integration.MlPredictorClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class PredictionService {

    private final MlPredictorClient mlPredictorClient;

    public PredictPaceResponse predictPace(PredictPaceRequest request) {
        log.info("Predicting pace for: distance={}, hr={}, type={}",
                request.distance_km(), request.average_heartrate(), request.type());
        return mlPredictorClient.predictPace(request);
    }

    public boolean isMlServiceHealthy() {
        return mlPredictorClient.isHealthy();
    }
}