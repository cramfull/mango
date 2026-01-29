package com.mango.core.ai.client;

import com.mango.core.ai.dto.request.AIAnalyzeRequest;
import com.mango.core.ai.dto.response.AIAnalyzeResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "AI", contextId = "aiClient")
public interface AIClient {

    @PostMapping("/api/v1/ai/assist")
    AIAnalyzeResponse analyzeMedia(@RequestBody AIAnalyzeRequest request);
}
