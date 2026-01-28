package com.mango.core.user.service.impl;


import com.mango.core.auth.service.AuthService;
import com.mango.core.common.dto.CursorPageResponseDto;
import com.mango.core.common.exception.CustomException;
import com.mango.core.common.exception.ErrorCode;
import com.mango.core.media.client.MediaServiceClient;
import com.mango.core.media.dto.response.MediaResponseDto;
import com.mango.core.media.entity.MediaType;
import com.mango.core.user.dto.request.AddAddressRequestDto;
import com.mango.core.user.dto.request.UpdateAddressRequestDto;
import com.mango.core.user.dto.request.UpdateUserRequestDto;
import com.mango.core.user.dto.response.AddressResponseDto;
import com.mango.core.user.dto.response.BalanceHistoryResponseDto;
import com.mango.core.user.dto.response.UserProfileResponseDto;
import com.mango.core.user.entity.Address;
import com.mango.core.user.entity.User;
import com.mango.core.user.repository.AddressRepository;
import com.mango.core.user.repository.UserRepository;
import com.mango.core.user.service.UserService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final AuthService authService;
    private final MediaServiceClient mediaServiceClient;
    private final com.mango.core.auction.client.AuctionServiceClient auctionServiceClient;
    private final AddressRepository addressRepository;

    @Override
    public boolean isNicknameAvailable(String nickname) {
        return !userRepository.existsByNickname(nickname);
    }

    @Override
    public void deleteUser(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(
                ErrorCode.USER_NOT_FOUND));

        authService.unlinkSocialAccount(user);

        if (user.getIsDeleted()) {
            throw new CustomException(ErrorCode.USER_ALREADY_DELETED);
        } else {
            user.delete();
        }
    }

    @Override
    @Transactional(readOnly = true)
    public UserProfileResponseDto getUserProfile(Long userId,
        Long requesterId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        if (user.getIsDeleted()) {
            throw new CustomException(ErrorCode.USER_NOT_FOUND);
        }

        boolean isOwner = user.getId().equals(requesterId);
        return UserProfileResponseDto.from(user, isOwner);
    }

    @Override
    @Transactional
    public UserProfileResponseDto updateUser(Long userId,
        UpdateUserRequestDto requestDto) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        if (user.getIsDeleted()) {
            throw new CustomException(ErrorCode.USER_NOT_FOUND);
        }

        if (requestDto.nickname() != null && !requestDto.nickname().equals(user.getNickname())) {
            if (userRepository.existsByNickname(requestDto.nickname())) {
                throw new CustomException(ErrorCode.NICKNAME_ALREADY_EXISTS);
            }
        }

        String profileImageUrl = null;
        if (requestDto.profileMediaId() != null) {
            MediaResponseDto mediaInfo = mediaServiceClient.getMediaDetail(
                    requestDto.profileMediaId())
                .getData();

            if (mediaInfo == null) {
                throw new CustomException(ErrorCode.MEDIA_NOT_FOUND);
            }

            if (mediaInfo.type() != MediaType.IMAGE) {
                throw new CustomException(ErrorCode.MEDIA_NOT_PROCESSABLE, "프로필 이미지는 사진만 가능합니다.");
            }
            if (!mediaInfo.userId().equals(userId)) {
                throw new CustomException(ErrorCode.MEDIA_ACCESS_DENIED);
            }

            profileImageUrl = mediaInfo.path();
        }

        user.updateProfile(requestDto.nickname(), requestDto.description(), profileImageUrl);

        return UserProfileResponseDto.from(user, true);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AddressResponseDto> getUserAddresses(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        if (user.getIsDeleted()) {
            throw new CustomException(ErrorCode.USER_NOT_FOUND);
        }

        return addressRepository.findAllByUser(user).stream()
            .map(AddressResponseDto::from)
            .toList();
    }

    @Override
    @Transactional
    public Long addAddress(Long userId, AddAddressRequestDto requestDto) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        if (user.getIsDeleted()) {
            throw new CustomException(ErrorCode.USER_NOT_FOUND);
        }

        if (requestDto.isDefault()) {
            addressRepository.findByUserAndIsDefaultTrue(user)
                .ifPresent(address -> address.changeDefaultStatus(false));
        }

        Address address = Address.builder()
            .user(user)
            .name(requestDto.name())
            .phoneNumber(requestDto.phoneNumber())
            .zipcode(requestDto.zipcode())
            .address(requestDto.address())
            .addressDetail(requestDto.addressDetail())
            .alias(requestDto.alias())
            .isDefault(requestDto.isDefault())
            .build();

        addressRepository.save(address);
        return address.getId();
    }

    @Override
    @Transactional
    public void updateAddress(Long userId, Long addressId, UpdateAddressRequestDto requestDto) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        if (user.getIsDeleted()) {
            throw new CustomException(ErrorCode.USER_NOT_FOUND);
        }

        Address address = addressRepository.findById(addressId)
            .orElseThrow(() -> new CustomException(ErrorCode.ADDRESS_NOT_FOUND));

        if (!address.getUser().getId().equals(userId)) {
            throw new CustomException(ErrorCode.ADDRESS_NOT_FOUND);
        }

        if (Boolean.TRUE.equals(requestDto.isDefault())) {
            addressRepository.findByUserAndIsDefaultTrue(user)
                .ifPresent(existingDefault -> {
                    if (!existingDefault.getId().equals(addressId)) {
                        existingDefault.changeDefaultStatus(false);
                    }
                });
        }

        address.update(
            requestDto.name(),
            requestDto.phoneNumber(),
            requestDto.zipcode(),
            requestDto.address(),
            requestDto.addressDetail(),
            requestDto.alias(),
            requestDto.isDefault()
        );
    }

    @Override
    @Transactional
    public void deleteAddress(Long userId, Long addressId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        if (user.getIsDeleted()) {
            throw new CustomException(ErrorCode.USER_NOT_FOUND);
        }

        Address address = addressRepository.findById(addressId)
            .orElseThrow(() -> new CustomException(ErrorCode.ADDRESS_NOT_FOUND));

        if (!address.getUser().getId().equals(userId)) {
            throw new CustomException(ErrorCode.ADDRESS_NOT_FOUND);
        }

        if (Boolean.TRUE.equals(address.getIsDefault())) {
            throw new CustomException(ErrorCode.DEFAULT_ADDRESS_CANNOT_DELETE);
        }

        addressRepository.delete(address);
    }

    @Override
    @Transactional(readOnly = true)
    public AddressResponseDto getDefaultAddress(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        if (user.getIsDeleted()) {
            throw new CustomException(ErrorCode.USER_NOT_FOUND);
        }

        Address address = addressRepository.findByUserAndIsDefaultTrue(user)
            .orElseThrow(() -> new CustomException(ErrorCode.ADDRESS_NOT_FOUND));

        return AddressResponseDto.from(address);
    }

    @Override
    public CursorPageResponseDto<BalanceHistoryResponseDto> getBalanceHistory(Long userId, Long cursorId, int size) {
        return auctionServiceClient.getBalanceHistory(userId, cursorId, size).getData();
    }
}
