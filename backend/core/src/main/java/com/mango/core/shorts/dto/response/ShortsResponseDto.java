package com.mango.core.shorts.dto.response;

public record ShortsResponseDto<T>(
    String type,
    T content
) {

    public static <T> ShortsResponseDto<T> of(String type, T content) {
        return new ShortsResponseDto<>(type, content);
    }
}
