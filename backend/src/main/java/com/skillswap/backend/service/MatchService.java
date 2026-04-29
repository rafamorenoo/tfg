package com.skillswap.backend.service;

import com.skillswap.backend.model.*;
import com.skillswap.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
@RequiredArgsConstructor
public class MatchService {

    private final UserRepository userRepository;
    private final MatchRepository matchRepository;
    private final GroqService groqService;

    public List<Map<String, Object>> suggestMatches(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        List<User> candidates = userRepository.findAll().stream()
            .filter(u -> !u.getId().equals(userId))
            .toList();

        List<Map<String, Object>> results = new ArrayList<>();

        for (User candidate : candidates) {
            Map<String, Object> analysis = groqService.analyzeMatch(user, candidate);
            double score = analysis.get("score") instanceof Number ?
                ((Number) analysis.get("score")).doubleValue() : 50.0;

            Map<String, Object> match = new HashMap<>();
            match.put("userId", candidate.getId());
            match.put("name", candidate.getName());
            match.put("email", candidate.getEmail());
            match.put("bio", candidate.getBio());
            match.put("location", candidate.getLocation());
            match.put("compatibilityScore", Math.round(score * 10.0) / 10.0);
            match.put("explanation", analysis.get("explanation"));
            results.add(match);
        }

        results.sort((a, b) -> Double.compare(
            ((Number) b.get("compatibilityScore")).doubleValue(),
            ((Number) a.get("compatibilityScore")).doubleValue()
        ));

        return results;
    }

    public List<Match> getUserMatches(Long userId) {
        return matchRepository.findByUserAIdOrUserBId(userId, userId);
    }
}
