package com.mango.core.notification.repository;

import java.util.Map;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

public interface SseEmitterRepository {
    SseEmitter save(String key, SseEmitter emitter);

    void deleteById(String key);

    Map<String, SseEmitter> findAllEmitterStartWithByUserId(String userId);
}
