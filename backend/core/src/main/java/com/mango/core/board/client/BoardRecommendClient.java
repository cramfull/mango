package com.mango.core.board.client;

import com.mango.core.board.dto.request.ItemRecommendRequestDto;
import java.util.Map;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "RECOMMEND")
public interface BoardRecommendClient {

    @PostMapping("/api/v1/items/")
    Map<String, Object> sendToVectorDb(
        @RequestBody ItemRecommendRequestDto itemRecommendRequestDto);
}
