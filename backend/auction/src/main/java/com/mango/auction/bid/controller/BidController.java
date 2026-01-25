package com.mango.auction.bid.controller;

import com.mango.auction.auction.dto.response.AuctionSimpleResponseDto;
import com.mango.auction.bid.dto.request.DeliveryUpdateRequestDto;
import com.mango.auction.bid.dto.response.BidResponseDto;
import com.mango.auction.bid.service.BidService;
import com.mango.auction.common.dto.BaseResponse;
import com.mango.auction.common.dto.CursorPageResponseDto;
import com.mango.auction.common.dto.CursorRequestDto;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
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
//        @AuthenticationPrincipal CustomUserDetails customUserDetails,
        @PathVariable Long bidId
    ) {
        BidResponseDto bidResponseDto = bidService.getBidDetail(1L, bidId);
        return ResponseEntity.ok(
            BaseResponse.success("낙찰 정보 조회 성공", bidResponseDto));
    }

    @PatchMapping("/{bidId}/deliveries")
    public ResponseEntity<BaseResponse<Void>> updateBidsDelivery(
        //        @AuthenticationPrincipal CustomUserDetails customUserDetails,
        @ModelAttribute DeliveryUpdateRequestDto deliveryUpdateRequestDto,
        @PathVariable Long bidId
    ){
        bidService.updateBidsDelivery(1L, bidId,
            deliveryUpdateRequestDto);
        return ResponseEntity.ok(
            BaseResponse.success("운송 정보 업데이트 성공"));
    }

    @PatchMapping("/{bidId}")
    public ResponseEntity<BaseResponse<Void>> buyerConfirmBids(
        //        @AuthenticationPrincipal CustomUserDetails customUserDetails,
        @PathVariable Long bidId
    ){
        bidService.buyerConfirmBids(1L, bidId);
        return ResponseEntity.ok(
            BaseResponse.success("운송 정보 업데이트 성공"));
    }

    @GetMapping("/users")
    public ResponseEntity<BaseResponse<CursorPageResponseDto<AuctionSimpleResponseDto>>> getUsersBids(
        //        @AuthenticationPrincipal CustomUserDetails customUserDetails,
        @ModelAttribute CursorRequestDto cursorRequestDto
    ) {
        return null;
    }
}
