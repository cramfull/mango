package com.mango.auction.auction.validation;

import com.mango.auction.auction.validation.validator.MaxDateFromNowValidator;
import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Target(ElementType.FIELD)
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = MaxDateFromNowValidator.class)
public @interface MaxDateFromNow {
    String message() default "설정한 날짜가 너무 먼 미래입니다.";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};

    int months() default 90; // 기본 3개월
}
