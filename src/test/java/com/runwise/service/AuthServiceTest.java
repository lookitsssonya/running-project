package com.runwise.service;

import com.runwise.config.JwtService;
import com.runwise.dto.AuthResponse;
import com.runwise.dto.LoginRequest;
import com.runwise.dto.RegisterRequest;
import com.runwise.entity.User;
import com.runwise.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private JwtService jwtService;
    @InjectMocks private AuthService authService;

    @Test
    void register_Success() {
        RegisterRequest req = new RegisterRequest("test@mail.com", "password123", "Test");
        User user = User.builder().id(UUID.randomUUID()).email("test@mail.com").name("Test").build();

        when(userRepository.existsByEmail(any())).thenReturn(false);
        when(passwordEncoder.encode(any())).thenReturn("hashed");
        when(userRepository.save(any())).thenReturn(user);
        when(jwtService.generateToken(any(), any())).thenReturn("mock-token");

        AuthResponse response = authService.register(req);

        assertNotNull(response);
        assertEquals("mock-token", response.token());
        verify(userRepository).save(any());
    }

    @Test
    void register_EmailExists_ThrowsException() {
        RegisterRequest req = new RegisterRequest("test@mail.com", "password123", "Test");
        when(userRepository.existsByEmail(any())).thenReturn(true);

        RuntimeException ex = assertThrows(RuntimeException.class, () -> authService.register(req));
        assertEquals("Email already registered", ex.getMessage());
    }

    @Test
    void login_Success() {
        LoginRequest req = new LoginRequest("test@mail.com", "password123");
        User user = User.builder().id(UUID.randomUUID()).email("test@mail.com").passwordHash("hashed").build();

        when(userRepository.findByEmail(any())).thenReturn(Optional.of(user));
        when(passwordEncoder.matches(any(), any())).thenReturn(true);
        when(jwtService.generateToken(any(), any())).thenReturn("mock-token");

        AuthResponse response = authService.login(req);
        assertNotNull(response);
        assertEquals("mock-token", response.token());
    }

    @Test
    void login_WrongPassword_ThrowsException() {
        LoginRequest req = new LoginRequest("test@mail.com", "wrong");
        User user = User.builder().email("test@mail.com").passwordHash("hashed").build();

        when(userRepository.findByEmail(any())).thenReturn(Optional.of(user));
        when(passwordEncoder.matches(any(), any())).thenReturn(false);

        assertThrows(RuntimeException.class, () -> authService.login(req));
    }
}