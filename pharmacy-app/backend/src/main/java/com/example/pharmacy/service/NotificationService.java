package com.example.pharmacy.service;

import com.example.pharmacy.entity.Medicine;
import com.example.pharmacy.entity.MedicineExpiry;
import com.example.pharmacy.strategy.observer.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct; // Changed from javax.annotation.PostConstruct

/**
 * Service class to manage observers and notifications using Observer pattern
 */
@Service
public class NotificationService {

    @Autowired
    private StockSubject stockSubject;

    @Autowired
    private ExpirySubject expirySubject;

    @Autowired
    private EmailNotificationObserver emailObserver;

    @Autowired
    private DatabaseLogObserver databaseLogObserver;

    @PostConstruct
    public void initObservers() {
        // Register observers
        stockSubject.addObserver(emailObserver);
        stockSubject.addObserver(databaseLogObserver);
        
        expirySubject.addObserver(emailObserver);
        expirySubject.addObserver(databaseLogObserver);
    }

    /**
     * Send low stock alert to all registered observers
     */
    public void sendLowStockAlert(Medicine medicine, int currentQuantity, int threshold) {
        stockSubject.notifyStockAlert(medicine, currentQuantity, threshold);
    }

    /**
     * Send expiry alert to all registered observers
     */
    public void sendExpiryAlert(MedicineExpiry medicineExpiry, long daysUntilExpiry) {
        expirySubject.notifyExpiryAlert(medicineExpiry, daysUntilExpiry);
    }

    /**
     * Add a new stock observer
     */
    public void addStockObserver(StockObserver observer) {
        stockSubject.addObserver(observer);
    }

    /**
     * Remove a stock observer
     */
    public void removeStockObserver(StockObserver observer) {
        stockSubject.removeObserver(observer);
    }

    /**
     * Add a new expiry observer
     */
    public void addExpiryObserver(ExpiryObserver observer) {
        expirySubject.addObserver(observer);
    }

    /**
     * Remove an expiry observer
     */
    public void removeExpiryObserver(ExpiryObserver observer) {
        expirySubject.removeObserver(observer);
    }
}