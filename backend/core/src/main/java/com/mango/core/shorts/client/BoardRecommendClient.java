package com.mango.core.shorts.client;

import com.mango.core.shorts.dto.request.ItemRecommendRequestDto;
import com.mango.core.shorts.dto.request.PersonalItemRequestDto;
import com.mango.core.shorts.dto.response.RecommendListResponseDto;
import java.util.List;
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

    @PostMapping("/api/v1/items/recommend")
    RecommendListResponseDto getRecommendList(
        @RequestBody PersonalItemRequestDto personalItemRequestDto);

}
