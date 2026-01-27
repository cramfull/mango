package com.mango.core.user.service;

import com.mango.core.user.dto.request.UpdateUserRequestDto;
import com.mango.core.user.dto.response.UserProfileResponseDto;

public interface UserService {

    boolean isNicknameAvailable(String nickname);

    void deleteUser(Long userId);

    UserProfileResponseDto getUserProfile(Long userId, Long requesterId);

    UserProfileResponseDto updateUser(Long userId, UpdateUserRequestDto requestDto);
}
