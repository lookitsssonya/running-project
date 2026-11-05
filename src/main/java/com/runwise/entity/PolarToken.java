package com.runwise.entity;

import com.runwise.config.TokenCryptoConverter;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "polar_tokens")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PolarToken {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "user_id", nullable = false, unique = true)
    private UUID userId;

    @Convert(converter = TokenCryptoConverter.class)
    @Column(name = "access_token", nullable = false, columnDefinition = "TEXT")
    private String accessToken;

    @Column(name = "polar_user_id", nullable = false)
    private String polarUserId;

    @Column(name = "created_at", updatable = false)
    private Instant createdAt;
}