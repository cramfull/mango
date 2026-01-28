package com.mango.auction.balance.service;

import com.mango.auction.balance.dto.response.BalanceResponseDto;
import com.mango.auction.common.dto.CursorPageResponseDto;

public interface BalanceService {

    CursorPageResponseDto<BalanceResponseDto> getBalanceHistory(Long userId, Long cursorId,
        int size);
}
