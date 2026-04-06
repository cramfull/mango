package com.mango.auction.chat.repository.query.impl;

import static com.mango.auction.auction.entity.QAuction.auction;
import static com.mango.auction.chat.entity.QChatRoom.chatRoom;

import com.mango.auction.auction.entity.AuctionStatus;
import com.mango.auction.chat.repository.query.ChatRoomQueryRepository;
import com.querydsl.jpa.JPAExpressions;
import com.querydsl.jpa.impl.JPAQueryFactory;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
public class ChatRoomQueryRepositoryImpl implements ChatRoomQueryRepository {

    private final JPAQueryFactory queryFactory;

    @Override
    public void updateChatRoomStatus() {
        // 활성화
        queryFactory.update(chatRoom)
            .set(chatRoom.isActive, true)
            .where(chatRoom.id.in(
                JPAExpressions.select(auction.id)
                    .from(auction)
                    .where(auction.auctionStatus.in(AuctionStatus.OPENED, AuctionStatus.PROGRESS))
            )).execute();

        // 비활성화: 경매가 EXPIRED 또는 SOLD 상태인 경우
        queryFactory.update(chatRoom)
            .set(chatRoom.isActive, false)
            .where(chatRoom.id.in(
                JPAExpressions.select(auction.id)
                    .from(auction)
                    .where(auction.auctionStatus.in(AuctionStatus.EXPIRED, AuctionStatus.SOLD))
            )).execute();
    }
}
