package com.mango.auction.balance.service.impl;

import com.fasterxml.uuid.Generators;
import com.mango.auction.balance.client.TossPaymentClient;
import com.mango.auction.balance.dto.request.ChargeConfirmRequestDto;
import com.mango.auction.balance.dto.request.ChargeRequestDto;
import com.mango.auction.balance.dto.response.ChargeConfirmResponseDto;
import com.mango.auction.balance.dto.response.ChargeResponseDto;
import com.mango.auction.balance.dto.response.TossPaymentResponse;
import com.mango.auction.balance.entity.AdminBalanceHistory;
import com.mango.auction.balance.entity.AdminBalanceType;
import com.mango.auction.balance.entity.Balance;
import com.mango.auction.balance.entity.BalanceType;
import com.mango.auction.balance.entity.Charge;
import com.mango.auction.balance.entity.PaymentStatus;
import com.mango.auction.balance.repository.AdminBalanceHistoryRepository;
import com.mango.auction.balance.repository.BalanceRepository;
import com.mango.auction.balance.repository.ChargeRepository;
import com.mango.auction.balance.service.ChargeService;
import com.mango.auction.common.aop.lock.DistributedLock;
import com.mango.auction.common.aop.lock.LockType;
import com.mango.auction.common.exception.CustomException;
import com.mango.auction.common.exception.ErrorCode;
import com.mango.auction.user.entity.User;
import com.mango.auction.user.repository.UserRepository;
import jakarta.transaction.Transactional;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@Transactional
@RequiredArgsConstructor
public class ChargeServiceImpl implements ChargeService {

    private final BalanceRepository balanceRepository;
    private final ChargeRepository chargeRepository;
    private final UserRepository userRepository;
    private final AdminBalanceHistoryRepository adminBalanceHistoryRepository;

    private final TossPaymentClient tossPaymentClient;

    @Override
    public ChargeResponseDto prepareCharges(Long userId, ChargeRequestDto chargeRequestDto) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        // orderId 생성
        UUID orderId = Generators.timeBasedEpochGenerator().generate();

        Charge charge = Charge.builder()
            .userId(userId)
            .orderId(orderId)
            .totalAmount(chargeRequestDto.amount())
            .paymentStatus(PaymentStatus.READY)
            .requestedAt(LocalDateTime.now())
            .build();

        chargeRepository.save(charge);

        return ChargeResponseDto.from(charge);
    }

    @Override
    @DistributedLock(type = LockType.CHARGE, key = "#chargeConfirmRequestDto.orderId")
    public ChargeConfirmResponseDto confirmCharges(Long userId,
        ChargeConfirmRequestDto chargeConfirmRequestDto) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        Charge charge = chargeRepository.findByOrderId(chargeConfirmRequestDto.orderId())
            .orElseThrow(() -> new CustomException(ErrorCode.CHARGE_PREPARE_NOT_FOUND));

        if (charge.getPaymentStatus() == PaymentStatus.DONE) {
            throw new CustomException(ErrorCode.PAYMENT_ALREADY_PROCESSED);
        }

        if (!chargeConfirmRequestDto.amount().equals(charge.getTotalAmount())) {
            throw new CustomException(ErrorCode.CHARGE_AMOUNT_MISMATCH);
        }

        TossPaymentResponse tossPaymentResponse = tossPaymentClient.confirm(chargeConfirmRequestDto);

        // 결제 승인 응답 검증
        validateTossResponse(tossPaymentResponse);

        charge.done(tossPaymentResponse.getPaymentKey(),
            tossPaymentResponse.getMethod(),
            LocalDateTime.parse(tossPaymentResponse.getApprovedAt(), DateTimeFormatter.ISO_OFFSET_DATE_TIME));

        Long userBalance = user.chargeAndGetBalance(tossPaymentResponse.getTotalAmount());

        // 거래내역 저장
        Balance balance = Balance.builder()
            .user(user)
            .balanceType(BalanceType.CHARGE)
            .typeRefId(charge.getId())
            .description(tossPaymentResponse.getOrderName())
            .build();

        balanceRepository.save(balance);

        // 관리자 거래 내역 저장
        AdminBalanceHistory plusCash = AdminBalanceHistory
            .builder()
            .userId(userId)
            .adminBalanceType(AdminBalanceType.CASH)
            .amount(chargeConfirmRequestDto.amount())
            .build();

        AdminBalanceHistory minusPay = AdminBalanceHistory
            .builder()
            .userId(userId)
            .adminBalanceType(AdminBalanceType.PAY)
            .amount(chargeConfirmRequestDto.amount() * -1L)
            .build();

        adminBalanceHistoryRepository.saveAll(List.of(plusCash, minusPay));

        return ChargeConfirmResponseDto.from(userBalance, charge);
    }

    private void validateTossResponse(TossPaymentResponse responseDto) {
        if (responseDto == null) {
            throw new CustomException(ErrorCode.PAYMENT_PROCESSING_ERROR);
        }

        if (responseDto.getStatus() != PaymentStatus.DONE) {
            throw switch (responseDto.getStatus()) {
                case WAITING_FOR_DEPOSIT -> new CustomException(ErrorCode.PAYMENT_WAITING_FOR_DEPOSIT);
                case IN_PROGRESS -> new CustomException(ErrorCode.PAYMENT_IN_PROGRESS);
                case CANCELED -> new CustomException(ErrorCode.PAYMENT_CANCELED);
                case PARTIAL_CANCELED -> new CustomException(ErrorCode.PAYMENT_PARTIAL_CANCELED);
                case ABORTED -> new CustomException(ErrorCode.PAYMENT_ABORTED);
                case EXPIRED -> new CustomException(ErrorCode.PAYMENT_EXPIRED);
                // READY, DONE 등 처리가 정의되지 않은 상태들
                default -> new CustomException(ErrorCode.PAYMENT_UNSPECIFIED_ERROR);
            };
        }
    }
}
