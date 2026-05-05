package com.skillswap.backend.repository;

import com.skillswap.backend.model.Like;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface LikeRepository extends JpaRepository<Like, Long> {
    boolean existsByFromUserIdAndToUserId(Long fromUserId, Long toUserId);

    @Query("SELECT l FROM Like l WHERE l.fromUser.id = :userId OR l.toUser.id = :userId")
    List<Like> findAllByUserId(@Param("userId") Long userId);
}
