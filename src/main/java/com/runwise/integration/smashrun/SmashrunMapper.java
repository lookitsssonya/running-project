package com.runwise.integration.smashrun;

import com.runwise.entity.User;
import com.runwise.entity.Workout;
import com.runwise.integration.smashrun.dto.SmashrunActivity;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.format.DateTimeParseException;

@Component
@Slf4j
public class SmashrunMapper {

    public Workout toWorkout(SmashrunActivity activity, User user) {
        if (activity.getActivityType() == null
                || !activity.getActivityType().toLowerCase().contains("run")) {
            log.debug("Skipping non-running activity: {}", activity.getActivityType());
            return null;
        }

        if (activity.getDistance() == null || activity.getDistance() <= 0
                || activity.getDuration() == null || activity.getDuration() <= 0) {
            return null;
        }

        int distanceMeters = (int) Math.round(activity.getDistance() * 1000);
        int movingTime = (int) Math.round(activity.getDuration());
        int paceSecPerKm = (int) Math.round(activity.getDuration() / activity.getDistance());

        Instant workoutDate = parseDate(activity.getStartDateTimeLocal());
        if (workoutDate == null) {
            workoutDate = Instant.now();
        }

        String type = (activity.getIsRace() != null && activity.getIsRace() == 1)
                ? "race"
                : (activity.getIsTreadmill() != null && activity.getIsTreadmill() == 1)
                    ? "treadmill"
                    : "easy";

        String name = (activity.getNotes() != null && !activity.getNotes().isBlank())
                ? activity.getNotes()
                : "Smashrun Run";

        return Workout.builder()
                .user(user)
                .externalId("smashrun-" + activity.getActivityId())
                .name(name)
                .distance(distanceMeters)
                .movingTime(movingTime)
                .averagePace(paceSecPerKm)
                .averageHeartrate(null)
                .maxHeartrate(null)
                .totalElevationGain(0f)
                .workoutDate(workoutDate)
                .type(type)
                .source("smashrun")
                .build();
    }

    private Instant parseDate(String isoString) {
        if (isoString == null) return null;
        try {
            return OffsetDateTime.parse(isoString).toInstant();
        } catch (DateTimeParseException e) {
            log.warn("Failed to parse Smashrun date: {}", isoString);
            return null;
        }
    }
}