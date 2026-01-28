package com.mango.core.board.service;

import com.mango.core.board.dto.request.ItemRecommendRequestDto;

public interface RecommendService {

    void sendToVectorDbAsync(ItemRecommendRequestDto itemRecommendRequestDto);

    void deleteFromVectorDbAsync(String itemType, Long itemId);
}
