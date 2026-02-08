package com.mango.core.common.dto;

import org.springframework.data.domain.Page;

public record SortInfo(
    String by,
    String direction
) {

    public static SortInfo of(Page<?> page) {
        if (page.getSort().isUnsorted() || page.getSort().isEmpty()) {
            return null;
        }

        return page.getSort().stream()
            .findFirst()
            .map(order -> new SortInfo(order.getProperty(), order.getDirection().name()))
            .orElse(null);
    }
}
