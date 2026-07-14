package com.example.salessavvy.service;

import org.springframework.stereotype.Service;

import com.example.salessavvy.model.User;
import com.example.salessavvy.repository.UserRepository;

@Service
public class UserService {

	private final UserRepository repo;

	public UserService(UserRepository repo) {
		this.repo = repo;
	}

	public User register(User user) {
		return repo.save(user);
	}

	public User login(String email, String password) {

	    System.out.println("Email: " + email);
	    System.out.println("Password: " + password);

	    User user = repo.findByEmail(email);

	    System.out.println("Found User: " + user);

	    if (user != null) {
	        System.out.println("DB Password: " + user.getPassword());
	    }

	    if (user != null && user.getPassword().equals(password)) {
	        System.out.println("SUCCESS");
	        return user;
	    }

	    System.out.println("FAILED");
	    return null;
	}
}
