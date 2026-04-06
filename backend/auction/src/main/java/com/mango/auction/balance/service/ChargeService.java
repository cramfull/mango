package com.mango.auction.balance.service;

import com.mango.auction.balance.dto.request.ChargeConfirmRequestDto;
import com.mango.auction.balance.dto.request.ChargeRequestDto;
import com.mango.auction.balance.dto.response.ChargeConfirmResponseDto;
import com.mango.auction.balance.dto.response.ChargeResponseDto;

public interface ChargeService {

    ChargeResponseDto prepareCharges(Long userId, ChargeRequestDto chargeRequestDto);

    ChargeConfirmResponseDto confirmCharges(Long userId, ChargeConfirmRequestDto chargeConfirmRequestDto);

}
