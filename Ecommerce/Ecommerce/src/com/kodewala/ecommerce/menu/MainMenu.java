
package com.kodewala.ecommerce.menu;

import java.util.Scanner;

public class MainMenu {

    private static final Scanner sc = new Scanner(System.in);

    public  void showMainMenu() {

        while (true) {

            System.out.println("\n========== MAIN MENU ==========");
            System.out.println("1. Admin");
            System.out.println("2. Customer");
            System.out.println("3. Exit");
            System.out.println("================================");

            System.out.print("Enter your choice: ");
            String input = sc.nextLine();

            int choice;

            try {
                choice = Integer.parseInt(input);
            } catch (NumberFormatException e) {
                System.out.println("Please enter a valid number.");
                continue;
            }

            switch (choice) {

                case 1:
                    AdminMenu.adminMenu(sc);
                    break;

                case 2:
                    CustomerMenu.customerMenu(sc);
                    break;

                case 3:
                    System.out.println("Thank you for using E-Commerce!");
                    return;

                default:
                    System.out.println("Invalid choice! Select 1, 2 or 3.");
            }
        }
    }
}
