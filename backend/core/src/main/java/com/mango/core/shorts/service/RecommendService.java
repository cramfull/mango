package com.mango.core.shorts.service;

import com.mango.core.common.dto.CursorPageResponseDto;
import com.mango.core.common.dto.CursorRequestDto;
import com.mango.core.shorts.dto.request.ItemRecommendRequestDto;
import com.mango.core.shorts.dto.response.ShortsResponseDto;

public interface RecommendService {

    void sendToVectorDbAsync(ItemRecommendRequestDto itemRecommendRequestDto);

    void deleteFromVectorDbAsync(String itemType, Long itemId);

    CursorPageResponseDto<ShortsResponseDto<?>> getShorts(Long userId,
        CursorRequestDto cursorRequestDto);

}
