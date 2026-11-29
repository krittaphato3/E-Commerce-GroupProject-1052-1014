/** @vitest-environment jsdom */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { cleanup, render, screen, fireEvent, within } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { Menu } from "./Menu";
import * as AuthContextModule from "../auth/AuthContext";
import { fetchMenu } from "../api/menu";
import { createOrder } from "../api/orders";
import { ApiRequestError } from "../api/client";
import type { User } from "../api/auth";

vi.mock("../api/menu", () => ({ fetchMenu: vi.fn() }));
vi.mock("../api/orders", () => ({ createOrder: vi.fn() }));

const mockedFetchMenu = vi.mocked(fetchMenu);
const mockedCreateOrder = vi.mocked(createOrder);

const CUSTOMER: User = {
  id: 1,
  email: "customer1@campusbites.test",
  displayName: "Alice Customer",
  role: "CUSTOMER",
};

const TWO_ITEMS = {
  items: [
    {
      id: 1,
      name: "Basil Pork Rice",
      description: "Spicy stir-fried minced pork with holy basil and jasmine rice",
      priceSatang: 6000,
      stockQty: 30,
      isAvailable: true,
      available: true,
      maxOrderQuantity: 5,
    },
    {
      id: 4,
      name: "Thai Iced Tea",
      description: "Traditional sweet Thai tea with milk",
      priceSatang: 3000,
      stockQty: 50,
      isAvailable: true,
      available: true,
      maxOrderQuantity: 5,
    },
  ],
};

function LocationProbe() {
  const location = useLocation();
  return <p data-testid="location">{location.pathname}</p>;
}

function renderMenu(user: User | null = CUSTOMER) {
  vi.spyOn(AuthContextModule, "useAuth").mockReturnValue({
    user,
    loading: false,
    error: null,
    login: vi.fn(),
    logout: vi.fn(),
  });

  return render(
    <MemoryRouter initialEntries={["/menu"]}>
      <Menu />
      <LocationProbe />
    </MemoryRouter>
  );
}

async function addToCart(name: string) {
  fireEvent.click(await screen.findByRole("button", { name: `Add ${name} to cart` }));
}

describe("F-02 Menu screen (AC-12, AC-13)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("TEST-13: shows the loading message while the menu request is pending", () => {
    mockedFetchMenu.mockReturnValue(new Promise(() => {}));

    renderMenu();

    expect(screen.getByText("Loading menu…")).toBeTruthy();
  });

  it("TEST-13: shows the empty state when the menu has no items", async () => {
    mockedFetchMenu.mockResolvedValue({ items: [] });

    renderMenu();

    expect(await screen.findByText("The menu is empty.")).toBeTruthy();
  });

  it("TEST-13: shows an error message with a Retry button that loads the menu again", async () => {
    mockedFetchMenu.mockRejectedValueOnce(new Error("network down"));
    mockedFetchMenu.mockResolvedValueOnce(TWO_ITEMS);

    renderMenu();

    expect(
      await screen.findByText("Could not load the menu. Please try again.")
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    const cards = await screen.findAllByText("Basil Pork Rice");
    expect(cards.length).toBeGreaterThan(0);
    expect(mockedFetchMenu).toHaveBeenCalledTimes(2);
  });

  it("TEST-12-ish (component): renders THB prices, stock hints and a disabled add button for sold-out items", async () => {
    mockedFetchMenu.mockResolvedValue({
      items: [
        TWO_ITEMS.items[0],
        {
          id: 6,
          name: "Chicken Sandwich",
          description: "Grilled chicken sandwich (sold out test)",
          priceSatang: 7000,
          stockQty: 0,
          isAvailable: true,
          available: false,
          maxOrderQuantity: 0,
        },
      ],
    });

    renderMenu();

    expect(await screen.findByText("฿60.00")).toBeTruthy();
    expect(screen.getByText("Sold out")).toBeTruthy();

    const addSoldOut = screen.getByRole("button", {
      name: "Add Chicken Sandwich to cart",
    }) as HTMLButtonElement;
    expect(addSoldOut.disabled).toBe(true);
  });

  it("TEST-30: a 409 ITEM_UNAVAILABLE keeps the cart contents and does not navigate away", async () => {
    mockedFetchMenu.mockResolvedValue(TWO_ITEMS);
    mockedCreateOrder.mockRejectedValue(
      new ApiRequestError(409, "ITEM_UNAVAILABLE", "Chicken Sandwich is sold out.", {
        menuItemId: 6,
        requested: 1,
        available: 0,
      })
    );

    renderMenu();

    await addToCart("Basil Pork Rice");
    await addToCart("Thai Iced Tea");

    const cartBefore = screen.getByRole("region", { name: "Cart" });
    expect(within(cartBefore).getAllByRole("listitem")).toHaveLength(2);
    expect(within(cartBefore).getByText("Basil Pork Rice")).toBeTruthy();
    expect(within(cartBefore).getByText("Thai Iced Tea")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Place order" }));

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("Chicken Sandwich is sold out.");

    const cartAfter = screen.getByRole("region", { name: "Cart" });
    expect(within(cartAfter).getAllByRole("listitem")).toHaveLength(2);
    expect(within(cartAfter).getByText("Basil Pork Rice")).toBeTruthy();
    expect(within(cartAfter).getByText("Thai Iced Tea")).toBeTruthy();
    expect(screen.getByTestId("location").textContent).toBe("/menu");
    expect(mockedCreateOrder).toHaveBeenCalledTimes(1);
  });

  it("FND-02: refreshes menu availability in place on 409 ITEM_UNAVAILABLE without clearing cart or pickupNote", async () => {
    const mangoInStock = {
      id: 5,
      name: "Mango Sticky Rice",
      description: "Sweet mango with sticky rice",
      priceSatang: 8000,
      stockQty: 1,
      isAvailable: true,
      available: true,
      maxOrderQuantity: 1,
    };
    const mangoSoldOut = {
      ...mangoInStock,
      stockQty: 0,
      available: false,
      maxOrderQuantity: 0,
    };

    mockedFetchMenu
      .mockResolvedValueOnce({ items: [TWO_ITEMS.items[0], mangoInStock] })
      .mockResolvedValueOnce({ items: [TWO_ITEMS.items[0], mangoSoldOut] });
    mockedCreateOrder.mockRejectedValueOnce(
      new ApiRequestError(409, "ITEM_UNAVAILABLE", "Mango Sticky Rice is sold out.", {
        menuItemId: 5,
        requested: 1,
        available: 0,
      })
    );

    renderMenu();

    await addToCart("Basil Pork Rice");
    await addToCart("Mango Sticky Rice");
    fireEvent.change(screen.getByLabelText("Pickup note"), {
      target: { value: "Less spicy" },
    });

    const mangoCardBefore = (await screen.findAllByText("Mango Sticky Rice"))
      .map((el) => el.closest("article"))
      .find((el): el is HTMLElement => el !== null)!;
    expect(within(mangoCardBefore).getByText("1 left")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Place order" }));

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("Mango Sticky Rice is sold out.");

    const cartAfter = screen.getByRole("region", { name: "Cart" });
    expect(within(cartAfter).getAllByRole("listitem")).toHaveLength(2);
    expect(within(cartAfter).getByText("Basil Pork Rice")).toBeTruthy();
    expect(within(cartAfter).getByText("Mango Sticky Rice")).toBeTruthy();
    expect((screen.getByLabelText("Pickup note") as HTMLInputElement).value).toBe("Less spicy");
    expect(screen.getByTestId("location").textContent).toBe("/menu");

    const mangoCardAfter = screen
      .getAllByText("Mango Sticky Rice")
      .map((el) => el.closest("article"))
      .find((el): el is HTMLElement => el !== null)!;
    expect(within(mangoCardAfter).getByText("Sold out")).toBeTruthy();
    expect(within(mangoCardAfter).queryByText("1 left")).toBeNull();
    const addMangoAfter = within(mangoCardAfter).getByRole("button", {
      name: "Add Mango Sticky Rice to cart",
    }) as HTMLButtonElement;
    expect(addMangoAfter.disabled).toBe(true);
    expect(mockedFetchMenu).toHaveBeenCalledTimes(2);
  });

  it("TEST-30 (supporting): an anonymous visitor sees a login link instead of the place-order button", async () => {
    mockedFetchMenu.mockResolvedValue(TWO_ITEMS);

    renderMenu(null);

    expect(await screen.findByRole("link", { name: "Log in to order" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Place order" })).toBeNull();
  });

  it("Follow-up 5: caps the card stepper, Add button, and cart quantity at maxOrderQuantity when stock is low (CR-01, AC-155)", async () => {
    mockedFetchMenu.mockResolvedValue({
      items: [
        {
          id: 5,
          name: "Mango Sticky Rice",
          description: "Sweet mango with sticky rice",
          priceSatang: 8000,
          stockQty: 2,
          isAvailable: true,
          available: true,
          maxOrderQuantity: 1,
        },
      ],
    });

    renderMenu();

    const card = (await screen.findByText("Mango Sticky Rice")).closest("article")!;
    const increaseBtn = within(card).getByRole("button", {
      name: "Increase menu quantity for Mango Sticky Rice",
    }) as HTMLButtonElement;

    // At maxOrderQuantity 1 the card stays at 1 and + is disabled at once
    expect(within(card).getByText("1")).toBeTruthy();
    expect(increaseBtn.disabled).toBe(true);
    fireEvent.click(increaseBtn);
    expect(within(card).getByText("1")).toBeTruthy();
    expect(increaseBtn.disabled).toBe(true);

    // Add puts 1 in the cart
    fireEvent.click(within(card).getByRole("button", { name: "Add Mango Sticky Rice to cart" }));

    const cart = screen.getByRole("region", { name: "Cart" });
    expect(within(cart).getByText("1")).toBeTruthy();
    const cartIncreaseBtn = within(cart).getByRole("button", {
      name: "Increase quantity in cart for Mango Sticky Rice",
    }) as HTMLButtonElement;
    expect(cartIncreaseBtn.disabled).toBe(true);
  });

  it("Follow-up 5 (stockQty 0 edge case): sold-out item disables card stepper, + button, and Add button", async () => {
    mockedFetchMenu.mockResolvedValue({
      items: [
        {
          id: 6,
          name: "Chicken Sandwich",
          description: "Sold out sandwich",
          priceSatang: 7000,
          stockQty: 0,
          isAvailable: true,
          available: false,
          maxOrderQuantity: 0,
        },
      ],
    });

    renderMenu();

    const card = (await screen.findByText("Chicken Sandwich")).closest("article")!;
    expect(within(card).getByText("Sold out")).toBeTruthy();

    const decBtn = within(card).getByRole("button", {
      name: "Decrease menu quantity for Chicken Sandwich",
    }) as HTMLButtonElement;
    const incBtn = within(card).getByRole("button", {
      name: "Increase menu quantity for Chicken Sandwich",
    }) as HTMLButtonElement;
    const addBtn = within(card).getByRole("button", {
      name: "Add Chicken Sandwich to cart",
    }) as HTMLButtonElement;

    expect(decBtn.disabled).toBe(true);
    expect(incBtn.disabled).toBe(true);
    expect(addBtn.disabled).toBe(true);
  });

  it("Follow-up 5 (stockQty 1 edge case): card stepper + is disabled at 1, cart line capped at 1, cart + disabled", async () => {
    mockedFetchMenu.mockResolvedValue({
      items: [
        {
          id: 7,
          name: "Single Item",
          description: "Only one in stock",
          priceSatang: 5000,
          stockQty: 1,
          isAvailable: true,
          available: true,
          maxOrderQuantity: 1,
        },
      ],
    });

    renderMenu();

    const card = (await screen.findByText("Single Item")).closest("article")!;
    const decBtn = within(card).getByRole("button", {
      name: "Decrease menu quantity for Single Item",
    }) as HTMLButtonElement;
    const incBtn = within(card).getByRole("button", {
      name: "Increase menu quantity for Single Item",
    }) as HTMLButtonElement;
    const addBtn = within(card).getByRole("button", {
      name: "Add Single Item to cart",
    }) as HTMLButtonElement;

    // Quantity starts at 1; with stockQty = 1, + is disabled immediately
    expect(within(card).getByText("1")).toBeTruthy();
    expect(decBtn.disabled).toBe(true);
    expect(incBtn.disabled).toBe(true);
    expect(addBtn.disabled).toBe(false);

    // Add 1 to cart
    fireEvent.click(addBtn);

    const cart = screen.getByRole("region", { name: "Cart" });
    const cartIncBtn = within(cart).getByRole("button", {
      name: "Increase quantity in cart for Single Item",
    }) as HTMLButtonElement;
    expect(cartIncBtn.disabled).toBe(true);

    // Clicking Add on the card again does not exceed stockQty 1
    fireEvent.click(addBtn);
    expect(within(cart).getByText("1")).toBeTruthy();
    expect(cartIncBtn.disabled).toBe(true);
  });
});

describe("CR-01 Menu screen quantity cap (AC-155, AC-159)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  function capItem(id: number, name: string, stockQty: number, maxOrderQuantity: number) {
    return {
      id,
      name,
      description: `${name} description`,
      priceSatang: 5000,
      stockQty,
      isAvailable: true,
      available: stockQty > 0,
      maxOrderQuantity,
    };
  }

  async function cardFor(name: string) {
    const add = await screen.findByRole("button", { name: `Add ${name} to cart` });
    const card = add.closest("article")!;
    const button = (label: string) =>
      within(card).getByRole("button", { name: label }) as HTMLButtonElement;
    const plus = button(`Increase menu quantity for ${name}`);
    return {
      add: add as HTMLButtonElement,
      plus,
      minus: button(`Decrease menu quantity for ${name}`),
      selected: () => plus.previousElementSibling?.textContent,
    };
  }

  function cartLine(name: string) {
    const cart = screen.getByRole("region", { name: "Cart" });
    const plus = within(cart).getByRole("button", {
      name: `Increase quantity in cart for ${name}`,
    }) as HTMLButtonElement;
    return { plus, quantity: () => plus.previousElementSibling?.textContent };
  }

  function press(button: HTMLElement, times: number) {
    for (let count = 0; count < times; count += 1) fireEvent.click(button);
  }

  it.each([
    [12, 5],
    [8, 4],
    [4, 2],
    [3, 1],
    // The last row proves that the value comes from the response, not from the stock.
    [30, 3],
  ])(
    "TEST-155: at stock %i with maxOrderQuantity %i the card and cart never pass the maximum",
    async (stockQty, max) => {
      mockedFetchMenu.mockResolvedValue({ items: [capItem(1, "Capped Item", stockQty, max)] });
      renderMenu();
      const card = await cardFor("Capped Item");

      press(card.plus, 11);
      expect(card.selected()).toBe(String(max));
      expect(card.plus.disabled).toBe(true);

      press(card.add, 2);
      const line = cartLine("Capped Item");
      expect(line.quantity()).toBe(String(max));
      expect(line.plus.disabled).toBe(true);

      press(line.plus, 3);
      expect(line.quantity()).toBe(String(max));
    }
  );

  it("TEST-155: an item with maxOrderQuantity 0 cannot be added", async () => {
    mockedFetchMenu.mockResolvedValue({ items: [capItem(1, "Empty Item", 0, 0)] });
    renderMenu();
    const card = await cardFor("Empty Item");

    expect(card.plus.disabled).toBe(true);
    expect(card.add.disabled).toBe(true);
  });

  it("TEST-155: a menu reload lowers the card's selected quantity to the new maximum", async () => {
    const other = capItem(2, "Other Item", 30, 5);
    const refusal = new ApiRequestError(409, "ITEM_UNAVAILABLE", "Other Item is sold out.", {
      menuItemId: 2,
      requested: 1,
      available: 0,
    });
    mockedFetchMenu
      .mockResolvedValueOnce({ items: [capItem(1, "Capped Item", 12, 5), other] })
      .mockResolvedValueOnce({ items: [capItem(1, "Capped Item", 4, 2), other] })
      .mockResolvedValueOnce({ items: [capItem(1, "Capped Item", 12, 5), other] });
    mockedCreateOrder.mockRejectedValue(refusal);
    renderMenu();

    press((await cardFor("Capped Item")).plus, 4);
    expect((await cardFor("Capped Item")).selected()).toBe("5");
    await addToCart("Other Item");

    fireEvent.click(screen.getByRole("button", { name: "Place order" }));
    await screen.findByText("4 left");

    const lowered = await cardFor("Capped Item");
    expect(lowered.selected()).toBe("2");
    expect(lowered.plus.disabled).toBe(true);
    expect(lowered.minus.disabled).toBe(false);

    // The selection itself was lowered: a later, higher maximum does not restore 5.
    fireEvent.click(screen.getByRole("button", { name: "Place order" }));
    await vi.waitFor(() => expect(screen.queryByText("4 left")).toBeNull());
    expect((await cardFor("Capped Item")).selected()).toBe("2");
  });

  it("TEST-155: a cart line missing from the reloaded menu falls back to a maximum of 5", async () => {
    const other = capItem(2, "Other Item", 30, 5);
    mockedFetchMenu
      .mockResolvedValueOnce({ items: [capItem(1, "Capped Item", 30, 5), other] })
      .mockResolvedValueOnce({ items: [other] });
    mockedCreateOrder.mockRejectedValue(
      new ApiRequestError(409, "ITEM_UNAVAILABLE", "Capped Item is not available.", {
        menuItemId: 1,
        requested: 4,
        available: 0,
      })
    );
    renderMenu();

    press((await cardFor("Capped Item")).plus, 3);
    await addToCart("Capped Item");
    fireEvent.click(screen.getByRole("button", { name: "Place order" }));
    await screen.findByRole("alert");
    await vi.waitFor(() =>
      expect(
        screen.queryByRole("button", { name: "Add Capped Item to cart" })
      ).toBeNull()
    );

    const line = cartLine("Capped Item");
    expect(line.quantity()).toBe("4");
    press(line.plus, 4);
    expect(line.quantity()).toBe("5");
    expect(line.plus.disabled).toBe(true);
  });

  const LIMIT_MESSAGE = "You can order at most 2 of Basil Pork Rice in one order.";

  async function submitOverLimitCart() {
    mockedCreateOrder.mockRejectedValueOnce(
      new ApiRequestError(409, "QUANTITY_LIMIT_EXCEEDED", LIMIT_MESSAGE, {
        itemId: 1,
        allowedMax: 2,
      })
    );
    renderMenu();

    press((await cardFor("Basil Pork Rice")).plus, 4);
    await addToCart("Basil Pork Rice");
    await addToCart("Thai Iced Tea");
    fireEvent.change(screen.getByLabelText("Pickup note"), { target: { value: "Less spicy" } });
    expect(cartLine("Basil Pork Rice").quantity()).toBe("5");

    fireEvent.click(screen.getByRole("button", { name: "Place order" }));
    expect((await screen.findByRole("alert")).textContent).toContain(LIMIT_MESSAGE);
    await screen.findByRole("button", { name: "Place order" });
  }

  function expectCartKept() {
    expect(cartLine("Thai Iced Tea").quantity()).toBe("1");
    expect((screen.getByLabelText("Pickup note") as HTMLInputElement).value).toBe("Less spicy");
    expect(screen.getByTestId("location").textContent).toBe("/menu");
    expect(mockedFetchMenu).toHaveBeenCalledTimes(2);
  }

  const basil = capItem(1, "Basil Pork Rice", 30, 5);
  const tea = capItem(4, "Thai Iced Tea", 50, 5);

  it("TEST-159: 409 QUANTITY_LIMIT_EXCEEDED lowers only the named cart line to allowedMax", async () => {
    mockedFetchMenu
      .mockResolvedValueOnce({ items: [basil, tea] })
      .mockResolvedValueOnce({ items: [capItem(1, "Basil Pork Rice", 4, 2), tea] });

    await submitOverLimitCart();

    await vi.waitFor(() => expect(cartLine("Basil Pork Rice").quantity()).toBe("2"));
    await screen.findByText("4 left");
    expect(cartLine("Basil Pork Rice").plus.disabled).toBe(true);
    expectCartKept();
  });

  it("TEST-159: the named cart line is lowered even when the menu reload fails", async () => {
    mockedFetchMenu
      .mockResolvedValueOnce({ items: [basil, tea] })
      .mockRejectedValueOnce(new Error("network down"));

    await submitOverLimitCart();

    await vi.waitFor(() => expect(cartLine("Basil Pork Rice").quantity()).toBe("2"));
    expectCartKept();
  });
});
