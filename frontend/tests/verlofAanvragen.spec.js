import { test, expect } from '@playwright/test'

test('medewerker kan verlof aanvragen', async ({ page }) => {
  // 1. Inloggen als een medewerker
  await page.goto('/login')
  await page.getByLabel('E-mail').fill('kane@geoprofs.nl')
  await page.getByLabel('Wachtwoord').fill('password123')
  await page.getByRole('button', { name: 'Inloggen' }).click()
  await expect(page).toHaveURL(/medewerkerDashboard/)

  // 2. naaar de velof pagina gaan
  await page.goto('/verlofaanvragen')

  // 3. datum word gekozen met de datepicker
  const panel = page.locator('.p-datepicker-panel')
  async function kiesDag(veld, dag) {
    await page.getByPlaceholder(veld).click()
    await panel.locator('.p-datepicker-next-button').click()
    await panel.locator('td:not(.p-datepicker-other-month)')
      .getByText(dag, { exact: true }).click()
    await expect(panel).toBeHidden()
  }
  await kiesDag('Startdatum(van)', '10')
  await kiesDag('Einddatum(tot)', '12')

  // 4. Type verlof invullen en de reden 
  await page.getByText('Type verlof', { exact: true }).click()
  await page.getByRole('option', { name: 'Vakantie' }).click()
  await page.getByPlaceholder('Reden').fill('E2E test')

  // 5. Indienen en controleren of het bevestigt is 
  await page.getByRole('button', { name: 'Verlof indienen' }).click()
  await expect(page.getByText('Verlof aanvraag is verstuurd')).toBeVisible()
})