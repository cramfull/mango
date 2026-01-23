package com.mango.core.auction.dto.request;

import com.mango.core.auction.entity.AuctionStatus;
import com.mango.core.common.exception.CustomException;
import com.mango.core.common.exception.ErrorCode;
import java.util.List;
import org.springframework.util.StringUtils;

public record AuctionRequestDto(
    List<Long> categoryIds,
    String status,
    Long cursorId,
    Integer size

) {

    public AuctionRequestDto{
        if (categoryIds == null || categoryIds.isEmpty()) {
            categoryIds = List.of();
        }

        if (size == null || size < 1) {
            size = 20;
        } else if (size > 50) {
            size = 50;
        }

        if (StringUtils.hasText(status)) {
            if ("PAST".equalsIgnoreCase(status.trim())) {
                try {
                    AuctionStatus.valueOf(status.toUpperCase().trim());
                } catch (IllegalArgumentException e) {
                    throw new CustomException(ErrorCode.INVALID_PARAMETER);
                }
            }
        }
    }
}
