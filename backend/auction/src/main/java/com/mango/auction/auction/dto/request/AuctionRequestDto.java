package com.mango.auction.auction.dto.request;

import com.mango.auction.auction.constant.AuctionSortType;
import com.mango.auction.auction.entity.AuctionStatus;
import com.mango.auction.common.exception.CustomException;
import com.mango.auction.common.exception.ErrorCode;
import java.util.List;
import org.springframework.util.StringUtils;

// RequestParam Dto
public record AuctionRequestDto(
    List<Long> categoryIds,
    String status,
    Long cursorId,
    String cursorValue,
    AuctionSortType by,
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

        if (by == null) {
            by = AuctionSortType.SOON;
        }

        if (StringUtils.hasText(status)) {
            if (!"PAST".equalsIgnoreCase(status.trim())) {
                try {
                    AuctionStatus.valueOf(status.toUpperCase().trim());
                } catch (IllegalArgumentException e) {
                    throw new CustomException(ErrorCode.INVALID_PARAMETER);
                }
            }
        }
    }
}
