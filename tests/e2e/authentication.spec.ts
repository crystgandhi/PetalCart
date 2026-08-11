import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { SignupPage } from "../pages/SignupPage";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
});

test("displays account controls and opens the sign up form", async ({ page }) => {
  const signup = new SignupPage(page);
  const login = new LoginPage(page);

  await expect(login.openButton).toBeVisible();
  await expect(signup.openButton).toBeVisible();
  await signup.open();
  await expect(signup.dialog).toBeVisible();
  await expect(signup.nameInput).toBeVisible();
  await expect(signup.emailInput).toBeVisible();
  await expect(signup.passwordInput).toHaveAttribute("type", "password");
  await expect(signup.confirmPasswordInput).toHaveAttribute("type", "password");
});

test("validates required and malformed sign up details", async ({ page }) => {
  const signup = new SignupPage(page);
  await signup.open();
  await signup.submit();
  await expect(signup.nameError).toHaveText("Full name is required.");
  await expect(signup.emailError).toHaveText("Email address is required.");
  await expect(signup.passwordError).toHaveText("Password is required.");
  await expect(signup.confirmPasswordError).toHaveText("Please confirm your password.");

  await signup.fill({ name: "Test User", email: "invalid-email", password: "weak", confirmPassword: "different" });
  await signup.submit();
  await expect(signup.emailError).toHaveText("Enter a valid email address.");
  await expect(signup.passwordError).toContainText("Use 8+ characters");
  await expect(signup.confirmPasswordError).toHaveText("Passwords do not match.");
});

test("creates an account without storing a plain-text password", async ({ page }) => {
  const signup = new SignupPage(page);
  await signup.signUp({ name: "Test User", email: "Tester@Example.com", password: "Petal123" });
  await expect(page.getByTestId("toast")).toContainText("Account created successfully");
  await expect(signup.dialog).not.toBeVisible();

  const savedUser = await page.evaluate(() => JSON.parse(localStorage.getItem("petalcart-users") || "[]")[0]);
  expect(savedUser).toMatchObject({ name: "Test User", email: "tester@example.com" });
  expect(savedUser.passwordHash).toHaveLength(64);
  expect(savedUser.passwordHash).not.toBe("Petal123");
  expect(savedUser.password).toBeUndefined();
});

test("prevents duplicate email registration", async ({ page }) => {
  const signup = new SignupPage(page);
  const details = { name: "Test User", email: "duplicate@example.com", password: "Petal123" };
  await signup.signUp(details);
  await signup.signUp({ ...details, email: "DUPLICATE@example.com" });
  await expect(signup.emailError).toHaveText("An account with this email already exists.");
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("petalcart-users") || "[]").length)).toBe(1);
});

test("validates login and rejects incorrect credentials", async ({ page }) => {
  const signup = new SignupPage(page);
  const login = new LoginPage(page);
  await signup.signUp({ name: "Login User", email: "login@example.com", password: "Petal123" });

  await login.open();
  await login.submit();
  await expect(login.emailError).toHaveText("Email address is required.");
  await expect(login.passwordError).toHaveText("Password is required.");
  await login.fill({ email: "login@example.com", password: "Wrong123" });
  await login.submit();
  await expect(login.passwordError).toHaveText("Incorrect password. Please try again.");
});

test("logs in, persists the session after refresh, and logs out", async ({ page }) => {
  const signup = new SignupPage(page);
  const login = new LoginPage(page);
  await signup.signUp({ name: "Session User", email: "session@example.com", password: "Petal123" });
  await login.login({ email: "session@example.com", password: "Petal123" });
  await expect(page.getByTestId("user-greeting")).toHaveText("Hi, Session User");

  await page.reload();
  await expect(page.getByTestId("user-greeting")).toHaveText("Hi, Session User");
  await expect(login.openButton).not.toBeVisible();
  await page.getByTestId("logout").click();
  await expect(login.openButton).toBeVisible();
  await expect(signup.openButton).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("petalcart-session"))).toBeNull();
});

test("requires login for wishlist and checkout", async ({ page }) => {
  const login = new LoginPage(page);

  await page.getByTestId("view-wishlist").click();
  await expect(page.getByTestId("toast")).toContainText(
    "log in to view your wishlist",
  );
  await expect(login.dialog).toBeVisible();
  await login.closeButton.click();

  await page.getByTestId("add-coral-charm").click();
  await page.getByTestId("view-cart").click();
  await page.getByTestId("proceed-checkout").click();

  await expect(page.getByTestId("toast")).toContainText(
    "log in to continue to checkout",
  );
  await expect(login.dialog).toBeVisible();
  await expect(page.getByTestId("checkout-page")).not.toBeVisible();
});