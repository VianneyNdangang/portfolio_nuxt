import { expect, test } from '@playwright/test'

test('public home and project navigation work', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('h1')).toContainText('Développeur web fullstack et graphiste à Douala')
  await page.getByRole('link', { name: 'Voir mes projets' }).click()
  await expect(page).toHaveURL(/\/projets/)
})

test('admin routes redirect unauthenticated users to login', async ({ page }) => {
  await page.goto('/admin')
  await expect(page).toHaveURL(/\/admin\/login/)
  await expect(page.locator('h1')).toContainText('Administration')
})
