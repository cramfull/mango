package com.mango.auction.auction.validation.validator;

import com.mango.auction.auction.dto.request.AuctionCreateRequestDto;
import com.mango.auction.auction.dto.request.AuctionPriceRequest;
import com.mango.auction.auction.validation.ValidAuctionPrice;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class AuctionPriceValidator implements ConstraintValidator<ValidAuctionPrice, AuctionPriceRequest> {

    @Override
    public boolean isValid(AuctionPriceRequest dto, ConstraintValidatorContext context) {
        // 둘 중 하나라도 없으면 @NotNull 이 처리
        if (dto.startPrice() == null || dto.minPrice() == null) {
            return true;
        }

        long start = dto.startPrice();
        long end = dto.minPrice();

        // 시작가가 종료가보다 작거나 같으면 에러
        if (start <= end) {
            addConstraintViolation(context, "최소가격은 시작가격보다 작아야 합니다.", "minPrice");
            return false;
        }

        // (시작가 - 종료가 = 실제 차액) >= (시작가 * 0.1 = 시작가의 10% 할인한 금액)
        long minGap = (long) (start * 0.1);
        if ((start - end) < minGap) {
            addConstraintViolation(context, "시작가와 종료가의 차액은 최소 10% 이상이어야 합니다.", "minPrice");
            return false;
        }

        return true;
    }

    private void addConstraintViolation(ConstraintValidatorContext context, String message, String fieldName) {
        context.disableDefaultConstraintViolation(); // 기본 메시지 비활성화
        context.buildConstraintViolationWithTemplate(message)
            .addPropertyNode(fieldName) // 에러를 'minPrice' 필드에 부착
            .addConstraintViolation();
    }
}