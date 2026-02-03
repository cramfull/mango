package com.mango.core.notification.repository.impl;

import com.mango.core.notification.repository.SseEmitterRepository;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Repository;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@Slf4j
@Repository
public class SseEmitterRepositoryImpl implements SseEmitterRepository {
    private final Map<String, SseEmitter> emitters = new ConcurrentHashMap<>();

    @Override
    public SseEmitter save(String key, SseEmitter emitter) {
        emitters.put(key, emitter);
        log.info("SseEmitter saved. Key: {}, Current Size: {}", key, emitters.size());
        return emitter;
    }

    @Override
    public void deleteById(String key) {
        emitters.remove(key);
        log.info("SseEmitter deleted. Key: {}, Current Size: {}", key, emitters.size());
    }

    @Override
    public Map<String, SseEmitter> findAllEmitterStartWithByUserId(String userId) {

        return emitters.entrySet().stream()
            .filter(entry -> entry.getKey().startsWith(userId + "_"))
            .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue));

    }
}
