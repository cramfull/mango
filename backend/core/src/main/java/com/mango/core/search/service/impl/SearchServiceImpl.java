package com.mango.core.search.service.impl;

import com.mango.core.common.dto.CursorInfo;
import com.mango.core.common.dto.CursorPageResponseDto;
import com.mango.core.common.dto.SortInfo;
import com.mango.core.common.exception.CustomException;
import com.mango.core.common.exception.ErrorCode;
import com.mango.core.search.dto.request.SearchRequestDto;
import com.mango.core.search.dto.response.SearchDetailResponseDto;
import com.mango.core.search.repository.SearchRepository;
import com.mango.core.search.service.SearchService;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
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
        // 커서 날짜 형식 검증
        if (requestDto.cursorValue() != null) {
            try {
                LocalDateTime.parse(requestDto.cursorValue().toString());
            } catch (DateTimeParseException e) {
                throw new CustomException(ErrorCode.INVALID_DATE_FORMAT);
            }
        }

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
