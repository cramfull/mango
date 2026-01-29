package com.mango.core.shorts.controller;

import com.mango.core.common.dto.BaseResponse;
import com.mango.core.common.dto.CursorPageResponseDto;
import com.mango.core.common.dto.CursorRequestDto;
import com.mango.core.shorts.dto.request.ShortsViewRequestDto;
import com.mango.core.shorts.dto.response.ShortsResponseDto;
import com.mango.core.shorts.service.RecommendService;
import com.mango.core.shorts.service.ShortsRedisService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/shorts")
@RequiredArgsConstructor
public class ShortsController {

    private final ShortsRedisService shortsRedisService;
    private final RecommendService recommendService;

    @PostMapping("/view")
    public ResponseEntity<BaseResponse<Void>> viewShorts(
        @RequestHeader("X-USER-ID") Long userId,
        @RequestBody ShortsViewRequestDto shortsViewRequestDto) {

        shortsRedisService.saveShortsViewed(userId, shortsViewRequestDto);

        return ResponseEntity.ok(BaseResponse.success("등록 성공"));
    }

    @GetMapping
    public ResponseEntity<BaseResponse<CursorPageResponseDto<ShortsResponseDto<?>>>> getShortsList(
        @RequestHeader("X-USER-ID") Long userId,
        @ModelAttribute CursorRequestDto cursorRequestDto
    ) {
        CursorPageResponseDto<ShortsResponseDto<?>> shorts = recommendService.getShorts(userId,
            cursorRequestDto);

        return ResponseEntity.ok(BaseResponse.success("쇼츠 목록 조회에 성공했습니다.", shorts));
    }

}
