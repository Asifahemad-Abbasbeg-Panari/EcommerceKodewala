package com.example.salessavvy.service;

import java.util.List;
import org.springframework.stereotype.Service;
import com.example.salessavvy.model.CartItem;
import com.example.salessavvy.repository.CartRepository;

@Service
public class CartService {

    private final CartRepository repo;

    public CartService(CartRepository repo) {
        this.repo = repo;
    }

    public CartItem addToCart(CartItem item) {
        return repo.save(item);
    }

    public List<CartItem> getCart(Long userId) {
        return repo.findByUserId(userId);
    }
}
