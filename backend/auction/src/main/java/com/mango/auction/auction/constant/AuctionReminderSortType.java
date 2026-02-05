package com.mango.auction.auction.constant;

import static com.mango.auction.auction.entity.QAuction.auction;
import static com.mango.auction.auction.entity.QAuctionReminder.auctionReminder;

import com.mango.auction.auction.dto.request.AuctionReminderRequestDto;
import com.mango.auction.auction.dto.response.AuctionReminderResponseDto;
import com.querydsl.core.types.Order;
import com.querydsl.core.types.OrderSpecifier;
import com.querydsl.core.types.dsl.BooleanExpression;
import java.time.LocalDateTime;
import java.util.function.Function;
import java.util.function.Supplier;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.util.StringUtils;

@Getter
@RequiredArgsConstructor
public enum AuctionReminderSortType {
    LATEST("최신순",
        (dto) -> dto.cursorId() == null ? null : auctionReminder.id.lt(dto.cursorId()),
        () -> new OrderSpecifier[]{new OrderSpecifier<>(Order.DESC, auctionReminder.id.max())},
        (item) -> null),

    SOON("마감임박순",
        (dto) -> {
            if (!StringUtils.hasText(dto.cursorValue()) || dto.cursorId() == null) {
                return null;
            }
            LocalDateTime cursorEndAt = LocalDateTime.parse(dto.cursorValue());
            // Filter considering GroupBy:
            // We use auctionReminder.id here (which will be aggregated to max or matches unique item).
            return auction.endAt.gt(cursorEndAt)
                .or(auction.endAt.eq(cursorEndAt).and(auctionReminder.id.gt(dto.cursorId())));
        },
        () -> new OrderSpecifier[]{
            new OrderSpecifier<>(Order.ASC, auction.endAt),
            new OrderSpecifier<>(Order.ASC, auctionReminder.id.max())
        },
        (item) -> item.auction().endAt().toString());

    private final String description;
    private final Function<AuctionReminderRequestDto, BooleanExpression> cursorFilter;
    private final Supplier<OrderSpecifier<?>[]> orderSpecifier;
    private final Function<AuctionReminderResponseDto, String> valueExtractor;
}