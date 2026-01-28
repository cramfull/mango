package com.mango.core.auction.client;

import com.mango.core.common.dto.BaseResponse;
import com.mango.core.common.dto.CursorPageResponseDto;
import com.mango.core.user.dto.response.BalanceHistoryResponseDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "auction-service")
public interface AuctionServiceClient {

    @GetMapping("/api/v1/balances")
    BaseResponse<CursorPageResponseDto<BalanceHistoryResponseDto>> getBalanceHistory(
        @RequestParam("userId") Long userId,
        @RequestParam(value = "cursorId", required = false) Long cursorId,
        @RequestParam(value = "size", defaultValue = "20") int size
    );
}
