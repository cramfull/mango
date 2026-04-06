package com.mango.auction.auction.controller;

import com.mango.auction.auction.dto.request.AuctionBidRequestDto;
import com.mango.auction.auction.dto.request.AuctionCreateRequestDto;
import com.mango.auction.auction.dto.request.AuctionLikeRequestDto;
import com.mango.auction.auction.dto.request.AuctionReminderRequestDto;
import com.mango.auction.auction.dto.request.AuctionRequestDto;
import com.mango.auction.auction.dto.request.AuctionUpdateRequestDto;
import com.mango.auction.auction.dto.response.AuctionActivityResponseDto;
import com.mango.auction.auction.dto.response.AuctionBidResponseDto;
import com.mango.auction.auction.dto.response.AuctionCreateResponseDto;
import com.mango.auction.auction.dto.response.AuctionDetailResponseDto;
import com.mango.auction.auction.dto.response.AuctionLikeResponseDto;
import com.mango.auction.auction.dto.response.AuctionReminderResponseDto;
import com.mango.auction.auction.dto.response.AuctionShortsResponseDto;
import com.mango.auction.auction.dto.response.AuctionSimpleResponseDto;
import com.mango.auction.auction.dto.response.AuctionUpdateResponseDto;
import com.mango.auction.auction.service.AuctionService;
import com.mango.auction.auction.service.AuctionShortsService;
import com.mango.auction.common.dto.BaseResponse;
import com.mango.auction.common.dto.CursorPageResponseDto;
import com.mango.auction.common.dto.CursorRequestDto;
import com.mango.auction.common.dto.ListResponseDto;
import jakarta.validation.Valid;
import java.net.URI;
import java.time.LocalDateTime;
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
import org.springframework.web.bind.annotation.RequestHeader;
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
    private final AuctionShortsService auctionShortsService;

    @PostMapping
    public ResponseEntity<BaseResponse<AuctionCreateResponseDto>> createAuction(
        @RequestHeader("X-USER-ID") Long userId,
        @RequestBody @Valid AuctionCreateRequestDto auctionCreateRequestDto
    ) {
        AuctionCreateResponseDto auctionCreateResponseDto = auctionService.createAuction(userId,
            auctionCreateRequestDto);

        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
            .path("/{id}")
            .buildAndExpand(auctionCreateResponseDto.auctionId())
            .toUri();

        return ResponseEntity.created(location)
            .body(BaseResponse.success("경매 생성 성공", auctionCreateResponseDto));
    }

    @GetMapping("/{auctionId}")
    public ResponseEntity<BaseResponse<AuctionDetailResponseDto>> getAuctionDetail(
        @RequestHeader("X-USER-ID") Long userId,
        @PathVariable Long auctionId
    ) {
        AuctionDetailResponseDto auctionDetailResponseDto = auctionService.getAuction(userId,
            auctionId);

        return ResponseEntity.ok(BaseResponse.success("경매 조회 성공", auctionDetailResponseDto));
    }

    @PatchMapping("/{auctionId}")
    public ResponseEntity<BaseResponse<AuctionUpdateResponseDto>> updateAuction(
        @RequestHeader("X-USER-ID") Long userId,
        @PathVariable Long auctionId,
        @RequestBody @Valid AuctionUpdateRequestDto auctionUpdateRequestDto
    ) {
        AuctionUpdateResponseDto auctionUpdateResponseDto = auctionService.updateAuction(userId,
            auctionId,
            auctionUpdateRequestDto);

        return ResponseEntity.ok(BaseResponse.success("경매 수정 성공", auctionUpdateResponseDto));
    }


    @DeleteMapping("/{auctionId}")
    public ResponseEntity<BaseResponse<Void>> deleteAuction(
        @RequestHeader("X-USER-ID") Long userId,
        @PathVariable Long auctionId
    ) {
        auctionService.deleteAuction(userId, auctionId);

        return ResponseEntity.ok(BaseResponse.success("경매 삭제 성공"));
    }

    @PostMapping("/{auctionId}/likes")
    public ResponseEntity<BaseResponse<Void>> addAuctionLikes(
        @RequestHeader("X-USER-ID") Long userId,
        @PathVariable Long auctionId
    ) {
        auctionService.addAuctionLikes(userId, auctionId);

        return ResponseEntity.ok(BaseResponse.success("경매 찜 성공"));
    }

    @DeleteMapping("/{auctionId}/likes")
    public ResponseEntity<BaseResponse<Void>> cancelAuctionLikes(
        @RequestHeader("X-USER-ID") Long userId,
        @PathVariable Long auctionId
    ) {
        auctionService.deleteAuctionLikes(userId, auctionId);

        return ResponseEntity.ok(BaseResponse.success("경매 찜 해제 성공"));
    }

    @GetMapping
    public ResponseEntity<BaseResponse<CursorPageResponseDto<AuctionSimpleResponseDto>>> getAuctions(
        @RequestHeader(value = "X-USER-ID", required = false) Long userId,
        @ModelAttribute @Valid AuctionRequestDto auctionRequestDto
    ) {
        CursorPageResponseDto<AuctionSimpleResponseDto> auctionsWithCursor = auctionService.getAuctionsWithCursor(
            userId,
            auctionRequestDto);
        return ResponseEntity.ok(BaseResponse.success("경매 리스트 조회 성공", auctionsWithCursor));
    }

    @GetMapping("/likes")
    public ResponseEntity<BaseResponse<CursorPageResponseDto<AuctionLikeResponseDto>>> getAuctionLikes(
        @RequestHeader("X-USER-ID") Long userId,
        @ModelAttribute AuctionLikeRequestDto auctionLikeRequestDto
    ) {
        CursorPageResponseDto<AuctionLikeResponseDto> auctionsWithCursor = auctionService.getAuctionLikesWithCursor(
            userId,
            auctionLikeRequestDto);
        return ResponseEntity.ok(BaseResponse.success("찜한 경매 리스트 조회 성공", auctionsWithCursor));
    }

    @GetMapping("/history")
    public ResponseEntity<BaseResponse<ListResponseDto<AuctionSimpleResponseDto>>> getAuctionRecent(
        @RequestHeader("X-USER-ID") Long userId
    ) {
        ListResponseDto<AuctionSimpleResponseDto> recentAuctions = auctionService.getRecentAuctions(
            userId);
        return ResponseEntity.ok(BaseResponse.success("최근 본 경매 리스트 조회 성공", recentAuctions));
    }

    @GetMapping("/reminders")
    public ResponseEntity<BaseResponse<CursorPageResponseDto<AuctionReminderResponseDto>>> getAuctionReminders(
        @RequestHeader("X-USER-ID") Long userId,
        @ModelAttribute AuctionReminderRequestDto auctionReminderRequestDto
    ) {
        CursorPageResponseDto<AuctionReminderResponseDto> auctionReminderWithCursor = auctionService.getAuctionReminderWithCursor(
            userId, auctionReminderRequestDto);

        return ResponseEntity.ok(
            BaseResponse.success("예약 알림 경매 리스트 조회 성공", auctionReminderWithCursor));
    }

    @PostMapping("/{auctionId}/reminders")
    public ResponseEntity<BaseResponse<?>> addAuctionReminder(
        @RequestHeader("X-USER-ID") Long userId,
        @PathVariable Long auctionId
    ) {
        auctionService.addAuctionReminder(userId, auctionId);
        return ResponseEntity.ok(BaseResponse.success("경매 예약 알림 신청 성공"));
    }

    @DeleteMapping("/{auctionId}/reminders")
    public ResponseEntity<BaseResponse<?>> cancelAuctionReminder(
        @RequestHeader("X-USER-ID") Long userId,
        @PathVariable Long auctionId
    ) {
        auctionService.cancelAuctionReminder(userId, auctionId);
        return ResponseEntity.ok(BaseResponse.success("경매 예약 알림 취소 성공"));
    }

    @GetMapping("users/{userId}")
    public ResponseEntity<BaseResponse<CursorPageResponseDto<AuctionSimpleResponseDto>>> getUsersAuctions(
        @RequestHeader(value = "X-USER-ID", required = false) Long loginUserId,
        @PathVariable Long userId,
        @ModelAttribute CursorRequestDto cursorRequestDto
    ) {
        CursorPageResponseDto<AuctionSimpleResponseDto> usersAuctions = auctionService.getUsersAuctions(
            userId, loginUserId, cursorRequestDto);
        return ResponseEntity.ok(BaseResponse.success("유저 경매 리스트 조회 성공", usersAuctions));
    }

    @PostMapping("/{auctionId}/bids")
    public ResponseEntity<BaseResponse<AuctionBidResponseDto>> bidsOnAuctions(
        @RequestHeader("X-USER-ID") Long userId,
        @PathVariable Long auctionId,
        @RequestBody @Valid AuctionBidRequestDto auctionBidRequestDto,
        @RequestAttribute("arrivalTime") LocalDateTime arrivalTime
    ) {
        AuctionBidResponseDto auctionBidResponseDto = auctionService.bidsOnAuctions(userId,
            auctionId,
            auctionBidRequestDto, arrivalTime);

        return ResponseEntity.ok(BaseResponse.success("경매 낙찰 성공", auctionBidResponseDto));
    }

    @GetMapping("/activity/{userId}")
    public AuctionActivityResponseDto getAuctionActivity(@PathVariable("userId") Long userId) {

        return auctionShortsService.getAuctionActivity(
            userId);
    }

    @PostMapping("/shorts")
    List<AuctionShortsResponseDto> getAuctionShortsBulk(@RequestBody List<Long> auctionIdList,
        @RequestParam(value = "userId", required = false) Long userId) {

        return auctionShortsService.getAuctionShortsBulk(
            auctionIdList, userId);
    }

    @GetMapping("/random")
    public List<Long> getRandomIds(@RequestParam(value = "limit") int limit) {
        return auctionShortsService.getRandomIds(limit);
    }
}
