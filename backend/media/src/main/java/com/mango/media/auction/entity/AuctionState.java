package com.mango.media.auction.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Builder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Entity
@Table(name = "auctions")
public class AuctionState {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Setter
    @Column(name = "completed_media_count")
    private Integer completedMediaCount;

    @Column(name = "total_media_count")
    private Integer totalMediaCount;

    @Setter
    @Enumerated(EnumType.STRING)
    @Column(name = "media_status")
    private AuctionMediaStatus mediaStatus;

    public boolean isComplete() {
        return this.completedMediaCount.equals(this.totalMediaCount);
    }
}
