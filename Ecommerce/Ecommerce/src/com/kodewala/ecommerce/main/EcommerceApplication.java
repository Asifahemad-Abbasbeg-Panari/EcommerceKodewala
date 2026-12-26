
package com.kodewala.ecommerce.main;

import com.kodewala.ecommerce.menu.CustomerMenu;
import com.kodewala.ecommerce.menu.MainMenu;

public class EcommerceApplication {

    public static void main(String[] args) {

        System.out.println("===============================");
        System.out.println("   E-COMMERCE APPLICATION");
        System.out.println("===============================");
        MainMenu m = new MainMenu();
        m.showMainMenu();

        System.out.println("Application Closed.");
    }
}
