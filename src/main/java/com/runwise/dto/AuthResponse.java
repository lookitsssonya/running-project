package com.runwise.dto;

public record AuthResponse(
        String token,
        UserDto user
) {}