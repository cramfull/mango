package com.mango.core.ai.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AIAnalyzeResponse {
    private String category;
    private String title;
    private String content;
    private Double confidence;
}
