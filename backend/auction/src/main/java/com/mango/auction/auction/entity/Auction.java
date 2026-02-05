package com.mango.auction.auction.entity;

import com.mango.auction.category.entity.Category;
import com.mango.auction.chat.entity.ChatRoom;
import com.mango.auction.common.entity.BaseTime;
import com.mango.auction.media.constant.MediaStatus;
import com.mango.auction.media.entity.Media;
import com.mango.auction.media.entity.ProductMedia;
import com.mango.auction.user.entity.User;
import jakarta.persistence.CascadeType;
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
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.util.StringUtils;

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
    @Column(name = "freshness")
    private Integer freshness;

    @NotNull
    @Builder.Default
    @Column(name = "view_count", columnDefinition = "INT UNSIGNED")
    private Long viewCount = 0L;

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
    @Builder.Default
    @Enumerated(value = EnumType.STRING)
    @Column(name = "auction_status")
    private AuctionStatus auctionStatus = AuctionStatus.READY;

    @Builder.Default
    @OneToMany(mappedBy = "auction", cascade = CascadeType.ALL, orphanRemoval = true)
    @jakarta.persistence.OrderBy("sequence ASC, id ASC")
    private List<ProductMedia> productMedia = new ArrayList<>();

    @NotNull
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private MediaStatus mediaStatus = MediaStatus.PENDING;

    @Builder.Default
    private int totalMediaCount = 0;

    @Builder.Default
    private int completedMediaCount = 0;

    @Setter
    @OneToOne(mappedBy = "auction", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private ChatRoom chatRoom;

    public static Auction create(User user, Category category, String title, String description,
        Long startPrice, Long minPrice, Integer freshness, LocalDateTime startAt) {

        return Auction.builder()
            .user(user)
            .category(category)
            .title(title)
            .description(description)
            .startPrice(startPrice)
            .minPrice(minPrice)
            .freshness(freshness)
            .openAt(startAt.minusMinutes(1L))
            .startAt(startAt)
            .endAt(startAt.plusMinutes(1L))
            .build();
    }

    public void update(Category category, String title, String description, Long startPrice,
        Long minPrice, Integer freshness, LocalDateTime startAt) {
        if (category != null) {
            this.category = category;
        }
        if (StringUtils.hasText(title)) {
            this.title = title;
        }
        if (StringUtils.hasText(description)) {
            this.description = description;
        }
        if (startPrice != null) {
            this.startPrice = startPrice;
        }
        if (minPrice != null) {
            this.minPrice = minPrice;
        }
        if (freshness != null) {
            this.freshness = freshness;
        }
        if (startAt != null) {
            this.openAt = startAt.minusMinutes(1L);
            this.startAt = startAt;
            this.endAt = startAt.plusMinutes(1L);
        }
    }

    public long getPriceDropPerSecond() {
        long durationInSeconds = Duration.between(this.startAt, this.endAt).getSeconds();
        if (durationInSeconds <= 0) {
            return 0;
        }

        long totalDropAmount = this.startPrice - this.minPrice;
        return totalDropAmount / durationInSeconds;
    }

    public void soldAuction() {
        this.auctionStatus = AuctionStatus.SOLD;
        this.endAt = LocalDateTime.now();
    }

    public void initMedia(int count) {
        if (count > 0) {
            this.mediaStatus = MediaStatus.PROCESSING;
            this.totalMediaCount = count;
            this.completedMediaCount = 0;
        } else {
            this.mediaStatus = MediaStatus.COMPLETED;
        }
    }


    public void reconcileMediaStatus(int actualCompletedCount, int actualFailedCount) {
        this.completedMediaCount = actualCompletedCount;
        if (actualFailedCount > 0) {
            this.mediaStatus = MediaStatus.FAILED;
        } else if (this.completedMediaCount >= this.totalMediaCount && this.totalMediaCount > 0) {
            this.mediaStatus = MediaStatus.COMPLETED;
        }
    }

    public void updateMedia(List<Media> media) {
        if (media != null && !media.isEmpty()) {
            this.mediaStatus = MediaStatus.PROCESSING;
            this.totalMediaCount = media.size();
            this.completedMediaCount = 0;

            // 1. 새 리스트에 없는 기존 미디어 제거 (Delete)
            Set<Long> newMediaIds = media.stream()
                .map(Media::getId)
                .collect(Collectors.toSet());
            this.productMedia.removeIf(pm -> !newMediaIds.contains(pm.getMedia().getId()));

            // 2. 기존 미디어 Map 생성 (검색 최적화)
            Map<Long, ProductMedia> currentMap = this.productMedia.stream()
                .collect(Collectors.toMap(pm -> pm.getMedia().getId(), Function.identity()));

            // 3. 순회하며 업데이트(Sequence) 혹은 추가(Insert)
            for (int i = 0; i < media.size(); i++) {
                Media m = media.get(i);
                if (currentMap.containsKey(m.getId())) {
                    currentMap.get(m.getId()).updateSequence(i + 1);
                } else {
                    ProductMedia newProductMedia = ProductMedia.builder()
                        .auction(this)
                        .media(m)
                        .sequence(i + 1)
                        .build();
                    this.productMedia.add(newProductMedia);
                }
            }
        } else {
            this.productMedia.clear();
            this.mediaStatus = MediaStatus.COMPLETED;
            this.totalMediaCount = 0;
            this.completedMediaCount = 0;
        }
    }
}
