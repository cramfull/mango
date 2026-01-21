package com.mango.core.auction.controller;

import com.mango.core.auction.dto.request.AuctionCreateRequestDto;
import com.mango.core.auction.dto.request.AuctionUpdateRequestDto;
import com.mango.core.auction.dto.response.AuctionResponseDto;
import com.mango.core.auction.service.AuctionService;
import com.mango.core.common.dto.BaseResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.net.URI;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/auctions")
public class AuctionController {

    private final AuctionService auctionService;

    @PostMapping
    public ResponseEntity<BaseResponse<AuctionResponseDto>> createAuction(
//        @AuthenticationPrincipal CustomUserDetails customUserDetails,
        @RequestBody @Valid AuctionCreateRequestDto auctionCreateRequestDto
    ){
        AuctionResponseDto auctionResponseDto = auctionService.createAuction(1L, auctionCreateRequestDto);

        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
            .path("/{id}")
            .buildAndExpand(auctionResponseDto.id())
            .toUri();

        return ResponseEntity.created(location)
            .body(BaseResponse.success("경매 생성 성공", auctionResponseDto));
    }

    @GetMapping("/{auctionId}")
    public ResponseEntity<BaseResponse<AuctionResponseDto>> getAuctionDetail(
//        @AuthenticationPrincipal CustomUserDetails customUserDetails,
        @NotNull @PathVariable Long auctionId
    ) {
        AuctionResponseDto auctionResponseDto = auctionService.getAuction(1L, auctionId);

        return ResponseEntity.ok(BaseResponse.success("경매 조회 성공", auctionResponseDto));
    }

    @PatchMapping("/{auctionId}")
    public ResponseEntity<BaseResponse<AuctionResponseDto>> updateAuction(
        //        @AuthenticationPrincipal CustomUserDetails customUserDetails,
        @NotNull @PathVariable Long auctionId,
        @RequestBody @Valid AuctionUpdateRequestDto auctionUpdateRequestDto
    ){
        AuctionResponseDto auctionResponseDto = auctionService.updateAuction(1L, auctionId,
            auctionUpdateRequestDto);

        return ResponseEntity.ok(BaseResponse.success("경매 수정 성공", auctionResponseDto));
    }


    @DeleteMapping("/{auctionId}")
    public ResponseEntity<BaseResponse<Void>> deleteAuction(
//        @AuthenticationPrincipal CustomUserDetails customUserDetails,
        @NotNull @PathVariable Long auctionId
    ){
        auctionService.deleteAuction(1L, auctionId);
        
        return ResponseEntity.ok(BaseResponse.success("경매 삭제 성공"));
    }

    @PostMapping("/{auctionId}/likes")
    public ResponseEntity<BaseResponse<Void>> addAuctionLikes(
//        @AuthenticationPrincipal CustomUserDetails customUserDetails,
        @NotNull @PathVariable Long auctionId
    ) {
        auctionService.addAuctionLikes(1L, auctionId);

        return ResponseEntity.ok(BaseResponse.success("경매 찜 성공"));
    }

    @DeleteMapping("/{auctionId}/likes")
    public ResponseEntity<BaseResponse<Void>> deleteAuctionLikes(
//        @AuthenticationPrincipal CustomUserDetails customUserDetails,
        @NotNull @PathVariable Long auctionId
    ) {
        auctionService.deleteAuctionLikes(1L, auctionId);

        return ResponseEntity.ok(BaseResponse.success("경매 찜 해제 성공"));
    }
}
