package com.mango.core.board.entity;

import com.mango.core.board.dto.request.CreatePostRequestDto;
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
import jakarta.persistence.Lob;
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
}