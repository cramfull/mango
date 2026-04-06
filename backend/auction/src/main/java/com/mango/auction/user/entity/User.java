package com.mango.auction.user.entity;

import com.mango.auction.common.entity.BaseTime;
import com.mango.auction.common.exception.CustomException;
import com.mango.auction.common.exception.ErrorCode;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.NotNull;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Entity
@Table(
        name = "users",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_user_nickname", columnNames = {"nickname"}),
                @UniqueConstraint(name = "uk_user_phone_number", columnNames = {"phone_number"})
        }
)
public class User extends BaseTime {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @Column(length = 50)
    private String nickname;

    @Column(name = "profile_image")
    private String profileImage;

    @NotNull
    @Column(name = "phone_number", length = 13)
    private String phoneNumber;

    @NotNull
    @Builder.Default
    private String description = "안녕하세요!";

    @Enumerated(EnumType.STRING)
    @NotNull
    private UserRole role;

    @NotNull
    @Builder.Default
    private Long balance = 0L;

    @NotNull
    @Builder.Default
    @Column(name = "is_deleted")
    private Boolean isDeleted = false;

    public void payAuctionBids(Long price) {
        this.balance -= price;
        if (this.balance < 0) {
            throw new CustomException(ErrorCode.USER_HAS_NO_MONEY);
        }
    }

    public void settleAuctionBids(Long price) {
        this.balance += price;
    }

    public Long chargeAndGetBalance(Long amount) {
        this.balance += amount;
        return this.balance;
    }

    public Long withdrawAndGetBalance(Long amount) {
        if (this.balance < amount) {
            throw new CustomException(ErrorCode.INSUFFICIENT_BALANCE);
        }
        this.balance -= amount;
        return this.balance;
    }
}
