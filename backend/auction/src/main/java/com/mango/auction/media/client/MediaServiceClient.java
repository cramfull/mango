package com.mango.auction.media.client;

import com.mango.auction.common.dto.BaseResponse;
import com.mango.auction.media.dto.response.MediaResponseDto;
import java.util.List;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "media")
public interface MediaServiceClient {

    @GetMapping("/api/v1/media/{mediaId}")
    BaseResponse<MediaResponseDto> getMediaDetail(@PathVariable("mediaId") Long mediaId);

    @GetMapping("/api/v1/media/batch")
    BaseResponse<List<MediaResponseDto>> getMediaList(
        @RequestParam("mediaIds") List<Long> mediaIds);

    @DeleteMapping("/api/v1/media/{mediaId}")
    BaseResponse<Void> deleteMedia(@PathVariable("mediaId") Long mediaId);

    @DeleteMapping("/api/v1/media/batch")
    BaseResponse<Void> deleteMediaList(@RequestParam("mediaIds") List<Long> mediaIds);
}
