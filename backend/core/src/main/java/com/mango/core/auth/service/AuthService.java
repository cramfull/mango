package com.mango.core.auth.service;

import com.mango.core.auth.dto.request.SocialCompletionRequestDto;
import com.mango.core.auth.dto.response.CheckCodeResponseDto;
import com.mango.core.auth.dto.response.RefreshServiceResponseDto;
import com.mango.core.auth.dto.response.SocialCompletionServiceResponseDto;
import com.mango.core.auth.dto.response.SocialInfoResponseDto;
import com.mango.core.user.entity.User;

public interface AuthService {

    SocialInfoResponseDto getSocialInfo(String sessionId);

    SocialCompletionServiceResponseDto socialCompletion(String sessionId,
        SocialCompletionRequestDto request);

    RefreshServiceResponseDto refresh(String refreshToken);

    void sendCode(String phone, String sessionId);

    CheckCodeResponseDto checkCode(String phone, String code, String sessionId);

    void unlinkSocialAccount(User user);
}
