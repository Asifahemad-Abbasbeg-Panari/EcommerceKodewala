
package com.kodewala.ecommerce.storage;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import com.kodewala.ecommerce.model.CartItem;
import com.kodewala.ecommerce.model.Customer;
import com.kodewala.ecommerce.model.Order;
import com.kodewala.ecommerce.model.Product;

public class InMemoryDatabase {


	// Store all products in memory
    public static List<Product> products = new ArrayList<>();

    // Store customers using customer ID
   
    public static final Map<Integer, Customer> CUSTOMERS = new HashMap<>();

    // Store all orders
    public static List<Order> orders = new ArrayList<>();

    // Separate cart for each guest ID
    public static Map<Integer, List<CartItem>> guestCart =
            new HashMap<>();

    // Prevent creating multiple initial product lists
    static {
        initializeProducts();
    }

    // Add initial products to inventory
    private static void initializeProducts() {

        products.add(new Product(
                101, "Laptop", "Electronics",
                55000.00, 10, "Dell"));

        products.add(new Product(
                102, "Smartphone", "Electronics",
                25000.00, 15, "Samsung"));

        products.add(new Product(
                103, "Headphones", "Accessories",
                1500.00, 20, "Boat"));

        products.add(new Product(
                104, "Keyboard", "Accessories",
                800.00, 25, "Logitech"));

        products.add(new Product(
                105, "Mouse", "Accessories",
                500.00, 30, "HP"));

        products.add(new Product(
                106, "Monitor", "Electronics",
                12000.00, 10, "LG"));

        products.add(new Product(
                107, "Smartwatch", "Wearables",
                3500.00, 12, "Noise"));

        products.add(new Product(
                108, "Tablet", "Electronics",
                18000.00, 8, "Lenovo"));

        products.add(new Product(
                109, "Power Bank", "Accessories",
                1200.00, 18, "Mi"));

        products.add(new Product(
                110, "USB Cable", "Accessories",
                250.00, 40, "Ambrane"));
    }
}
