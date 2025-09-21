/// <reference types="cypress" />

describe('Video Playback', () => {
  beforeEach(() => {
    cy.fixture('product').as('product');
    // Visit the product page directly. The product should be created from the seller test.
    // In a real-world scenario, you might want to create the product programmatically
    // before this test runs to ensure it exists.
    cy.visit('/products');
    cy.contains(this.product.title).click();
  });

  it('should load the video player on the product page', function () {
    // Check that the video player component is visible
    // The selector will depend on the HTML structure of your video player
    cy.get('.video-player-container').should('be.visible');

    // You can add more specific tests here, like checking for the <video> element
    // or interacting with play/pause buttons if your player allows it.
    cy.get('video').should('have.prop', 'paused', true);
    
    // For example, if you have a custom play button:
    // cy.get('.play-button').click();
    // cy.get('video').should('have.prop', 'paused', false);
  });
});
