package com.mango.auction.auction.validation.validator;

import com.mango.auction.auction.validation.MaxDateFromNow;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import java.time.LocalDateTime;

public class MaxDateFromNowValidator implements ConstraintValidator<MaxDateFromNow, LocalDateTime> {
    private int days;

    @Override
    public void initialize(MaxDateFromNow constraintAnnotation) {
        this.days = constraintAnnotation.months();
    }

    @Override
    public boolean isValid(LocalDateTime value, ConstraintValidatorContext context) {
        if (value == null) return true;

        // 현재 시간 + N개월 이내여야 함
        LocalDateTime maxLimit = LocalDateTime.now().plusDays(days);
        return !value.isAfter(maxLimit);
    }
}