package com.mango.core.auth.dto.response;

import com.mango.core.user.entity.SocialProvider;

public record SocialInfoResponseDto(
    String name,
//    String email,
    String phoneNumber,
    SocialProvider socialProvider,
    String socialId) {

}
