package com.mango.auction.common.aop.lock;

import com.mango.auction.common.exception.ErrorCode;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public enum LockType {

    // 경매 낙찰 락: 사용자는 4초 점유, watchdog -> lock 수명 = thread 수명
    AUCTION("auction_lock:", 4L,-1L, ErrorCode.BID_PROCESS_BUSY),
    // 충전 락: '중복 요청'을 막기 위한 락
    CHARGE("charge_lock:", 0L, -1L, ErrorCode.CHARGE_PROCESS_BUSY);

    private final String prefix;
    private final long defaultWaitTime;
    private final long defaultLeaseTime;
    private final ErrorCode busyErrorCode;
}
