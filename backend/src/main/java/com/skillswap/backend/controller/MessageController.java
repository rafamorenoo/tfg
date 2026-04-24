package com.skillswap.backend.controller;

import com.skillswap.backend.model.Message;
import com.skillswap.backend.model.User;
import com.skillswap.backend.repository.MessageRepository;
import com.skillswap.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class MessageController {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;

    @PostMapping("/send")
    public ResponseEntity<Message> send(@RequestBody Map<String, Object> body) {
        User sender = userRepository.findById(Long.valueOf(body.get("senderId").toString())).orElseThrow();
        User receiver = userRepository.findById(Long.valueOf(body.get("receiverId").toString())).orElseThrow();
        Message msg = Message.builder()
            .sender(sender)
            .receiver(receiver)
            .content(body.get("content").toString())
            .build();
        return ResponseEntity.ok(messageRepository.save(msg));
    }

    @GetMapping("/conversation/{userId1}/{userId2}")
    public ResponseEntity<List<Message>> getConversation(
            @PathVariable Long userId1, @PathVariable Long userId2) {
        return ResponseEntity.ok(messageRepository.findConversation(userId1, userId2));
    }
}
