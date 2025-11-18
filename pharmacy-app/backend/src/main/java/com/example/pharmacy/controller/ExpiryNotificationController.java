package com.example.pharmacy.controller;

import com.example.pharmacy.dto.ExpiryNotificationResponse;
import com.example.pharmacy.service.ExpiryNotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "http://localhost:3000")
public class ExpiryNotificationController {

    @Autowired
    private ExpiryNotificationService notificationService;

    // Get expired notifications only
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/expired")
    public ResponseEntity<List<ExpiryNotificationResponse>> getExpiredNotifications() {
        List<ExpiryNotificationResponse> notifications = notificationService.getExpiredNotifications();
        return ResponseEntity.ok(notifications);
    }

    // Get near expiry notifications only
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/near-expiry")
    public ResponseEntity<List<ExpiryNotificationResponse>> getNearExpiryNotifications() {
        List<ExpiryNotificationResponse> notifications = notificationService.getNearExpiryNotifications();
        return ResponseEntity.ok(notifications);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/urgent-count")
    public ResponseEntity<Integer> getUrgentNotificationCount() {
        int count = notificationService.getUrgentNotificationCount();
        return ResponseEntity.ok(count);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/total-count")
    public ResponseEntity<Integer> getTotalNotificationCount() {
        int count = notificationService.getTotalNotificationCount();
        return ResponseEntity.ok(count);
    }
}