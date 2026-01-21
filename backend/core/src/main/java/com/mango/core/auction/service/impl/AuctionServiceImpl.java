package com.mango.core.auction.service.impl;

import com.mango.core.auction.dto.request.AuctionCreateRequestDto;
import com.mango.core.auction.dto.request.AuctionUpdateRequestDto;
import com.mango.core.auction.dto.response.AuctionResponseDto;
import com.mango.core.auction.entity.Auction;
import com.mango.core.auction.entity.AuctionLike;
import com.mango.core.auction.entity.AuctionStatus;
import com.mango.core.auction.repository.AuctionLikeRepository;
import com.mango.core.auction.repository.AuctionRepository;
import com.mango.core.auction.service.AuctionRedisService;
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
    private final AuctionRedisService auctionRedisService;
    private final AuctionLikeRepository auctionLikeRepository;

    @Override
    public AuctionResponseDto createAuction(Long userId,
        AuctionCreateRequestDto auctionCreateRequestDto) {

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));
        Category category = categoryRepository.findById(auctionCreateRequestDto.categoryId())
            .orElseThrow(() -> new CustomException(ErrorCode.CATEGORY_NOT_FOUND));

        // 아마 이미지/영상 부분을 여기서 비동기로 업로드 호출

        Auction auction = Auction.create(
            user, category,
            auctionCreateRequestDto.title(),
            auctionCreateRequestDto.description(),
            auctionCreateRequestDto.startPrice(),
            auctionCreateRequestDto.minPrice(),
            auctionCreateRequestDto.freshness(),
            auctionCreateRequestDto.startAt()
        );

        auctionRepository.save(auction);

        return AuctionResponseDto.from(auction, 0L, true, false);
    }

    @Override
    @Transactional(readOnly = true)
    public AuctionResponseDto getAuction(Long auctionId, Long userId) {
        Auction auction = auctionRepository.findById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND));

        // redis 조회수 증가
        auctionRedisService.incrementViewCount(auctionId);
        Long viewCountDelta = auctionRedisService.getViewCountIncrement(auctionId);
        Long displayViewCount = auction.getViewCount() + viewCountDelta;

        // 최근 본 경매 추가

        Boolean isOwner = auction.getUser().getId().equals(userId);
        Boolean isLiked = auctionLikeRepository.existsByUserIdAndAuctionId(userId, auctionId);

        return AuctionResponseDto.from(auction, displayViewCount, isOwner, isLiked);
    }

    @Override
    public AuctionResponseDto updateAuction(Long userId, Long auctionId,
        AuctionUpdateRequestDto auctionUpdateRequestDto) {
        // 사진에 대한 처리 필요할듯
        // 사진 조회, 수정사항 존재 시 삭제 후 추가(업로드, 연관관계 추가)

        Auction auction = auctionRepository.findById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND));

        validateOwner(auction, userId);

        if (auction.getAuctionStatus().equals(AuctionStatus.READY)) {
            throw new CustomException(ErrorCode.AUCTION_IN_PROGRESS);
        }

        Category category = categoryRepository.findById(auctionUpdateRequestDto.categoryId())
            .orElseThrow(() -> new CustomException(ErrorCode.CATEGORY_NOT_FOUND));

        auction.update(category, auctionUpdateRequestDto.title(),
            auctionUpdateRequestDto.description(), auctionUpdateRequestDto.startPrice(),
            auctionUpdateRequestDto.minPrice(), auctionUpdateRequestDto.freshness(),
            auctionUpdateRequestDto.startAt());

        Long viewCountDelta = auctionRedisService.getViewCountIncrement(auctionId);
        Long displayViewCount = auction.getViewCount() + viewCountDelta;

        Boolean isLiked = auctionLikeRepository.existsByUserIdAndAuctionId(userId, auctionId);

        return AuctionResponseDto.from(auction, displayViewCount, true, isLiked);
    }

    @Override
    public void deleteAuction(Long userId, Long auctionId) {
        Auction auction = auctionRepository.findById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND));

        validateOwner(auction, userId);

        if (!auction.getAuctionStatus().equals(AuctionStatus.READY)) {
            throw new CustomException(ErrorCode.AUCTION_IN_PROGRESS);
        }

        auctionRepository.delete(auction);
    }

    @Override
    public void addAuctionLikes(Long userId, Long auctionId) {
        Auction auction = auctionRepository.findById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND));

        boolean isLiked = auctionLikeRepository.existsByUserIdAndAuctionId(userId, auctionId);
        if (isLiked) {
            throw new CustomException(ErrorCode.ALREADY_AUCTION_LIKED);
        }

        auctionLikeRepository.save(
            AuctionLike.builder()
                .user(userRepository.getReferenceById(userId))
                .auction(auction)
                .build()
        );
    }

    @Override
    public void deleteAuctionLikes(Long userId, Long auctionId) {
        Auction auction = auctionRepository.findById(auctionId)
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_NOT_FOUND));

        AuctionLike auctionLike = auctionLikeRepository.findByUserIdAndAuctionId(userId, auction.getId())
            .orElseThrow(() -> new CustomException(ErrorCode.AUCTION_LIKED_NOT_FOUND));

        auctionLikeRepository.delete(auctionLike);
    }

    private void validateOwner(Auction auction, Long userId) {
        if (!userId.equals(auction.getUser().getId())) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
    }
}
