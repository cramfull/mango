package com.mango.core.media.repository;

import com.mango.core.media.entity.ItemMedia;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ItemMediaRepository extends JpaRepository<ItemMedia, Long> {

    boolean existsByMediaId(Long mediaId);
}
