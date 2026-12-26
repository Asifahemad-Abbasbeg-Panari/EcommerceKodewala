package com.kodewala.ecommerce.repository;

import java.util.ArrayList;
import java.util.List;

import com.kodewala.ecommerce.model.Customer;
import com.kodewala.ecommerce.storage.InMemoryDatabase;

public class CustomerRepository
{

	/*
	 * we are storing the customer data;
	 */
	public void save(Customer customer) {
		InMemoryDatabase.CUSTOMERS.put(customer.getCustomerId(), customer);

		System.out.println("Customer saved successfully.");
	}

	/*
	 * we are searching the customer using cutomerId...
	 */

	/*
	 * here We have to check the customer is Exist
	 */

	// We are searching the customer using email
	public Customer findByEmail(String email) {

		for (Customer customer : InMemoryDatabase.CUSTOMERS.values())
		{

			if (customer.getEmail()!=null && customer.getEmail().trim().equalsIgnoreCase(email.trim()))
			{
				return customer;
			}
		}

		return null;
	}

	/*
	 * we are checking the email is already registred are not...
	 */
	public boolean existsByEmail(String email) {

		return findByEmail(email) != null;
	}
	
	/*
	 * Here we have to find the all customers..
	 */
	
	public List<Customer> findAll(){
		return new ArrayList<>(InMemoryDatabase.CUSTOMERS.values());
	}
}
