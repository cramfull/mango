package com.mango.auction.common.validation;

import com.mango.auction.common.validation.validator.PatternTypeValidator;
import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Target(ElementType.FIELD)
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = PatternTypeValidator.class)
public @interface PatternType {

    // 어떤 타입의 검증을 할지 선택
    ValidationType type();

    String message() default "지원하지 않는 양식입니다.";

    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}