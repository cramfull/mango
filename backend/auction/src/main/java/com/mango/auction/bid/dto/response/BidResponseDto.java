package com.mango.auction.bid.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonInclude.Include;
import com.mango.auction.bid.entity.Bid;
import com.mango.auction.bid.entity.Delivery;
import com.mango.auction.bid.entity.EscrowStatus;
import com.mango.auction.user.entity.Address;
import java.time.LocalDateTime;

@JsonInclude(Include.NON_NULL)
public record BidResponseDto (
    Long id,
    Long price,
    EscrowStatus escrowStatus,
    LocalDateTime createdAt,
    Long auctionId,
    String title,
    DeliveryResponseDto delivery,
    Boolean isDefaultAddress,
    String alias
) {

    public static BidResponseDto from(Bid bid, Delivery delivery, Address address) {
        return new BidResponseDto(
            bid.getId(),
            bid.getPrice(),
            bid.getEscrowStatus(),
            bid.getCreatedAt(),
            bid.getAuction().getId(),
            bid.getAuction().getTitle(),
            DeliveryResponseDto.from(delivery),
            address.getIsDefault(),
            address.getAlias()
        );
    }

    public static BidResponseDto from(Bid bid, Delivery delivery) {
        return new BidResponseDto(
            bid.getId(),
            bid.getPrice(),
            bid.getEscrowStatus(),
            bid.getCreatedAt(),
            bid.getAuction().getId(),
            bid.getAuction().getTitle(),
            DeliveryResponseDto.from(delivery),
            null,
            null
        );
    }
}
