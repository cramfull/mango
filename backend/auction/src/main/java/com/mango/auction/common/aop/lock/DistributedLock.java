package com.mango.auction.common.aop.lock;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.util.concurrent.TimeUnit;

@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface DistributedLock {
    LockType type();
    String key();
    TimeUnit timeUnit() default TimeUnit.SECONDS;

    // 기본값 => "설정 안 함"
    long waitTime() default Long.MIN_VALUE;
    long leaseTime() default Long.MIN_VALUE;
}
