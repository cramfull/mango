package com.mango.core.comment.service;

import com.mango.core.common.exception.CustomException;
import com.mango.core.common.exception.ErrorCode;
import java.time.Duration;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.redisson.api.RBucket;
import org.redisson.api.RRateLimiter;
import org.redisson.api.RateType;
import org.redisson.api.RedissonClient;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class CommentRateLimitService {

    private final RedissonClient redissonClient;

    private static final String RATE_LIMIT_KEY_PREFIX = "rate:comment:user:";
    private static final String BLOCK_KEY_PREFIX = "block:comment:user:";

    // 규칙: 1분에 10개
    private static final long RATE_LIMIT = 10;
    private static final long RATE_INTERVAL = 1; // 1분
    private static final Duration BLOCK_DURATION = Duration.ofSeconds(30);

    public void checkRateLimit(Long userId) {
        String blockKey = BLOCK_KEY_PREFIX + userId;
        RBucket<String> blockBucket = redissonClient.getBucket(blockKey);

        // 차단 여부 확인
        if (blockBucket.isExists()) {
            long ttl = blockBucket.remainTimeToLive(); // milliseconds
            long seconds = Math.max(1, ttl / 1000); // 0초 방지
            
            throw new CustomException(ErrorCode.TOO_MANY_REQUESTS, 
                "도배 방지를 위해 " + seconds + "초 뒤에 이용 가능합니다.");
        }

        String rateLimitKey = RATE_LIMIT_KEY_PREFIX + userId;
        RRateLimiter rateLimiter = redissonClient.getRateLimiter(rateLimitKey);

        // RateLimiter 설정
        rateLimiter.trySetRate(RateType.OVERALL, RATE_LIMIT, Duration.ofMinutes(RATE_INTERVAL));
        // RateLimiter 자체 만료 시간 설정 (메모리 관리, 1시간 뒤 삭제)
        rateLimiter.expire(Duration.ofHours(1));

        // 토큰 획득 시도
        if (!rateLimiter.tryAcquire(1)) {
            log.warn("User {} exceeded comment rate limit. Blocking for {} seconds.", userId, BLOCK_DURATION.getSeconds());
            
            // 차단 키 생성 (TTL 설정)
            blockBucket.set("BLOCKED", BLOCK_DURATION);
            
            // RateLimiter 리셋 (차단 풀리면 다시 카운트 시작하기 위해)
            rateLimiter.delete();
            
            throw new CustomException(ErrorCode.TOO_MANY_REQUESTS, 
                "도배가 감지되어 " + BLOCK_DURATION.getSeconds() + "초간 댓글 작성이 제한됩니다.");
        }
    }
}
