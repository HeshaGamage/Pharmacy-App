package com.example.pharmacy.strategy.observer;

import com.example.pharmacy.entity.MedicineExpiry;

/**
 * Observer interface for expiry date monitoring
 */
public interface ExpiryObserver {
    void updateExpiryAlert(MedicineExpiry medicineExpiry, long daysUntilExpiry);
}