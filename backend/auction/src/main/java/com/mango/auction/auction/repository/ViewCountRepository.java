package com.mango.auction.auction.repository;

import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class ViewCountRepository {

    private final JdbcTemplate jdbcTemplate;

    public void batchUpdate(String tableName, List<Object[]> batchArgs) {
        String sql = String.format("UPDATE %s SET view_count = view_count + ? where id = ?",
            tableName);

        jdbcTemplate.batchUpdate(sql, batchArgs);
    }
}
