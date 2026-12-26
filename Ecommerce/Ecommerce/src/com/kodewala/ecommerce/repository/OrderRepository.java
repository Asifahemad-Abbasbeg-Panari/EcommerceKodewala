package com.kodewala.ecommerce.repository;

import java.util.ArrayList;
import java.util.List;

import com.kodewala.ecommerce.model.Order;
import com.kodewala.ecommerce.storage.InMemoryDatabase;

public class OrderRepository {

    // We have to save the Order
    public void save(Order order) {
        InMemoryDatabase.orders.add(order);
    }

    // we have to search the OrderId Through order
    public Order findById(int orderId) {

        for (Order order : InMemoryDatabase.orders) {

            if (order.getOrderId() == orderId) {
                return order;
            }
        }

        return null;
    }

    // Here we have retrieve the order for one customer 
    public List<Order> findByCustomerId(int customerId) {

        List<Order> customerOrders = new ArrayList<>();

        for (Order order : InMemoryDatabase.orders) {

            if (order.getCustomerId() == customerId) {
                customerOrders.add(order);
            }
        }

        return customerOrders;
    }

    // 4. Here we have to retrieve all orders
    public List<Order> findAll() {

        return new ArrayList<>(InMemoryDatabase.orders);
    }
}

