package com.mango.core.shorts.service.impl;

import com.mango.core.common.dto.CursorPageResponseDto;
import com.mango.core.common.dto.CursorRequestDto;
import com.mango.core.shorts.client.BoardRecommendClient;
import com.mango.core.shorts.dto.request.ItemRecommendRequestDto;
import com.mango.core.shorts.dto.response.ShortsResponseDto;
import com.mango.core.shorts.service.RecommendService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@RequiredArgsConstructor
@Service
@Slf4j
public class RecommendServiceImpl implements RecommendService {

    private final BoardRecommendClient boardRecommendClient;

    @Async("recommendTaskExecutor")
    @Override
    public void sendToVectorDbAsync(ItemRecommendRequestDto itemRecommendRequestDto) {
        try {
            log.info("[비동기] AI 서버 데이터 전송 시작 (ID: {})", itemRecommendRequestDto.id());
            boardRecommendClient.sendToVectorDb(itemRecommendRequestDto);
            log.info("[비동기] AI 서버 전송 완료");
        } catch (Exception e) {
            log.error("[비동기] AI 서버 전송 중 오류 발생 : {}", e.getMessage());
        }
    }

    @Async("recommendTaskExecutor")
    @Override
    public void deleteFromVectorDbAsync(String itemType, Long itemId) {
        try {
            boardRecommendClient.deleteFromVectorDb(itemType, itemId);
            log.info("✅ [비동기] AI 서버 데이터 삭제 요청 완료 (Path: {}/{})", itemType, itemId);
        } catch (Exception e) {
            log.error("🚨 [비동기] AI 서버 삭제 요청 중 오류 발생: {}", e.getMessage());
        }
    }

    @Override
    public CursorPageResponseDto<ShortsResponseDto<?>> getShorts(Long userId,
        CursorRequestDto cursorRequestDto) {
        return null;
    }
}
