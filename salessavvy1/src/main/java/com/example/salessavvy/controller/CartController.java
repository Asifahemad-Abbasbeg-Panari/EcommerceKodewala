package com.example.salessavvy.controller;

import java.util.List;
import org.springframework.web.bind.annotation.*;
import com.example.salessavvy.model.CartItem;
import com.example.salessavvy.service.CartService;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin("*")
public class CartController {

    private final CartService service;

    public CartController(CartService service) {
        this.service = service;
    }

    @PostMapping
    public CartItem add(@RequestBody CartItem item) {
        return service.addToCart(item);
    }

    @GetMapping("/{userId}")
    public List<CartItem> view(@PathVariable Long userId) {
        return service.getCart(userId);
    }
}
