package com.mango.core.ai.controller;

import com.mango.core.ai.client.AIClient;
import com.mango.core.ai.dto.request.AIAnalyzeRequest;
import com.mango.core.ai.dto.response.AIAnalyzeResponse;
import com.mango.core.common.dto.BaseResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/ai")
public class AIController {

    private final AIClient aiClient;

    @PostMapping("/assist")
    public ResponseEntity<BaseResponse<AIAnalyzeResponse>> assist(@RequestBody AIAnalyzeRequest request) {
        String url = request.getUrl();
        log.info("AI Assist 요청 (원본): {}", url);

        // URL Protocol 보정 (http/https가 없으면 https:// 추가)
        if (url != null && !url.startsWith("http://") && !url.startsWith("https://")) {
            url = "https://" + url;
            log.info("AI Assist 요청 (보정): {}", url);
        }

        // 보정된 URL로 새 요청 객체 생성 (Setter가 없다면 Builder 사용)
        AIAnalyzeRequest safeRequest = AIAnalyzeRequest.builder()
            .url(url)
            .build();

        AIAnalyzeResponse response = aiClient.analyzeMedia(safeRequest);
        return ResponseEntity.ok(
            BaseResponse.success("AI 분석 완료", response)
        );
    }
}
