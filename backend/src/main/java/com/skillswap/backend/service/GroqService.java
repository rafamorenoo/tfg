package com.skillswap.backend.service;

import com.skillswap.backend.model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class GroqService {

    private final RestTemplate restTemplate;

    @Value("${groq.api.key:demo}")
    private String groqApiKey;

    public Map<String, Object> analyzeMatch(User currentUser, User candidate) {
        if (groqApiKey.equals("demo")) {
            return fallback(currentUser, candidate);
        }
        try {
            String myOffered = skillNames(currentUser.getOfferedSkills());
            String myWanted = skillNames(currentUser.getWantedSkills());
            String theirOffered = skillNames(candidate.getOfferedSkills());
            String theirWanted = skillNames(candidate.getWantedSkills());

            String prompt = String.format(
                "Usuario actual: %s, ciudad: %s, bio: %s, ofrece: %s, busca: %s.\n" +
                "Candidato: %s, ciudad: %s, bio: %s, ofrece: %s, busca: %s.\n" +
                "Responde SOLO con JSON sin texto extra: {\"score\": numero 0-100, \"explanation\": \"frase corta en espanol, empieza con \'" + candidate.getName() + " puede hacer match contigo porque...\'\"}",
                currentUser.getName(), currentUser.getLocation(), currentUser.getBio(), myOffered, myWanted,
                candidate.getName(), candidate.getLocation(), candidate.getBio(), theirOffered, theirWanted
            );

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(groqApiKey);

            Map<String, Object> body = new HashMap<>();
            body.put("model", "llama-3.3-70b-versatile");
            body.put("max_tokens", 150);
            body.put("temperature", 0.5);
            body.put("messages", List.of(
                Map.of("role", "system", "content", "Eres un sistema de matching. Responde SOLO con JSON valido sin markdown."),
                Map.of("role", "user", "content", prompt)
            ));

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(
                "https://api.groq.com/openai/v1/chat/completions", request, Map.class);

            List<Map> choices = (List<Map>) response.getBody().get("choices");
            String content = (String) ((Map) choices.get(0).get("message")).get("content");
            content = content.replaceAll("```json", "").replaceAll("```", "").trim();

            com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            return mapper.readValue(content, Map.class);

        } catch (Exception e) {
            System.err.println("Groq error: " + e.getMessage());
            return fallback(currentUser, candidate);
        }
    }

    private String skillNames(java.util.Set<com.skillswap.backend.model.Skill> skills) {
        if (skills == null || skills.isEmpty()) return "ninguna";
        return skills.stream().map(s -> s.getName()).reduce("", (a, b) -> a.isEmpty() ? b : a + ", ");
    }

    private Map<String, Object> fallback(User currentUser, User candidate) {
        double score = 50.0;
        if (currentUser.getLocation() != null &&
            currentUser.getLocation().equalsIgnoreCase(candidate.getLocation())) score += 20;
        if (currentUser.getOfferedSkills() != null && candidate.getWantedSkills() != null)
            score += currentUser.getOfferedSkills().stream()
                .filter(s -> candidate.getWantedSkills().contains(s)).count() * 15.0;
        if (candidate.getOfferedSkills() != null && currentUser.getWantedSkills() != null)
            score += candidate.getOfferedSkills().stream()
                .filter(s -> currentUser.getWantedSkills().contains(s)).count() * 15.0;
        score = Math.min(score, 100.0);
        String level = score >= 70 ? "Alta" : score >= 60 ? "Media" : "Baja";
        return Map.of("score", score,
            "explanation", String.format("%s puede hacer match contigo. %s compatibilidad (%.0f/100).",
                candidate.getName(), level, score));
    }
}
