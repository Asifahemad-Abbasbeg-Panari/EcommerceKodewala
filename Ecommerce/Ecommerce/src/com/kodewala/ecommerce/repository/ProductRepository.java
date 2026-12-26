package com.kodewala.ecommerce.repository;

import java.util.List;

import com.kodewala.ecommerce.model.Product;
import com.kodewala.ecommerce.storage.InMemoryDatabase;

public class ProductRepository
{
	/*
	 * Here we have the add the product in storage
	 */
	public void save(Product product) {
		InMemoryDatabase.products.add(product);
	}

	/*
	 * Here we have the retrieve The products.
	 */
	public List<Product> findAll() {
		return InMemoryDatabase.products;
	}

	/*
	 * Here we have the delete the product...
	 */

	public Product findById(int productId) {
		for (Product product : InMemoryDatabase.products)
		{
			if (product.getProductId() == productId)
			{
				return product;
			}
		} 
		return null;
	}

	/*
	 * Here we have the cheack the product is already there or not
	 */
	public boolean existsById(int productId) {
		return findById(productId) != null;
	}
	
	/*
	 * here admin want to delete any product in Inventory is was to delete
	 */
	public boolean deleteById(int productId) {
		Product product = findById(productId);
		
		if(product==null) {
			return false;
		}
		
		return InMemoryDatabase.products.remove(product);
	}
}
