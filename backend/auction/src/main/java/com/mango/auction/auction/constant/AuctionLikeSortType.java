package com.mango.auction.auction.constant;

import static com.mango.auction.auction.entity.QAuction.auction;
import static com.mango.auction.auction.entity.QAuctionLike.auctionLike;

import com.mango.auction.auction.dto.request.AuctionLikeRequestDto;
import com.mango.auction.auction.dto.response.AuctionLikeResponseDto;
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
public enum AuctionLikeSortType {
    LATEST("최신순",
        (dto) -> dto.cursorId() == null ? null : auctionLike.id.lt(dto.cursorId()),
        () -> new OrderSpecifier[]{new OrderSpecifier<>(Order.DESC, auctionLike.id)},
        (item) -> null),

    SOON("마감임박순",
        (dto) -> {
            if (!StringUtils.hasText(dto.cursorValue()) || dto.cursorId() == null) {
                return null;
            }
            LocalDateTime cursorEndAt = LocalDateTime.parse(dto.cursorValue());
            // endAt > cursorEndAt OR (endAt == cursorEndAt AND auctionLikeId > cursorId)
            return auction.endAt.gt(cursorEndAt)
                .or(auction.endAt.eq(cursorEndAt).and(auctionLike.id.gt(dto.cursorId())));
        },
        () -> new OrderSpecifier[]{
            new OrderSpecifier<>(Order.DESC, auction.endAt),
            new OrderSpecifier<>(Order.DESC, auctionLike.id)
        },
        (item) -> item.auctionSimpleResponseDto().endAt().toString());

    private final String description;
    private final Function<AuctionLikeRequestDto, BooleanExpression> cursorFilter;
    private final Supplier<OrderSpecifier<?>[]> orderSpecifier;
    private final Function<AuctionLikeResponseDto, String> valueExtractor;
}
