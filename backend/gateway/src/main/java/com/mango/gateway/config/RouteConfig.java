package com.mango.gateway.config;

import static org.springframework.cloud.gateway.support.RouteMetadataUtils.RESPONSE_TIMEOUT_ATTR;

import com.mango.gateway.filter.AuthorizationHeaderFilter;
import com.mango.gateway.filter.AuthorizationHeaderFilter.Config;
import com.mango.gateway.filter.AuthorizationQueryParamFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@RequiredArgsConstructor
public class RouteConfig {

    private final AuthorizationHeaderFilter authorizationHeaderFilter;
    private final AuthorizationQueryParamFilter authorizationQueryParamFilter;

    @Bean
    public RouteLocator routeLocator(RouteLocatorBuilder builder) {
        return builder.routes()
            // Public Endpoints (No Auth)
            // Path: /core/api/v1/auth/** -> /api/v1/auth/** (StripPrefix)
            .route("core-service-public", r -> r
                .path("/core/api/v1/auth/**",
                    "/core/api/v1/users/check-nickname",
                    "/core/login/**",
                    "/core/oauth2/**",
                    "/core/error")
                .filters(f -> f.stripPrefix(1))
                .uri("lb://CORE"))

            // Path: /core/api/v1/** -> /api/v1/** (StripPrefix + Auth)
            // Core Service Public Boards (Must be BEFORE protected core route)
            .route("core-service-boards-public", r -> r
                .predicate(exchange ->
                    exchange.getRequest().getURI().getPath().equals("/core/api/v1/boards") &&
                        exchange.getRequest().getMethod().name().equals("GET")
                )
                .filters(f -> f.stripPrefix(1))
                .uri("lb://CORE"))

            // Core Service Search (Optional Auth) - GET /api/v1/search/**
            .route("core-service-search-optional", r -> r
                .path("/core/api/v1/search/**")
                .and()
                .method("GET")
                .filters(f -> {
                    AuthorizationHeaderFilter.Config config = new AuthorizationHeaderFilter.Config();
                    config.setRequired(false);
                    return f.stripPrefix(1)
                        .filter(authorizationHeaderFilter.apply(config));
                })
                .uri("lb://CORE"))

            // Core Service Users (Protected) - GET /api/v1/users/balances/history
            // Must be BEFORE public users route to ensure authentication
            .route("core-service-users-protected", r -> r
                .path("/core/api/v1/users/balances/history")
                .and()
                .method("GET")
                .filters(f -> f.stripPrefix(1)
                    .filter(authorizationHeaderFilter.apply(new AuthorizationHeaderFilter.Config())))
                .uri("lb://CORE"))

            // Core Service Users (Optional Auth) - GET /api/v1/users/**
                .route("core-service-users-public", r -> r
                        .path("/core/api/v1/users/**")
                        .and()
                        .method("GET")
                        .filters(f -> {
                            AuthorizationHeaderFilter.Config config = new AuthorizationHeaderFilter.Config();
                            config.setRequired(false);
                            return f.stripPrefix(1)
                                    .filter(authorizationHeaderFilter.apply(config));
                        })
                        .uri("lb://CORE"))

                // Core Service Shorts (Optional Auth)
                .route("core-service-shorts-public", r -> r
                        .path("/core/api/v1/shorts")
                        .and()
                        .method("GET")
                        .filters(f -> {
                            AuthorizationHeaderFilter.Config config = new AuthorizationHeaderFilter.Config();
                            config.setRequired(false);
                            return f.stripPrefix(1)
                                    .filter(authorizationHeaderFilter.apply(config));
                        })
                        .uri("lb://CORE"))

            // Path: /core/api/v1/notifications/subscribe 자체 (With AUTH)
            // Core Service SSE 연결
            .route("core-service-sse", r -> r
                .path("/core/api/v1/notifications/subscribe")
                .filters(f -> f.stripPrefix(1)
                    .filter(authorizationHeaderFilter.apply(new AuthorizationHeaderFilter.Config()))
                )
                .metadata(RESPONSE_TIMEOUT_ATTR, -1) // 타임아웃 무제한 설정 (n
                .uri("lb://CORE"))

            // Protected Endpoints (With Auth)
            // Path: /core/api/v1/** -> /api/v1/** (StripPrefix + Auth)
            .route("core-service-protected", r -> r
                .path("/core/api/v1/**")
                .filters(f -> f.stripPrefix(1)
                    .filter(
                        authorizationHeaderFilter.apply(new AuthorizationHeaderFilter.Config())))
                .uri("lb://CORE"))

            // Auction Service Public
            .route("auction-service-public", r -> r
                .predicate(exchange ->
                    exchange.getRequest().getURI().getPath().equals("/auction/api/v1/categories") &&
                        exchange.getRequest().getMethod().name().equals("GET")
                )
                .filters(f -> f.stripPrefix(1))
                .uri("lb://AUCTION"))

            // Auction Service Optional (Must be BEFORE protected auction route)
            .route("auction-service-optional", r -> r
                .predicate(exchange ->
                    exchange.getRequest().getURI().getPath().equals("/auction/api/v1/auctions") &&
                        exchange.getRequest().getMethod().name().equals("GET")
                )
                .filters(f -> f.stripPrefix(1)
                    .filter(
                        authorizationHeaderFilter.apply(new AuthorizationHeaderFilter.Config() {{
                            setRequired(false);
                        }})))
                .uri("lb://AUCTION"))

            // Auction Service Protected (Others)
            .route("auction-service-protected", r -> r
                .path("/auction/api/**")
                .filters(f -> f.stripPrefix(1)
                    .filter(
                        authorizationHeaderFilter.apply(new AuthorizationHeaderFilter.Config())))
                .uri("lb://AUCTION"))

            // Media Service Protected
            .route("media-service-protected", r -> r
                .path("/media/api/**")
                .filters(f -> f.stripPrefix(1)
                    .filter(
                        authorizationHeaderFilter.apply(new AuthorizationHeaderFilter.Config())))
                .uri("lb://MEDIA"))

            // Websocket (Chat) - Prefix 제거 여부 확인 필요하지만 보통 /ws-stomp로 들어옴.
            // Auction쪽에서 /ws-stomp로 받는지 /auction/ws-stomp로 받는지에 따라 다름.
            // 기존 코드 유지: /ws-stomp/** -> 그대로 전달.
            .route("auction-chat-websocket", r -> r.path("/ws-stomp/**")
                .filters(f -> f.dedupeResponseHeader("Access-Control-Allow-Origin", "RETAIN_FIRST")
                    .dedupeResponseHeader("Access-Control-Allow-Credentials", "RETAIN_FIRST")
                    .filter(authorizationQueryParamFilter.apply(
                        new AuthorizationQueryParamFilter.Config())))
                .uri("lb://AUCTION"))

            .build();
    }
}
