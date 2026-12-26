package com.kodewala.ecommerce.service;

import java.util.List;
import java.util.Scanner;

import com.kodewala.ecommerce.model.Product;
import com.kodewala.ecommerce.repository.ProductRepository;

public class ProductService
{
	private static ProductRepository productRepository = new ProductRepository();

	/*
	 * Here Product adding logic is there
	 */
	public void addProduct(Scanner scanner) {

		System.out.println("\n===== ADD NEW PRODUCT =====");

		System.out.print("Enter Product ID: ");
		String idInput = scanner.nextLine().trim();

		int productId;

		try
		{
			productId = Integer.parseInt(idInput);
		} catch (NumberFormatException e)
		{
			System.err.println("Product ID must be a number.");
			return;
		}

		if (productId <= 0)
		{
			System.err.println("Product ID must be positive.");
			return;
		}

		/*
		 * Here we have to check the duplicate Ids..
		 */
		if (productRepository.existsById(productId))
		{
			System.out.println("Product ID already exists!");
			return;
		}

		System.out.print("Enter Product Name: ");
		String productName = scanner.nextLine().trim();

		System.out.print("Enter Category: ");
		String category = scanner.nextLine().trim();

		System.out.print("Enter Price: ");
		String priceInput = scanner.nextLine().trim();

		double price;

		try
		{
			price = Double.parseDouble(priceInput);
		} catch (NumberFormatException e)
		{
			System.err.println("Price must be a valid number.");
			return;
		}

		if (!Double.isFinite(price) || price <= 0)
		{
			System.err.println("Price must be greater than zero.");
			return;
		}

		System.out.print("Enter Quantity: ");
		String quantityInput = scanner.nextLine().trim();

		int quantity;

		try
		{
			quantity = Integer.parseInt(quantityInput);
		} catch (NumberFormatException e)
		{
			System.err.println("Quantity must be a whole number.");
			return;
		}

		if (quantity < 0)
		{
			System.err.println("Quantity cannot be negative.");
			return;
		}

		System.out.print("Enter Brand: ");
		String brand = scanner.nextLine().trim();

		if (productName.isEmpty() || category.isEmpty() || brand.isEmpty())
		{

			System.err.println("Name, category and brand are required.");
			return;
		}

		Product product = new Product(productId, productName, category, price, quantity, brand);

		productRepository.save(product);

		System.out.println("Product added successfully!");
		System.out.println("Product ID: " + product.getProductId());
		System.out.println("Product Name: " + product.getProductName());
	}

	/*
	 * here we have the find the all products..
	 */

	public void viewAllProducts() {
		List<Product> products = productRepository.findAll();

		if (products.isEmpty())
		{
			System.out.println("No Products Available...");
			return;
		}
		System.out.println("\n================ AVAILABLE PRODUCTS ================");

		System.out.printf("%-10s %-25s %-18s %-12s %-10s %-15s%n", "ID", "Name", "Category", "Price", "Quantity",
				"Brand");

		System.out.println("--------------------------------------------------------------------------");

		for (Product product : products)
		{
			System.out.printf("%-10d %-25s %-18s %-12.2f %-10d %-15s%n", product.getProductId(),
					product.getProductName(), product.getCategory(), product.getPrice(), product.getQuantity(),
					product.getBrand());
		}

		System.out.println("==========================================================================");
	}

	/*
	 * here the Search product ById is method..
	 */

	public void searchProductById(Scanner scanner) {

		System.out.println("\n===== SEARCH PRODUCT =====");

		System.out.print("Enter Product ID: ");
		String input = scanner.nextLine().trim();

		int productId;

		try
		{
			productId = Integer.parseInt(input);
		} catch (NumberFormatException e)
		{
			System.out.println("Product ID must be a number.");
			return;
		}

		Product product = productRepository.findById(productId);

		if (product == null)
		{
			System.out.println("Product not found!");
			return;
		}

		System.out.println("\n===== PRODUCT DETAILS =====");
		System.out.println("Product ID   : " + product.getProductId());
		System.out.println("Product Name : " + product.getProductName());
		System.out.println("Category     : " + product.getCategory());
		System.out.println("Price        : " + product.getPrice());
		System.out.println("Quantity     : " + product.getQuantity());
		System.out.println("Brand        : " + product.getBrand());
	}

	/*
	 * here Update the product logic in this method...
	 */

	public void updateProduct(Scanner scanner) {

		System.out.println("\n===== UPDATE PRODUCT =====");

		System.out.print("Enter Product ID: ");
		String idInput = scanner.nextLine().trim();

		int productId;

		try
		{
			productId = Integer.parseInt(idInput);
		} catch (NumberFormatException e)
		{
			System.err.println("Product ID must be a number.");
			return;
		}

		Product product = productRepository.findById(productId);

		if (product == null)
		{
			System.out.println("Product not found!");
			return;
		}

		System.out.println("\nProduct Found: " + product.getProductName());
		System.out.println("Current Price: " + product.getPrice());
		System.out.println("Current Quantity: " + product.getQuantity());

		System.out.println("\n1. Update Price");
		System.out.println("2. Update Quantity");
		System.out.print("Choose what to update: ");

		String input = scanner.nextLine().trim();

		int choice;

		try
		{
			choice = Integer.parseInt(input);
		} catch (NumberFormatException e)
		{
			System.err.println("Please enter a valid number.");
			return;
		}

		switch (choice)
		{

		case 1:
			System.out.print("Enter new price: ");
			String priceInput = scanner.nextLine().trim();

			double newPrice;

			try
			{
				newPrice = Double.parseDouble(priceInput);
			} catch (NumberFormatException e)
			{
				System.err.println("Price must be a valid number.");
				return;
			}

			if (!Double.isFinite(newPrice) || newPrice <= 0)
			{
				System.err.println("Price must be greater than zero.");
				return;
			}

			product.setPrice(newPrice);

			System.out.println("Product price updated successfully!");
			System.out.println("New Price: " + product.getPrice());
			break;

		case 2:
			System.out.print("Enter new quantity: ");
			String quantityInput = scanner.nextLine().trim();

			int newQuantity;

			try
			{
				newQuantity = Integer.parseInt(quantityInput);
			} catch (NumberFormatException e)
			{
				System.err.println("Quantity must be a whole number.");
				return;
			}

			if (newQuantity < 0)
			{
				System.err.println("Quantity cannot be negative.");
				return;
			}

			product.setQuantity(newQuantity);

			System.out.println("Product quantity updated successfully!");
			System.out.println("New Quantity: " + product.getQuantity());
			break;

		default:
			System.err.println("Invalid choice! Select 1 or 2.");
		}
	}

	/*
	 * Here we have to write the logic of delete the products In Inventory
	 */

	public void deleteProduct(Scanner scanner) {

		System.out.println("\n===== DELETE PRODUCT =====");

		System.out.print("Enter Product ID: ");
		String input = scanner.nextLine().trim();

		int productId;

		try
		{
			productId = Integer.parseInt(input);
		} catch (NumberFormatException e)
		{
			System.out.println("Product ID must be a number.");
			return;
		}

		Product product = productRepository.findById(productId);

		if (product == null)
		{
			System.out.println("Product not found!");
			return;
		}

		System.out.println("Product Name: " + product.getProductName());
		System.out.println("Current Quantity: " + product.getQuantity());

		System.out.print("Are you sure you want to delete this product? (Y/N): ");
		String confirmation = scanner.nextLine().trim();

		if (!confirmation.equalsIgnoreCase("Y"))
		{
			System.out.println("Product deletion cancelled.");
			return;
		}

		boolean deleted = productRepository.deleteById(productId);

		if (deleted)
		{
			System.out.println("Product deleted successfully!");
		} else
		{
			System.out.println("Product could not be deleted.");
		}
	}
	
/*
 * Here customer search the product in ecommerce website 
 */
public void searchProductsForCustomer(Scanner scanner) {

    while (true) {

        System.out.println("\n===== SEARCH PRODUCTS =====");
        System.out.println("1. Search by Name");
        System.out.println("2. Search by Category");
        System.out.println("3. Search by Brand");
        System.out.println("4. Search by Price Range");
        System.out.println("5. Back to Customer Menu");

        System.out.print("Enter your choice: ");
        String input = scanner.nextLine().trim();

        int choice;

        try {
            choice = Integer.parseInt(input);
        } catch (NumberFormatException e) {
            System.out.println("Please enter a valid number.");
            continue;
        }

        switch (choice) {

            case 1:
            case 2:
            case 3:

                System.out.print("Enter search keyword: ");
                String keyword = scanner.nextLine().trim();

                if (keyword.isEmpty()) {
                    System.out.println("Search keyword cannot be empty.");
                    break;
                }

                boolean found = false;

                for (Product product : productRepository.findAll()) {

                    String value;

                    if (choice == 1) {
                        value = product.getProductName();
                    } else if (choice == 2) {
                        value = product.getCategory();
                    } else {
                        value = product.getBrand();
                    }

                    if (value.toLowerCase()
                             .contains(keyword.toLowerCase())) {

                        if (!found) {
                            System.out.println("\nMatching Products:");
                        }

                        System.out.println(
                                "ID: " + product.getProductId()
                                + " | Name: " + product.getProductName()
                                + " | Category: " + product.getCategory()
                                + " | Price: " + product.getPrice()
                                + " | Stock: " + product.getQuantity()
                                + " | Brand: " + product.getBrand()
                        );

                        found = true;
                    }
                }

                if (!found) {
                    System.out.println("No matching products found.");
                }

                break;

            case 4:

                double minPrice;
                double maxPrice;

                try {
                    System.out.print("Enter minimum price: ");
                    minPrice = Double.parseDouble(
                            scanner.nextLine().trim());

                    System.out.print("Enter maximum price: ");
                    maxPrice = Double.parseDouble(
                            scanner.nextLine().trim());

                } catch (NumberFormatException e) {
                    System.out.println("Enter valid prices.");
                    break;
                }

                if (!Double.isFinite(minPrice)
                        || !Double.isFinite(maxPrice)
                        || minPrice < 0
                        || maxPrice < minPrice) {

                    System.out.println("Invalid price range.");
                    break;
                }

                boolean priceFound = false;

                for (Product product : productRepository.findAll()) {

                    if (product.getPrice() >= minPrice
                            && product.getPrice() <= maxPrice) {

                        System.out.println(
                                "ID: " + product.getProductId()
                                + " | Name: " + product.getProductName()
                                + " | Price: " + product.getPrice()
                                + " | Stock: " + product.getQuantity()
                        );

                        priceFound = true;
                    }
                }

                if (!priceFound) {
                    System.out.println(
                            "No products found in this price range.");
                }

                break;

            case 5:
                return;

            default:
                System.out.println("Invalid choice. Select 1 to 5.");
        }
    }
}


}
