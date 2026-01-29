package com.mango.core.search.service.impl;

import com.mango.core.common.dto.CursorInfo;
import com.mango.core.common.dto.CursorPageResponseDto;
import com.mango.core.common.dto.SortInfo;
import com.mango.core.search.dto.request.SearchRequestDto;
import com.mango.core.search.dto.response.SearchDetailResponseDto;
import com.mango.core.search.repository.SearchRepository;
import com.mango.core.search.service.SearchService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SearchServiceImpl implements SearchService {

    private final SearchRepository searchRepository;

    @Override
    public CursorPageResponseDto<SearchDetailResponseDto> search(SearchRequestDto requestDto) {
        List<SearchDetailResponseDto> results;
        Long userId = getUserId();

        if (isAuctionTab(requestDto.tab())) {
            results = searchRepository.searchAuctions(userId, requestDto);
        } else if (isBoardTab(requestDto.tab())) {
            results = searchRepository.searchBoards(requestDto);
        } else {
            results = List.of();
        }

        return createCursorResponse(requestDto, results);
    }

    private Long getUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof Long userId) {
            return userId;
        }
        return null;
    }

    private boolean isAuctionTab(String tab) {
        return "auction-on".equals(tab) || "auction-off".equals(tab);
    }

    private boolean isBoardTab(String tab) {
        return "board-buy".equals(tab) || "board-bye".equals(tab);
    }

    private CursorPageResponseDto<SearchDetailResponseDto> createCursorResponse(
        SearchRequestDto requestDto, List<SearchDetailResponseDto> results) {

        boolean hasNext = results.size() > requestDto.size();
        List<SearchDetailResponseDto> contents =
            hasNext ? results.subList(0, requestDto.size()) : results;

        if (contents.isEmpty()) {
            return new CursorPageResponseDto<>(
                CursorInfo.of(false, null, null),
                new SortInfo("CREATED_AT", "DESC"),
                List.of()
            );
        }

        SearchDetailResponseDto lastItem = contents.get(contents.size() - 1);

        return new CursorPageResponseDto<>(
            CursorInfo.of(
                hasNext,
                lastItem.id(),
                lastItem.createdAt()
            ),
            new SortInfo("CREATED_AT", "DESC"),
            contents
        );
    }
}
