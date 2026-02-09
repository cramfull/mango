package com.mango.core.shorts.client;

import com.mango.core.shorts.dto.response.AuctionActivityResponseDto;
import com.mango.core.shorts.dto.response.AuctionShortsResponseDto;
import java.util.List;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "AUCTION")
public interface AuctionClient {

    @GetMapping("/api/v1/auctions/activity/{userId}")
    AuctionActivityResponseDto getAuctionActivity(@PathVariable("userId") Long userId);

    @PostMapping("/api/v1/auctions/shorts")
    List<AuctionShortsResponseDto> getAuctionShortsBulk(@RequestBody List<Long> auctionIdList, @RequestParam(value = "userId") Long userId);

    @GetMapping("/api/v1/auctions/random")
    List<Long> getRandomIds(@RequestParam(value = "limit") int limit);
}
