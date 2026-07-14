package com.example.salessavvy.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.salessavvy.model.Product;
import com.example.salessavvy.repository.ProductRepository;

@Service
public class ProductService {

    private final ProductRepository repo;

    public ProductService(ProductRepository repo) {
        this.repo = repo;
    }

    public Product addProduct(Product product) {
        return repo.save(product); // ✅ NOT saveAll
    }

    public List<Product> getAllProducts() {
        return repo.findAll();
    }
    
    public Product getProduct(Long id) {
        return repo.findById(id).orElse(null);
    }
}
