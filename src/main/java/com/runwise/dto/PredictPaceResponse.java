package com.runwise.dto;

public record PredictPaceResponse(
        Double predicted_pace_seconds,
        String predicted_pace_formatted
) {}