package com.mango.auction.category.controller;

import com.fasterxml.jackson.databind.ser.Serializers.Base;
import com.mango.auction.category.dto.response.CategoryResponseDto;
import com.mango.auction.category.service.CategoryService;
import com.mango.auction.common.dto.BaseResponse;
import com.mango.auction.common.dto.ListResponseDto;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/categories")
public class CategoryController {

    private final CategoryService categoryService;

    @GetMapping
    public ResponseEntity<BaseResponse<ListResponseDto<CategoryResponseDto>>> getCategoryList(){
        List<CategoryResponseDto> categoryResponseDtoList = categoryService.getCategories();
        return ResponseEntity.ok(
            BaseResponse.success("카테고리 리스트 조회 성공", ListResponseDto.from(categoryResponseDtoList))
        );
    }
}
