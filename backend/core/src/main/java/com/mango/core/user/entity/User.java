package com.mango.core.user.entity;

import com.mango.core.common.entity.BaseTime;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Builder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Entity
@Table(
        name = "users",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_user_email", columnNames = {"email"}),
                @UniqueConstraint(name = "uk_user_nickname", columnNames = {"nickname"}),
                @UniqueConstraint(name = "uk_user_phone_number", columnNames = {"phone_number"})
        }
)
public class User extends BaseTime {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    private String email;

    @NotNull
    @Column(length = 50)
    private String nickname;

    @Column(name = "profile_image")
    private String profileImage;

    @NotNull
    @Column(name = "phone_number", length = 13)
    private String phoneNumber;

    @NotNull
    @Builder.Default
    private String description = "안녕하세요!";

    @Enumerated(EnumType.STRING)
    @NotNull
    private UserRole role;

    @NotNull
    @Builder.Default
    private Long balance = 0L;
}
