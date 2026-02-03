package com.mango.auction.common.config;

import com.mango.auction.auction.interceptor.ArrivalTimeInterceptor;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
@RequiredArgsConstructor
public class WebConfig implements WebMvcConfigurer {

    private final ArrivalTimeInterceptor arrivalTimeInterceptor;

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(arrivalTimeInterceptor)
            .addPathPatterns("/api/v1/auctions/*/bids");
    }
}
