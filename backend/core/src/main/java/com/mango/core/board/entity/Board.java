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
        if (this.commentCount > 0) {
            this.commentCount--;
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
        this.itemMedia.clear();

        if (media != null && !media.isEmpty()) {
            this.mediaStatus = MediaStatus.PROCESSING;
            this.totalMediaCount = media.size();
            this.completedMediaCount = 0;

            for (int i = 0; i < media.size(); i++) {
                Media medium = media.get(i);
                ItemMedia itemMedia = ItemMedia.builder()
                    .board(this)
                    .media(medium)
                    .sequence(i + 1) // 1-based sequence
                    .build();
                this.itemMedia.add(itemMedia);
            }
        } else {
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