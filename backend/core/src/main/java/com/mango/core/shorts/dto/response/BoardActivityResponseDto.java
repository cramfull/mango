package com.mango.core.shorts.dto.response;

import java.util.List;

public record BoardActivityResponseDto(
    List<Long> recentBoardIdList,
    List<Long> authoredIdList
) {

}
