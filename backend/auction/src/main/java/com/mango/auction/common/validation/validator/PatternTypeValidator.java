package com.mango.auction.common.validation.validator;

import com.mango.auction.common.validation.PatternType;
import com.mango.auction.common.validation.ValidationType;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class PatternTypeValidator implements ConstraintValidator<PatternType, String> {

    private ValidationType validationType;
    private String customMessage;

    @Override
    public void initialize(PatternType constraintAnnotation) {
        this.validationType = constraintAnnotation.type();
        this.customMessage = constraintAnnotation.message();
    }

    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        // null 값은 @NotNull 로 따로 처리
        if (value == null || value.isEmpty()) {
            return true;
        }

        boolean isValid = value.matches(validationType.getPattern());

        if (!isValid) {
            if (customMessage.isEmpty()) {
                context.disableDefaultConstraintViolation();
                context.buildConstraintViolationWithTemplate(validationType.getDefaultMessage())
                    .addConstraintViolation();
            }
        }
        return isValid;
    }
}