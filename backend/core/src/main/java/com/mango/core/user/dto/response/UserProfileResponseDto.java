package com.mango.core.user.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonInclude.Include;
import com.mango.core.user.entity.User;
import com.mango.core.user.entity.UserRole;
import lombok.Builder;

@Builder
@JsonInclude(Include.NON_NULL)
public record UserProfileResponseDto(
    Long id,
    String nickname,
    String profileImage,
    String description,
    UserRole role,

    // 본인인 경우에만 포함 (타인은 null)
    Long balance,
    String phoneNumber
) {

    public static UserProfileResponseDto from(User user, boolean isOwner) {
        return UserProfileResponseDto.builder()
            .id(user.getId())
            .nickname(user.getNickname())
            .profileImage(user.getProfileImage())
            .description(user.getDescription())
            .role(user.getRole())
            // 본인일 때만 민감 정보 설정
            .balance(isOwner ? user.getBalance() : null)
            .phoneNumber(isOwner ? user.getPhoneNumber() : null)
            .build();
    }
}
