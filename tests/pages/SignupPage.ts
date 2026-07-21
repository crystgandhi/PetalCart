import type { Locator, Page } from "@playwright/test";

export type SignupDetails = {
  name: string;
  email: string;
  password: string;
  confirmPassword?: string;
};

export class SignupPage {
  readonly page: Page;
  readonly openButton: Locator;
  readonly dialog: Locator;
  readonly form: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly submitButton: Locator;
  readonly closeButton: Locator;
  readonly switchToLoginButton: Locator;
  readonly nameError: Locator;
  readonly emailError: Locator;
  readonly passwordError: Locator;
  readonly confirmPasswordError: Locator;
  readonly openSignupButton:Locator;

  constructor(page: Page) {
    this.page = page;
    this.openButton = page.getByTestId("open-signup");
    this.dialog = page.getByTestId("signup-dialog");
    this.form = page.getByTestId("signup-form");
    this.nameInput = page.locator('#signup-name');
    this.emailInput = page.locator('#signup-email');
    this.passwordInput = page.locator('#signup-password');
    this.confirmPasswordInput = page.locator('#signup-confirm-password');
    this.openSignupButton = page.getByTestId('open-signup');
    this.submitButton = page.getByTestId('signup-submit');
    this.closeButton = page.getByLabel("Close sign up form");
    this.switchToLoginButton = page.getByTestId("switch-to-login");
    this.nameError = page.getByTestId("signup-name-error");
    this.emailError = page.getByTestId("signup-email-error");
    this.passwordError = page.getByTestId("signup-password-error");
    this.confirmPasswordError = page.getByTestId("signup-confirm-password-error");
  }

  async open() {
    await this.openButton.click();
  }

  async fill(details: SignupDetails) {
    await this.nameInput.fill(details.name);
    await this.emailInput.fill(details.email);
    await this.passwordInput.fill(details.password);
    await this.confirmPasswordInput.fill(details.confirmPassword ?? details.password);
  }

  async submit() {
    await this.submitButton.click();
  }

  async signUp(details: SignupDetails) {
  await this.openSignupButton.click();
  await this.nameInput.waitFor({ state: 'visible' });
  await this.fill(details);
  await this.submit();
}
}
