package com.skillswap.backend.controller;

import com.skillswap.backend.model.ChatMessage;
import com.skillswap.backend.model.Message;
import com.skillswap.backend.model.User;
import com.skillswap.backend.repository.MessageRepository;
import com.skillswap.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.*;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Controller
@RequiredArgsConstructor
public class ChatController {

    private final SimpMessagingTemplate messagingTemplate;
    private final MessageRepository messageRepository;
    private final UserRepository userRepository;

    @MessageMapping("/chat/general")
    @SendTo("/topic/chat/general")
    public ChatMessage sendGlobal(@Payload ChatMessage message) {
        return message;
    }

    @MessageMapping("/chat/general/join")
    @SendTo("/topic/chat/general")
    public ChatMessage joinGlobal(@Payload ChatMessage message,
            SimpMessageHeaderAccessor headerAccessor) {
        headerAccessor.getSessionAttributes().put("username", message.getSenderName());
        message.setType(ChatMessage.MessageType.JOIN);
        message.setContent(message.getSenderName() + " se unió al chat");
        return message;
    }

    @MessageMapping("/private")
    public void sendPrivate(@Payload Map<String, Object> payload) {
        Long senderId = Long.valueOf(payload.get("senderId").toString());
        Long receiverId = Long.valueOf(payload.get("receiverId").toString());
        String content = payload.get("content").toString();

        User sender = userRepository.findById(senderId).orElseThrow();
        User receiver = userRepository.findById(receiverId).orElseThrow();

        Message msg = Message.builder()
            .sender(sender)
            .receiver(receiver)
            .content(content)
            .build();
        messageRepository.save(msg);

        Map<String, Object> response = Map.of(
            "senderId", senderId,
            "senderName", sender.getName(),
            "receiverId", receiverId,
            "content", content
        );

        messagingTemplate.convertAndSend("/topic/private/" + receiverId, response);
        messagingTemplate.convertAndSend("/topic/private/" + senderId, response);
    }
}
