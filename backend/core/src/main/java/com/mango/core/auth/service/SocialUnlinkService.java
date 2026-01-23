package com.mango.core.auth.service;

public interface SocialUnlinkService {

    void unlinkKakao(String socialId, String refreshToken);

    void unlinkGoogle(String refreshToken);

    void unlinkNaver(String refreshToken);
}
