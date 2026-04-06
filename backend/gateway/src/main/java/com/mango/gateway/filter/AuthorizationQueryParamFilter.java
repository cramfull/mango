package com.mango.gateway.filter;

import com.mango.gateway.jwt.JwtProvider;
import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.factory.AbstractGatewayFilterFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@Component
public class AuthorizationQueryParamFilter extends AbstractGatewayFilterFactory<AuthorizationQueryParamFilter.Config> {

    private final JwtProvider jwtProvider;

    public AuthorizationQueryParamFilter(JwtProvider jwtProvider) {
        super(Config.class);
        this.jwtProvider = jwtProvider;
    }

    public static class Config {
    }

    @Override
    public GatewayFilter apply(Config config) {
        return (exchange, chain) -> {
            ServerHttpRequest request = exchange.getRequest();

            String jwt = request.getQueryParams().getFirst("token");

            if (!StringUtils.hasText(jwt) || !jwtProvider.validateToken(jwt)) {
                return onError(exchange, "WebSocket Token is not valid", HttpStatus.UNAUTHORIZED);
            }

            Long userId = jwtProvider.getUserId(jwt);
            String role = jwtProvider.getRole(jwt);

            ServerHttpRequest modifiedRequest = request.mutate()
                .header("X-USER-ID", String.valueOf(userId))
                .header("X-ROLE", role)
                .build();

            return chain.filter(exchange.mutate().request(modifiedRequest).build());
        };
    }

    private Mono<Void> onError(ServerWebExchange exchange, String err, HttpStatus httpStatus) {
        ServerHttpResponse response = exchange.getResponse();
        response.setStatusCode(httpStatus);
        return response.setComplete();
    }
}