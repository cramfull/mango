package com.mango.core.common.dto;

import java.util.List;

public record CursorRequestDto (
    Long cursorId,
    Integer size
){
    public CursorRequestDto{
        if (size == null || size < 1) {
            size = 20;
        } else if (size > 50) {
            size = 50;
        }
    }
}
