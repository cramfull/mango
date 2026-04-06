package com.mango.auction.auction.constant;

import static com.mango.auction.bid.entity.QBid.bid;

import com.mango.auction.bid.dto.request.BidListRequestDto;
import com.mango.auction.auction.dto.response.AuctionSimpleResponseDto;
import com.querydsl.core.types.Order;
import com.querydsl.core.types.OrderSpecifier;
import com.querydsl.core.types.dsl.BooleanExpression;
import java.util.function.Function;
import java.util.function.Supplier;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum BidSortType {
    LATEST("최신순",
        (dto) -> dto.cursorId() == null ? null : bid.id.lt(dto.cursorId()),
        () -> new OrderSpecifier[]{new OrderSpecifier<>(Order.DESC, bid.id)},
        (item) -> null);

    private final String description;
    private final Function<BidListRequestDto, BooleanExpression> cursorFilter;
    private final Supplier<OrderSpecifier<?>[]> orderSpecifier;
    private final Function<AuctionSimpleResponseDto, String> valueExtractor;
}