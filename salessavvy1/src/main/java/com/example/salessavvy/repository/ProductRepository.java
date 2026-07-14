package com.example.salessavvy.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.salessavvy.model.Product;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    // NOTHING ELSE HERE
}
