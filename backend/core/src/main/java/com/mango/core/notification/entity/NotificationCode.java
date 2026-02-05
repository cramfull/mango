package com.mango.core.notification.entity;

import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public enum NotificationCode {
    AUCTION_OPEN("'auctionTitle' 상품의 경매가 임박했습니다."),
    AUCTION_START("'auctionTitle' 상품의 경매가 시작되었습니다."),

    AUCTION_SOLD("{회원}님이 올리신 'auctionTitle' 상품이 낙찰되었습니다!"),
    AUCTION_EXPIRED("{회원}님이 올리신 'auctionTitle' 상품이 유찰되었습니다."),

    DELIVERY_NEW("{회원}님이 구매하신 'auctionTitle' 운송 정보가 등록되었습니다."),
    DELIVERY_UPDATE("{회원}님이 구매하신 'auctionTitle' 운송 정보가 수정되었습니다."),

    COMMENT_NEW("senderNickName 님이 'auctionTitle' 게시글에 새 댓글을 남겼습니다."),
    COMMENT_NESTED("senderNickName 님이 회원님의 댓글에 답글을 남겼습니다."),
    COMMENT_LIKE("senderNickName 님이 회원님의 댓글을 좋아합니다."),

    SYSTEM("시스템 메시지입니다.");

    private final String message;
}
