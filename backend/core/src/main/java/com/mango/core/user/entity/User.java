package com.mango.core.user.entity;

import com.mango.core.auth.dto.response.OAuth2ResponseDto;
import com.mango.core.common.entity.BaseTime;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.NotNull;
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
@Table(name = "users", uniqueConstraints = {
//    @UniqueConstraint(name = "uk_user_email", columnNames = {"email"}),
    @UniqueConstraint(name = "uk_user_nickname", columnNames = {"nickname"})
})
public class User extends BaseTime {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

//    @NotNull
//    private String email;

    @NotNull
    @Column(length = 50)
    private String nickname;

    @Column(name = "profile_image")
    private String profileImage;

    @NotNull
    @Column(name = "phone_number", length = 11)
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

    @NotNull
    @Builder.Default
    @Column(name = "is_deleted")
    private Boolean isDeleted = false;

    public static User create(OAuth2ResponseDto oAuth2ResponseDto) {
        return User.builder()
//            .email(oAuth2ResponseDto.email())
            .nickname(oAuth2ResponseDto.name())
            .role(UserRole.GUEST)
            .build();
    }

    public static User create(/*String email, */String nickname, String phoneNumber) {
        return User.builder()
//            .email(email)
            .nickname(nickname)
            .phoneNumber(phoneNumber)
            .role(UserRole.USER)
            .balance(100000L)
            .build();
    }

    public void delete() {
        this.isDeleted = true;
    }

    public void restore(/*String email, */String nickname) {
//        this.email = email;
        this.nickname = nickname;
        this.isDeleted = false;
    }

    public void updateProfile(String nickname, String description, String profileImage) {
        if (nickname != null) {
            this.nickname = nickname;
        }
        if (description != null) {
            this.description = description;
        }
        // profileImage can be null if not updated, or a new URL if updated.
        // Logic handled in Service: if profileMediaId is provided, profileImage will be passed here.
        if (profileImage != null) {
            this.profileImage = profileImage;
        }
    }
}
