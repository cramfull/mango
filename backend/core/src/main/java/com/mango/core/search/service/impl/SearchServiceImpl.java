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
        // 탭 검증
        if (requestDto.tab() == null) {
            throw new CustomException(ErrorCode.MISSING_PARAMETER, "탭 정보는 필수입니다.");
        }
        if (!requestDto.tab().matches("^(auction-on|auction-off|board-buy|board-bye)$")) {
            throw new CustomException(ErrorCode.INVALID_PARAMETER, "유효하지 않은 탭 정보입니다.");
        }

        // 검색어 검증
        if (requestDto.keyword() == null || requestDto.keyword().trim().isEmpty()) {
            throw new CustomException(ErrorCode.MISSING_PARAMETER, "검색어는 필수입니다.");
        }
        if (requestDto.keyword().length() > 30) {
            throw new CustomException(ErrorCode.INVALID_PARAMETER, "검색어는 1자 이상 30자 이하로 입력해주세요.");
        }

        // 커서 페이지 사이즈 검증
        if (requestDto.size() != null && requestDto.size() > 100) {
            throw new CustomException(ErrorCode.INVALID_PARAMETER, "한 번에 최대 100개까지만 조회할 수 있습니다.");
        }

        // 커서 날짜 형식 검증
        if (requestDto.cursorValue() != null) {
            try {
                LocalDateTime.parse(requestDto.cursorValue().toString());
            } catch (DateTimeParseException e) {
                throw new CustomException(ErrorCode.INVALID_PARAMETER, "유효하지 않은 커서 날짜/시간 형식입니다.");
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
