package com.example.pharmacy.strategy.observer;

import com.example.pharmacy.entity.Medicine;

/**
 * Observer interface for stock level monitoring
 */
public interface StockObserver {
    void updateStockAlert(Medicine medicine, int currentQuantity, int threshold);
}