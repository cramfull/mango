package com.mango.core.balance.repository;

import com.mango.core.balance.entity.Charge;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChargeRepository extends JpaRepository<Charge, Long> {

}
