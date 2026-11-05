package com.runwise.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain) throws ServletException, IOException {

        String path = request.getRequestURI();

        if (path.startsWith("/login/oauth2/") || path.startsWith("/oauth2/") || path.equals("/login")) {
            filterChain.doFilter(request, response);
            return;
        }

        String authHeader = request.getHeader("Authorization");
        log.info("=== JWT FILTER START === path={}", request.getRequestURI());
        log.info("Authorization header present: {}", authHeader != null);

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            try {
                boolean valid = jwtService.isValid(token);
                log.info("Token is valid: {}", valid);

                Authentication currentAuth = SecurityContextHolder.getContext().getAuthentication();
                boolean isAnonymous = currentAuth == null
                        || currentAuth instanceof AnonymousAuthenticationToken;

                if (valid && isAnonymous) {
                    UUID userId = jwtService.extractUserId(token);
                    request.setAttribute("userId", userId);

                    UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                            userId,
                            null,
                            List.of(new SimpleGrantedAuthority("ROLE_USER")));
                    authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                    SecurityContextHolder.getContext().setAuthentication(authentication);
                    log.info("SET AUTHENTICATION for userId={}", userId);
                } else if (!valid) {
                    log.warn("Token is not valid");
                } else {
                    log.info("Skip setting auth: already authenticated as {}", currentAuth);
                }
            } catch (Exception e) {
                log.error("JWT filter error", e);
                SecurityContextHolder.clearContext();
            }
        } else {
            log.info("No Bearer token found");
        }

        log.info("=== JWT FILTER END === auth={}", SecurityContextHolder.getContext().getAuthentication());
        filterChain.doFilter(request, response);
    }
}