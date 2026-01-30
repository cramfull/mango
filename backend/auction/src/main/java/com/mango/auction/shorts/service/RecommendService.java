package com.mango.auction.shorts.service;

import com.mango.auction.auction.dto.request.ItemRecommendRequestDto;
import java.util.List;

public interface RecommendService {

    void sendToVectorDbAsync(ItemRecommendRequestDto itemRecommendRequestDto);

    void deleteFromVectorDbAsync(String itemType, Long itemId);

    void deleteFromVectorDbBulkAsync(String itemType, List<Long> itemIds);
}
