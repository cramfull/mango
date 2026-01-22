package com.mango.core.user.repository;

import com.mango.core.user.entity.SocialProvider;
import com.mango.core.user.entity.SocialUser;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SocialUserRepository extends JpaRepository<SocialUser, Long> {

    @EntityGraph(attributePaths = {"user"})
    Optional<SocialUser> findByProviderIdAndProvider(String providerId,
        SocialProvider provider);

    Optional<SocialUser> findByUserIdAndProvider(Long id, SocialProvider socialProvider);
}
