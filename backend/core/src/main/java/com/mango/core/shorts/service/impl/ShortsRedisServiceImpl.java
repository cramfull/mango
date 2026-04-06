package com.mango.core.shorts.service.impl;

import com.mango.core.shorts.dto.request.ShortsViewRequestDto;
import com.mango.core.shorts.dto.request.ViewedListRequestDto;
import com.mango.core.shorts.service.ShortsRedisService;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

@RequiredArgsConstructor
@Service
public class ShortsRedisServiceImpl implements ShortsRedisService {

    private final RedisTemplate<String, String> redisTemplate;

    @Override
    public void saveShortsViewed(Long userId, ShortsViewRequestDto shortsViewRequestDto) {
        String key = "user:" + userId + ":shorts:viewed";
        String value = shortsViewRequestDto.type() + "_" + shortsViewRequestDto.id();

        redisTemplate.opsForSet().add(key, value);
        redisTemplate.expire(key, Duration.ofHours(24));
    }

    @Override
    public ViewedListRequestDto getViewedShortsIdList(Long userId) {
        String key = "user:" + userId + ":shorts:viewed";
        Set<String> members = redisTemplate.opsForSet().members(key);

        List<Long> boardIds = new ArrayList<>();
        List<Long> auctionIds = new ArrayList<>();

        if (!members.isEmpty()) {
            for (String m : members) {
                String[] split = m.split("_");
                Long id = Long.parseLong(split[1]);
                if (split[0].equals("BOARD")) {
                    boardIds.add(id);
                } else if (split[0].equals("AUCTION")) {
                    auctionIds.add(id);
                }
            }
        }

        return new ViewedListRequestDto(boardIds, auctionIds);
    }
}
