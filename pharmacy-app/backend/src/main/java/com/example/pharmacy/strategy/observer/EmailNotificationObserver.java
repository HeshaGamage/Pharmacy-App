package com.example.pharmacy.strategy.observer;

import com.example.pharmacy.entity.Medicine;
import com.example.pharmacy.entity.MedicineExpiry;
import org.springframework.stereotype.Component;

/**
 * Concrete observer for email notifications
 */
@Component
public class EmailNotificationObserver implements StockObserver, ExpiryObserver {

    @Override
    public void updateStockAlert(Medicine medicine, int currentQuantity, int threshold) {
        // In a real implementation, this would send an email
        System.out.println("📧 EMAIL ALERT: " + medicine.getName() + 
            " stock level is low! Current: " + currentQuantity + 
            ", Threshold: " + threshold);
            
        // TODO: Implement actual email sending logic
        // Example: emailService.sendLowStockAlert(medicine, currentQuantity, threshold);
    }

    @Override
    public void updateExpiryAlert(MedicineExpiry medicineExpiry, long daysUntilExpiry) {
        // In a real implementation, this would send an email
        System.out.println("📧 EMAIL ALERT: " + medicineExpiry.getMedicine().getName() + 
            " (Batch: " + medicineExpiry.getBatchNumber() + ") " +
            " expiring in " + daysUntilExpiry + " days!");
            
        // TODO: Implement actual email sending logic
        // Example: emailService.sendExpiryAlert(medicineExpiry, daysUntilExpiry);
    }
}