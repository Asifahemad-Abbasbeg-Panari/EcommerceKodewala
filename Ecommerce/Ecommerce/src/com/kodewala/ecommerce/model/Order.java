
package com.kodewala.ecommerce.model;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class Order {

    private int orderId;
    private int customerId;
    private List<CartItem> items;
    private double totalAmount;
    private String orderStatus;
    private LocalDateTime orderDate;

    public Order(int orderId, int customerId,
                 List<CartItem> items, double totalAmount) {

        this.orderId = orderId;
        this.customerId = customerId;

        // Order ke liye cart items ki alag copy
        this.items = new ArrayList<>();

        for (CartItem item : items) {
            CartItem copy = new CartItem(
                    item.getProductId(),
                    item.getProductName(),
                    item.getPrice(),
                    item.getQuantity()
            );

            this.items.add(copy);
        }

        this.totalAmount = totalAmount;
        this.orderStatus = "PLACED";
        this.orderDate = LocalDateTime.now();
    }

    public int getOrderId() {
        return orderId;
    }

    public int getCustomerId() {
        return customerId;
    }

    public List<CartItem> getItems() {
        return new ArrayList<>(items);
    }

    public double getTotalAmount() {
        return totalAmount;
    }

    public String getOrderStatus() {
        return orderStatus;
    }

    public void setOrderStatus(String orderStatus) {
        this.orderStatus = orderStatus;
    }

    public LocalDateTime getOrderDate() {
        return orderDate;
    }
}
