package com.runwise.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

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
        String type
) {}