package com.mango.core.category.service;

import com.mango.core.category.dto.response.CategoryResponseDto;
import java.util.List;

public interface CategoryService {
    List<CategoryResponseDto> getCategories();
}
