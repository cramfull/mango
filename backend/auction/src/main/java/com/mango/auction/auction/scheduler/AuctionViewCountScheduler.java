package com.mango.auction.auction.scheduler;

import com.mango.auction.auction.service.AuctionBatchService;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.javacrumbs.shedlock.spring.annotation.SchedulerLock;
import org.springframework.data.redis.core.Cursor;
import org.springframework.data.redis.core.RedisCallback;
import org.springframework.data.redis.core.ScanOptions;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class AuctionViewCountScheduler {

    private final StringRedisTemplate redisTemplate;
    private final AuctionBatchService auctionBatchService;

    private final String AUCTION_VIEW_COUNT_PREFIX = "auction:view_count:";

    // 주기 = 10분
    @Scheduled(fixedDelay = 600000)
    @SchedulerLock(name = "auction_view_count_lock", lockAtMostFor = "9m", lockAtLeastFor = "30s")
    public void syncViewCount() {
        log.info("auction_view_count sync start");

        doSync("auctions", AUCTION_VIEW_COUNT_PREFIX);
    }

    
    // redis multiget 방법으로 최적화 고려해보자
    private void doSync(String tableName, String prefix) {
        ScanOptions options = ScanOptions.scanOptions()
            .match(prefix + "*")
            .count(100)
            .build();

        List<Object[]> batchArgs = new ArrayList<>();

        redisTemplate.execute((RedisCallback<Void>) connection -> {
            try (Cursor<byte[]> cursor = connection.keyCommands().scan(options)) {
                while (cursor.hasNext()) {
                    String key = new String(cursor.next());

                    String value = redisTemplate.opsForValue().getAndDelete(key);

                    try {
                        long auctionId = Long.parseLong(
                            key.substring(AUCTION_VIEW_COUNT_PREFIX.length()));
                        long increment = Long.parseLong(value);
                        batchArgs.add(new Object[]{increment, auctionId});
                    } catch (NumberFormatException e) {
                        log.error("View Count ID Parsing Error {}", key);
                    }
                }
            } catch (Exception e) {
                log.error("Redis SCan Error: ", e);
            }
            return null;
        });

        if (!batchArgs.isEmpty()) {
            auctionBatchService.syncViewCount(tableName, batchArgs);
            log.info("{} view_count successfully updated", tableName);
        }
    }
}
