package com.skillswap.backend.controller;

import com.skillswap.backend.service.MatchService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/matches")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class MatchController {

    private final MatchService matchService;

    @GetMapping("/suggest/{userId}")
    public ResponseEntity<List<Map<String, Object>>> suggestMatches(@PathVariable Long userId) {
        return ResponseEntity.ok(matchService.suggestMatches(userId));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserMatches(@PathVariable Long userId) {
        return ResponseEntity.ok(matchService.getUserMatches(userId));
    }
}
