package com.mango.core.search.repository;

import com.mango.core.search.dto.request.SearchRequestDto;
import com.mango.core.search.dto.response.SearchDetailResponseDto;
import java.util.List;

public interface SearchRepository {

    List<SearchDetailResponseDto> searchAuctions(Long userId, SearchRequestDto requestDto);

    List<SearchDetailResponseDto> searchBoards(SearchRequestDto requestDto);
}
