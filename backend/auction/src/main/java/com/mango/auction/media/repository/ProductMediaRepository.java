package com.mango.auction.media.repository;

import com.mango.auction.media.entity.ProductMedia;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductMediaRepository extends JpaRepository<ProductMedia, Long> {

    List<ProductMedia> findAllByAuctionId(Long auctionId);

    boolean existsByMediaId(Long mediaId);
}
