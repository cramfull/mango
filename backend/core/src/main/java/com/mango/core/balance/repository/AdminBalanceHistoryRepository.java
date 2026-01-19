package com.mango.core.balance.repository;

import com.mango.core.balance.entity.AdminBalanceHistory;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdminBalanceHistoryRepository extends JpaRepository<AdminBalanceHistory, Long> {

}
