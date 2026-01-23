package com.mango.core.user.service;

public interface UserService {

    boolean isNicknameAvailable(String nickname);

    void deleteUser(Long userId);
}
