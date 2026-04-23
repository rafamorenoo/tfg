package com.skillswap.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, String>> handleRuntimeException(RuntimeException e) {
        int status = e.getMessage().contains("ya registrado") ? 409 : 400;
        return ResponseEntity.status(status)
            .body(Map.of("error", e.getMessage()));
    }
}
