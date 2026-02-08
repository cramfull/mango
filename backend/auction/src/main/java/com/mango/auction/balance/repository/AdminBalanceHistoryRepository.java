package com.mango.auction.balance.repository;

import com.mango.auction.balance.entity.AdminBalanceHistory;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdminBalanceHistoryRepository extends JpaRepository<AdminBalanceHistory, Long> {

}
