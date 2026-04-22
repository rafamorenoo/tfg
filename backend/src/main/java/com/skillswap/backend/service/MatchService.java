package com.skillswap.backend.service;

import com.skillswap.backend.model.*;
import com.skillswap.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class MatchService {

    private final UserRepository userRepository;
    private final MatchRepository matchRepository;
    private final RestTemplate restTemplate;

    public List<Map<String, Object>> suggestMatches(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        List<User> candidates = userRepository.findAll().stream()
            .filter(u -> !u.getId().equals(userId))
            .toList();

        List<Map<String, Object>> results = new ArrayList<>();

        for (User candidate : candidates) {
            double score = calculateScore(user, candidate);
            String explanation = generateExplanation(user, candidate, score);

            Map<String, Object> match = new HashMap<>();
            match.put("userId", candidate.getId());
            match.put("name", candidate.getName());
            match.put("email", candidate.getEmail());
            match.put("bio", candidate.getBio());
            match.put("location", candidate.getLocation());
            match.put("compatibilityScore", Math.round(score * 100.0) / 100.0);
            match.put("explanation", explanation);
            results.add(match);
        }

        results.sort((a, b) -> Double.compare(
            (Double) b.get("compatibilityScore"),
            (Double) a.get("compatibilityScore")
        ));

        return results;
    }

    private double calculateScore(User user, User candidate) {
        double score = 50.0;
        if (user.getLocation() != null && user.getLocation().equalsIgnoreCase(candidate.getLocation())) {
            score += 20.0;
        }
        if (user.getOfferedSkills() != null && candidate.getWantedSkills() != null) {
            long overlap = user.getOfferedSkills().stream()
                .filter(s -> candidate.getWantedSkills().contains(s))
                .count();
            score += overlap * 15.0;
        }
        if (candidate.getOfferedSkills() != null && user.getWantedSkills() != null) {
            long overlap = candidate.getOfferedSkills().stream()
                .filter(s -> user.getWantedSkills().contains(s))
                .count();
            score += overlap * 15.0;
        }
        return Math.min(score, 100.0);
    }

    private String generateExplanation(User user, User candidate, double score) {
        String level = score >= 70 ? "Alta" : score >= 60 ? "Media" : "Baja";
        String location = (user.getLocation() != null &&
            user.getLocation().equalsIgnoreCase(candidate.getLocation()))
            ? "misma ciudad" : "ciudades distintas";
        return String.format(
            "%s compatibilidad (%.0f/100). %s y %s están en %s.",
            level, score, user.getName(), candidate.getName(), location
        );
    }

    public List<Match> getUserMatches(Long userId) {
        return matchRepository.findByUserAIdOrUserBId(userId, userId);
    }
}
