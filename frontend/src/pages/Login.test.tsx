/** @vitest-environment jsdom */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Login } from "./Login";
import { AuthProvider } from "../auth/AuthContext";
import { fetchCurrentUser, login } from "../api/auth";
import { ApiRequestError } from "../api/client";

vi.mock("../api/auth", () => ({
  fetchCurrentUser: vi.fn(),
  login: vi.fn(),
  logout: vi.fn(),
}));

const mockedFetchCurrentUser = vi.mocked(fetchCurrentUser);
const mockedLogin = vi.mocked(login);

const LOCK_MESSAGE = "Too many failed login attempts. Try again later.";
const TEST_EMAIL = "customer1@campusbites.test";

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={["/login"]}>
      <AuthProvider>
        <Login />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe("Login screen throttling message (AC-143)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedFetchCurrentUser.mockRejectedValue(new ApiRequestError(401, "UNAUTHENTICATED", "Sign in."));
  });

  afterEach(() => {
    cleanup();
  });

  it("TEST-143: a 429 shows the API message, keeps the email and re-enables the button", async () => {
    mockedLogin.mockRejectedValue(new ApiRequestError(429, "TOO_MANY_ATTEMPTS", LOCK_MESSAGE));

    renderLogin();

    const emailInput = (await screen.findByLabelText("Email")) as HTMLInputElement;
    const passwordInput = screen.getByLabelText("Password") as HTMLInputElement;
    fireEvent.change(emailInput, { target: { value: TEST_EMAIL } });
    fireEvent.change(passwordInput, { target: { value: "some-password" } });

    fireEvent.click(screen.getByRole("button", { name: "Log in" }));

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain(LOCK_MESSAGE);
    expect(mockedLogin).toHaveBeenCalledTimes(1);

    expect((screen.getByLabelText("Email") as HTMLInputElement).value).toBe(TEST_EMAIL);
    await waitFor(() => {
      const button = screen.getByRole("button", { name: "Log in" }) as HTMLButtonElement;
      expect(button.disabled).toBe(false);
    });
    expect(screen.queryByText("Invalid email or password.")).toBeNull();
  });
});
