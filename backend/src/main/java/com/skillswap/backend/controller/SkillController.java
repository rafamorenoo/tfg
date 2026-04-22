package com.skillswap.backend.controller;

import com.skillswap.backend.model.Skill;
import com.skillswap.backend.model.User;
import com.skillswap.backend.repository.SkillRepository;
import com.skillswap.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/skills")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class SkillController {

    private final SkillRepository skillRepository;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<Skill>> getAllSkills() {
        return ResponseEntity.ok(skillRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<Skill> createSkill(@RequestBody Skill skill) {
        return ResponseEntity.ok(skillRepository.save(skill));
    }

    @PostMapping("/{skillId}/offer/{userId}")
    public ResponseEntity<User> addOfferedSkill(@PathVariable Long skillId, @PathVariable Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        Skill skill = skillRepository.findById(skillId).orElseThrow();
        user.getOfferedSkills().add(skill);
        return ResponseEntity.ok(userRepository.save(user));
    }

    @PostMapping("/{skillId}/want/{userId}")
    public ResponseEntity<User> addWantedSkill(@PathVariable Long skillId, @PathVariable Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        Skill skill = skillRepository.findById(skillId).orElseThrow();
        user.getWantedSkills().add(skill);
        return ResponseEntity.ok(userRepository.save(user));
    }

    @GetMapping("/user/{userId}/offered")
    public ResponseEntity<?> getOfferedSkills(@PathVariable Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        return ResponseEntity.ok(user.getOfferedSkills());
    }

    @GetMapping("/user/{userId}/wanted")
    public ResponseEntity<?> getWantedSkills(@PathVariable Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        return ResponseEntity.ok(user.getWantedSkills());
    }
}
