package com.example.pharmacy.strategy.observer;

import com.example.pharmacy.entity.Medicine;
import com.example.pharmacy.entity.MedicineExpiry;
import org.springframework.stereotype.Component;

/**
 * Concrete observer for database logging
 */
@Component
public class DatabaseLogObserver implements StockObserver, ExpiryObserver {

    @Override
    public void updateStockAlert(Medicine medicine, int currentQuantity, int threshold) {
        // In a real implementation, this would log to database
        System.out.println("💾 DATABASE LOG: Low stock alert for " + medicine.getName() + 
            " - Current: " + currentQuantity + ", Threshold: " + threshold);
            
        // TODO: Implement actual database logging
        // Example: alertLogRepository.save(new AlertLog("LOW_STOCK", medicine.getId(), currentQuantity, threshold));
    }

    @Override
    public void updateExpiryAlert(MedicineExpiry medicineExpiry, long daysUntilExpiry) {
        // In a real implementation, this would log to database
        System.out.println("💾 DATABASE LOG: Expiry alert for " + medicineExpiry.getMedicine().getName() + 
            " (Batch: " + medicineExpiry.getBatchNumber() + ") - " +
            daysUntilExpiry + " days until expiry");
            
        // TODO: Implement actual database logging
        // Example: alertLogRepository.save(new AlertLog("EXPIRY", medicineExpiry.getId(), daysUntilExpiry));
    }
}