package com.mango.auction.auction.validation.validator;

import com.mango.auction.auction.validation.PriceUnit;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class PriceUnitValidator implements ConstraintValidator<PriceUnit, Long> {
    private int unit;

    @Override
    public void initialize(PriceUnit constraintAnnotation) {
        this.unit = constraintAnnotation.unit();
    }

    @Override
    public boolean isValid(Long value, ConstraintValidatorContext context) {
        if (value == null) return true;
        return value % unit == 0;
    }
}
