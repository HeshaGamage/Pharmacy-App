package com.example.pharmacy.scheduler;

import com.example.pharmacy.entity.Medicine;
import com.example.pharmacy.entity.MedicineExpiry;
import com.example.pharmacy.repository.MedicineExpiryRepository;
import com.example.pharmacy.repository.MedicineRepository;
import com.example.pharmacy.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

/**
 * Scheduler to periodically check for stock levels and expiry dates
 * Uses Observer pattern to notify registered observers
 */
@Component
public class AlertScheduler {

    @Autowired
    private MedicineRepository medicineRepository;

    @Autowired
    private MedicineExpiryRepository medicineExpiryRepository;

    @Autowired
    private NotificationService notificationService;

    /**
     * Check for low stock medicines every hour
     */
    @Scheduled(fixedRate = 3600000) // 1 hour
    public void checkLowStock() {
        System.out.println("⏰ Scheduled task: Checking for low stock medicines");
        
        List<Medicine> medicines = medicineRepository.findByActiveTrue();
        int threshold = 10; // Low stock threshold
        
        for (Medicine medicine : medicines) {
            if (medicine.getQuantity() <= threshold) {
                notificationService.sendLowStockAlert(medicine, medicine.getQuantity(), threshold);
            }
        }
    }

    /**
     * Check for expiring medicines every day
     */
    @Scheduled(cron = "0 0 9 * * ?") // Every day at 9 AM
    public void checkExpiringMedicines() {
        System.out.println("⏰ Scheduled task: Checking for expiring medicines");
        
        LocalDate today = LocalDate.now();
        LocalDate sevenDaysLater = today.plusDays(7);
        
        // Find medicines expiring within 7 days
        List<MedicineExpiry> expiringMedicines = medicineExpiryRepository
            .findByExpiryDateBetweenAndQuantityGreaterThan(today, sevenDaysLater, 0);
            
        for (MedicineExpiry medicineExpiry : expiringMedicines) {
            long daysUntilExpiry = java.time.temporal.ChronoUnit.DAYS.between(today, medicineExpiry.getExpiryDate());
            notificationService.sendExpiryAlert(medicineExpiry, daysUntilExpiry);
        }
    }
}