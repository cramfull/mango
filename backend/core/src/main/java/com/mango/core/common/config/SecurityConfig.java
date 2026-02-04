package com.mango.core.common.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mango.core.auth.exception.CustomAuthenticationEntryPoint;
import com.mango.core.auth.filter.CustomLogoutFilter;
import com.mango.core.auth.filter.JwtAuthenticationFilter;
import com.mango.core.auth.handler.CustomOAuth2SuccessHandler;
import com.mango.core.auth.jwt.JwtProvider;
import com.mango.core.auth.service.CustomOAuth2UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.authentication.logout.LogoutFilter;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final CustomOAuth2UserService customOAuth2UserService;
    private final CustomAuthenticationEntryPoint customAuthenticationEntryPoint;
    private final CustomOAuth2SuccessHandler customOAuth2SuccessHandler;
    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final JwtProvider jwtProvider;
    private final RedisTemplate<String, String> redisTemplate;
    private final ObjectMapper objectMapper;

    private final com.mango.core.auth.repository.RedisOAuth2AuthorizationRequestRepository redisOAuth2AuthorizationRequestRepository;
    private final com.mango.core.auth.util.CookieUtil cookieUtil;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
//            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(AbstractHttpConfigurer::disable)
            .exceptionHandling(exception -> exception
                .authenticationEntryPoint(customAuthenticationEntryPoint))
            .formLogin(AbstractHttpConfigurer::disable)
            .httpBasic(AbstractHttpConfigurer::disable)
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/", "/error", "/login/**", "/oauth2/**",
                    "/api/v1/auth/**",
                    "/api/v1/users/check-nickname")
                .permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/boards")
                .permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/users/balances/history")
                .authenticated()
                .requestMatchers(HttpMethod.GET, "/api/v1/users/**")
                .permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/search/**")
                .permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/shorts")
                .permitAll()
                .requestMatchers("/manage/**").permitAll()
                .anyRequest().authenticated())
            .oauth2Login(oauth2 -> oauth2
                .authorizationEndpoint(config -> config
                    .authorizationRequestRepository(redisOAuth2AuthorizationRequestRepository))
                .userInfoEndpoint(userInfo -> userInfo
                    .userService(customOAuth2UserService))
                .successHandler(customOAuth2SuccessHandler))
            .addFilterBefore(
                new CustomLogoutFilter(jwtProvider, redisTemplate, objectMapper, cookieUtil),
                LogoutFilter.class)
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

//    @Bean
//    public CorsConfigurationSource corsConfigurationSource() {
//        CorsConfiguration configuration = new org.springframework.web.cors.CorsConfiguration();
//        configuration.addAllowedOriginPattern("*");
//        configuration.addAllowedMethod("*");
//        configuration.addAllowedHeader("*");
//        configuration.setAllowCredentials(true);
//        configuration.addExposedHeader("Authorization");
//
//        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
//        source.registerCorsConfiguration("/**", configuration);
//        return source;
//    }
}
