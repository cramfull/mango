package com.mango.auction.balance.service.impl;

import static com.mango.auction.balance.entity.QBalance.balance;

import com.mango.auction.balance.dto.request.BalanceTransferRequestDto;
import com.mango.auction.balance.dto.response.BalanceResponseDto;
import com.mango.auction.balance.dto.response.BalanceTransferResponseDto;
import com.mango.auction.balance.entity.AdminBalanceHistory;
import com.mango.auction.balance.entity.AdminBalanceType;
import com.mango.auction.balance.entity.Balance;
import com.mango.auction.balance.entity.BalanceType;
import com.mango.auction.balance.entity.Charge;
import com.mango.auction.balance.repository.AdminBalanceHistoryRepository;
import com.mango.auction.balance.repository.BalanceRepository;
import com.mango.auction.balance.repository.ChargeRepository;
import com.mango.auction.balance.service.BalanceService;
import com.mango.auction.bid.entity.Bid;
import com.mango.auction.bid.repository.BidRepository;
import com.mango.auction.common.dto.CursorInfo;
import com.mango.auction.common.dto.CursorPageResponseDto;
import com.mango.auction.common.exception.CustomException;
import com.mango.auction.common.exception.ErrorCode;
import com.mango.auction.user.entity.User;
import com.mango.auction.user.repository.UserRepository;
import com.querydsl.core.types.dsl.BooleanExpression;
import com.querydsl.jpa.impl.JPAQueryFactory;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BalanceServiceImpl implements BalanceService {

    private final BidRepository bidRepository;
    private final ChargeRepository chargeRepository;
    private final AdminBalanceHistoryRepository adminBalanceHistoryRepository;
    private final UserRepository userRepository;
    private final BalanceRepository balanceRepository;
    private final JPAQueryFactory queryFactory;

    @Override
    public CursorPageResponseDto<BalanceResponseDto> getBalanceHistory(Long userId, Long cursorId,
        int size) {

        List<Balance> balances = queryFactory
            .selectFrom(balance)
            .where(
                balance.user.id.eq(userId),
                ltCursorId(cursorId)
            )
            .orderBy(balance.id.desc())
            .limit(size + 1)
            .fetch();

        boolean hasNext = balances.size() > size;
        if (hasNext) {
            balances.remove(size);
        }

        Long nextCursorId = hasNext ? balances.get(balances.size() - 1).getId() : null;

        if (balances.isEmpty()) {
            return CursorPageResponseDto.of(CursorInfo.of(false, null, null), null,
                new ArrayList<>());
        }

        List<Long> bidIds = new ArrayList<>();
        List<Long> chargeIds = new ArrayList<>();
        List<Long> adminHistoryIds = new ArrayList<>();

        for (Balance b : balances) {
            switch (b.getBalanceType()) {
                case BID -> bidIds.add(b.getTypeRefId());
                case CHARGE -> chargeIds.add(b.getTypeRefId());
                case SETTLEMENT, WITHDRAW -> adminHistoryIds.add(b.getTypeRefId());
            }
        }

        Map<Long, Bid> bidMap = bidIds.isEmpty() ? Collections.emptyMap() :
            bidRepository.findAllById(bidIds).stream()
                .collect(Collectors.toMap(Bid::getId, Function.identity()));

        Map<Long, Charge> chargeMap = chargeIds.isEmpty() ? Collections.emptyMap() :
            chargeRepository.findAllById(chargeIds).stream()
                .collect(Collectors.toMap(Charge::getId, Function.identity()));

        Map<Long, AdminBalanceHistory> adminMap =
            adminHistoryIds.isEmpty() ? Collections.emptyMap() :
                adminBalanceHistoryRepository.findAllById(adminHistoryIds).stream()
                    .collect(Collectors.toMap(AdminBalanceHistory::getId, Function.identity()));

        List<BalanceResponseDto> responseDtos = balances.stream()
            .map(b -> mapToDto(b, bidMap, chargeMap, adminMap))
            .toList();

        return CursorPageResponseDto.of(CursorInfo.of(hasNext, nextCursorId, null), null,
            responseDtos);
    }

    @Transactional
    @Override
    public BalanceTransferResponseDto transferBalance(Long userId,
        BalanceTransferRequestDto balanceTransferRequestDto) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        // 관리자 거래 내역 저장
        AdminBalanceHistory minusCash = AdminBalanceHistory
            .builder()
            .userId(userId)
            .adminBalanceType(AdminBalanceType.CASH)
            .amount(balanceTransferRequestDto.amount() * -1L)
            .build();

        AdminBalanceHistory plusPay = AdminBalanceHistory
            .builder()
            .userId(userId)
            .adminBalanceType(AdminBalanceType.PAY)
            .amount(balanceTransferRequestDto.amount())
            .build();

        adminBalanceHistoryRepository.saveAll(List.of(minusCash, plusPay));

        Long userBalance = user.withdrawAndGetBalance(balanceTransferRequestDto.amount());

        // 유저 거래 내역 저장
        String description = balanceTransferRequestDto.bankName() + " " + balanceTransferRequestDto.accountNumber();
        Balance balance = Balance.builder()
            .user(user)
            .balanceType(BalanceType.WITHDRAW)
            .typeRefId(minusCash.getId())
            .description(description)
            .build();

        balanceRepository.save(balance);

        return new BalanceTransferResponseDto(
            userBalance,
            balanceTransferRequestDto.amount(),
            description,
            balance.getCreatedAt());
    }

    private BalanceResponseDto mapToDto(Balance balance, Map<Long, Bid> bidMap,
        Map<Long, Charge> chargeMap, Map<Long, AdminBalanceHistory> adminMap) {
        Long amount = 0L;
        Long refId = balance.getTypeRefId();

        switch (balance.getBalanceType()) {
            case BID:
                if (bidMap.containsKey(refId)) {
                    amount = -bidMap.get(refId).getPrice(); // 차감
                }
                break;
            case CHARGE:
                if (chargeMap.containsKey(refId)) {
                    amount = chargeMap.get(refId).getTotalAmount(); // 충전 (+)
                }
                break;
            case SETTLEMENT:
                if (adminMap.containsKey(refId)) {
                    AdminBalanceHistory history = adminMap.get(refId);
                    if (history.getAdminBalanceType() == AdminBalanceType.PAY) {
                        amount = history.getAmount(); // 정산 (+)
                    }
                }
                break;
            case WITHDRAW:
                if (adminMap.containsKey(refId)) {
                    AdminBalanceHistory history = adminMap.get(refId);
                    if (history.getAdminBalanceType() == AdminBalanceType.CASH) {
                        amount = history.getAmount(); // 이미 음수(-)로 저장된 값을 그대로 사용
                    }
                }
                break;
        }

        return BalanceResponseDto.of(
            balance.getId(),
            amount,
            balance.getBalanceType(),
            balance.getDescription(),
            balance.getCreatedAt()
        );
    }

    private BooleanExpression ltCursorId(Long cursorId) {
        return cursorId != null ? balance.id.lt(cursorId) : null;
    }
}
