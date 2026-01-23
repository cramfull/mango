package com.mango.auction.balance.repository;

import com.mango.auction.balance.entity.Balance;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BalanceRepository extends JpaRepository<Balance, Long> {

}
