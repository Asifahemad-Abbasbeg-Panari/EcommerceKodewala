package com.example.salessavvy.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.salessavvy.model.User;

public interface UserRepository extends JpaRepository<User, Long> {
    User findByEmail(String email);
}
