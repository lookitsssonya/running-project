package com.runwise.dto;

import jakarta.validation.constraints.*;
import java.util.UUID;

public record PredictPaceRequest(
        @NotNull @DecimalMin("0.5") @DecimalMax("100.0")
        Double distance_km,

        @NotNull @DecimalMin("40.0") @DecimalMax("230.0")
        Double average_heartrate,

        @DecimalMin("0.0")
        Double total_elevation_gain,

        @NotNull @Min(0) @Max(23)
        Integer hour_of_day,

        @NotNull @Min(0) @Max(6)
        Integer day_of_week,

        @NotNull
        String type,

        Double user_avg_pace,
        Double user_avg_hr
) {}