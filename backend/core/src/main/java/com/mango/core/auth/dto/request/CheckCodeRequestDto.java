package com.mango.core.auth.dto.request;

public record CheckCodeRequestDto(
    String phone,
    String code) {

}
