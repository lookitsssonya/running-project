package com.runwise.config;

import com.runwise.entity.PolarToken;
import com.runwise.repository.PolarTokenRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.security.authentication.event.AuthenticationSuccessEvent;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClient;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientService;
import org.springframework.security.oauth2.client.authentication.OAuth2LoginAuthenticationToken; // ВАЖНО!
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.time.Instant;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class PolarLoginSuccessHandler {

    private final OAuth2AuthorizedClientService clientService;
    private final PolarTokenRepository tokenRepository;

    @EventListener
    @Transactional
    public void onAuthenticationSuccess(AuthenticationSuccessEvent event) {
        if (event.getAuthentication() instanceof OAuth2LoginAuthenticationToken authToken) {
            
            String registrationId = authToken.getClientRegistration().getRegistrationId();
            
            if ("polar".equals(registrationId)) {
                log.info("=== ЭТО ТОЧНО POLAR ===");

                OAuth2AuthorizedClient client = clientService.loadAuthorizedClient(
                        "polar", authToken.getName());

                if (client == null || client.getAccessToken() == null) {
                    log.error("Клиент или токен равен null!");
                    return;
                }

                String accessToken = client.getAccessToken().getTokenValue();
                
                HttpServletRequest request = ((ServletRequestAttributes) RequestContextHolder.getRequestAttributes()).getRequest();
                String state = request.getParameter("state");
                
                if (state == null || state.isEmpty()) {
                    log.error("State пустой! Не можем определить пользователя.");
                    return;
                }

                UUID userId = UUID.fromString(state);

                PolarToken token = PolarToken.builder()
                        .userId(userId)
                        .accessToken(accessToken)
                        .polarUserId("polar_user")
                        .createdAt(Instant.now())
                        .build();

                tokenRepository.findByUserId(userId).ifPresentOrElse(
                        existing -> {
                            existing.setAccessToken(accessToken);
                            tokenRepository.save(existing);
                            log.info("Обновлен существующий токен");
                        },
                        () -> {
                            tokenRepository.save(token);
                            log.info("Создан новый токен");
                        }
                );

                log.info("УСПЕХ: Polar токен сохранен для пользователя {}", userId);
            }
        } else {
            log.warn("Событие не от Polar или это другой тип: {}", event.getAuthentication().getClass());
        }
    }
}