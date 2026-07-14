package com.example.salessavvy.controller;

import org.springframework.web.bind.annotation.*;

import com.example.salessavvy.model.Order;
import com.example.salessavvy.repository.OrderRepository;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin("*")
public class OrderController {

    private final OrderRepository repo;

    public OrderController(OrderRepository repo) {
        this.repo = repo;
    }

    @PostMapping
    public Order placeOrder(@RequestBody Order order) {
        order.setStatus("PAID");
        return repo.save(order);
    }
}
