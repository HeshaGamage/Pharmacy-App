package com.example.pharmacy.service;

import com.example.pharmacy.dto.ExpiryNotificationResponse;
import com.example.pharmacy.entity.MedicineExpiry;
import com.example.pharmacy.repository.MedicineExpiryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class ExpiryNotificationService {

    @Autowired
    private MedicineExpiryRepository medicineExpiryRepository;

    /**
     * Get all expired medicines (simplified implementation)
     */
    @Transactional(readOnly = true)
    public List<ExpiryNotificationResponse> getExpiredNotifications() {
        List<MedicineExpiry> expiredMedicines = medicineExpiryRepository.findByExpiryDateBeforeAndQuantityGreaterThan(LocalDate.now(), 0);
        return expiredMedicines.stream()
                .map(this::createExpiredNotification)
                .collect(Collectors.toList());
    }
    
    /**
     * Get medicines expiring within 7 days (simplified implementation)
     */
    @Transactional(readOnly = true)
    public List<ExpiryNotificationResponse> getNearExpiryNotifications() {
        LocalDate now = LocalDate.now();
        LocalDate sevenDaysLater = now.plusDays(7);
        
        List<MedicineExpiry> nearExpiryMedicines = medicineExpiryRepository.findByExpiryDateBetweenAndQuantityGreaterThan(
                now, sevenDaysLater, 0);
                
        return nearExpiryMedicines.stream()
                .map(this::createNearExpiryNotification)
                .collect(Collectors.toList());
    }
    
    private ExpiryNotificationResponse createExpiredNotification(MedicineExpiry medicine) {
        String message = String.format("🚨 %s (Batch: %s) expired on %s. Immediate disposal required!", 
                medicine.getMedicine().getName(), 
                medicine.getBatchNumber(), 
                medicine.getExpiryDate());
        
        return ExpiryNotificationResponse.builder()
                .id(medicine.getId())
                .medicineId(medicine.getMedicine().getId())
                .medicineName(medicine.getMedicine().getName())
                .batchNumber(medicine.getBatchNumber())
                .expiryDate(medicine.getExpiryDate())
                .message(message)
                .severity("CRITICAL")
                .actionRequired("DISPOSE_IMMEDIATELY")
                .quantity(medicine.getQuantity())
                .estimatedLoss(medicine.getPurchasePrice().doubleValue() * medicine.getQuantity())
                .createdAt(LocalDateTime.now())
                .build();
    }
    
    private ExpiryNotificationResponse createNearExpiryNotification(MedicineExpiry medicine) {
        long daysUntilExpiry = java.time.temporal.ChronoUnit.DAYS.between(LocalDate.now(), medicine.getExpiryDate());
        String message = String.format("⚠️ %s (Batch: %s) expires on %s (%d days)", 
                medicine.getMedicine().getName(), 
                medicine.getBatchNumber(), 
                medicine.getExpiryDate(), 
                daysUntilExpiry);
        
        return ExpiryNotificationResponse.builder()
                .id(medicine.getId())
                .medicineId(medicine.getMedicine().getId())
                .medicineName(medicine.getMedicine().getName())
                .batchNumber(medicine.getBatchNumber())
                .expiryDate(medicine.getExpiryDate())
                .message(message)
                .severity("WARNING")
                .actionRequired("REVIEW_STOCK")
                .quantity(medicine.getQuantity())
                .estimatedLoss(medicine.getPurchasePrice().doubleValue() * medicine.getQuantity())
                .createdAt(LocalDateTime.now())
                .build();
    }
    
    // Simple count methods
    public int getUrgentNotificationCount() {
        return getExpiredNotifications().size() + getNearExpiryNotifications().size();
    }

    public int getTotalNotificationCount() {
        return getExpiredNotifications().size() + getNearExpiryNotifications().size();
    }
}