package com.mango.core.board.entity;

import com.mango.core.board.dto.request.CreatePostRequestDto;
import com.mango.core.board.dto.request.UpdatePostRequestDto;
import com.mango.core.category.entity.Category;
import com.mango.core.common.entity.BaseTime;
import com.mango.core.image.entity.Image;
import com.mango.core.image.entity.ItemImage;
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
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;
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

    @Column(name = "end_at")
    private LocalDateTime endAt;

    @NotNull
    @Builder.Default
    @Column(name = "view_count")
    private Long viewCount = 0L;

    @NotNull
    @Enumerated(EnumType.STRING)
    private BoardType type;

    @Builder.Default
    @OneToMany(mappedBy = "board", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ItemImage> itemImages = new ArrayList<>();

    public static Board of(CreatePostRequestDto dto, User user, Category category) {
        return Board.builder()
            .title(dto.title())
            .content(dto.content())
            .type(dto.type())
            .user(user)
            .category(category)
            .endAt(dto.endAt())
            .build();
    }

    public void update(UpdatePostRequestDto dto) {
        if (dto.title() != null) {
            this.title = dto.title();
        }
        if (dto.content() != null) {
            this.content = dto.content();
        }
        if (dto.endAt() != null) {
            this.endAt = dto.endAt();
        }
    }

    public void updateCategory(Category category) {
        this.category = category;
    }

    public void updateImages(List<Image> images) {
        this.itemImages.clear();

        if (images != null) {
            images.forEach(image -> {
                ItemImage itemImage = ItemImage.builder()
                    .board(this)
                    .path(image.getPath())
                    .build();
                this.itemImages.add(itemImage);
            });
        }
    }
}