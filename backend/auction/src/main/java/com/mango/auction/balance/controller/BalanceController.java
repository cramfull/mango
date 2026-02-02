package com.mango.auction.balance.controller;

import com.mango.auction.balance.dto.request.BalanceTransferRequestDto;
import com.mango.auction.balance.dto.request.ChargeConfirmRequestDto;
import com.mango.auction.balance.dto.request.ChargeRequestDto;
import com.mango.auction.balance.dto.response.BalanceResponseDto;
import com.mango.auction.balance.dto.response.BalanceTransferResponseDto;
import com.mango.auction.balance.dto.response.ChargeConfirmResponseDto;
import com.mango.auction.balance.dto.response.ChargeResponseDto;
import com.mango.auction.balance.service.BalanceService;
import com.mango.auction.balance.service.ChargeService;
import com.mango.auction.common.dto.BaseResponse;
import com.mango.auction.common.dto.CursorPageResponseDto;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/balances")
@RequiredArgsConstructor
public class BalanceController {

    private final BalanceService balanceService;
    private final ChargeService chargeService;

    @GetMapping
    public ResponseEntity<BaseResponse<CursorPageResponseDto<BalanceResponseDto>>> getBalanceHistory(
        @RequestParam Long userId,
        @RequestParam(required = false) Long cursorId,
        @RequestParam(defaultValue = "20") int size
    ) {
        CursorPageResponseDto<BalanceResponseDto> response = balanceService.getBalanceHistory(
            userId, cursorId, size);
        return ResponseEntity.ok(BaseResponse.success("거래 내역 조회 성공", response));
    }

    @PostMapping("/charges")
    public ResponseEntity<BaseResponse<ChargeResponseDto>> prepareCharges(
        @RequestHeader("X-USER-ID") Long userId,
        @RequestBody ChargeRequestDto chargeRequestDto
    ) {
        ChargeResponseDto chargeResponseDto = chargeService.prepareCharges(userId,
            chargeRequestDto);
        return ResponseEntity.ok(BaseResponse.success("결제 요청 성공", chargeResponseDto));
    }

    @PostMapping("/charges/confirm")
    public ResponseEntity<BaseResponse<ChargeConfirmResponseDto>> confirmCharges(
        @RequestHeader("X-USER-ID") Long userId,
        @RequestBody ChargeConfirmRequestDto chargeConfirmRequestDto
    ) {
        ChargeConfirmResponseDto chargeConfirmResponseDto = chargeService.confirmCharges(userId, chargeConfirmRequestDto);
        return ResponseEntity.ok(BaseResponse.success("결제 요청 승인 성공", chargeConfirmResponseDto));
    }

    @PostMapping("/transferes")
    public ResponseEntity<BaseResponse<BalanceTransferResponseDto>> transferBalance(
        @RequestHeader("X-USER-ID") Long userId,
        @RequestBody BalanceTransferRequestDto balanceTransferRequestDto
    ) {
        BalanceTransferResponseDto balanceTransferResponseDto = balanceService.transferBalance(
            userId, balanceTransferRequestDto);
        return ResponseEntity.ok(BaseResponse.success("송금 요청 성공", balanceTransferResponseDto));
    }
}
