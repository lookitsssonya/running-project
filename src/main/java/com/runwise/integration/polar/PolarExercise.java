package com.runwise.integration.polar;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.time.Instant;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class PolarExercise {
    @JsonProperty("id")
    private String id;

    @JsonProperty("start-time")
    private String startTime;

    @JsonProperty("duration")
    private String duration;

    @JsonProperty("distance")
    private Double distance;

    @JsonProperty("sport")
    private String sport;
}