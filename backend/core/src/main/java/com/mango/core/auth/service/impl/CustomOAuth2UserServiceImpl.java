package com.mango.core.auth.service.impl;

import com.mango.core.auth.dto.response.OAuth2ResponseDto;
import com.mango.core.auth.service.CustomOAuth2UserService;
import com.mango.core.user.entity.User;
import com.mango.core.user.repository.SocialUserRepository;
import java.util.Collections;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@org.springframework.transaction.annotation.Transactional
public class CustomOAuth2UserServiceImpl extends DefaultOAuth2UserService implements
        CustomOAuth2UserService {

    private final SocialUserRepository socialUserRepository;

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {

        OAuth2User oAuth2User = super.loadUser(userRequest);

        String registrationId = userRequest.getClientRegistration().getRegistrationId();
        String userNameAttributeName = userRequest.getClientRegistration().getProviderDetails()
                .getUserInfoEndpoint().getUserNameAttributeName();

        OAuth2ResponseDto response = OAuth2ResponseDto.from(registrationId,
                oAuth2User.getAttributes());

        String authority = socialUserRepository.findByProviderIdAndProvider(response.socialId(),
                response.socialProvider())
                .map(socialUser -> socialUser.getUser().getRole().getAuthority())
                .orElseGet(() -> User.create(response).getRole().getAuthority());

        Map<String, Object> memberAttributes = response.attributes();

        return new DefaultOAuth2User(
                Collections.singleton(new SimpleGrantedAuthority(authority)),
                memberAttributes,
                response.nameAttributeKey());
    }
}
