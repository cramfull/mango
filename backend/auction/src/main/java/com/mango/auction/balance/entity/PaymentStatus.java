package com.mango.auction.balance.entity;

public enum PaymentStatus {
    READY,              // 결제 생성 초기 상태
    IN_PROGRESS,        // 결제수단 인증 완료
    WAITING_FOR_DEPOSIT, // 가상계좌 입금 대기
    DONE,               // 결제 승인 완료
    CANCELED,           // 전액 취소
    PARTIAL_CANCELED,   // 부분 취소
    ABORTED,            // 승인 실패
    EXPIRED             // 유효 시간 경과
}
