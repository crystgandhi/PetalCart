import type { Locator, Page } from "@playwright/test";

export type LoginCredentials = {
  email: string;
  password: string;
};

export class LoginPage {
  readonly page: Page;
  readonly openButton: Locator;
  readonly dialog: Locator;
  readonly form: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly closeButton: Locator;
  readonly switchToSignupButton: Locator;
  readonly emailError: Locator;
  readonly passwordError: Locator;

  constructor(page: Page) {
    this.page = page;
    this.openButton = page.getByTestId("open-login");
    this.dialog = page.getByTestId("login-dialog");
    this.form = page.getByTestId("login-form");
    this.emailInput = page.getByTestId("login-email");
    this.passwordInput = page.getByTestId("login-password");
    this.submitButton = page.getByTestId("login-submit");
    this.closeButton = page.getByLabel("Close login form");
    this.switchToSignupButton = page.getByTestId("switch-to-signup");
    this.emailError = page.getByTestId("login-email-error");
    this.passwordError = page.getByTestId("login-password-error");
  }

  async open() {
    await this.openButton.click();
  }

  async fill(credentials: LoginCredentials) {
    await this.emailInput.fill(credentials.email);
    await this.passwordInput.fill(credentials.password);
  }

  async submit() {
    await this.submitButton.click();
  }

  async login(credentials: LoginCredentials) {
    await this.open();
    await this.fill(credentials);
    await this.submit();
  }
}
