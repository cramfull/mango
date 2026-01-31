package com.mango.auction.auction.repository;

import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class AuctionBatchRepository {

    private final JdbcTemplate jdbcTemplate;

    public void batchUpdateViewCount(String tableName, List<Object[]> batchArgs) {
        String sql = String.format("UPDATE %s SET view_count = view_count + ? where id = ?",
            tableName);

        jdbcTemplate.batchUpdate(sql, batchArgs);
    }

    public void batchUpdateAuctionReminderStatus(String tableName, List<Object[]> batchArgs) {
        String sql = String.format("UPDATE %s SET reminder_status = 'SENT' WHERE id = ?",
            tableName);

        jdbcTemplate.batchUpdate(sql, batchArgs);
    }
}
