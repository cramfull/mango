package com.mango.auction.common.validation;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum ValidationType {

    // 숫자만 허용 (문자, 특수문자 X)
    NUMBER("^[0-9]*$", "숫자만 입력 가능합니다."),

    // 특수문자 금지 (한글, 영어, 숫자, 공백 허용)
    NO_SYMBOL("^[a-zA-Z0-9가-힣\\s]*$", "특수문자는 사용할 수 없습니다.");

    private final String pattern;
    private final String defaultMessage;
}