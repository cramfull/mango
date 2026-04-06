package com.mango.auction.balance.dto.request;

public record BalanceTransferRequestDto(
    Long amount,
    String bankName,
    String accountNumber
) {

}
