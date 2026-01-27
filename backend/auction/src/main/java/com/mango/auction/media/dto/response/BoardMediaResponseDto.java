package com.mango.auction.media.dto.response;

public record BoardMediaResponseDto(
    Long mediaId,
    String mediaUrl,
    String thumbnailUrl,
    String type
) {

}
