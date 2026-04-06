package com.mango.auction.auction.service;

import com.mango.auction.auction.repository.AuctionBatchRepository;
import jakarta.transaction.Transactional;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@Transactional
@RequiredArgsConstructor
public class AuctionBatchService {
    private final AuctionBatchRepository auctionBatchRepository;

    public void syncViewCount(String tableName, List<Object[]> batchArgs){
        if (batchArgs.isEmpty()) return;

        validateTableName(tableName);

        auctionBatchRepository.batchUpdateViewCount(tableName, batchArgs);
    }

    public void syncReminderStatus(String tableName, List<Object[]> batchArgs) {
        if(batchArgs.isEmpty()) return;

        validateTableName(tableName);

        auctionBatchRepository.batchUpdateAuctionReminderStatus(tableName, batchArgs);
    }

    private void validateTableName(String tableName) {
        if (!List.of("auctions", "auction_reminders").contains(tableName)) {
            throw new IllegalArgumentException("허용되지 않은 테이블 접근입니다.");
        }
    }
}
