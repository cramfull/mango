package com.mango.auction.common.exception;

import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
@AllArgsConstructor(access = AccessLevel.PROTECTED)
public enum ErrorCode {

    // ============================================================
    // * COMMON
    // * 공통적인 오류 — 어떤 도메인에도 속하지 않는 기본 에러
    // ============================================================

    // 요청 형식이 잘못되었을 때 (잘못된 JSON, 누락된 필드 등)
    BAD_REQUEST(HttpStatus.BAD_REQUEST, "잘못된 요청입니다."),
    // 파라미터가 형식에 맞지 않거나 잘못된 값일 때
    INVALID_PARAMETER(HttpStatus.BAD_REQUEST, "파라미터 값이 잘못되었습니다."),
    // 필수 파라미터가 누락된 경우 (NotNull, NotBlank 위반 등)
    MISSING_PARAMETER(HttpStatus.BAD_REQUEST, "필수 파라미터가 누락되었습니다."),
    // 숫자여야 하는데 문자열이 들어온 경우 등 타입 불일치
    TYPE_MISMATCH(HttpStatus.BAD_REQUEST, "타입이 불일치합니다."),
    // 특정 리소스를 찾을 수 없을 때 사용 (세분화된 NotFound가 없을 경우, DB 조회했는데 해당 데이터가 없는 경우)
    NOT_FOUND(HttpStatus.NOT_FOUND, "존재하지 않는 리소스입니다."),
    // 중복된 리소스 생성 시 (이메일 중복, 닉네임 중복 등 도메인별 항목 없으면 사용)
    DUPLICATE_RESOURCE(HttpStatus.CONFLICT, "중복된 리소스입니다."),
    // 서버 이상, 서버 에러 발생 시
    INTERNAL_SERVER_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "서버 오류입니다."),

    INVALID_FORMAT(HttpStatus.BAD_REQUEST, "입력 형식이 올바르지 않습니다. 숫자 필드에 문자가 들어왔거나, 날짜 형식이 틀렸습니다."),
    // ============================================================
    // 2. 인증/인가 에러 (Auth)
    // ============================================================
    UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "인증이 필요합니다."),
    LOGIN_FAILED(HttpStatus.UNAUTHORIZED, "아이디 또는 비밀번호가 일치하지 않습니다."),

    ACCESS_TOKEN_EXPIRED(HttpStatus.UNAUTHORIZED, "엑세스 만료된 토큰입니다."),
    ACCESS_TOKEN_NOT_FOUND(HttpStatus.UNAUTHORIZED, "엑세스 토큰이 만료되었습니다."),
    REFRESH_TOKEN_EXPIRED(HttpStatus.UNAUTHORIZED, "리프레시 토큰이 만료되었습니다"),
    REFRESH_TOKEN_NOT_FOUND(HttpStatus.UNAUTHORIZED, "로그아웃 된 사용자입니다"),

    EMPTY_TOKEN(HttpStatus.UNAUTHORIZED, "토큰이 비어있습니다."),
    INVALID_TOKEN(HttpStatus.UNAUTHORIZED, "유효하지 않은 토큰입니다."),
    WRONG_TYPE_TOKEN(HttpStatus.UNAUTHORIZED, "잘못된 서명 또는 형식의 토큰입니다."),
    UNSUPPORTED_TOKEN(HttpStatus.UNAUTHORIZED, "지원하지 않는 토큰입니다."),

    FORBIDDEN(HttpStatus.FORBIDDEN, "접근 권한이 없습니다."),

    // Social 관련
    SOCIAL_LOGIN_FAILED(HttpStatus.UNAUTHORIZED, "소셜 로그인에 실패했습니다."),
    SOCIAL_UNLINK_FAILED(HttpStatus.INTERNAL_SERVER_ERROR, "소셜 연동 해제에 실패했습니다."),

    // ============================================================
    // 3. MEMBER (회원 및 휴대폰 인증)
    // ============================================================
    USER_NOT_FOUND(HttpStatus.NOT_FOUND, "사용자를 찾을 수 없습니다."),
    NICKNAME_ALREADY_EXISTS(HttpStatus.CONFLICT, "이미 사용 중인 닉네임입니다."),
    PHONE_ALREADY_EXISTS(HttpStatus.CONFLICT, "이미 등록된 휴대폰 번호입니다."),
    USER_HAS_NO_MONEY(HttpStatus.BAD_REQUEST, "유저 잔고가 충분하지 않습니다."),

    // 휴대폰 인증
    AUTH_CODE_SEND_FAILED(HttpStatus.INTERNAL_SERVER_ERROR, "인증번호 발송에 실패했습니다."),
    AUTH_CODE_NOT_FOUND(HttpStatus.NOT_FOUND, "인증번호가 존재하지 않거나 만료되었습니다."),
    INVALID_AUTH_CODE(HttpStatus.BAD_REQUEST, "인증번호가 일치하지 않습니다."),

    // ============================================================
    // 4. ADDRESS (배송지)
    // ============================================================
    ADDRESS_NOT_FOUND(HttpStatus.NOT_FOUND, "배송지 정보를 찾을 수 없습니다."),
    DEFAULT_ADDRESS_CANNOT_DELETE(HttpStatus.BAD_REQUEST, "기본 배송지는 삭제할 수 없습니다."),

    // ============================================================
    // 5. BOARD & COMMENT (게시글 및 댓글)
    // ============================================================
    BOARD_NOT_FOUND(HttpStatus.NOT_FOUND, "게시글을 찾을 수 없습니다."),
    COMMENT_NOT_FOUND(HttpStatus.NOT_FOUND, "댓글을 찾을 수 없습니다."),
    ALREADY_VOTED(HttpStatus.CONFLICT, "이미 투표에 참여하셨습니다."),
    VOTE_NOT_FOUND(HttpStatus.NOT_FOUND, "투표 기록을 찾을 수 없습니다."),
    ALREADY_LIKED(HttpStatus.CONFLICT, "이미 좋아요를 누른 상태입니다."),

    // ============================================================
    // 6. AUCTION (경매)
    // ============================================================
    AUCTION_NOT_FOUND(HttpStatus.NOT_FOUND, "경매 정보를 찾을 수 없습니다."),
    AUCTION_IN_PROGRESS(HttpStatus.BAD_REQUEST, "경매가 활성화되어 수정/삭제가 불가능합니다."),
    AUCTION_NOT_IN_PROGRESS(HttpStatus.BAD_REQUEST, "진행중인 경매가 아닙니다."),
    CANNOT_BID_OWN_AUCTION(HttpStatus.BAD_REQUEST, "본인의 경매물품에는 입찰할 수 없습니다."),
    BID_PRICE_TOO_LOW(HttpStatus.BAD_REQUEST, "현재가보다 높은 금액으로 입찰해야 합니다."),
    ALREADY_APPLIED_NOTIFICATION(HttpStatus.CONFLICT, "이미 알림 신청이 완료된 경매입니다."),
    ALREADY_AUCTION_LIKED(HttpStatus.CONFLICT, "이미 좋아요한 경매입니다."),
    AUCTION_LIKED_NOT_FOUND(HttpStatus.NOT_FOUND, "존재하지 않는 찜한 경매입니다."),
    ALREADY_EXPIRED_AUCTION(HttpStatus.BAD_REQUEST, "이미 종료된 경매입니다."),
    AUCTION_REMINDER_NOT_FOUND(HttpStatus.NOT_FOUND, "존재하지 않는 경매 알림입니다."),
    BID_PROCESS_BUSY(HttpStatus.TOO_MANY_REQUESTS, "다른 사용자가 입찰 진행중이거나 마감된 경매입니다."),
    AUCTION_ALREADY_SOLD(HttpStatus.BAD_REQUEST, "이미 낙찰된 경매입니다."),
    // ============================================================
    // 7. WINNING & DELIVERY (낙찰 및 배송)
    // ============================================================
    BID_NOT_FOUND(HttpStatus.NOT_FOUND, "낙찰 정보를 찾을 수 없습니다."),
    DELIVERY_ALREADY_STARTED(HttpStatus.BAD_REQUEST, "이미 배송이 시작되어 정보를 수정할 수 없습니다."),
    ALREADY_CONFIRMED_PURCHASE(HttpStatus.BAD_REQUEST, "이미 구매 확정된 상품입니다."),
    DELIVERY_NOT_FOUND(HttpStatus.NOT_FOUND, "배송 정보를 찾을 수 없습니다."),
    BID_SELLER_NOT_FOUND(HttpStatus.NOT_FOUND, "경매 판매자를 찾을 수 없습니다."),
    // ============================================================
    // 8. PAYMENT & POINT (결제 및 충전)
    // ============================================================
    CHARGE_PREPARE_NOT_FOUND(HttpStatus.NOT_FOUND, "충전 요청 내역을 찾을 수 없습니다."),
    INSUFFICIENT_BALANCE(HttpStatus.BAD_REQUEST, "잔액이 부족합니다."),
    PAYMENT_APPROVAL_FAILED(HttpStatus.INTERNAL_SERVER_ERROR, "결제 최종 승인 중 오류가 발생했습니다."),
    REMITTANCE_FAILED(HttpStatus.INTERNAL_SERVER_ERROR, "송금 요청에 실패했습니다."),
    CHARGE_AMOUNT_MISMATCH(HttpStatus.BAD_REQUEST, "충전 요청 금액이 상이합니다."),
    PAYMENT_ABORTED(HttpStatus.BAD_REQUEST, "결제 승인이 실패했습니다."),
    PAYMENT_UNSPECIFIED_ERROR(HttpStatus.BAD_REQUEST,"결제 유효 시간이 만료되어 결제가 취소되었습니다."),
    PAYMENT_PROCESSING_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "토스 결제 응답이 없습니다."),
    PAYMENT_WAITING_FOR_DEPOSIT(HttpStatus.BAD_REQUEST, "가상계좌 입금이 아직 완료되지 않았습니다."),
    PAYMENT_IN_PROGRESS(HttpStatus.BAD_REQUEST,"결제 인증은 완료되었으나, 아직 최종 승인되지 않았습니다."),
    PAYMENT_CANCELED(HttpStatus.BAD_REQUEST, "결제가 취소되었습니다."),
    PAYMENT_PARTIAL_CANCELED(HttpStatus.BAD_REQUEST, "결제가 부분 취소되었습니다."),
    PAYMENT_EXPIRED(HttpStatus.BAD_REQUEST,"결제 유효 시간이 만료되어 결제가 취소되었습니다."),
    PAYMENT_ALREADY_PROCESSED(HttpStatus.BAD_REQUEST, "이미 진행된 결제입니다."),
    CHARGE_PROCESS_BUSY(HttpStatus.CONFLICT, "이미 처리 중인 결제 요청입니다."),
    // ============================================================
    // 9. CHAT (채팅)
    // ============================================================
    CHAT_ROOM_NOT_FOUND(HttpStatus.NOT_FOUND, "채팅방을 찾을 수 없습니다."),
    CHAT_SEND_FAILED(HttpStatus.INTERNAL_SERVER_ERROR, "메시지 전송에 실패했습니다."),

    // ============================================================
    // 10. NOTIFICATION & OTHERS (알림/검색/기타)
    // ============================================================
    NOTIFICATION_NOT_FOUND(HttpStatus.NOT_FOUND, "알림을 찾을 수 없습니다."),
    CATEGORY_NOT_FOUND(HttpStatus.NOT_FOUND, "카테고리를 찾을 수 없습니다."),

    // ============================================================
    // 11. MEDIA (미디어)
    // ============================================================
    MEDIA_NOT_FOUND(HttpStatus.NOT_FOUND, "미디어 정보를 찾을 수 없습니다."),
    MEDIA_ACCESS_DENIED(HttpStatus.FORBIDDEN, "자신의 미디어가 아닙니다."),
    MEDIA_NOT_PROCESSABLE(HttpStatus.BAD_REQUEST, "미디어가 처리 가능한 상태가 아닙니다."),
    MEDIA_ALREADY_LINKED(HttpStatus.CONFLICT, "이미 다른 경매에 연결된 미디어입니다."),
    ALREADY_EXIST_RESOURCE(HttpStatus.CONFLICT, "이미 존재하는 리소스입니다.");

    private final HttpStatus httpStatus;
    private final String message;
}
