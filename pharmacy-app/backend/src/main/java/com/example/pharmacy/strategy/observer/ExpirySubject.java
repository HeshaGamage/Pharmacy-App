package com.example.pharmacy.strategy.observer;

import com.example.pharmacy.entity.MedicineExpiry;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

/**
 * Subject class for expiry date monitoring using Observer pattern
 */
@Component
public class ExpirySubject {
    private final List<ExpiryObserver> observers = new ArrayList<>();

    public void addObserver(ExpiryObserver observer) {
        observers.add(observer);
    }

    public void removeObserver(ExpiryObserver observer) {
        observers.remove(observer);
    }

    public void notifyExpiryAlert(MedicineExpiry medicineExpiry, long daysUntilExpiry) {
        for (ExpiryObserver observer : observers) {
            observer.updateExpiryAlert(medicineExpiry, daysUntilExpiry);
        }
    }
}