package com.mango.auction.chat.repository;

import com.mango.auction.chat.entity.ChatMessage;
import com.mango.auction.chat.repository.query.ChatMessageQueryRepository;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long>,
    ChatMessageQueryRepository {

}
