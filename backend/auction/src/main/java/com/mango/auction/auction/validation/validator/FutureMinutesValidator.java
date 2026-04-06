package com.mango.auction.auction.validation.validator;

import com.mango.auction.auction.validation.FutureMinutes;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import java.time.LocalDateTime;

public class FutureMinutesValidator implements ConstraintValidator<FutureMinutes, LocalDateTime> {
    private int minMinutes;

    @Override
    public void initialize(FutureMinutes constraintAnnotation) {
        this.minMinutes = constraintAnnotation.min();
    }

    @Override
    public boolean isValid(LocalDateTime value, ConstraintValidatorContext context) {
        // NotNull은 별도처리
        if (value == null) return true;
        LocalDateTime minTime = LocalDateTime.now().plusMinutes(minMinutes);
        return value.isAfter(minTime);
    }
}
