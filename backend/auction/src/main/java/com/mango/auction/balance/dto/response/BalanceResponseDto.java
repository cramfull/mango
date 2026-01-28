package com.mango.auction.balance.dto.response;

import com.mango.auction.balance.entity.BalanceType;
import java.time.LocalDateTime;
import lombok.Builder;

@Builder
public record BalanceResponseDto(
    Long id,
    Long amount,
    BalanceType balanceType,
    String description,
    LocalDateTime createdAt
) {

    public static BalanceResponseDto of(Long id, Long amount, BalanceType balanceType,
        String description, LocalDateTime createdAt) {
        return BalanceResponseDto.builder()
            .id(id)
            .amount(amount)
            .balanceType(balanceType)
            .description(description)
            .createdAt(createdAt)
            .build();
    }
}
