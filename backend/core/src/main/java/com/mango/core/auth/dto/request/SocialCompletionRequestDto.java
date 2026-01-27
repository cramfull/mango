package com.mango.core.auth.dto.request;

public record SocialCompletionRequestDto(

    String nickname,
    String name,
    String phone,
    String zipcode,
    String address,
    String addressDetail/*,
    String email*/) {

}
