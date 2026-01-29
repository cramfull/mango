package com.mango.core.shorts.service;

import com.mango.core.shorts.dto.request.ShortsViewRequestDto;
import com.mango.core.shorts.dto.request.ViewedListRequestDto;
import java.util.List;

public interface ShortsRedisService {

    void saveShortsViewed(Long userId, ShortsViewRequestDto shortsViewRequestDto);

    ViewedListRequestDto getViewedShortsIdList(Long userId);
}
