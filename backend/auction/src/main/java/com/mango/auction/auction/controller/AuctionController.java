package com.mango.auction.auction.controller;

import com.mango.auction.auction.dto.request.AuctionBidRequestDto;
import com.mango.auction.auction.dto.request.AuctionCreateRequestDto;
import com.mango.auction.auction.dto.request.AuctionRequestDto;
import com.mango.auction.auction.dto.request.AuctionUpdateRequestDto;
import com.mango.auction.auction.dto.response.AuctionActivityResponseDto;
import com.mango.auction.auction.dto.response.AuctionBidResponseDto;
import com.mango.auction.auction.dto.response.AuctionDetailResponseDto;
import com.mango.auction.auction.dto.response.AuctionLikeResponseDto;
import com.mango.auction.auction.dto.response.AuctionReminderResponseDto;
import com.mango.auction.auction.dto.response.AuctionShortsResponseDto;
import com.mango.auction.auction.dto.response.AuctionSimpleResponseDto;
import com.mango.auction.auction.dto.response.RecentAuctionResponseDto;
import com.mango.auction.auction.service.AuctionService;
import com.mango.auction.common.dto.BaseResponse;
import com.mango.auction.common.dto.CursorPageResponseDto;
import com.mango.auction.common.dto.CursorRequestDto;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.ws.rs.Path;
import java.net.URI;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/auctions")
public class AuctionController {

    private final AuctionService auctionService;

    @PostMapping
    public ResponseEntity<BaseResponse<AuctionDetailResponseDto>> createAuction(
//        @AuthenticationPrincipal CustomUserDetails customUserDetails,
        @RequestBody @Valid AuctionCreateRequestDto auctionCreateRequestDto
    ) {
        AuctionDetailResponseDto auctionDetailResponseDto = auctionService.createAuction(1L,
            auctionCreateRequestDto);

        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
            .path("/{id}")
            .buildAndExpand(auctionDetailResponseDto.id())
            .toUri();

        return ResponseEntity.created(location)
            .body(BaseResponse.success("경매 생성 성공", auctionDetailResponseDto));
    }

    @GetMapping("/{auctionId}")
    public ResponseEntity<BaseResponse<AuctionDetailResponseDto>> getAuctionDetail(
//        @AuthenticationPrincipal CustomUserDetails customUserDetails,
        @PathVariable Long auctionId
    ) {
        AuctionDetailResponseDto auctionDetailResponseDto = auctionService.getAuction(1L,
            auctionId);

        return ResponseEntity.ok(BaseResponse.success("경매 조회 성공", auctionDetailResponseDto));
    }

    @PatchMapping("/{auctionId}")
    public ResponseEntity<BaseResponse<AuctionDetailResponseDto>> updateAuction(
        //        @AuthenticationPrincipal CustomUserDetails customUserDetails,
        @PathVariable Long auctionId,
        @RequestBody @Valid AuctionUpdateRequestDto auctionUpdateRequestDto
    ) {
        AuctionDetailResponseDto auctionDetailResponseDto = auctionService.updateAuction(1L,
            auctionId,
            auctionUpdateRequestDto);

        return ResponseEntity.ok(BaseResponse.success("경매 수정 성공", auctionDetailResponseDto));
    }


    @DeleteMapping("/{auctionId}")
    public ResponseEntity<BaseResponse<Void>> deleteAuction(
//        @AuthenticationPrincipal CustomUserDetails customUserDetails,
        @PathVariable Long auctionId
    ) {
        auctionService.deleteAuction(1L, auctionId);

        return ResponseEntity.ok(BaseResponse.success("경매 삭제 성공"));
    }

    @PostMapping("/{auctionId}/likes")
    public ResponseEntity<BaseResponse<Void>> addAuctionLikes(
//        @AuthenticationPrincipal CustomUserDetails customUserDetails,
        @PathVariable Long auctionId
    ) {
        auctionService.addAuctionLikes(1L, auctionId);

        return ResponseEntity.ok(BaseResponse.success("경매 찜 성공"));
    }

    @DeleteMapping("/{auctionId}/likes")
    public ResponseEntity<BaseResponse<Void>> cancelAuctionLikes(
//        @AuthenticationPrincipal CustomUserDetails customUserDetails,
        @PathVariable Long auctionId
    ) {
        auctionService.deleteAuctionLikes(1L, auctionId);

        return ResponseEntity.ok(BaseResponse.success("경매 찜 해제 성공"));
    }

    @GetMapping
    public ResponseEntity<BaseResponse<CursorPageResponseDto<AuctionSimpleResponseDto>>> getAuctions(
//        @AuthenticationPrincipal CustomUserDetails customUserDetails,
        @ModelAttribute @Valid AuctionRequestDto auctionRequestDto
    ) {
        CursorPageResponseDto<AuctionSimpleResponseDto> auctionsWithCursor = auctionService.getAuctionsWithCursor(
            1L,
            auctionRequestDto);
        return ResponseEntity.ok(BaseResponse.success("경매 리스트 조회 성공", auctionsWithCursor));
    }

    @GetMapping("/likes")
    public ResponseEntity<BaseResponse<CursorPageResponseDto<AuctionLikeResponseDto>>> getAuctionLikes(
        //        @AuthenticationPrincipal CustomUserDetails customUserDetails,
        @ModelAttribute CursorRequestDto cursorRequestDto
    ) {
        CursorPageResponseDto<AuctionLikeResponseDto> auctionsWithCursor = auctionService.getAuctionLikesWithCursor(
            1L,
            cursorRequestDto);
        return ResponseEntity.ok(BaseResponse.success("찜한 경매 리스트 조회 성공", auctionsWithCursor));
    }

    @GetMapping("/history")
    public ResponseEntity<BaseResponse<CursorPageResponseDto<RecentAuctionResponseDto>>> getAuctionRecent(
        //        @AuthenticationPrincipal CustomUserDetails customUserDetails,
        @ModelAttribute CursorRequestDto cursorRequestDto
    ) {
        CursorPageResponseDto<RecentAuctionResponseDto> auctionsWithCursor = auctionService.getAuctionRecentWithCursor(
            1L,
            cursorRequestDto);
        return ResponseEntity.ok(BaseResponse.success("최근 본 경매 리스트 조회 성공", auctionsWithCursor));
    }

    @GetMapping("/reminders")
    public ResponseEntity<BaseResponse<CursorPageResponseDto<AuctionReminderResponseDto>>> getAuctionReminders(
        //        @AuthenticationPrincipal CustomUserDetails customUserDetails,
        @ModelAttribute CursorRequestDto cursorRequestDto
    ) {
        CursorPageResponseDto<AuctionReminderResponseDto> auctionReminderWithCursor = auctionService.getAuctionReminderWithCursor(
            1L, cursorRequestDto);

        return ResponseEntity.ok(
            BaseResponse.success("예약 알림 경매 리스트 조회 성공", auctionReminderWithCursor));
    }

    @PostMapping("/{auctionId}/reminders")
    public ResponseEntity<BaseResponse<?>> addAuctionReminder(
        //        @AuthenticationPrincipal CustomUserDetails customUserDetails,
        @PathVariable Long auctionId
    ) {
        auctionService.addAuctionReminder(1L, auctionId);
        return ResponseEntity.ok(BaseResponse.success("경매 예약 알림 신청 성공"));
    }

    @DeleteMapping("/{auctionId}/reminders")
    public ResponseEntity<BaseResponse<?>> cancelAuctionReminder(
        //        @AuthenticationPrincipal CustomUserDetails customUserDetails,
        @PathVariable Long auctionId
    ) {
        auctionService.cancelAuctionReminder(1L, auctionId);
        return ResponseEntity.ok(BaseResponse.success("경매 예약 알림 취소 성공"));
    }

    @GetMapping("users/{userId}")
    public ResponseEntity<BaseResponse<CursorPageResponseDto<AuctionSimpleResponseDto>>> getUsersAuctions(
        //        @AuthenticationPrincipal CustomUserDetails customUserDetails,
        @ModelAttribute CursorRequestDto cursorRequestDto
    ) {
        CursorPageResponseDto<AuctionSimpleResponseDto> usersAuctions = auctionService.getUsersAuctions(
            1L, cursorRequestDto);
        return ResponseEntity.ok(BaseResponse.success("유저 경매 리스트 조회 성공", usersAuctions));
    }

    @PostMapping("/{auctionId}/bids")
    public ResponseEntity<BaseResponse<AuctionBidResponseDto>> bidsOnAuctions(
        //        @AuthenticationPrincipal CustomUserDetails customUserDetails,
        @PathVariable Long auctionId,
        @ModelAttribute AuctionBidRequestDto auctionBidRequestDto,
        @RequestAttribute LocalDateTime arrivalTime
    ) {
        AuctionBidResponseDto auctionBidResponseDto = auctionService.bidsOnAuctions(1L, auctionId,
            auctionBidRequestDto, arrivalTime);

        return ResponseEntity.ok(BaseResponse.success("경매 낙찰 성공", auctionBidResponseDto));
    }

    @GetMapping("/activity/{userId}")
    public AuctionActivityResponseDto getAuctionActivity(@PathVariable("userId") Long userId) {
        AuctionActivityResponseDto auctionActivityResponseDto = new AuctionActivityResponseDto(
            Collections.emptyList(), Collections.emptyList(), Collections.emptyList());

        return auctionActivityResponseDto;
    }

    @PostMapping("/shorts")
    List<AuctionShortsResponseDto> getAuctionShortsBulk(@RequestBody List<Long> auctionIdList,
        @RequestParam(value = "userId", required = false) Long userId) {
        List<AuctionShortsResponseDto> auctionShortsResponseDtoList = null;

        return auctionShortsResponseDtoList;
    }
}
