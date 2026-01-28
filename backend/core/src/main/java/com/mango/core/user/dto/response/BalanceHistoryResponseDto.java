package com.mango.core.user.dto.response;

import java.time.LocalDateTime;

public record BalanceHistoryResponseDto(
    Long id,
    Long amount,
    String balanceType,
    String description,
    LocalDateTime createdAt
) {
}
