package com.mango.core.notification.repository.impl;

import com.mango.core.notification.repository.SseEmitterRepository;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Repository;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@Slf4j
@Repository
public class SseEmitterRepositoryImpl implements SseEmitterRepository {
    private final Map<Long, List<SseEmitter>> emitters = new ConcurrentHashMap<>();

    @Override
    public SseEmitter save(Long userId, SseEmitter emitter) {
        emitters
            .computeIfAbsent(userId, key -> new CopyOnWriteArrayList<>()) // 스레드 고려
            .add(emitter);
        return emitter;
    }

    @Override
    public List<SseEmitter> getEmitterListByUserId(Long userId) {
        return emitters.getOrDefault(userId, List.of());
    }

    @Override
    public void deleteByUserIdAndEmitter(Long userId, SseEmitter emitter) {
        List<SseEmitter> userEmitters = emitters.get(userId);
        if (userEmitters == null) {
            return;
        }

        userEmitters.remove(emitter);
        if (userEmitters.isEmpty()) {
            emitters.remove(userId);
        }
    }


}
