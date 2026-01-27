package com.mango.core.user.service.impl;


import com.mango.core.auth.service.AuthService;
import com.mango.core.common.exception.CustomException;
import com.mango.core.common.exception.ErrorCode;
import com.mango.core.user.entity.User;
import com.mango.core.user.repository.UserRepository;
import com.mango.core.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final AuthService authService;

    @Override
    public boolean isNicknameAvailable(String nickname) {
        return !userRepository.existsByNickname(nickname);
    }

    @Override
    public void deleteUser(Long userId) {
        // 1. 유저 조회
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(
                ErrorCode.USER_NOT_FOUND));

        // 2. 소셜 언링크 및 리프레시 토큰 삭제
        authService.unlinkSocialAccount(user);

        // 3. 유저 soft delete
        if (user.getIsDeleted()) {
            throw new CustomException(ErrorCode.USER_ALREADY_DELETED);
        } else {
            user.delete();
        }
    }

    @Override
    @Transactional(readOnly = true)
    public com.mango.core.user.dto.response.UserProfileResponseDto getUserProfile(Long userId,
        Long requesterId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        if (user.getIsDeleted()) {
            throw new CustomException(ErrorCode.USER_NOT_FOUND);
        }

        boolean isOwner = user.getId().equals(requesterId);
        return com.mango.core.user.dto.response.UserProfileResponseDto.from(user, isOwner);
    }
}
