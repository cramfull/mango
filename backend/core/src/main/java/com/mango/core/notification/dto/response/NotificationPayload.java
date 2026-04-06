package com.mango.core.notification.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.mango.core.search.entity.AuctionStatus;
import java.time.LocalDateTime;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class NotificationPayload {
    private Long auctionId;
    private String auctionTitle;
    private AuctionStatus auctionStatus;
    private Long bidId;
    private Long boardId;
    private String boardTitle;
    private Long commentId;
    private Long senderId;
    private String senderNickName;
}
