package com.mango.core.auction.entity;

import com.mango.core.category.entity.Category;
import com.mango.core.common.entity.BaseTime;
import com.mango.core.user.entity.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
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
@Entity
@Table(name = "auctions")
public class Auction extends BaseTime {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private Category category;

    @NotNull
    @Column(name = "title")
    private String title;

    @NotNull
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @NotNull
    @Column(name = "start_price", columnDefinition = "INT UNSIGNED")
    private Long startPrice;

    @NotNull
    @Column(name = "min_price", columnDefinition = "INT UNSIGNED")
    private Long minPrice;

    @NotNull
    @Column(name = "price_drop_unit", columnDefinition = "INT UNSIGNED")
    private Long priceDropUnit;

    @NotNull
    @Column(name = "open_at")
    private LocalDateTime openAt;

    @NotNull
    @Column(name = "start_at")
    private LocalDateTime startAt;

    @NotNull
    @Column(name = "end_at")
    private LocalDateTime endAt;

    @NotNull
    @Column(name = "freshness")
    private Integer freshness;

    @NotNull
    @Enumerated(value = EnumType.STRING)
    @Column(name = "auction_status")
    private AuctionStatus auctionStatus;
}
