package com.mango.media.media.service;

import com.mango.media.media.dto.response.MediaResponseDto;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

public interface MediaService {
    List<Long> saveFiles(List<MultipartFile> files, Long boardId, Long auctionId, Long userId);

    void deleteMedia(Long mediaId);

    void deleteMediaList(List<Long> mediaIds);

    MediaResponseDto getMediaDetail(Long mediaId);

    List<MediaResponseDto> getMediaList(List<Long> mediaIds);
}
