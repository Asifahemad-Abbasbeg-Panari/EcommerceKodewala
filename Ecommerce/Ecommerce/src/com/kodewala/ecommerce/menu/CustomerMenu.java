package com.kodewala.ecommerce.menu;

import java.util.Scanner;

import com.kodewala.ecommerce.model.Customer;
import com.kodewala.ecommerce.service.CartService;
import com.kodewala.ecommerce.service.CustomerService;
import com.kodewala.ecommerce.service.OrderService;
import com.kodewala.ecommerce.service.ProductService;

public class CustomerMenu
{
	private static Scanner sc = new Scanner(System.in);

	private static final CustomerService customerService = new CustomerService();

	private static final ProductService productService = new ProductService();

	private static final CartService cartService = new CartService();

	private static final OrderService orderService = new OrderService();

//	private static Customer loggedInCustomer = null;

	public static void customerMenu(Scanner sc) {
		while (true)
		{
			System.out.println("\n========== CUSTOMER MENU ==========");
			System.out.println("1. Register");
			System.out.println("2. Login");
			System.out.println("3. View Products");
			System.out.println("4. Search Product");
			System.out.println("5. Add Product to Cart");
			System.out.println("6. View Cart");
			System.out.println("7. Manage Product From Cart");
			System.out.println("8. Place Order");
			System.out.println("9. View My Orders");
			System.out.println("10. Cancel Order");
			System.out.println("11. Logout");
			System.out.println("===================================");

			int choice = readChoice();

//			if(choice >= 3 && choice <= 10 && loggedInCustomer == null) {
//				System.out.println("Please login first to access this option.");
//				continue;
//			}

			switch (choice)
			{
			case 1:
				customerService.registerCustomer(sc);
				break;

			case 2:
				customerService.loginCustomer(sc);
				break;

			case 3:
				productService.viewAllProducts();
				break;

			case 4:
				productService.searchProductsForCustomer(sc);
				break;

			case 5:
				cartService.addProductToCart(sc);
				break;

			case 6:
				cartService.viewCart();
				break;

			case 7:
				cartService.manageCart(sc);
				break;

			case 8:
				orderService.placeOrder(sc, choice);
				break;

			case 9:
				orderService.viewMyOrders(sc);
				break;

			case 10:
				orderService.cancelOrder(sc);
				break;

			case 11:
//				loggedInCustomer=null;
				System.out.println("Customer logged out.");
				return;

			default:
				System.out.println("Invalid choice! Please enter a number from 1 to 11.");
			}
		}
	}

	private static int readChoice() {
		System.out.println("Enter Your Choice: ");
		String input = sc.nextLine();

		try
		{
			return Integer.parseInt(input);
		} catch (NumberFormatException e)
		{
			return -1;
		}

	}
}
