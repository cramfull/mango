package com.mango.auction.auction.validation;


import com.mango.auction.auction.validation.validator.AuctionPriceValidator;
import jakarta.validation.Constraint;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Target({ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = AuctionPriceValidator.class)
public @interface ValidAuctionPrice {

}
