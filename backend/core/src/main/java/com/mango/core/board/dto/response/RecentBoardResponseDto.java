package com.mango.core.board.dto.response;

import com.mango.core.board.entity.Board;
import com.mango.core.category.dto.response.CategoryResponseDto;
import com.mango.core.media.entity.Media;
import com.mango.core.media.entity.MediaStatus;
import com.mango.core.user.dto.response.BoardWriterResponseDto;
import java.time.LocalDateTime;

public record RecentBoardResponseDto(
    Long boardId,
    CategoryResponseDto category,
    BoardWriterResponseDto writer,
    String title,
    String thumbnailUrl,
    Long viewCount,
    LocalDateTime createdAt, // Board 생성 시간
    MediaStatus mediaStatus,
    int totalMediaCount,
    int completedMediaCount

) {

    public static RecentBoardResponseDto from(Board board) {
        String thumbnail = null;
        if (board.getItemMedia() != null && !board.getItemMedia().isEmpty()) {
            Media firstMedia = board.getItemMedia().get(0).getMedia();
            thumbnail = firstMedia.getThumbnailPath() != null ? firstMedia.getThumbnailPath()
                : firstMedia.getPath();
        }

        return new RecentBoardResponseDto(
            board.getId(),
            CategoryResponseDto.from(board.getCategory()),
            new BoardWriterResponseDto(board.getUser().getId(), board.getUser().getNickname(),
                board.getUser().getProfileImage()),
            board.getTitle(),
            thumbnail,
            board.getViewCount(),
            board.getCreatedAt(),
            board.getMediaStatus(),
            board.getTotalMediaCount(),
            board.getCompletedMediaCount()
        );
    }
}
