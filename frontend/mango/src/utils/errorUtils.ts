// src/utils/errorUtils.ts

/**
 * 사용자에게 직접 alert으로 노출하지 않을 시스템/인증 관련 에러 메시지 목록
 */
const SYSTEM_ERROR_MESSAGES = [
    "인증이 필요합니다.",
    "엑세스 만료된 토큰입니다.",
    "엑세스 토큰이 만료되었습니다.",
    "리프레시 토큰이 만료되었습니다",
    "로그아웃 된 사용자입니다",
    "토큰이 비어있습니다.",
    "유효하지 않은 토큰입니다.",
    "잘못된 서명 또는 형식의 토큰입니다.",
    "지원하지 않는 토큰입니다.",
    "접근 권한이 없습니다.",
];

/**
 * 에러 메시지가 시스템/인증 관련 메시지인지 확인합니다. (완전 일치 검사)
 */
export const isSystemError = (message?: string): boolean => {
    if (!message) return false;
    const trimmed = message.trim();
    return SYSTEM_ERROR_MESSAGES.some((msg) => trimmed === msg);
};

/**
 * 시스템 에러인 경우 alert을 띄우지 않는 안전한 alert 함수입니다.
 * @param message 서버에서 전달받은 에러 메시지
 * @param defaultMessage 메시지가 없을 경우 표시할 기본 문구
 */
export const safeAlert = (message?: string, defaultMessage?: string) => {
    const targetMessage = message || defaultMessage;
    if (!targetMessage) return;

    if (!isSystemError(targetMessage)) {
        alert(targetMessage);
    } else {
        console.warn("[SafeAlert] 시스템 에러로 인해 알림이 생략되었습니다:", targetMessage);
    }
};
