package com.mango.core.board.entity;

import com.mango.core.category.entity.Category;
import com.mango.core.common.entity.BaseTime;
import com.mango.core.media.entity.ItemMedia;
import com.mango.core.media.entity.Media;
import com.mango.core.media.entity.MediaStatus;
import com.mango.core.user.entity.User;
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
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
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

@Getter
@Builder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Entity
@Table(name = "boards")
public class Board extends BaseTime {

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
    private String title;

    @NotNull
    @Column(columnDefinition = "TEXT")
    private String content;

    @NotNull
    @Builder.Default
    @Column(name = "view_count")
    private Long viewCount = 0L;

    @NotNull
    @Enumerated(EnumType.STRING)
    private BoardType type;

    @Builder.Default
    @OneToMany(mappedBy = "board", cascade = CascadeType.ALL, orphanRemoval = true)
    @jakarta.persistence.OrderBy("sequence ASC, id ASC")
    private List<ItemMedia> itemMedia = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "board", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<RecentBoard> recentBoards = new ArrayList<>();

    @NotNull
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private MediaStatus mediaStatus = MediaStatus.PENDING;

    @Builder.Default
    @Column(name = "total_media_count")
    private int totalMediaCount = 0;

    @Builder.Default
    @Column(name = "completed_media_count")
    private int completedMediaCount = 0;

    @Builder.Default
    @Column(name = "popularity_score")
    private Double popularityScore = 0.0;

    @Builder.Default
    @Column(name = "comment_count")
    private Long commentCount = 0L;

    public void addComment() {
        this.commentCount++;
    }

    public void removeComment() {
        removeComment(1);
    }

    public void removeComment(long count) {
        if (this.commentCount >= count) {
            this.commentCount -= count;
        } else {
            this.commentCount = 0L;
        }
    }

    public void updatePopularityScore(Double score) {
        this.popularityScore = score;
    }

    public static Board of(String title, String content, BoardType type, User user,
        Category category) {
        return Board.builder()
            .title(title)
            .content(content)
            .type(type)
            .user(user)
            .category(category)
            .build();
    }

    public void update(String title, String content) {
        if (title != null) {
            this.title = title;
        }
        if (content != null) {
            this.content = content;
        }
    }

    public void updateCategory(Category category) {
        if (category != null) {
            this.category = category;
        }
    }

    public void updateType(BoardType type) {
        if (type != null) {
            this.type = type;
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
            this.itemMedia.removeIf(im -> !newMediaIds.contains(im.getMedia().getId()));

            // 2. 기존 미디어 Map 생성 (검색 최적화)
            Map<Long, ItemMedia> currentMap = this.itemMedia.stream()
                .collect(Collectors.toMap(im -> im.getMedia().getId(), Function.identity()));

            // 3. 순회하며 업데이트(Sequence) 혹은 추가(Insert)
            for (int i = 0; i < media.size(); i++) {
                Media m = media.get(i);
                if (currentMap.containsKey(m.getId())) {
                    currentMap.get(m.getId()).updateSequence(i + 1);
                } else {
                    ItemMedia newItem = ItemMedia.builder()
                        .board(this)
                        .media(m)
                        .sequence(i + 1)
                        .build();
                    this.itemMedia.add(newItem);
                }
            }
        } else {
            this.itemMedia.clear();
            this.mediaStatus = MediaStatus.COMPLETED; // 미디어가 없으면 완료 처리
            this.totalMediaCount = 0;
            this.completedMediaCount = 0;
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
}