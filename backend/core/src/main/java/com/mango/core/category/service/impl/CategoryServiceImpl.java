package com.mango.core.category.service.impl;

import com.mango.core.category.dto.response.CategoryResponseDto;
import com.mango.core.category.repository.CategoryRepository;
import com.mango.core.category.service.CategoryService;
import jakarta.transaction.Transactional;
import java.util.List;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@Transactional
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    @Override
    public List<CategoryResponseDto> getCategories() {
        return categoryRepository.findAll().stream()
            .map(CategoryResponseDto::from)
            .toList();
    }
}
