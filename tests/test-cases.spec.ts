import { test, expect } from '../fixtures/test-extended';
import { Product } from '../fixtures/types';
import { fetchAndDisplayAllProducts } from '../fixtures/api';

let allProducts: Product[] = [];
const categories = ['phone', 'notebook', 'monitor'];

// Fetch all products before tests
test.beforeAll(async ({request}) => {
  allProducts = await fetchAndDisplayAllProducts(request, categories);
});

//reduce repetition in code by using fixtures and a beforeEach hook
test.beforeEach(async ({ homePage }) => {
  await homePage.goto();
});

test('Test signup validation', async ({ homePage, randomUser }) => {
  await homePage.signUpModal.click();

  //case 1: both fields empty
  const case1 = homePage.handleDialog('Please fill out Username and Password.');
  await homePage.registerButton.click();
  await case1;

  //case 2: only username filled
  const case2 = homePage.handleDialog('Please fill out Username and Password.');
  await homePage.userNameSignUpInput.fill(randomUser.username);
  await homePage.registerButton.click();
  await case2;

  //case 3: only password filled
  const case3 = homePage.handleDialog('Please fill out Username and Password.');
  await homePage.userNameSignUpInput.clear();
  await homePage.passwordSignUpInput.fill(randomUser.password);
  await homePage.registerButton.click();
  await case3;

  //case 4: both fields filled
  await homePage.userNameSignUpInput.clear();
  await homePage.passwordSignUpInput.clear();
  await homePage.userNameSignUpInput.fill(randomUser.username);
  await homePage.passwordSignUpInput.fill(randomUser.password);
  const case4 = homePage.handleDialog('Sign up successful.');
  await homePage.registerButton.click();
  await case4;

  //case 5: login attempt with wrong password but right username
  //security implications from being able to identify valid usernames
  await homePage.loginModal.click();
  await homePage.userNameLoginInput.fill(randomUser.username);
  await homePage.passwordLoginInput.fill('wrongpassword');
  const case5 = homePage.handleDialog('Wrong password.');
  await homePage.loginButton.click();
  await case5;
  
  //case 6: login with correct credentials
  await homePage.passwordLoginInput.clear();
  await homePage.userNameLoginInput.fill(randomUser.username);
  await homePage.passwordLoginInput.fill(randomUser.password);
  await homePage.loginButton.click();
  
  await homePage.getNavBarName().then(async (name) => {
    expect(name).toContain(randomUser.username);
    console.log(`Logged in as user: ${randomUser.username} and displayed ${name}`);
  });
});

//Dynamically generate tests for each category and verify correct number of products is displayed
test('Test filter products by category and verify correct number displayed', async ({ homePage }) => {
   for (const category of categories) {
    let categoryLink;
    let expectedCount;
    switch (category) {
      case 'phone':
        categoryLink = homePage.phoneCategoryLink;
        expectedCount = allProducts.filter(p => p.cat === 'phone').length;
        break;
      case 'notebook':
        categoryLink = homePage.laptopCategoryLink;
        expectedCount = allProducts.filter(p => p.cat === 'notebook').length;
        break;
      case 'monitor':
        categoryLink = homePage.monitorCategoryLink;
        expectedCount = allProducts.filter(p => p.cat === 'monitor').length;
        break;
    }
    await homePage.categoryLink.click();
    await categoryLink!.click();
    const totalProducts = await homePage.countAllProductsOnCategoryPage();
    expect(totalProducts).toBe(expectedCount!);
    console.log(`Category: ${category}, Expected Count: ${expectedCount}, Actual: ${totalProducts}`);
  }
});

 test('Shop for the first monitor listed and purchase with minimal details supplied', async ({ homePage, randomUser }) => {
  // Find the first monitor in the list of all products
  const firstMonitor = allProducts.find(p => p.cat === 'monitor');
  if (!firstMonitor) {
    throw new Error('No monitor product found in allProducts');
  }
  console.log(`First monitor details: ID=${firstMonitor!.id}, Title=${firstMonitor!.title}, Price=${firstMonitor!.price}`);
  // Click on the first monitor and verify details
  await homePage.monitorCategoryLink.click();
  await homePage.checkNumberOfProductsDisplayed(
    allProducts.filter(p => p.cat === 'monitor').length
  );
  console.log(`Verified number of monitors displayed.`);
  await homePage.clickDisplayedProduct(firstMonitor!.title);
  await expect(homePage.page).toHaveURL("https://demoblaze.com/prod.html?idp_="+firstMonitor!.id);
  await expect(homePage.productNameLocator).toHaveText(firstMonitor!.title);
  await expect(homePage.productPriceLocator).toHaveText(`$${firstMonitor!.price} *includes tax`);
  await expect(homePage.productDescriptionLocator).toHaveText('Product description' + firstMonitor!.desc);
  // Add to cart and verify in cart
  await homePage.page.locator('a', { hasText: 'Add to cart' }).click();
  await homePage.cartLink.click();
  await expect(homePage.page).toHaveURL("https://demoblaze.com/cart.html");
  await expect(homePage.page.locator('td', { hasText: firstMonitor!.title })).toBeVisible();
  await expect(homePage.totalPriceLocator).toHaveText(firstMonitor!.price.toString());
  //Go to place order
  await homePage.placeOrderButton.click();
  // Forget details to trigger validation
  const case1 = homePage.handleDialog('Please fill out Name and Creditcard.');
  await homePage.purchaseButton.click();
  await case1;
  // Fill in the details prompted minimal details required and complete purchase
  await homePage.orderFormNameInput.fill(randomUser.name);
  await homePage.orderFormCreditcardInput.fill(randomUser.card);
  await homePage.purchaseButton.click();
  // Verify purchase confirmation
  const confirmationText = await homePage.page.locator('.sweet-alert > h2').innerText();
  expect(confirmationText).toBe('Thank you for your purchase!');
  console.log(`Purchase confirmation: ${confirmationText}`);
 });

test('Remove an item from the cart', async ({ homePage }) => {
  // Find the first monitor in the list of all products
  await homePage.page.locator('.card-title').first().click();
  const productName = await homePage.productNameLocator.innerText();
   // Add to cart and verify in cart
  await homePage.page.locator('a', { hasText: 'Add to cart' }).click({ timeout: 10000 });
  await homePage.cartLink.click()
  await expect(homePage.page).toHaveURL("https://demoblaze.com/cart.html");
  //change our mind and remove item from cart
  await homePage.page.locator('a', { hasText: 'Delete' }).click();
  //verify cart is empty
  await expect(homePage.page.locator('td', { hasText: productName })).toHaveCount(0);
  //This could be nicer for the user if we displayed a £0.00 total rather than an empty field
  await expect(homePage.totalPriceLocator).toHaveText('');
 });

//Anti Injection Test - SQL Injection Attempt (if this fails, it indicates a serious security vulnerability)
// The application should not allow login with SQL injection strings, there are more we can try!
test('User input should be sanitized', async ({ homePage }) => {
  await homePage.loginModal.click({ timeout: 10000 });
  await homePage.userNameLoginInput.fill(" OR '1'='1");
  await homePage.passwordLoginInput.fill(" OR '1'='1");
  await homePage.loginButton.click({timeout: 10000}); 
  await homePage.getNavBarName().then(async (name) => {
    console.log(`Logged in as user:${" OR '1'='1"} and displayed ${name}`);
    expect(name).not.toContain("Welcome");
  });
});

