package com.mango.core.search.service;

import com.mango.core.common.dto.CursorPageResponseDto;
import com.mango.core.search.dto.request.SearchRequestDto;
import com.mango.core.search.dto.response.SearchDetailResponseDto;

public interface SearchService {

    CursorPageResponseDto<SearchDetailResponseDto> search(SearchRequestDto requestDto);
}
