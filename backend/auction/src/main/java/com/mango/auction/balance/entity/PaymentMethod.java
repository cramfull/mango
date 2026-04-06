package com.mango.auction.balance.entity;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonValue;
import java.util.Arrays;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public enum PaymentMethod {
    CARD("카드"),
    VIRTUAL_ACCOUNT("가상계좌"),
    EASY_PAY("간편결제"),
    MOBILE_PHONE("휴대폰"),
    TRANSFER("계좌이체"),
    CULTURE_GIFT("문화상품권"),
    BOOK_GIFT("도서문화상품권"),
    GAME_GIFT("게임문화상품권");

    private final String korName;


    @JsonCreator
    public static PaymentMethod findByKorName(String korName) {
        return Arrays.stream(values())
            .filter(method -> method.korName.equals(korName))
            .findFirst()
            .orElseThrow(() -> new IllegalArgumentException("지원하지 않는 결제 수단입니다: " + korName));
    }

    @JsonValue
    public String getKorName() {
        return korName;
    }
}
