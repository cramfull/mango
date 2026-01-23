package com.mango.auction.balance.repository;

import com.mango.auction.balance.entity.Charge;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChargeRepository extends JpaRepository<Charge, Long> {

}
