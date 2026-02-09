package com.mango.core.shorts.dto.request;

import java.util.List;

public record ViewedListRequestDto(

    List<Long> boardIdList,
    List<Long> auctionIdList
) {

}
