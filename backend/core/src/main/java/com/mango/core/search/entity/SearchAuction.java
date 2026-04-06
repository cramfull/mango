package com.mango.core.search.entity;

import com.mango.core.media.entity.MediaStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.time.LocalDateTime;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Immutable;
import org.hibernate.annotations.Subselect;

@Entity
@Getter
@Immutable
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Subselect("SELECT * FROM auctions")
public class SearchAuction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String description;

    @Column(name = "start_price")
    private Long startPrice;

    @Column(name = "min_price")
    private Long minPrice;

    @Enumerated(EnumType.STRING)
    @Column(name = "auction_status")
    private AuctionStatus status;

    @Column(name = "view_count")
    private Long viewCount;

    @Column(name = "category_id")
    private Long categoryId;

    @Column(name = "user_id")
    private Long userId;

    @Enumerated(EnumType.STRING)
    @Column(name = "media_status")
    private MediaStatus mediaStatus;

    @Column(name = "total_media_count")
    private Integer totalMediaCount;

    @Column(name = "completed_media_count")
    private Integer completedMediaCount;

    @Column(name = "open_at")
    private LocalDateTime openAt;

    @Column(name = "start_at")
    private LocalDateTime startAt;

    @Column(name = "end_at")
    private LocalDateTime endAt;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
