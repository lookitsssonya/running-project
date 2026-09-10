package com.runwise.integration.smashrun.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SmashrunActivity {

    @JsonProperty("activityId")
    private Long activityId;

    @JsonProperty("activityType")
    private String activityType;   // "running", "treadmill", etc.

    @JsonProperty("duration")
    private Double duration;       // в секундах

    @JsonProperty("distance")
    private Double distance;       // в КИЛОМЕТРАХ!

    @JsonProperty("calories")
    private Integer calories;

    @JsonProperty("notes")
    private String notes;

    @JsonProperty("startDateTimeLocal")
    private String startDateTimeLocal;  // ISO-8601 строка

    @JsonProperty("externalId")
    private String externalId;

    @JsonProperty("source")
    private String source;

    @JsonProperty("isTreadmill")
    private Integer isTreadmill;

    @JsonProperty("isRace")
    private Integer isRace;

    @JsonProperty("hasDetails")
    private Integer hasDetails;

    @JsonProperty("hasDetailsGPS")
    private Integer hasDetailsGPS;
}