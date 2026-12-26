
package com.kodewala.ecommerce.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

import com.kodewala.ecommerce.exception.CustomerNotFoundException;
import com.kodewala.ecommerce.exception.InsufficientStockException;
import com.kodewala.ecommerce.exception.InvalidOrderException;
import com.kodewala.ecommerce.exception.InvalidQuantityException;
import com.kodewala.ecommerce.exception.ProductNotFoundException;
import com.kodewala.ecommerce.model.CartItem;
import com.kodewala.ecommerce.model.Customer;
import com.kodewala.ecommerce.model.Order;
import com.kodewala.ecommerce.model.Product;
import com.kodewala.ecommerce.repository.CustomerRepository;
import com.kodewala.ecommerce.repository.OrderRepository;
import com.kodewala.ecommerce.repository.ProductRepository;
import com.kodewala.ecommerce.storage.InMemoryDatabase;



public class OrderService {

    private final CustomerRepository customerRepository =
            new CustomerRepository();

    private final ProductRepository productRepository =
            new ProductRepository();

    private final OrderRepository orderRepository =
            new OrderRepository();

    private static int nextOrderId = 5001;

    /*
     * Place order for the current guest.
     */
    public void placeOrder(Scanner scanner, int guestId) {

        try {
            // Get only the current guest's cart.
            List<CartItem> cart =
                    InMemoryDatabase.guestCart.get(guestId);

            if (cart == null || cart.isEmpty()) {
                throw new InvalidOrderException(
                        "Your cart is empty. Add products first.");
            }

            // Login is compulsory during checkout.
            System.out.println("\n===== LOGIN TO PLACE ORDER =====");

            System.out.print("Enter registered email: ");
            String email = scanner.nextLine().trim();

            System.out.print("Enter password: ");
            String password = scanner.nextLine();

            Customer customer =
                    customerRepository.findByEmail(email);

            if (customer == null) {
                throw new CustomerNotFoundException(
                        "Customer not found. Please register first.");
            }

            if (!customer.getPassword().equals(password)) {
                System.out.println(
                        "Login failed! Incorrect password.");
                return;
            }

            // Step 1: Validate every cart item before changing stock.
            for (CartItem item : cart) {

                if (item.getQuantity() <= 0) {
                    throw new InvalidQuantityException(
                            "Invalid quantity for product ID: "
                                    + item.getProductId());
                }

                Product product =
                        productRepository.findById(
                                item.getProductId());

                if (product == null) {
                    throw new ProductNotFoundException(
                            "Product not found. ID: "
                                    + item.getProductId());
                }

                if (item.getQuantity() > product.getQuantity()) {
                    throw new InsufficientStockException(
                            "Insufficient stock for "
                                    + product.getProductName());
                }
            }

            // Step 2: Calculate total order amount.
            double totalAmount = 0.0;

            for (CartItem item : cart) {
                totalAmount += item.getTotalPrice();
            }

            // Step 3: Create order with a separate copy of cart items.
            int orderId = nextOrderId;

            Order order = new Order(
                    orderId,
                    customer.getCustomerId(),
                    new ArrayList<>(cart),
                    totalAmount
            );

            // Step 4: Reduce inventory after successful validation.
            for (CartItem item : cart) {

                Product product =
                        productRepository.findById(
                                item.getProductId());

                product.setQuantity(
                        product.getQuantity() - item.getQuantity());
            }

            // Step 5: Save order.
            orderRepository.save(order);
            nextOrderId++;

            // Step 6: Clear only this guest's cart.
            cart.clear();

            System.out.println("\nOrder placed successfully!");
            System.out.println("Order ID: " + order.getOrderId());
            System.out.println(
                    "Customer ID: " + order.getCustomerId());

            System.out.printf(
                    "Total Amount: Rs. %.2f%n",
                    order.getTotalAmount());

            System.out.println(
                    "Order Status: " + order.getOrderStatus());

        } catch (InvalidOrderException
                | CustomerNotFoundException
                | ProductNotFoundException
                | InsufficientStockException
                | InvalidQuantityException e) {

            System.out.println("Order failed: " + e.getMessage());
        }
    }

    /*
     * View orders placed by a particular customer.
     */
    public void viewMyOrders(Scanner scanner) {

        System.out.println("\n===== VIEW MY ORDERS =====");

        System.out.print("Enter registered email: ");
        String email = scanner.nextLine().trim();

        System.out.print("Enter password: ");
        String password = scanner.nextLine();

        if (email.isEmpty() || password.isEmpty()) {
            System.out.println("Email and password are required.");
            return;
        }

        Customer customer =
                customerRepository.findByEmail(email);

        if (customer == null) {
            System.out.println(
                    "Customer not found. Please register first.");
            return;
        }

        if (!customer.getPassword().equals(password)) {
            System.out.println("Incorrect password!");
            return;
        }

        List<Order> orders =
                orderRepository.findByCustomerId(
                        customer.getCustomerId());

        if (orders.isEmpty()) {
            System.out.println(
                    "You have not placed any orders yet.");
            return;
        }

        System.out.println(
                "\n================ MY ORDER HISTORY ================");

        System.out.printf(
                "%-12s %-22s %-18s %-15s%n",
                "Order ID", "Order Date", "Total Amount", "Status");

        System.out.println(
                "----------------------------------------------------------------");

        for (Order order : orders) {
            System.out.printf(
                    "%-12d %-22s %-18.2f %-15s%n",
                    order.getOrderId(),
                    order.getOrderDate(),
                    order.getTotalAmount(),
                    order.getOrderStatus());
        }

        System.out.println(
                "==================================================");
    }

    /*
     * Admin can view all customer orders.
     */
    public void viewAllOrders() {

        List<Order> orders = orderRepository.findAll();

        if (orders.isEmpty()) {
            System.out.println("No orders have been placed yet.");
            return;
        }

        System.out.println(
                "\n================ ALL CUSTOMER ORDERS ================");

        System.out.printf(
                "%-12s %-15s %-25s %-18s %-15s%n",
                "Order ID", "Customer ID", "Order Date",
                "Total Amount", "Status");

        System.out.println(
                "--------------------------------------------------------------------------");

        for (Order order : orders) {
            System.out.printf(
                    "%-12d %-15d %-25s %-18.2f %-15s%n",
                    order.getOrderId(),
                    order.getCustomerId(),
                    order.getOrderDate(),
                    order.getTotalAmount(),
                    order.getOrderStatus());
        }

        System.out.println(
                "==========================================================================");
    }

    /*
     * Cancel an order and restore inventory.
     */
    public void cancelOrder(Scanner scanner) {

        System.out.println("\n===== CANCEL ORDER =====");

        System.out.print("Enter registered email: ");
        String email = scanner.nextLine().trim();

        System.out.print("Enter password: ");
        String password = scanner.nextLine();

        Customer customer =
                customerRepository.findByEmail(email);

        if (customer == null
                || !customer.getPassword().equals(password)) {

            System.out.println("Invalid email or password.");
            return;
        }

        System.out.print("Enter Order ID to cancel: ");
        String input = scanner.nextLine().trim();

        int orderId;

        try {
            orderId = Integer.parseInt(input);
        } catch (NumberFormatException e) {
            System.out.println("Order ID must be a number.");
            return;
        }

        Order order = orderRepository.findById(orderId);

        if (order == null) {
            System.out.println("Order not found!");
            return;
        }

        if (order.getCustomerId() != customer.getCustomerId()) {
            System.out.println(
                    "You cannot cancel another customer's order.");
            return;
        }

        if ("CANCELLED".equals(order.getOrderStatus())) {
            System.out.println("This order is already cancelled.");
            return;
        }

        // First verify all products exist.
        for (CartItem item : order.getItems()) {

            Product product =
                    productRepository.findById(item.getProductId());

            if (product == null) {
                System.out.println(
                        "Cannot cancel: product ID "
                                + item.getProductId()
                                + " is missing from inventory.");
                return;
            }
        }

        // Restore stock for all ordered products.
        for (CartItem item : order.getItems()) {

            Product product =
                    productRepository.findById(item.getProductId());

            product.setQuantity(
                    product.getQuantity() + item.getQuantity());
        }

        order.setOrderStatus("CANCELLED");

        System.out.println("Order cancelled successfully!");
        System.out.println("Order ID: " + order.getOrderId());
        System.out.println("Inventory stock restored successfully.");
    }
}
