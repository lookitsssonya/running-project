package com.runwise.service;

import com.runwise.dto.CreateWorkoutRequest;
import com.runwise.dto.WorkoutDto;
import com.runwise.entity.User;
import com.runwise.entity.Workout;
import com.runwise.mapper.WorkoutMapper;
import com.runwise.repository.UserRepository;
import com.runwise.repository.WorkoutRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class WorkoutServiceTest {

    @Mock private WorkoutRepository workoutRepository;
    @Mock private UserRepository userRepository;
    @Mock private WorkoutMapper workoutMapper;

    @InjectMocks private WorkoutService workoutService;

    @Test
    void createWorkout_CalculatesPaceCorrectly() {
        UUID userId = UUID.randomUUID();
        User user = User.builder().id(userId).build();
        CreateWorkoutRequest request = new CreateWorkoutRequest(
                "Test Run", 10000, 3600, 150f, 180f, 10f, Instant.now(), "easy"
        );
        Workout savedWorkout = Workout.builder().id(UUID.randomUUID()).averagePace(360).build();
        WorkoutDto expectedDto = new WorkoutDto(UUID.randomUUID(), "Test Run", 10000, 3600, 360, 150f, 180f, 10f, Instant.now(), "easy", "manual");

        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(workoutRepository.save(any(Workout.class))).thenReturn(savedWorkout);
        when(workoutMapper.toDto(savedWorkout)).thenReturn(expectedDto);

        WorkoutDto result = workoutService.createWorkout(request, userId);

        assertNotNull(result);
        assertEquals(360, result.averagePace());
        verify(workoutRepository).save(any(Workout.class));
    }

    @Test
    void getWorkout_AccessDenied_ThrowsException() {
        UUID myId = UUID.randomUUID();
        UUID otherUserId = UUID.randomUUID();
        User otherUser = User.builder().id(otherUserId).build();
        Workout workout = Workout.builder().id(UUID.randomUUID()).user(otherUser).build();

        when(workoutRepository.findById(any())).thenReturn(Optional.of(workout));

        RuntimeException ex = assertThrows(RuntimeException.class, () -> 
            workoutService.getWorkout(workout.getId(), myId)
        );
        assertEquals("Access denied", ex.getMessage());
    }

    @Test
    void deleteWorkout_Success() {
        UUID userId = UUID.randomUUID();
        User user = User.builder().id(userId).build();
        Workout workout = Workout.builder().id(UUID.randomUUID()).user(user).build();

        when(workoutRepository.findById(any())).thenReturn(Optional.of(workout));

        workoutService.deleteWorkout(workout.getId(), userId);

        verify(workoutRepository).delete(workout);
    }

        @Test
    void getWorkout_NotFound_ThrowsException() {
        when(workoutRepository.findById(any())).thenReturn(Optional.empty());
        
        RuntimeException ex = assertThrows(RuntimeException.class, () -> 
            workoutService.getWorkout(UUID.randomUUID(), UUID.randomUUID())
        );
        assertEquals("Workout not found", ex.getMessage());
    }

    @Test
    void createWorkout_UserNotFound_ThrowsException() {
        UUID userId = UUID.randomUUID();
        CreateWorkoutRequest request = new CreateWorkoutRequest(
                "Test Run", 5000, 1800, 150f, 180f, 10f, Instant.now(), "easy"
        );
        
        when(userRepository.findById(userId)).thenReturn(Optional.empty());

        RuntimeException ex = assertThrows(RuntimeException.class, () -> 
            workoutService.createWorkout(request, userId)
        );
        assertEquals("User not found", ex.getMessage());
    }

    @Test
    void deleteWorkout_AccessDenied_ThrowsException() {
        UUID myId = UUID.randomUUID();
        UUID otherUserId = UUID.randomUUID();
        User otherUser = User.builder().id(otherUserId).build();
        Workout workout = Workout.builder().id(UUID.randomUUID()).user(otherUser).build();

        when(workoutRepository.findById(any())).thenReturn(Optional.of(workout));

        RuntimeException ex = assertThrows(RuntimeException.class, () -> 
            workoutService.deleteWorkout(workout.getId(), myId)
        );
        assertEquals("Access denied", ex.getMessage());
    }
}