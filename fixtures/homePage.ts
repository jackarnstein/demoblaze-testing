import { type Page, type Locator, expect } from '@playwright/test';

export class HomePage {
  //User bar locators
  readonly homeLink: Locator;
  readonly contactlink: Locator;
  readonly aboutUsLink: Locator;
  readonly cartLink: Locator;
  readonly loginModal: Locator;
  readonly signUpModal: Locator;
  //filter bar locators
  readonly categoryLink: Locator;
  readonly phoneCategoryLink: Locator;
  readonly laptopCategoryLink: Locator;
  readonly monitorCategoryLink: Locator;
  //sign up locators
  readonly userNameSignUpInput: Locator;
  readonly passwordSignUpInput: Locator;
  readonly registerButton: Locator;
  //login locators
  readonly userNameLoginInput: Locator;
  readonly passwordLoginInput: Locator;
  readonly loginButton: Locator;
  //order locators
  readonly placeOrderButton: Locator;
  readonly totalPriceLocator: Locator;
  readonly productNameLocator: Locator;
  readonly productDescriptionLocator: Locator;
  readonly productPriceLocator: Locator;
  readonly orderFormNameInput: Locator;
  readonly orderFormCreditcardInput: Locator;
  readonly purchaseButton: Locator;


  constructor(public readonly page: Page) {

    //Discus with development to standardize naming conventions for modals and links
    //This will allow for a more robust and uniform approach across the framework to support test and development
    this.homeLink = page.locator('a', { hasText: 'Home' });
    this.contactlink = page.locator('a', { hasText: 'Contact' });
    this.aboutUsLink = page.locator('a', { hasText: 'About us' });
    this.cartLink = page.locator('#cartur');
    this.loginModal = page.locator('#login2');
    this.categoryLink = page.locator('#cat');
    this.phoneCategoryLink = page.locator('a', { hasText: 'Phones' });
    this.laptopCategoryLink = page.locator('a', { hasText: 'Laptops' });
    this.monitorCategoryLink = page.locator('a', { hasText: 'Monitors' });
    this.signUpModal = page.locator('#signin2');
    this.userNameSignUpInput = page.locator('#sign-username');
    this.passwordSignUpInput = page.locator('#sign-password');
    this.registerButton = page.locator('#signInModal').locator('button', { hasText: 'Sign up' });
    this.loginButton = page.locator('[onclick="logIn()"]');
    this.userNameLoginInput = page.locator('#loginusername');
    this.passwordLoginInput = page.locator('#loginpassword');
    this.placeOrderButton = page.locator('button[data-target="#orderModal"]')
    this.purchaseButton = page.locator('#orderModal button', { hasText: 'Purchase' });
    this.productNameLocator = page.locator('.name');
    this.productDescriptionLocator = page.locator('.description');
    this.productPriceLocator = page.locator('.price-container');
    this.totalPriceLocator = page.locator('#totalp');
    this.orderFormNameInput = page.locator('#name');
    this.orderFormCreditcardInput = page.locator('#card');
  }

  async goto() {
     await this.page.goto('https://demoblaze.com/index.html');
  }

  async clickRegisterButton(): Promise<void> {
    await this.registerButton.click();
  }

  async getNavBarName(): Promise<string> {
    await this.page.waitForSelector ('#nameofuser');
    return this.page.locator('#nameofuser').innerText();
  }

async handleDialog(expectedMessage: string): Promise<void> {
  const dialog = await this.page.waitForEvent('dialog');
  expect(dialog.message()).toBe(expectedMessage);
  console.log(`Dialog message: ${dialog.message()}`);
  await dialog.accept();
}

  async checkNumberOfProductsDisplayed(expectedCount: number): Promise<void> {
    await expect(this.page.locator('.card-title')).toHaveCount(expectedCount);
  }

  async clickDisplayedProduct(productToClick: string): Promise<void> {
    const matches = this.page.locator('.card-title', { hasText: productToClick });
    const count = await matches.count();
    if (count === 0) {
      throw new Error(`No product with name "${productToClick}" found`);
    }
    await matches.first().click();
  }

async countAllProductsOnCategoryPage(): Promise<number> {
  let total = 0;
  while (true) {
    const products = await this.page.locator('.card-title').count();
    total += products;
    const nextButton = this.page.locator('button', { hasText: 'Next' });
    if (await nextButton.isVisible() && await nextButton.isEnabled()) {
      await nextButton.click();
      // Wait for products to load (adjust selector as needed)
      await this.page.waitForTimeout(500); // or use a better wait
    } else {
      break;
    }
  }
  return total;
}
}