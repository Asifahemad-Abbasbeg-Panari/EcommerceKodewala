package com.kodewala.ecommerce.menu;

import java.util.Scanner;

import com.kodewala.ecommerce.service.CustomerService;
import com.kodewala.ecommerce.service.OrderService;
import com.kodewala.ecommerce.service.ProductService;

public class AdminMenu
{

	Scanner scanner = new Scanner(System.in);

	private static final ProductService productService = new ProductService();

	private static final CustomerService customerService = new CustomerService();
	
	private static final OrderService orderService = new OrderService();
	
	public static void adminMenu(Scanner scanner) {

		while (true)
		{

			System.out.println("\n========== ADMIN MENU ==========");
			System.out.println("1. Add Product");
			System.out.println("2. View Products");
			System.out.println("3. Search Product");
			System.out.println("4. Update Product");
			System.out.println("5. Delete Product");
			System.out.println("6. View Customers");
			System.out.println("7. View All Orders");
			System.out.println("8. Back to Main Menu");
			System.out.println("================================");

			int choice = readChoice(scanner);

			switch (choice)
			{

			case 1:
				productService.addProduct(scanner);
				;
				break;

			case 2:
				productService.viewAllProducts();
				break;

			case 3:
				productService.searchProductById(scanner);
				break;

			case 4:
				productService.updateProduct(scanner);
				break;

			case 5:
				productService.deleteProduct(scanner);
				break;

			case 6:
				customerService.viewAllCustomers();
				break;

			case 7:
				orderService.viewAllOrders();
				break;

			case 8:
				return;

			default:
				System.out.println("Invalid choice! Enter 1 to 8.");
			}
		}
	}

	private static int readChoice(Scanner scanner) {

		System.out.print("Enter your choice: ");
		String input = scanner.nextLine();

		try
		{
			return Integer.parseInt(input);
		} catch (NumberFormatException e)
		{
			return -1;
		}
	}
}
