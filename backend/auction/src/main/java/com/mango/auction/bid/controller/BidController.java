package com.mango.auction.bid.controller;

import com.mango.auction.auction.dto.request.AuctionRequestDto;
import com.mango.auction.auction.dto.response.AuctionSimpleResponseDto;
import com.mango.auction.bid.dto.request.DeliveryUpdateRequestDto;
import com.mango.auction.bid.dto.response.BidResponseDto;
import com.mango.auction.bid.service.BidService;
import com.mango.auction.common.dto.BaseResponse;
import com.mango.auction.common.dto.CursorPageResponseDto;
import com.mango.auction.common.dto.CursorRequestDto;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@RequestMapping("/api/v1/bids")
@RequiredArgsConstructor
public class BidController {

    private final BidService bidService;

    @GetMapping("/{bidId}")
    public ResponseEntity<BaseResponse<BidResponseDto>> getBidDetail(
        @RequestHeader("X-USER-ID") Long userId,
        @PathVariable Long bidId
    ) {
        BidResponseDto bidResponseDto = bidService.getBidDetail(userId, bidId);
        return ResponseEntity.ok(
            BaseResponse.success("낙찰 정보 조회 성공", bidResponseDto));
    }

    @PatchMapping("/{bidId}/deliveries")
    public ResponseEntity<BaseResponse<Void>> updateBidsDelivery(
        @RequestHeader("X-USER-ID") Long userId,
        @RequestBody @Valid DeliveryUpdateRequestDto deliveryUpdateRequestDto,
        @PathVariable Long bidId
    ){
        bidService.updateBidsDelivery(userId, bidId,
            deliveryUpdateRequestDto);
        return ResponseEntity.ok(
            BaseResponse.success("운송 정보 업데이트 성공"));
    }

    @PatchMapping("/{bidId}")
    public ResponseEntity<BaseResponse<Void>> buyerConfirmBids(
        @RequestHeader("X-USER-ID") Long userId,
        @PathVariable Long bidId
    ){
        bidService.buyerConfirmBids(userId, bidId);
        return ResponseEntity.ok(
            BaseResponse.success("구매 확정 성공"));
    }

    @GetMapping("/users")
    public ResponseEntity<BaseResponse<CursorPageResponseDto<AuctionSimpleResponseDto>>> getUsersBids(
        @RequestHeader("X-USER-ID") Long userId,
        @ModelAttribute AuctionRequestDto auctionRequestDto
    ) {
        CursorPageResponseDto<AuctionSimpleResponseDto> bids =
            bidService.getUsersBids(userId, auctionRequestDto);

        return ResponseEntity.ok(BaseResponse.success("낙찰 내역 조회 성공", bids));
    }
}
