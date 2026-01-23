package com.mango.core.auth.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;

public record NaverUnlinkResponseDto(
    @JsonProperty("access_token") String accessToken,
    String result) {

}
