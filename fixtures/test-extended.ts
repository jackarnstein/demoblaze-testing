import {test as base} from '@playwright/test';
import { faker } from '@faker-js/faker';
import { HomePage } from './homePage';

const createRandomUser = () => ({
  username: faker.internet.username(),
  password: faker.internet.password(),
  name: faker.person.firstName(),
  country: faker.location.country(),
  city: faker.location.city(),
  card: faker.finance.creditCardNumber(),
  month: String(faker.number.int({ min: 1, max: 12 })).padStart(2, '0'),
  year: String(faker.number.int({ min: 2025, max: 2029 })),
});

type MyFixtures = {
  homePage: HomePage;
  randomUser: { username: string; password: string; name: string; country: string; city: string; card: string; month: string; year: string};
}; 

export const test = base.extend<MyFixtures>({
  homePage: async ({ page }, use) => {
    const homePage = new HomePage(page);
    await use(homePage);
  },
  randomUser: async ({}, use) => {
    const user = createRandomUser();
    await use(user);
  },
});
export { expect } from '@playwright/test';
