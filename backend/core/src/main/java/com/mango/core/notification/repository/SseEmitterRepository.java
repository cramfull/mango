package com.mango.core.notification.repository;

import java.util.List;
import java.util.Map;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

public interface SseEmitterRepository {
    SseEmitter save(Long userId, SseEmitter emitter);

    List<SseEmitter> getEmitterListByUserId(Long userId);

    void deleteByUserIdAndEmitter(Long userId, SseEmitter sseEmitter);

}
