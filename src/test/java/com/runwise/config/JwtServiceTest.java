package com.runwise.config;

import org.junit.jupiter.api.Test;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {
    private final JwtService jwtService = new JwtService(
            "test-secret-key-that-is-at-least-32-chars-long", 3600000L);

    @Test
    void testGenerateAndValidateToken() {
        UUID userId = UUID.randomUUID();
        String token = jwtService.generateToken(userId, "test@mail.com");
        
        assertTrue(jwtService.isValid(token));
        assertEquals(userId, jwtService.extractUserId(token));
    }

    @Test
    void testInvalidToken() {
        assertFalse(jwtService.isValid("invalid.token.here"));
    }
}