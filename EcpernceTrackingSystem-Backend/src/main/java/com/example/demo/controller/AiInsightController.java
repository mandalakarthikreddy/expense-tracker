package com.example.demo.controller;

import com.example.demo.service.AiInsightService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "*")
public class AiInsightController {

    @Autowired
    private AiInsightService aiInsightService;

    @GetMapping("/insights/user/{userId}")
    public ResponseEntity<?> getInsights(
            @PathVariable Long userId,
            @RequestParam int year,
            @RequestParam int month) {
        try {
            String insight = aiInsightService.generateInsight(userId, year, month);
            return ResponseEntity.ok(Collections.singletonMap("insight", insight));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
