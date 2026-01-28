package com.mango.core.board.client;

import com.mango.core.board.dto.request.ItemRecommendRequestDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "RECOMMEND")
public interface BoardRecommendClient {

    @PostMapping("/api/v1/items/")
    void sendToVectorDb(
        @RequestBody ItemRecommendRequestDto itemRecommendRequestDto);

    @DeleteMapping("/api/v1/items/{itemType}/{itemId}")
    void deleteFromVectorDb(@PathVariable("itemType") String itemType,
        @PathVariable("itemId") Long itemId);
}
