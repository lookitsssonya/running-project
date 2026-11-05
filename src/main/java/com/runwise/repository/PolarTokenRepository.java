package com.runwise.repository;

import com.runwise.entity.PolarToken;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface PolarTokenRepository extends JpaRepository<PolarToken, UUID> {
    Optional<PolarToken> findByUserId(UUID userId);
    void deleteByUserId(UUID userId);
}