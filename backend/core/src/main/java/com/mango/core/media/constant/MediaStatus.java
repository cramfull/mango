package com.mango.core.media.constant;

public enum MediaStatus {
    PENDING,    // 초기 상태
    PROCESSING, // 처리 중 (파일이 존재하고 처리 시작됨)
    COMPLETED,  // 모든 파일 처리 완료
    FAILED      // 하나 이상의 파일 처리 실패
}
