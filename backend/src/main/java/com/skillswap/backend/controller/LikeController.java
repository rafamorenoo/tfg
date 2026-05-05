package com.skillswap.backend.controller;

import com.skillswap.backend.model.Like;
import com.skillswap.backend.model.User;
import com.skillswap.backend.repository.LikeRepository;
import com.skillswap.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/likes")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class LikeController {

    private final LikeRepository likeRepository;
    private final UserRepository userRepository;

    @PostMapping("/{fromId}/like/{toId}")
    public ResponseEntity<Map<String, Object>> like(
            @PathVariable Long fromId, @PathVariable Long toId) {

        if (likeRepository.existsByFromUserIdAndToUserId(fromId, toId)) {
            return ResponseEntity.ok(Map.of("status", "already_liked", "match", false));
        }

        User fromUser = userRepository.findById(fromId).orElseThrow();
        User toUser = userRepository.findById(toId).orElseThrow();

        Like like = Like.builder().fromUser(fromUser).toUser(toUser).build();
        likeRepository.save(like);

        boolean isMatch = likeRepository.existsByFromUserIdAndToUserId(toId, fromId);

        return ResponseEntity.ok(Map.of(
            "status", "liked",
            "match", isMatch,
            "message", isMatch ? "¡Es un match! " + toUser.getName() + " también te dio like." : "Like enviado"
        ));
    }

    @PostMapping("/{fromId}/pass/{toId}")
    public ResponseEntity<Map<String, Object>> pass(
            @PathVariable Long fromId, @PathVariable Long toId) {
        return ResponseEntity.ok(Map.of("status", "passed"));
    }

    @GetMapping("/{userId}/matches")
    public ResponseEntity<List<Map<String, Object>>> getMatches(@PathVariable Long userId) {
        List<Like> allLikes = likeRepository.findAllByUserId(userId);
        List<Map<String, Object>> matches = new ArrayList<>();

        Set<Long> iLiked = new HashSet<>();
        Set<Long> likedMe = new HashSet<>();

        for (Like l : allLikes) {
            if (l.getFromUser().getId().equals(userId)) iLiked.add(l.getToUser().getId());
            else likedMe.add(l.getFromUser().getId());
        }

        for (Long id : iLiked) {
            if (likedMe.contains(id)) {
                User matched = userRepository.findById(id).orElse(null);
                if (matched != null) {
                    matches.add(Map.of(
                        "userId", matched.getId(),
                        "name", matched.getName(),
                        "bio", matched.getBio() != null ? matched.getBio() : "",
                        "location", matched.getLocation() != null ? matched.getLocation() : ""
                    ));
                }
            }
        }
        return ResponseEntity.ok(matches);
    }
}
