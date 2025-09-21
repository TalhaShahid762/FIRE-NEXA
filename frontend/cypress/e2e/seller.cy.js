/// <reference types="cypress" />

describe('Seller Product Management', () => {
  beforeEach(() => {
    cy.fixture('users').as('users');
    cy.fixture('product').as('product');

    // Programmatic login for the seller
    cy.login(this.users.seller.email, this.users.seller.password);
    
    cy.visit('/seller/products/new');
  });

  it('should allow a seller to upload a new product', function () {
    cy.get('input[name="title"]').type(this.product.title);
    cy.get('textarea[name="description"]').type(this.product.description);
    cy.get('input[name="price"]').type(this.product.price);
    cy.get('select[name="category"]').select(this.product.category);
    cy.get('input[name="inventory"]').type(this.product.inventory);

    // Mock video upload if necessary or handle the upload interaction
    // For example, if you have a file input:
    // cy.get('input[type="file"]').selectFile('cypress/fixtures/sample-video.mp4');

    cy.get('button[type="submit"]').click();

    // Check for successful navigation or a success message
    cy.url().should('include', '/seller/dashboard');
    cy.contains('Product created successfully').should('be.visible');
    cy.contains(this.product.title).should('be.visible');
  });
});
