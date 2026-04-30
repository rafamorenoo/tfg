package com.skillswap.backend.controller;

import com.skillswap.backend.model.Skill;
import com.skillswap.backend.dto.RegisterRequest;
import com.skillswap.backend.service.UserService;
import jakarta.validation.Valid;
import com.skillswap.backend.model.User;
import com.skillswap.backend.repository.SkillRepository;
import com.skillswap.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.HashSet;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class UserController {

    private final UserService userService;
    private final UserRepository userRepository;
    private final SkillRepository skillRepository;

    @PostMapping("/register")
    public ResponseEntity<User> register(@Valid @RequestBody RegisterRequest req) {
        return ResponseEntity.ok(userService.register(req));
    }

    @GetMapping
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getUserById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<User> updateProfile(@PathVariable Long id, @RequestBody Map<String, Object> updates) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        if (updates.containsKey("name")) user.setName((String) updates.get("name"));
        if (updates.containsKey("bio")) user.setBio((String) updates.get("bio"));
        if (updates.containsKey("location")) user.setLocation((String) updates.get("location"));

        if (updates.containsKey("offeredSkillIds")) {
            List<Integer> ids = (List<Integer>) updates.get("offeredSkillIds");
            Set<Skill> skills = new HashSet<>(skillRepository.findAllById(ids.stream().map(Long::valueOf).toList()));
            user.setOfferedSkills(skills);
        }

        if (updates.containsKey("wantedSkillIds")) {
            List<Integer> ids = (List<Integer>) updates.get("wantedSkillIds");
            Set<Skill> skills = new HashSet<>(skillRepository.findAllById(ids.stream().map(Long::valueOf).toList()));
            user.setWantedSkills(skills);
        }

        return ResponseEntity.ok(userRepository.save(user));
    }
}
