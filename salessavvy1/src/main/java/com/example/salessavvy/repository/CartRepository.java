package com.example.salessavvy.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.salessavvy.model.CartItem;
import java.util.List;

public interface CartRepository extends JpaRepository<CartItem, Long> {
    List<CartItem> findByUserId(Long userId);
}
