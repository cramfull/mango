package com.mango.auction.user.repository;

import com.mango.auction.user.entity.Address;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AddressRepository extends JpaRepository<Address, Long> {

    Address findByUserIdAndAddressAndAddressDetail(Long userId, String address,
        String addressDetail);
}
