package com.skillswap.backend.controller;

import com.skillswap.backend.model.ChatMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.*;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.stereotype.Controller;

@Controller
@RequiredArgsConstructor
public class ChatController {

    @MessageMapping("/chat/{room}")
    @SendTo("/topic/chat/{room}")
    public ChatMessage sendMessage(
            @DestinationVariable String room,
            @Payload ChatMessage message) {
        message.setRoom(room);
        return message;
    }

    @MessageMapping("/chat/{room}/join")
    @SendTo("/topic/chat/{room}")
    public ChatMessage joinRoom(
            @DestinationVariable String room,
            @Payload ChatMessage message,
            SimpMessageHeaderAccessor headerAccessor) {
        headerAccessor.getSessionAttributes().put("username", message.getSenderName());
        message.setType(ChatMessage.MessageType.JOIN);
        message.setContent(message.getSenderName() + " se unió al chat");
        return message;
    }
}
