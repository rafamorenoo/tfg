package com.skillswap.backend.repository;

import com.skillswap.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);

    @Query("SELECT u FROM User u JOIN u.offeredSkills s WHERE s.id IN :skillIds AND u.id != :userId")
    List<User> findUsersByOfferedSkills(@Param("skillIds") List<Long> skillIds, @Param("userId") Long userId);
}
