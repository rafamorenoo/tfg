package com.skillswap.backend.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessage {
    private String senderName;
    private String senderEmail;
    private String content;
    private String room;
    private LocalDateTime timestamp = LocalDateTime.now();
    private MessageType type;

    public enum MessageType { CHAT, JOIN, LEAVE }
}
