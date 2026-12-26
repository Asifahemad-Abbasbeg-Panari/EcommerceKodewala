
package com.kodewala.ecommerce.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

import com.kodewala.ecommerce.model.CartItem;
import com.kodewala.ecommerce.model.Product;
import com.kodewala.ecommerce.repository.ProductRepository;
import com.kodewala.ecommerce.storage.InMemoryDatabase;

public class CartService
{

	private final ProductRepository productRepository = new ProductRepository();

	// ADD PRODUCT TO CART

	public void addProductToCart(Scanner scanner) {
		addProductToCart(scanner, 1);
	}

	public void addProductToCart(Scanner scanner, int guestId) {

		try
		{
			System.out.println("\n===== ADD PRODUCT TO CART =====");
			System.out.print("Enter Product ID: ");

			int productId = Integer.parseInt(scanner.nextLine().trim());

			Product product = productRepository.findById(productId);

			if (product == null)
			{
				System.out.println("Product not found!");
				return;
			}

			System.out.println("Product: " + product.getProductName());
			System.out.println("Available Stock: " + product.getQuantity());

			if (product.getQuantity() <= 0)
			{
				System.out.println("Product is out of stock!");
				return;
			}

			System.out.print("Enter quantity: ");
			int quantity = Integer.parseInt(scanner.nextLine().trim());

			if (quantity <= 0)
			{
				System.out.println("Quantity must be greater than zero.");
				return;
			}

			if (quantity > product.getQuantity())
			{
				System.out.println("Insufficient stock!");
				return;
			}

			List<CartItem> cart = getCart(guestId);

			// Check whether product already exists in cart
			for (CartItem item : cart)
			{

				if (item.getProductId() == productId)
				{

					int updatedQuantity = item.getQuantity() + quantity;

					if (updatedQuantity > product.getQuantity())
					{
						System.out.println("Total cart quantity exceeds available stock.");
						return;
					}

					item.setQuantity(updatedQuantity);

					System.out.println("Product quantity updated in cart successfully!");
					return;
				}
			}

			// Add new product to cart
			CartItem cartItem = new CartItem(product.getProductId(), product.getProductName(), product.getPrice(),
					quantity);

			cart.add(cartItem);

			System.out.println("Product added to cart successfully!");

		} catch (NumberFormatException e)
		{
			System.out.println("Please enter a valid number.");
		}
	}

	// VIEW CART

	public void viewCart() {
		viewCart(1);
	}

	public void viewCart(int guestId) {

		List<CartItem> cart = getCart(guestId);

		if (cart.isEmpty())
		{
			System.out.println("\nYour cart is empty.");
			return;
		}

		System.out.println("\n================ MY CART ================");

		System.out.printf("%-10s %-20s %-12s %-10s %-12s%n", "ID", "Product", "Price", "Quantity", "Total");

		System.out.println("--------------------------------------------------------------");

		for (CartItem item : cart)
		{

			System.out.printf("%-10d %-20s %-12.2f %-10d %-12.2f%n", item.getProductId(), item.getProductName(),
					item.getPrice(), item.getQuantity(), item.getTotalPrice());
		}

		System.out.println("--------------------------------------------------------------");

		System.out.printf("Cart Total: Rs. %.2f%n", calculateCartTotal(guestId));
	}

	// REMOVE PRODUCT FROM CART

	public void removeProductFromCart(Scanner scanner) {
		removeProductFromCart(scanner, 1);
	}

	public void removeProductFromCart(Scanner scanner, int guestId) {

		List<CartItem> cart = getCart(guestId);

		if (cart.isEmpty())
		{
			System.out.println("Your cart is empty.");
			return;
		}

		try
		{
			viewCart(guestId);

			System.out.print("Enter Product ID to remove: ");
			int productId = Integer.parseInt(scanner.nextLine().trim());

			boolean removed = false;

			// Normal for loop; no lambda expression
			for (int i = 0; i < cart.size(); i++)
			{

				CartItem item = cart.get(i);

				if (item.getProductId() == productId)
				{
					cart.remove(i);
					removed = true;
					break;
				}
			}

			if (removed)
			{
				System.out.println("Product removed from cart.");
			} else
			{
				System.out.println("Product not found in cart.");
			}

		} catch (NumberFormatException e)
		{
			System.out.println("Please enter a valid Product ID.");
		}
	}

	// INCREASE QUANTITY

	public void increaseQuantity(Scanner scanner) {
		increaseQuantity(scanner, 1);
	}

	public void increaseQuantity(Scanner scanner, int guestId) {
		updateQuantity(scanner, guestId, true);
	}

	// DECREASE QUANTITY

	public void decreaseQuantity(Scanner scanner) {
		decreaseQuantity(scanner, 1);
	}

	public void decreaseQuantity(Scanner scanner, int guestId) {
		updateQuantity(scanner, guestId, false);
	}

	// COMMON QUANTITY UPDATE LOGIC

	private void updateQuantity(Scanner scanner, int guestId, boolean increase) {

		List<CartItem> cart = getCart(guestId);

		if (cart.isEmpty())
		{
			System.out.println("Your cart is empty.");
			return;
		}

		try
		{
			viewCart(guestId);

			System.out.print("Enter Product ID: ");
			int productId = Integer.parseInt(scanner.nextLine().trim());

			CartItem selectedItem = null;

			for (CartItem item : cart)
			{
				if (item.getProductId() == productId)
				{
					selectedItem = item;
					break;
				}
			}

			if (selectedItem == null)
			{
				System.out.println("Product not found in cart.");
				return;
			}

			if (increase)
			{

				Product product = productRepository.findById(productId);

				if (product == null)
				{
					System.out.println("Product not found in inventory.");
					return;
				}

				if (selectedItem.getQuantity() + 1 > product.getQuantity())
				{
					System.out.println("Insufficient stock!");
					return;
				}

				selectedItem.setQuantity(selectedItem.getQuantity() + 1);

				System.out.println("Quantity increased.");

			} else
			{

				if (selectedItem.getQuantity() <= 1)
				{

					cart.remove(selectedItem);

					System.out.println("Product removed because quantity reached zero.");

				} else
				{

					selectedItem.setQuantity(selectedItem.getQuantity() - 1);

					System.out.println("Quantity decreased.");
				}
			}

		} catch (NumberFormatException e)
		{
			System.out.println("Please enter a valid Product ID.");
		}
	}

	// CALCULATE CART TOTAL

	public double calculateCartTotal() {
		return calculateCartTotal(1);
	}

	public double calculateCartTotal(int guestId) {

		double total = 0.0;

		for (CartItem item : getCart(guestId))
		{
			total += item.getTotalPrice();
		}

		return total;
	}

	// CLEAR CART

	public void clearCart() {
		clearCart(1);
	}

	public void clearCart(int guestId) {

		List<CartItem> cart = getCart(guestId);

		if (cart.isEmpty())
		{
			System.out.println("Your cart is already empty.");
			return;
		}

		cart.clear();

		System.out.println("Cart cleared successfully.");
	}

	// GET PARTICULAR GUEST'S CART

	private List<CartItem> getCart(int guestId) {

	    if (!InMemoryDatabase.guestCart.containsKey(guestId)) {
	        InMemoryDatabase.guestCart.put(
	                guestId, new ArrayList<CartItem>());
	    }

	    return InMemoryDatabase.guestCart.get(guestId);
	}

	// MANAGE PRODUCT FROM CART

	public void manageCart(Scanner scanner) {
		manageCart(scanner, 1);
	}

	public void manageCart(Scanner scanner, int guestId) {

		while (true)
		{

			System.out.println("\n===== MANAGE PRODUCT FROM CART =====");
			System.out.println("1. Remove Product");
			System.out.println("2. Increase Quantity");
			System.out.println("3. Decrease Quantity");
			System.out.println("4. View Cart");
			System.out.println("5. Back to Customer Menu");
			System.out.print("Enter your choice: ");

			try
			{
				int choice = Integer.parseInt(scanner.nextLine().trim());

				switch (choice)
				{

				case 1:
					removeProductFromCart(scanner, guestId);
					break;

				case 2:
					increaseQuantity(scanner, guestId);
					break;

				case 3:
					decreaseQuantity(scanner, guestId);
					break;

				case 4:
					viewCart(guestId);
					break;

				case 5:
					return;

				default:
					System.out.println("Invalid choice!");
				}

			} catch (NumberFormatException e)
			{
				System.out.println("Please enter a valid choice.");
			}
		}
	}
	
	

}
