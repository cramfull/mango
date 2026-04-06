package com.mango.auction.balance.dto.response;

import java.time.LocalDateTime;

public record BalanceTransferResponseDto (
    Long balance,     // 차감 후 남은 잔액
    Long amount,     // 출금된 금액
    String description, // 은행명 + 계좌번호
    LocalDateTime withdrawnAt  // balance_histories createdAt

){

}
