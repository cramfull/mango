package com.mango.auction.balance.controller;

import com.mango.auction.balance.dto.response.BalanceResponseDto;
import com.mango.auction.balance.service.BalanceService;
import com.mango.auction.common.dto.BaseResponse;
import com.mango.auction.common.dto.CursorPageResponseDto;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/balances")
@RequiredArgsConstructor
public class BalanceController {

    private final BalanceService balanceService;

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
}
