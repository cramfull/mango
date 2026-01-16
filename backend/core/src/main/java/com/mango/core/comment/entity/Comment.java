package com.mango.core.comment.entity;

import com.mango.core.common.entity.BaseTime;
import com.mango.core.user.entity.User;
import com.mango.core.board.entity.Board; // Board 도메인 참조
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "comments")
public class Comment extends BaseTime {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "post_id", nullable = false)
    private Board board;

    @NotNull
    @Lob
    @Column(nullable = false)
    private String content;

    @Column(name = "likes_total_count")
    private Long likesTotalCount;

    @NotNull
    @Column(name = "parent_id", nullable = false)
    private Long parentId;
}