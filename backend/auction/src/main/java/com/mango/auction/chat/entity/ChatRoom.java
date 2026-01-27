package com.mango.auction.chat.entity;

import com.mango.auction.auction.entity.Auction;
import com.mango.auction.common.entity.BaseTime;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Entity
@Table(name = "chat_rooms")
public class ChatRoom extends BaseTime {

    @Id
    private Long id;

    @NotNull
    @Builder.Default
    @Column(name = "is_active")
    private boolean isActive = true;  // TODO. 개발용으로 채팅 방 활성화 시켜놓기

    @OneToOne
    @MapsId
    @JoinColumn(name = "auction_id")
    private Auction auction;
}
