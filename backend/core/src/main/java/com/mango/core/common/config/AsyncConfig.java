package com.mango.core.common.config;

import java.util.concurrent.Executor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

@Configuration
@EnableAsync
public class AsyncConfig {

    @Bean
    public Executor recommendTaskExecutor(){
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(10);
        executor.setMaxPoolSize(20);  // 최대 스레드 수
        executor.setQueueCapacity(1000); // 대기 큐 확장 (100 -> 1000)
        executor.setThreadNamePrefix("AI-Async-");
        executor.initialize();
        return executor;
    }
}
