package com.skillswap.backend.repository;

import com.skillswap.backend.model.Match;
import com.skillswap.backend.model.MatchStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MatchRepository extends JpaRepository<Match, Long> {
    List<Match> findByUserAIdOrUserBId(Long userAId, Long userBId);
    List<Match> findByUserAIdAndStatus(Long userId, MatchStatus status);
}
