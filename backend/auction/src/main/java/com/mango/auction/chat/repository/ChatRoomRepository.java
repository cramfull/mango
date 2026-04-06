package com.mango.auction.chat.repository;

import com.mango.auction.chat.entity.ChatRoom;
import com.mango.auction.chat.repository.query.ChatRoomQueryRepository;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChatRoomRepository extends JpaRepository<ChatRoom, Long>, ChatRoomQueryRepository {

}
