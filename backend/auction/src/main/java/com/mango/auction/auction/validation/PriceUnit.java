package com.mango.auction.auction.validation;

import com.mango.auction.auction.validation.validator.PriceUnitValidator;
import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Target(value = ElementType.FIELD)
@Retention(value = RetentionPolicy.RUNTIME)
@Constraint(validatedBy = PriceUnitValidator.class)
public @interface PriceUnit {
    String message() default "금액 단위가 맞지 않습니다.";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};

    // 10원 단위
    int unit() default 10;
}
