package com.runwise.controller;

import com.runwise.dto.AuthResponse;
import com.runwise.dto.LoginRequest;
import com.runwise.dto.RegisterRequest;
import com.runwise.dto.UpdateProfileRequest;
import com.runwise.dto.UserDto;
import com.runwise.entity.User;
import com.runwise.repository.UserRepository;
import com.runwise.service.AuthService;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepository;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/me")
    public ResponseEntity<UserDto> me(@RequestAttribute("userId") UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(new UserDto(user.getId(), user.getEmail(), user.getName()));
    }

    @PutMapping("/me")
    public ResponseEntity<UserDto> updateMe(
            @RequestAttribute("userId") UUID userId,
            @RequestBody UpdateProfileRequest request) {
        return ResponseEntity.ok(authService.updateProfile(userId, request));
    }

    @GetMapping("/connect-polar-url")
    public ResponseEntity<Map<String, String>> getConnectPolarUrl(@RequestAttribute("userId") UUID userId) {
        String url = "http://localhost:8080/oauth2/authorization/polar?state=" + userId.toString();
        return ResponseEntity.ok(Map.of("url", url));
    }
}