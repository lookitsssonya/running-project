package com.runwise.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "workouts")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Workout {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "external_id")
    private String externalId;

    private String name;

    @Column(nullable = false)
    private Integer distance;

    @Column(name = "moving_time", nullable = false)
    private Integer movingTime;

    @Column(name = "average_pace")
    private Integer averagePace;

    @Column(name = "average_heartrate")
    private Float averageHeartrate;

    @Column(name = "max_heartrate")
    private Float maxHeartrate;

    @Column(name = "total_elevation_gain")
    private Float totalElevationGain;

    @Column(name = "workout_date", nullable = false)
    private Instant workoutDate;

    private String type;

    private String source;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private Instant createdAt;
}