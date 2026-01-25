package com.mango.auction.bid.entity;

import com.mango.auction.auction.entity.Auction;
import com.mango.auction.common.entity.BaseTime;
import com.mango.auction.user.entity.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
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
@Table(name = "bids")
public class Bid extends BaseTime {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @NotNull
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "auction_id")
    private Auction auction;

    @NotNull
    @Column(name = "price", columnDefinition = "INT UNSIGNED")
    private Long price;

    @NotNull
    @Builder.Default
    @Enumerated(value = EnumType.STRING)
    @Column(name = "escrow_status")
    private EscrowStatus escrowStatus = EscrowStatus.HOLD;

    public void updateEscrowStatusSettled() {
        this.escrowStatus = EscrowStatus.SETTLED;
    }
}
