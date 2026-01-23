package com.mango.auction.category.service;

import com.mango.auction.category.dto.response.CategoryResponseDto;
import java.util.List;

public interface CategoryService {
    List<CategoryResponseDto> getCategories();
}
