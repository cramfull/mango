package com.mango.core.auction.service.impl;

import com.mango.core.auction.dto.request.AuctionCreateRequestDto;
import com.mango.core.auction.dto.request.AuctionUpdateRequestDto;
import com.mango.core.auction.dto.response.AuctionResponseDto;
import com.mango.core.auction.entity.Auction;
import com.mango.core.auction.entity.AuctionStatus;
import com.mango.core.auction.repository.AuctionRepository;
import com.mango.core.auction.service.AuctionService;
import com.mango.core.category.entity.Category;
import com.mango.core.category.repository.CategoryRepository;
import com.mango.core.common.exception.CustomException;
import com.mango.core.common.exception.ErrorCode;
import com.mango.core.user.entity.User;
import com.mango.core.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
@RequiredArgsConstructor
public class AuctionServiceImpl implements AuctionService {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final AuctionRepository auctionRepository;

    @Override
    public AuctionResponseDto createAuction(Long userId,
        AuctionCreateRequestDto auctionCreateRequestDto) {

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND, "유저 조회 실패"));
        Category category = categoryRepository.findById(auctionCreateRequestDto.categoryId())
            .orElseThrow(() -> new CustomException(ErrorCode.CATEGORY_NOT_FOUND, "카테고리 조회 실패"));

        // 아마 이미지/영상 부분을 여기서 비동기로 업로드 호출

        Auction auction = Auction.create(
            user, category, auctionCreateRequestDto.title(),
            auctionCreateRequestDto.description(), auctionCreateRequestDto.startPrice(),
            auctionCreateRequestDto.minPrice(), auctionCreateRequestDto.freshness(),
            auctionCreateRequestDto.startAt()
        );

        auctionRepository.save(auction);

        return AuctionResponseDto.from(auction);
    }

    @Override
    @Transactional(readOnly = true)
    public AuctionResponseDto getAuction(Long auctionId) {
        Auction auction = auctionRepository.findById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND, "경매 조회 실패"));

        return AuctionResponseDto.from(auction);
    }

    @Override
    public AuctionResponseDto updateAuction(Long userId, Long auctionId,
        AuctionUpdateRequestDto auctionUpdateRequestDto) {
        // 사진에 대한 처리 필요할듯
        // 사진 조회, 수정사항 존재 시 삭제 후 추가(업로드, 연관관계 추가)

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND, "유저 조회 실패"));

        Auction auction = auctionRepository.findById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND, "경매 조회 실패"));

        Category category = categoryRepository.findById(auctionUpdateRequestDto.categoryId())
            .orElseThrow(() -> new CustomException(ErrorCode.CATEGORY_NOT_FOUND, "카테고리 조회 실패"));

        validateOwner(auction, user);

        auction.update(category, auctionUpdateRequestDto.title(),
            auctionUpdateRequestDto.description(), auctionUpdateRequestDto.startPrice(),
            auctionUpdateRequestDto.minPrice(), auctionUpdateRequestDto.freshness(),
            auctionUpdateRequestDto.startAt());

        return AuctionResponseDto.from(auction);
    }

    @Override
    public void deleteAuction(Long userId, Long auctionId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND, "유저 조회 실패"));

        Auction auction = auctionRepository.findById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND, "경매 조회 실패"));

        validateOwner(auction, user);

        if (!auction.getAuctionStatus().equals(AuctionStatus.READY)) {
            throw new CustomException(ErrorCode.AUCTION_IN_PROGRESS, "이미 진행중인 경매입니다.");
        }

        auctionRepository.delete(auction);
    }

    private void validateOwner(Auction auction, User user) {
        if (!user.getId().equals(auction.getUser().getId())) {
            throw new CustomException(ErrorCode.FORBIDDEN, "해당 경매를 등록한 유저가 아닙니다.");
        }
    }
}
