package com.mango.auction.bid.repository;

import com.mango.auction.bid.entity.Delivery;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DeliveryRepository extends JpaRepository<Delivery, Long> {

    Optional<Delivery> findByBidId(Long bidId);
}
