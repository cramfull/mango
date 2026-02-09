package com.mango.core.shorts.dto.response;

import java.util.List;

public record RecommendListResponseDto(
    List<RecommendItemResponseDto> recommendItemList
) {

}
