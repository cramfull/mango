package com.mango.auction.auction.service;

import com.mango.auction.auction.repository.ViewCountRepository;
import jakarta.transaction.Transactional;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ViewCountService {
    private final ViewCountRepository viewCountRepository;

    @Transactional
    public void syncViewCount(String tableName, List<Object[]> batchArgs){
        if (batchArgs.isEmpty()) return;

        validateTableName(tableName);

        viewCountRepository.batchUpdate(tableName, batchArgs);
    }

    private void validateTableName(String tableName) {
        if (!List.of("auctions").contains(tableName)) {
            throw new IllegalArgumentException("허용되지 않은 테이블 접근입니다.");
        }
    }
}
