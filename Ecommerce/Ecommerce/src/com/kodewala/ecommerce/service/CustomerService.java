package com.kodewala.ecommerce.service;

import java.util.List;
import java.util.Scanner;

import com.kodewala.ecommerce.model.Customer;
import com.kodewala.ecommerce.repository.CustomerRepository;

public class CustomerService
{
	private final CustomerRepository customerRepository = new CustomerRepository();
	
	private static int nextCustomerId = 1001;
	
	public void registerCustomer(Scanner sc) {
		System.out.println("\n==== CUSTOMER REGISTRATION ====");
		
		System.out.print("Enter Name: ");
		String name = sc.nextLine().trim();
		
		System.out.print("Enter email: ");
		String email = sc.nextLine();
		
		System.out.print("Enter Mobile(10 digits): ");
		String mobile = sc.nextLine().trim();
		
		System.out.print("Enter Address: ");
		String address = sc.nextLine();
		
		System.out.print("Create Password (Minimum 8 character): ");
		String password =  sc.nextLine();
		
		/*
		 * Empty format Validation here
		 */
		
		if(name.isEmpty()|| email.isEmpty()||mobile.isEmpty()||address.isEmpty()|| password.isEmpty()) {
			System.out.println("All Field are required.");
			return;
		}
		
		
		/*
		 * Here we have to validate the email formate...
		 */
		if(!isValidEmail(email)) {
			System.out.println("Invalid email format!");
			return;
		}
		
		
		/*
		 * Mobile Number validation here..
		 */
		
		if(!mobile.matches("[0-9]{10}")) {
			System.out.println("Mobile must contain exactly 10 digits.");
			return;
		}
		
		
		/*
		 * Password Validation
		 */
		if(password.length()>8) {
			System.out.println("Password must at least 8 charcter");
			return;
		}
		
		/*
		 * Duplicate email Check here...
		 */
		
		if(customerRepository.existsByEmail(email.trim())) {
			System.out.println("Email is already registered!");
			return;
		}
		
		/*
		 * We have to ganarate the Unique Ids here....
		 */
		int customerId = nextCustomerId++;
		
		/*
		 * We have to create the Customer Object...
		 */
		
		Customer customer = new Customer(customerId, name, email, mobile, address, password);
		
		/*
		 * we have to storing the data Through repository...
		 */
		
		customerRepository.save(customer);
		
		System.out.println("Registration successful!");
	}

	
	/*
	 * Email Validation condition in is this method..
	 */
	private boolean isValidEmail(String email) {
		String emailPattern =  "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$";
		return email.matches(emailPattern);
	}
	
	/*
	 * Login customer here
	 */

public Customer loginCustomer(Scanner scanner) {

    System.out.println("\n===== CUSTOMER LOGIN =====");

    System.out.print("Enter email: ");
    String email = scanner.nextLine().trim();

    System.out.print("Enter password: ");
    String password = scanner.nextLine();

    if (email.isEmpty() || password.isEmpty()) {
        System.out.println("Email and password are required.");
        return null;
    }

    Customer customer = customerRepository.findByEmail(email);

    if (customer == null) {
        System.out.println("Login failed! Email is not registered.");
        return null;
    }

    if (!customer.getPassword().equals(password)) {
        System.out.println("Login failed! Incorrect password.");
        return null;
    }

    System.out.println("Login successful!");
    System.out.println("Welcome, " + customer.getName());

    return customer;
}


/*
 * Finding customer logic is here in this method
 */
public void viewAllCustomers() {

    List<Customer> customers =
            customerRepository.findAll();

    if (customers.isEmpty()) {
        System.err.println("No customers registered yet.");
        return;
    }

    System.out.println("\n================ REGISTERED CUSTOMERS ================");

    System.out.printf("%-12s %-20s %-30s %-15s %-25s%n",
            "ID", "Name", "Email", "Mobile", "Address");

    System.out.println(
            "--------------------------------------------------------------------------");

    for (Customer customer : customers) {

        System.out.printf("%-12d %-20s %-30s %-15s %-25s%n",
                customer.getCustomerId(),
                customer.getName(),
                customer.getEmail(),
                customer.getMobile(),
                customer.getAddress());
    }

    System.out.println(
            "=======================================================");
}
 
}
