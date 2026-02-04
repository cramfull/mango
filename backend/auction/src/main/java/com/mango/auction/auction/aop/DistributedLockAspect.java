package com.mango.auction.auction.aop;

import com.mango.auction.common.exception.CustomException;
import com.mango.auction.common.exception.ErrorCode;
import java.util.concurrent.TimeUnit;
import lombok.RequiredArgsConstructor;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.redisson.api.RLock;
import org.redisson.api.RedissonClient;
import org.springframework.stereotype.Component;

@Aspect
@Component
@RequiredArgsConstructor
public class DistributedLockAspect {

    private final RedissonClient redissonClient;
    private final AopForTransaction aopForTransaction;

    @Around(value = "@annotation(com.mango.auction.auction.aop.DistributedLock) && args(userId, auctionId,..)", argNames = "joinPoint,userId,auctionId")
    public Object lock(ProceedingJoinPoint joinPoint, Long userId, Long auctionId) throws Throwable {
        RLock lock = redissonClient.getLock("auction_lock:" + auctionId);

        try{
            // 사용자는 1초 점유, 최대 4초 대기
            boolean isLocked = lock.tryLock(4, 10, TimeUnit.SECONDS);
            if(!isLocked){
                throw new CustomException(ErrorCode.BID_PROCESS_BUSY);
            }
            return aopForTransaction.proceed(joinPoint);
        }finally {
            if (lock.isHeldByCurrentThread()) {
                lock.unlock();
            }
        }
    }
}
