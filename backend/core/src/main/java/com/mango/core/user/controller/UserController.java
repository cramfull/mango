package com.mango.core.user.controller;

import com.mango.core.common.dto.BaseResponse;
import com.mango.core.common.dto.CursorPageResponseDto;
import com.mango.core.common.exception.CustomException;
import com.mango.core.common.exception.ErrorCode;
import com.mango.core.user.dto.request.AddAddressRequestDto;
import com.mango.core.user.dto.request.UpdateAddressRequestDto;
import com.mango.core.user.dto.request.UpdateUserRequestDto;
import com.mango.core.user.dto.response.AddressResponseDto;
import com.mango.core.user.dto.response.BalanceHistoryResponseDto;
import com.mango.core.user.dto.response.CheckNicknameResponseDto;
import com.mango.core.user.dto.response.UserProfileResponseDto;
import com.mango.core.user.service.UserService;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/{userId}")
    public ResponseEntity<BaseResponse<UserProfileResponseDto>> getUserProfile(
        @PathVariable Long userId,
        @AuthenticationPrincipal Long currentUserId
    ) {
        UserProfileResponseDto userProfile = userService.getUserProfile(userId, currentUserId);
        return ResponseEntity.ok(BaseResponse.success("유저 프로필 조회 성공", userProfile));
    }

    @GetMapping("/addresses")
    public ResponseEntity<BaseResponse<List<AddressResponseDto>>> getUserAddresses(
        @AuthenticationPrincipal Long userId
    ) {
        List<AddressResponseDto> addresses = userService.getUserAddresses(userId);
        return ResponseEntity.ok(BaseResponse.success("유저 배송지 목록 조회 성공", addresses));
    }

    @GetMapping("/addresses/default")
    public ResponseEntity<BaseResponse<AddressResponseDto>> getDefaultAddress(
        @AuthenticationPrincipal Long userId
    ) {
        AddressResponseDto address = userService.getDefaultAddress(userId);
        return ResponseEntity.ok(BaseResponse.success("기본 배송지 조회 성공", address));
    }

    @GetMapping("/balances/history")
    public ResponseEntity<BaseResponse<CursorPageResponseDto<BalanceHistoryResponseDto>>> getBalanceHistory(
        @AuthenticationPrincipal Long userId,
        @RequestParam(required = false) Long cursorId,
        @RequestParam(defaultValue = "20") int size
    ) {
        CursorPageResponseDto<BalanceHistoryResponseDto> response = userService.getBalanceHistory(
            userId, cursorId, size);
        return ResponseEntity.ok(BaseResponse.success("거래 내역 조회 성공", response));
    }

    @PostMapping("/addresses")
    public ResponseEntity<BaseResponse<Object>> addAddress(
        @AuthenticationPrincipal Long userId,
        @RequestBody @Valid AddAddressRequestDto requestDto
    ) {
        Long addressId = userService.addAddress(userId, requestDto);
        URI location = URI.create("/core/api/v1/users/addresses/" + addressId);

        return ResponseEntity.created(location)
            .body(BaseResponse.success("배송지 추가 성공", Map.of("id", addressId)));
    }

    @PatchMapping("/addresses/{addressId}")
    public ResponseEntity<BaseResponse<Object>> updateAddress(
        @AuthenticationPrincipal Long userId,
        @PathVariable Long addressId,
        @RequestBody @Valid UpdateAddressRequestDto requestDto
    ) {
        userService.updateAddress(userId, addressId, requestDto);
        return ResponseEntity.ok(BaseResponse.success("배송지 수정 성공", Map.of()));
    }

    @DeleteMapping("/addresses/{addressId}")
    public ResponseEntity<BaseResponse<Object>> deleteAddress(
        @AuthenticationPrincipal Long userId,
        @PathVariable Long addressId
    ) {
        userService.deleteAddress(userId, addressId);
        return ResponseEntity.ok(BaseResponse.success("배송지 삭제 성공", Map.of()));
    }

    @PatchMapping
    public ResponseEntity<BaseResponse<UserProfileResponseDto>> updateUser(
        @AuthenticationPrincipal Long userId,
        @RequestBody @Valid UpdateUserRequestDto requestDto
    ) {
        UserProfileResponseDto userProfile = userService.updateUser(userId, requestDto);
        return ResponseEntity.ok(BaseResponse.success("유저 프로필 수정 성공", userProfile));
    }

    @GetMapping("/check-nickname")
    public ResponseEntity<BaseResponse<CheckNicknameResponseDto>> checkNicknameDuplication(
        @RequestParam String nickname) {

        boolean available = userService.isNicknameAvailable(nickname);

        if (!available) {
            throw new CustomException(ErrorCode.NICKNAME_ALREADY_EXISTS);
        }

        return ResponseEntity.ok(
            BaseResponse.success("사용 가능한 닉네임입니다.", new CheckNicknameResponseDto(true)));

    }

    @DeleteMapping
    public ResponseEntity<BaseResponse<Object>> deleteUser(@AuthenticationPrincipal Long userId) {
        userService.deleteUser(userId);
        return ResponseEntity.ok(
            BaseResponse.success("회원 탈퇴가 완료되었습니다.", Map.of()));
    }
}
