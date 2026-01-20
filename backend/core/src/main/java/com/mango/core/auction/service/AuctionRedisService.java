package com.mango.core.auction.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuctionRedisService {

    private final StringRedisTemplate redisTemplate;
}
