package com.example.pharmacy.strategy.observer;

import com.example.pharmacy.entity.Medicine;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

/**
 * Subject class for stock level monitoring using Observer pattern
 */
@Component
public class StockSubject {
    private final List<StockObserver> observers = new ArrayList<>();

    public void addObserver(StockObserver observer) {
        observers.add(observer);
    }

    public void removeObserver(StockObserver observer) {
        observers.remove(observer);
    }

    public void notifyStockAlert(Medicine medicine, int currentQuantity, int threshold) {
        for (StockObserver observer : observers) {
            observer.updateStockAlert(medicine, currentQuantity, threshold);
        }
    }
}