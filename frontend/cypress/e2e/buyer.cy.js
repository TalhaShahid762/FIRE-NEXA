/// <reference types="cypress" />

describe('Buyer Checkout Flow', () => {
  beforeEach(() => {
    cy.fixture('users').as('users');
    cy.fixture('product').as('product');

    // Programmatic login for the buyer
    cy.login(this.users.buyer.email, this.users.buyer.password);

    // Go to a product page - assumes a product exists from the seller test
    // or you can seed one before the test run.
    cy.visit('/products'); // Visit the main products page
    cy.contains(this.product.title).click(); // Click on the product uploaded by the seller
  });

  it('should allow a buyer to add a product to the cart and checkout', function () {
    cy.contains('Add to Cart').click();
    cy.get('.cart-icon').click();

    cy.url().should('include', '/cart');
    cy.contains(this.product.title).should('be.visible');

    // Mock the payment endpoint to simulate a successful payment
    cy.intercept('POST', '/api/orders', {
      statusCode: 201,
      body: { message: 'Order created successfully' },
    }).as('createOrder');

    cy.contains('Proceed to Checkout').click();

    // Wait for the mocked API call to complete
    cy.wait('@createOrder');

    // Verify the user is on the order confirmation page
    cy.url().should('include', '/order-confirmation');
    cy.contains('Thank you for your order').should('be.visible');
  });
});
