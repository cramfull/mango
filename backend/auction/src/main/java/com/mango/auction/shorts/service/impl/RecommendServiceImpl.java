package com.mango.auction.shorts.service.impl;

import com.mango.auction.auction.dto.request.ItemRecommendRequestDto;
import com.mango.auction.shorts.client.RecommendClient;
import com.mango.auction.shorts.service.RecommendService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@RequiredArgsConstructor
@Service
@Slf4j
public class RecommendServiceImpl implements RecommendService {

    private final RecommendClient recommendClient;

    @Async("recommendTaskExecutor")
    @Override
    public void sendToVectorDbAsync(ItemRecommendRequestDto itemRecommendRequestDto) {
        try {
            log.info("[비동기] AI 서버 데이터 전송 시작 (ID: {})", itemRecommendRequestDto.id());
            recommendClient.sendToVectorDb(itemRecommendRequestDto);
            log.info("[비동기] AI 서버 전송 완료");
        } catch (Exception e) {
            log.error("[비동기] AI 서버 전송 중 오류 발생 : {}", e.getMessage());
        }
    }

    @Async("recommendTaskExecutor")
    @Override
    public void deleteFromVectorDbAsync(String itemType, Long itemId) {
        try {
            recommendClient.deleteFromVectorDb(itemType, itemId);
            log.info("✅ [비동기] AI 서버 데이터 삭제 요청 완료 (Path: {}/{})", itemType, itemId);
        } catch (Exception e) {
            log.error("🚨 [비동기] AI 서버 삭제 요청 중 오류 발생: {}", e.getMessage());
        }
    }

    @Async("recommendTaskExecutor")
    @Override
    public void deleteFromVectorDbBulkAsync(String itemType, List<Long> itemIds) {
        try {
            if (itemIds == null || itemIds.isEmpty()) return;

            recommendClient.deleteFromVectorDbBulk(itemType, itemIds);
            log.info("✅ [비동기] AI 서버 벌크 삭제 요청 완료 (개수: {}건)", itemIds.size());
        } catch (Exception e) {
            log.error("🚨 [비동기] AI 서버 벌크 삭제 중 오류 발생: {}", e.getMessage());
        }
    }
}
