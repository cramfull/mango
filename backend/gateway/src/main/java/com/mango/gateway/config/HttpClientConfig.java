package com.mango.gateway.config;

import io.netty.channel.ChannelOption;
import java.time.Duration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import reactor.netty.http.client.HttpClient;

@Configuration
public class HttpClientConfig {

//    @Bean
//    public HttpClient httpClient() {
//        return HttpClient.create()
//            .option(ChannelOption.CONNECT_TIMEOUT_MILLIS, 1000)
//            .responseTimeout(Duration.ofSeconds(5))
//            .doOnConnected(conn ->
//                conn.addHandlerLast(new io.netty.handler.timeout.ReadTimeoutHandler(5))
//                    .addHandlerLast(new io.netty.handler.timeout.WriteTimeoutHandler(5))
//            );
//    }
}
