package com.runwise.service;

import com.runwise.entity.PolarToken;
import com.runwise.entity.User;
import com.runwise.integration.polar.PolarClient;
import com.runwise.integration.polar.PolarExercise;
import com.runwise.repository.PolarTokenRepository;
import com.runwise.repository.UserRepository;
import com.runwise.repository.WorkoutRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PolarSyncServiceTest {

    @Mock private PolarTokenRepository tokenRepository;
    @Mock private PolarClient polarClient;
    @Mock private WorkoutRepository workoutRepository;
    @Mock private UserRepository userRepository;
    @InjectMocks private PolarSyncService polarSyncService;

    @Test
    void syncWorkouts_NoToken_ThrowsException() {
        when(tokenRepository.findByUserId(any())).thenReturn(Optional.empty());

        RuntimeException ex = assertThrows(RuntimeException.class, () -> 
            polarSyncService.syncWorkouts(UUID.randomUUID(), 20)
        );
        assertEquals("Polar not connected", ex.getMessage());
    }

    @Test
    void syncWorkouts_Success() {
        UUID userId = UUID.randomUUID();
        PolarToken token = PolarToken.builder().accessToken("valid-token").build();
        User user = User.builder().id(userId).build();
        
        PolarExercise exercise = new PolarExercise();
        exercise.setId("ex-1");
        exercise.setSport("RUNNING");
        exercise.setDistance(5000.0);
        exercise.setDuration("PT30M");
        exercise.setStartTime("2026-11-05T10:00:00Z");

        when(tokenRepository.findByUserId(userId)).thenReturn(Optional.of(token));
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(polarClient.getExercises("valid-token")).thenReturn(List.of(exercise));
        when(workoutRepository.findByUserIdAndExternalId(userId, "ex-1")).thenReturn(Optional.empty());

        PolarSyncService.SyncResult result = polarSyncService.syncWorkouts(userId, 20);

        assertNotNull(result);
        assertEquals(1, result.imported());
        verify(workoutRepository).save(any());
    }
}