package com.mango.auction.bid.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.mango.auction.bid.entity.EscrowStatus;
import java.time.LocalDateTime;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record BidSimpleResponseDto(
    Long id,
    Long price,
    EscrowStatus escrowStatus,
    LocalDateTime createdAt
) {}
