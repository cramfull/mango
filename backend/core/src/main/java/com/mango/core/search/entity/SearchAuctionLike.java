package com.mango.core.search.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Immutable;
import org.hibernate.annotations.Subselect;

@Entity
@Getter
@Immutable
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Subselect("SELECT * FROM auction_likes")
public class SearchAuctionLike {

    @Id
    private Long id;

    @Column(name = "auction_id")
    private Long auctionId;

    @Column(name = "user_id")
    private Long userId;
}
