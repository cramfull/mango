package com.mango.core.search.controller;

import com.mango.core.common.dto.BaseResponse;
import com.mango.core.common.dto.CursorPageResponseDto;
import com.mango.core.search.dto.request.SearchRequestDto;
import com.mango.core.search.dto.response.SearchDetailResponseDto;
import com.mango.core.search.service.SearchService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/search")
@RequiredArgsConstructor
public class SearchController {

    private final SearchService searchService;

    @GetMapping
    public ResponseEntity<BaseResponse<CursorPageResponseDto<SearchDetailResponseDto>>> search(
        @ModelAttribute @Valid SearchRequestDto searchRequestDto) {

        CursorPageResponseDto<SearchDetailResponseDto> response = searchService.search(
            searchRequestDto);

        return ResponseEntity.ok(BaseResponse.success("검색 결과 조회에 성공했습니다.", response));
    }
}
