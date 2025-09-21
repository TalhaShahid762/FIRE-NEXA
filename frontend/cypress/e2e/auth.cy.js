/// <reference types="cypress" />

describe('Authentication', () => {
  beforeEach(() => {
    cy.fixture('users').as('users');
    cy.visit('/signup');
  });

  it('should allow a new user to sign up', function () {
    const uniqueEmail = `test-user-${Date.now()}@example.com`;

    cy.get('input[name="email"]').type(uniqueEmail);
    cy.get('input[name="password"]').type('password123');
    cy.get('button[type="submit"]').click();

    // Wait for Firebase to create the user and redirect
    cy.url().should('include', '/dashboard');
    cy.contains('Welcome').should('be.visible');
  });

  it('should allow an existing user to log in', function () {
    cy.visit('/login');
    cy.get('input[name="email"]').type(this.users.buyer.email);
    cy.get('input[name="password"]').type(this.users.buyer.password);
    cy.get('button[type="submit"]').click();

    cy.url().should('include', '/dashboard');
    cy.contains('Welcome').should('be.visible');
  });
});
