package com.mango.media.common.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

import org.springframework.beans.factory.annotation.Value;
import java.util.concurrent.Executor;

@Configuration
@EnableAsync
public class AsyncConfig {

    @Value("${media.async.core-pool-size}")
    private int corePoolSize;

    @Value("${media.async.max-pool-size}")
    private int maxPoolSize;

    @Value("${media.async.queue-capacity}")
    private int queueCapacity;

    @Bean(name = "videoTaskExecutor")
    public Executor videoTaskExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        // t2.xlarge (4 vCPU) 기준 설정
        // FFmpeg는 CPU를 많이 쓰므로 스레드를 너무 많이 만들면 오히려 컨텍스트 스위칭 비용으로 성능 저하
        executor.setCorePoolSize(corePoolSize); 
        executor.setMaxPoolSize(maxPoolSize);  
        executor.setQueueCapacity(queueCapacity); 
        executor.setThreadNamePrefix("VideoWorker-");
        executor.initialize();
        return executor;
    }
}
