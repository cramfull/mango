package com.mango.media.media.controller;

import com.mango.media.common.dto.BaseResponse;
import com.mango.media.media.dto.response.MediaResponseDto;
import com.mango.media.media.service.MediaService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/media")
@RequiredArgsConstructor
public class MediaController {

    private final MediaService mediaService;

    // Core/Auction 서버에서 Feign Client로 호출하는 엔드포인트
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<BaseResponse<List<Long>>> uploadFiles(
        @RequestPart("files") List<MultipartFile> files,
        @RequestParam(value = "boardId", required = false) Long boardId,
        @RequestParam(value = "auctionId", required = false) Long auctionId,
        @RequestHeader("X-USER-ID") Long userId) {
        // 비동기 처리를 위해 ID 목록만 즉시 반환
        List<Long> mediaIds = mediaService.saveFiles(files, boardId, auctionId, userId);
        return ResponseEntity.ok(BaseResponse.success("미디어 등록 요청 성공", mediaIds));
    }

    @DeleteMapping("/{mediaId}")
    public ResponseEntity<BaseResponse<Void>> deleteMedia(@PathVariable("mediaId") Long mediaId) {
        mediaService.deleteMedia(mediaId);
        return ResponseEntity.ok(BaseResponse.success("미디어 삭제 성공", null));
    }

    @DeleteMapping("/batch")
    public ResponseEntity<BaseResponse<Void>> deleteMediaList(
        @RequestParam("mediaIds") List<Long> mediaIds) {
        mediaService.deleteMediaList(mediaIds);
        return ResponseEntity.ok(BaseResponse.success("미디어 일괄 삭제 성공", null));
    }

    @GetMapping("/{mediaId}")
    public ResponseEntity<BaseResponse<MediaResponseDto>> getMediaDetail(
        @PathVariable("mediaId") Long mediaId) {
        MediaResponseDto mediaDetail = mediaService.getMediaDetail(mediaId);
        return ResponseEntity.ok(BaseResponse.success("미디어 상세 조회 성공", mediaDetail));
    }

    @GetMapping("/batch")
    public ResponseEntity<BaseResponse<List<MediaResponseDto>>> getMediaList(
        @RequestParam("mediaIds") List<Long> mediaIds) {
        List<MediaResponseDto> mediaList = mediaService.getMediaList(mediaIds);
        return ResponseEntity.ok(BaseResponse.success("미디어 목록 조회 성공", mediaList));
    }
}
