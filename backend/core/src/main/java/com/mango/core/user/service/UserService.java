package com.mango.core.user.service;

import com.mango.core.common.dto.CursorPageResponseDto;
import com.mango.core.user.dto.request.AddAddressRequestDto;
import com.mango.core.user.dto.request.UpdateAddressRequestDto;
import com.mango.core.user.dto.request.UpdateUserRequestDto;
import com.mango.core.user.dto.response.AddressResponseDto;
import com.mango.core.user.dto.response.BalanceHistoryResponseDto;
import com.mango.core.user.dto.response.UserProfileResponseDto;
import java.util.List;

public interface UserService {

    boolean isNicknameAvailable(String nickname);

    void deleteUser(Long userId);

    UserProfileResponseDto getUserProfile(Long userId, Long requesterId);

    UserProfileResponseDto updateUser(Long userId, UpdateUserRequestDto requestDto);

    List<AddressResponseDto> getUserAddresses(Long userId);

    Long addAddress(Long userId, AddAddressRequestDto requestDto);

    void updateAddress(Long userId, Long addressId, UpdateAddressRequestDto requestDto);

    void deleteAddress(Long userId, Long addressId);

    AddressResponseDto getDefaultAddress(Long currentUserId);

    CursorPageResponseDto<BalanceHistoryResponseDto> getBalanceHistory(Long userId, Long cursorId, int size);
}
