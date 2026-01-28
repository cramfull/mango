package com.mango.core.user.repository;

import com.mango.core.user.entity.Address;
import com.mango.core.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AddressRepository extends JpaRepository<Address, Long> {

    void deleteByUser(User user);

    java.util.List<Address> findAllByUser(User user);

    java.util.Optional<Address> findByUserAndIsDefaultTrue(User user);
}
