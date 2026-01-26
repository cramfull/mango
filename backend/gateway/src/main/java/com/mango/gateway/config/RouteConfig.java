package com.mango.gateway.config;

import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RouteConfig {

    @Bean
    public RouteLocator routeLocator(RouteLocatorBuilder builder) {
        return builder.routes()
            .route("core-service", r -> r.path("/core/**")
                .filters(f -> f.stripPrefix(1))
                .uri("lb://CORE"))
            .route("auction-service", r -> r.path("/auction/**")
                .filters(f -> f.stripPrefix(1)) // /auction 제거
                .uri("lb://AUCTION"))
            .route("auction-chat-websocket", r -> r.path("/ws-stomp/**")
                .filters(f -> f.addRequestHeader("X-USER-ID", "1"))
                .uri("lb://AUCTION"))
            .build();
    }
}
