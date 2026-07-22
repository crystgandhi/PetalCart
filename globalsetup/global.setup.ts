import {
  chromium,
  expect,
  type FullConfig,
} from "@playwright/test";

const AUTH_FILE = "auth.json";

const TEST_USER = {
  id: "playwright-test-user",
  name: "Petalcart",
  email: "petcart1@gmail.com",
  password: "Poiu@2020",
};

async function globalSetup(config: FullConfig) {
  console.log("Global setup started");

  const baseURL = config.projects[0]?.use?.baseURL;

  if (!baseURL || typeof baseURL !== "string") {
    throw new Error(
      "baseURL is missing in playwright.config.ts"
    );
  }

  const browser = await chromium.launch();

  const context = await browser.newContext({
    baseURL,
  });

  const page = await context.newPage();

  try {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForLoadState("networkidle");
console.log(await page.title());
console.log(page.url());

await page.screenshot({
  path: "01-homepage.png",
  fullPage: true,
});
    /*
     * Create the account inside this new Playwright context.
     * This solves the problem where an account created manually
     * is available only in the normal Chrome browser.
     */
    await page.evaluate(async (testUser) => {
      const USERS_STORAGE_KEY = "petalcart-users";
      const SESSION_STORAGE_KEY = "petalcart-session";

      // Remove any existing session before login.
      window.localStorage.removeItem(SESSION_STORAGE_KEY);

      const bytes = new TextEncoder().encode(
        testUser.password
      );

      const digest = await window.crypto.subtle.digest(
        "SHA-256",
        bytes
      );

      const passwordHash = Array.from(
        new Uint8Array(digest),
        (byte) => byte.toString(16).padStart(2, "0")
      ).join("");

      const storedValue =
        window.localStorage.getItem(USERS_STORAGE_KEY);

      const existingUsers = storedValue
        ? JSON.parse(storedValue)
        : [];

      // Remove an older copy of the same test account.
      const otherUsers = existingUsers.filter(
        (user: { email?: string }) =>
          user.email !== testUser.email.toLowerCase()
      );

      const user = {
        id: testUser.id,
        name: testUser.name,
        email: testUser.email.toLowerCase(),
        passwordHash,
        createdAt: new Date().toISOString(),
      };

      window.localStorage.setItem(
        USERS_STORAGE_KEY,
        JSON.stringify([...otherUsers, user])
      );
    }, TEST_USER);

    // Login through the actual UI.
    await page.getByTestId("open-login").click();

    await expect(
      page.getByTestId("login-dialog")
    ).toBeVisible();

    await page
      .getByTestId("login-email")
      .fill(TEST_USER.email);

    await page
      .getByTestId("login-password")
      .fill(TEST_USER.password);

    await page.getByTestId("login-submit").click();

    // Successful login proof.
    await expect(
      page.getByTestId("logout")
    ).toBeVisible({ timeout: 10_000 });
   await page.screenshot({path:'./screenshots/logout.png'})
    await expect(
      page.getByTestId("user-greeting")
    ).toContainText(TEST_USER.name);

    // Save both petalcart-users and petalcart-session.
    await context.storageState({
      path: AUTH_FILE,
    });

    console.log(`Authentication saved to ${AUTH_FILE}`);
  } catch (error) {
    await page.screenshot({
      path: "global-setup-failure.png",
      fullPage: true,
    });

    throw error;
  } finally {
    await browser.close();
  }
}

export default globalSetup;