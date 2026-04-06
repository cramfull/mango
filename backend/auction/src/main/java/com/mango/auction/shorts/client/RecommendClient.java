package com.mango.auction.shorts.client;

import com.mango.auction.auction.dto.request.ItemRecommendRequestDto;
import java.util.List;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "AI")
public interface RecommendClient {

    @PostMapping("/api/v1/ai/")
    void sendToVectorDb(@RequestBody ItemRecommendRequestDto itemRecommendRequestDto);

    @DeleteMapping("/api/v1/ai/{itemType}/{itemId}")
    void deleteFromVectorDb(@PathVariable("itemType") String itemType,
        @PathVariable("itemId") Long itemId);

    @DeleteMapping("/api/v1/ai/{itemType}")
    void deleteFromVectorDbBulk(@PathVariable("itemType") String itemType, List<Long> itemIdList);
}
