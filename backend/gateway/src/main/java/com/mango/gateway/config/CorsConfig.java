package com.mango.gateway.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsWebFilter;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;
import org.springframework.web.server.WebFilter;
import reactor.core.publisher.Mono;

@Configuration
public class CorsConfig {

    @Bean
    public CorsWebFilter corsWebFilter() {
        {
            CorsConfiguration corsConfig = new CorsConfiguration();
            corsConfig.setAllowCredentials(true); // 쿠키 전송
            corsConfig.addAllowedOriginPattern("*"); // frontend 주소 명시
            corsConfig.addAllowedHeader("*");
            corsConfig.addAllowedMethod("*");

            UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
            source.registerCorsConfiguration("/**", corsConfig);

            return new CorsWebFilter(source);
        }
    }

    @Bean
    @Order(Ordered.HIGHEST_PRECEDENCE + 1)
    public WebFilter corsOptionsFilter() {
        return (exchange, chain) -> {
            // OPTIONS 요청이면
            if (exchange.getRequest().getMethod() == HttpMethod.OPTIONS) {
                exchange.getResponse().setStatusCode(HttpStatus.OK);

                // chain.filter(exchange)를 호출하지 않고 Mono.empty()를 리턴하여
                // 뒷단 서버로 넘어가지 않게 흐름을 끊음
                return Mono.empty();
            }
            // 그 외(GET, POST 등)는 다음 필터(라우팅 등)로 진행
            return chain.filter(exchange);
        };
    }
}
