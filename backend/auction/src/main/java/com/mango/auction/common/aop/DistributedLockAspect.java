package com.mango.auction.common.aop;

import com.mango.auction.common.aop.lock.DistributedLock;
import com.mango.auction.common.exception.CustomException;
import com.mango.auction.common.exception.ErrorCode;
import java.util.concurrent.TimeUnit;
import lombok.RequiredArgsConstructor;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.reflect.MethodSignature;
import org.redisson.api.RLock;
import org.redisson.api.RedissonClient;
import org.springframework.expression.ExpressionParser;
import org.springframework.expression.spel.standard.SpelExpressionParser;
import org.springframework.expression.spel.support.StandardEvaluationContext;
import org.springframework.stereotype.Component;

@Aspect
@Component
@RequiredArgsConstructor
public class DistributedLockAspect {

    private final RedissonClient redissonClient;
    private final AopForTransaction aopForTransaction;

    @Around("@annotation(distributedLock)")
    public Object lock(ProceedingJoinPoint joinPoint, DistributedLock distributedLock) throws Throwable {

        String value = parseLockValue(
            ((MethodSignature) joinPoint.getSignature()).getParameterNames(),
            joinPoint.getArgs(),
            distributedLock.key()
        );

        String key = distributedLock.type().getPrefix() + value;

        RLock lock = redissonClient.getLock(key);

        long waitTime = (distributedLock.waitTime() != Long.MIN_VALUE)
            ? distributedLock.waitTime()
            : distributedLock.type().getDefaultWaitTime();

        long leaseTime = (distributedLock.leaseTime() != Long.MIN_VALUE)
            ? distributedLock.leaseTime()
            : distributedLock.type().getDefaultLeaseTime();

        try{
            boolean isLocked = lock.tryLock(waitTime, leaseTime, distributedLock.timeUnit());
            if(!isLocked){
                throw new CustomException(distributedLock.type().getBusyErrorCode());
            }
            return aopForTransaction.proceed(joinPoint);
        }finally {
            if (lock.isHeldByCurrentThread()) {
                lock.unlock();
            }
        }
    }

    private String parseLockValue(String[] parameterNames, Object[] args, String key) {
        ExpressionParser parser = new SpelExpressionParser();
        StandardEvaluationContext context = new StandardEvaluationContext();

        for (int i = 0; i < parameterNames.length; i++) {
            context.setVariable(parameterNames[i], args[i]);
        }

        return parser.parseExpression(key).getValue(context, String.class);
    }
}
