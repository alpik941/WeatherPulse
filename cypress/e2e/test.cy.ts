/// <reference types="cypress" />
describe('App smoke test', () => {
  it('Visits the app root url and sees the home page shell', () => {
    cy.visit('/')
    // Проверяем, что отрисована главная страница (IonPage с классом home-page)
    cy.get('.home-page').should('exist')
    // Наличие карточек/контента прогноза может зависеть от сети/API ключа — проверяем только оболочку
  })
})