"use client";


import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import AdvancedLabNav from "./components/AdvancedLabNav";
import ScenarioGrid from "./components/ScenarioGrid";
import { recognizeIntent } from "@/src/chatbot/intentRecognizer";
import { extractEntities } from "@/src/chatbot/entityExtractor";
import { getContext, updateContext } from "@/src/chatbot/contextMemory";

type Order = {
  id: string;
  customer: string;
  bouquet: string;
  total: number;
  status: string;
};
type CartItem = {
  id: string;
  name: string;
  price: number;
  icon: string;
  qty: number;
};
type SignupErrors = Partial<
  Record<"name" | "email" | "password" | "confirmPassword", string>
>;
type LoginErrors = Partial<Record<"email" | "password", string>>;
type StoredUser = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
};
type SessionUser = Pick<StoredUser, "id" | "name" | "email">;

const USERS_STORAGE_KEY = "petalcart-users";
const SESSION_STORAGE_KEY = "petalcart-session";

const readStoredUsers = (): StoredUser[] => {
  try {
    const value = window.localStorage.getItem(USERS_STORAGE_KEY);
    return value ? (JSON.parse(value) as StoredUser[]) : [];
  } catch {
    return [];
  }
};

const hashPassword = async (password: string) => {
  const bytes = new TextEncoder().encode(password);
  const digest = await window.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
};

const readSession = (): SessionUser | null => {
  try {
    const value = window.localStorage.getItem(SESSION_STORAGE_KEY);
    return value ? (JSON.parse(value) as SessionUser) : null;
  } catch {
    return null;
  }
};

const initialOrders: Order[] = [
  {
    id: "FL-1042",
    customer: "Maya Chen",
    bouquet: "Coral Charm",
    total: 59,
    status: "Ready",
  },
  {
    id: "FL-1041",
    customer: "Noah Williams",
    bouquet: "Garden Glow",
    total: 72,
    status: "Processing",
  },
  {
    id: "FL-1040",
    customer: "Ava Patel",
    bouquet: "Ivory Meadow",
    total: 48,
    status: "Delivered",
  },
  {
    id: "FL-1039",
    customer: "Liam Davis",
    bouquet: "Rose Reverie",
    total: 86,
    status: "Ready",
  },
];

const flowers = [
  {
    id: "coral-charm",
    name: "Coral Charm",
    type: "Roses",
    price: 59,
    icon: "🌹",
    color: "coral",
    stock: "In stock",
    image: "/products/coral-charm.webp",
    imageAlt:
      "Coral-peach roses, ranunculus, and blush lisianthus in a glass vase",
  },
  {
    id: "ivory-meadow",
    name: "Ivory Meadow",
    type: "Mixed",
    price: 48,
    icon: "🤍",
    color: "ivory",
    stock: "In stock",
  },
  {
    id: "peony-cloud",
    name: "Peony Cloud",
    type: "Peonies",
    price: 64,
    icon: "🌸",
    color: "blush",
    stock: "Only 4 left",
  },
  {
    id: "sunlit-day",
    name: "Sunlit Day",
    type: "Sunflowers",
    price: 45,
    icon: "🌻",
    color: "gold",
    stock: "In stock",
  },
  {
    id: "lavender-dream",
    name: "Lavender Dream",
    type: "Lavender",
    price: 52,
    icon: "🪻",
    color: "lavender",
    stock: "In stock",
    image: "/products/lavender-dream.webp",
    imageAlt:
      "Purple lavender, lilac stock, and violet lisianthus in a glass vase",
  },
  {
    id: "tulip-morning",
    name: "Tulip Morning",
    type: "Tulips",
    price: 42,
    icon: "🌷",
    color: "pink",
    stock: "Only 2 left",
  },
  {
    id: "orchid-elegance",
    name: "Orchid Elegance",
    type: "Orchids",
    price: 78,
    icon: "🌺",
    color: "orchid",
    stock: "In stock",
  },
  {
    id: "lily-serenity",
    name: "Lily Serenity",
    type: "Lilies",
    price: 56,
    icon: "⚜",
    color: "sage",
    stock: "In stock",
    image: "/products/lily-serenity.webp",
    imageAlt:
      "Open white lilies, lily buds, cream roses, and green foliage in a glass vase",
  },
  {
    id: "rose-reverie",
    name: "Rose Reverie",
    type: "Roses",
    price: 86,
    icon: "🌹",
    color: "red",
    stock: "Only 3 left",
    image: "/products/rose-reverie.webp",
    imageAlt:
      "Deep crimson and burgundy roses with dark green foliage in a glass vase",
  },
  {
    id: "daisy-delight",
    name: "Daisy Delight",
    type: "Daisies",
    price: 38,
    icon: "🌼",
    color: "yellow",
    stock: "In stock",
  },
  {
    id: "wildflower-notes",
    name: "Wildflower Notes",
    type: "Mixed",
    price: 49,
    icon: "💐",
    color: "wild",
    stock: "In stock",
  },
  {
    id: "garden-glow",
    name: "Garden Glow",
    type: "Mixed",
    price: 72,
    icon: "🏵",
    color: "green",
    stock: "In stock",
    image: "/products/garden-glow.webp",
    imageAlt:
      "Golden ranunculus, peach dahlias, cream daisies, and garden greenery in a glass vase",
  },
];

function ShadowFlower() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!host.current || host.current.shadowRoot) return;
    const root = host.current.attachShadow({ mode: "open" });
    root.innerHTML = `<style>:host{display:block}.secret{display:flex;align-items:center;gap:12px;padding:16px;border:1px dashed #739177;border-radius:12px;background:#eef4ea;color:#123b2a;font:600 14px Arial}.bloom{font-size:30px}</style><div class="secret" data-testid="shadow-discount"><span class="bloom">🌺</span><span>Shadow-only code: <strong>BLOOM20</strong></span></div>`;
  }, []);
  return <div ref={host} id="flower-shadow-host" data-testid="shadow-host" />;
}

export default function Home() {
  const [delivery, setDelivery] = useState("standard");
  const [file, setFile] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [orders, setOrders] = useState(initialOrders);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState([
    "Hi! I’m Flora. Ask about bouquets, delivery, returns, or discounts.",
  ]);
  const [chatText, setChatText] = useState("");
  const [lastIntent, setLastIntent] = useState("");
  const [lastConfidence, setLastConfidence] = useState(0);
  const [toast, setToast] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [flowerType, setFlowerType] = useState("All");
  const [selectedProduct, setSelectedProduct] = useState<
    (typeof flowers)[number] | null
  >(null);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [bugScenario, setBugScenario] = useState("cart-total");
  const [bugTriggered, setBugTriggered] = useState(false);
  const [bugTitle, setBugTitle] = useState("");
  const [bugSeverity, setBugSeverity] = useState("Major");
  const [bugExpected, setBugExpected] = useState("");
  const [bugActual, setBugActual] = useState("");
  const [bugSteps, setBugSteps] = useState("");
  const [visualVariant, setVisualVariant] = useState("spacing");
  const [visualCompared, setVisualCompared] = useState(false);
  const [visualOverlay, setVisualOverlay] = useState(false);
  const [chatbotCase, setChatbotCase] = useState("delivery");
  const [chatbotFailure, setChatbotFailure] = useState(false);
  const [chatbotRan, setChatbotRan] = useState(false);
  const [chatbotLastRun, setChatbotLastRun] = useState("");
  const [chatbotRunCount, setChatbotRunCount] = useState(0);
  const [chatbotExecutionTime, setChatbotExecutionTime] = useState(0);
  const [chatbotHistory, setChatbotHistory] = useState<string[]>([]);
  const [apiMode, setApiMode] = useState("success");
  const [apiStatus, setApiStatus] = useState("idle");
  const [apiElapsed, setApiElapsed] = useState(0);
  const [a11yMode, setA11yMode] = useState("none");
  const [a11yRan, setA11yRan] = useState(false);
  const [signupOpen, setSignupOpen] = useState(false);
  const [signupErrors, setSignupErrors] = useState<SignupErrors>({});
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginErrors, setLoginErrors] = useState<LoginErrors>({});
  const [currentUser, setCurrentUser] = useState<SessionUser | null>(null);
  const apiTimer = useRef<ReturnType<typeof window.setTimeout> | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  };
  const cancelApiTimer = () => {
    if (apiTimer.current !== null) {
      window.clearTimeout(apiTimer.current);
      apiTimer.current = null;
    }
  };
  useEffect(() => () => cancelApiTimer(), []);
  useEffect(() => {
    if (apiStatus === "idle") cancelApiTimer();
  }, [apiStatus]);
  useEffect(() => {
    setCurrentUser(readSession());
  }, []);
  useEffect(() => {
    if (checkoutOpen && !currentUser) {
      setCheckoutOpen(false);
      setCartOpen(false);
      setLoginErrors({});
      setLoginOpen(true);
      showToast("Please log in to continue to checkout");
    }
  }, [checkoutOpen, currentUser]);
  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const cartSubtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.qty,
    0,
  );
  const addToCart = (item: Omit<CartItem, "qty">) => {
    setCartItems((items) => {
      const found = items.find((i) => i.id === item.id);
      return found
        ? items.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i))
        : [...items, { ...item, qty: 1 }];
    });
    showToast(`${item.name} added to cart`);
  };
  const changeQty = (id: string, change: number) =>
    setCartItems((items) =>
      items
        .map((i) => (i.id === id ? { ...i, qty: i.qty + change } : i))
        .filter((i) => i.qty > 0),
    );
  const backToProducts = () => {
    setSelectedProduct(null);
    window.setTimeout(
      () =>
        document
          .getElementById("catalog")
          ?.scrollIntoView({ behavior: "smooth" }),
      0,
    );
  };
  const openSearch = () => {
    setSelectedProduct(null);
    window.setTimeout(() => {
      document
        .getElementById("catalog")
        ?.scrollIntoView({ behavior: "smooth" });
      (
        document.querySelector(
          '[data-testid="product-search"]',
        ) as HTMLInputElement | null
      )?.focus();
    }, 0);
  };
  const requestLogin = (message: string) => {
    setLoginErrors({});
    setLoginOpen(true);
    showToast(message);
  };
  const openWishlist = () => {
    if (!currentUser) {
      requestLogin("Please log in to view your wishlist");
      return;
    }
    setWishlistOpen(true);
  };
  const openWishlistCartLab = () => {
    setSelectedProduct(null);
    window.setTimeout(
      () =>
        document
          .getElementById("catalog")
          ?.scrollIntoView({ behavior: "smooth" }),
      0,
    );
    showToast(
      "Select a green heart or add a flower, then open Wishlist or Cart",
    );
  };
  const openCheckoutWizard = () => {
    if (!currentUser) {
      requestLogin("Please log in to continue to checkout");
      return;
    }
    if (cartItems.length === 0)
      setCartItems([
        {
          id: flowers[0].id,
          name: flowers[0].name,
          price: flowers[0].price,
          icon: flowers[0].icon,
          qty: 1,
        },
      ]);
    setCartOpen(false);
    setCheckoutOpen(true);
    setOrderPlaced(false);
    showToast("Sample bouquet added for checkout practice");
  };
  //const runApiSimulation = () => { cancelApiTimer(); setApiStatus("loading"); setApiElapsed(0); const mode=apiMode; const delay=mode==="delayed"?2200:650; apiTimer.current=window.setTimeout(()=>{setApiStatus(mode==="delayed"?"success":mode);setApiElapsed(delay);apiTimer.current=null;},delay); };
  const runApiSimulation = () => {
    cancelApiTimer();
    setApiStatus("loading");
    setApiElapsed(0);
    const mode = apiMode;
    const delay = mode === "delayed" ? 2200 : 650;
    apiTimer.current = setTimeout(() => {
      setApiStatus(mode === "delayed" ? "success" : mode);
      setApiElapsed(delay);
      apiTimer.current = null;
    }, delay);
  };
  const toggleWishlist = (id: string, name: string) => {
    if (!currentUser) {
      requestLogin("Please log in to save flowers to your wishlist");
      return;
    }
    const removing = wishlist.includes(id);
    setWishlist((items) =>
      removing ? items.filter((x) => x !== id) : [...items, id],
    );
    showToast(
      removing ? `${name} removed from wishlist` : `${name} saved to wishlist`,
    );
  };
  const applyPromo = () => {
    const valid = promoCode.trim().toUpperCase() === "BLOOM20";
    setPromoApplied(valid);
    showToast(valid ? "BLOOM20 applied — 20% off" : "Promo code is not valid");
  };
  const triggerBug = () => {
    const reports: Record<
      string,
      { title: string; expected: string; actual: string; steps: string }
    > = {
      "cart-total": {
        title: "Cart subtotal does not update after increasing quantity",
        expected:
          "The cart subtotal should change from $59.00 to $118.00 when the quantity is increased from 1 to 2.",
        actual: "The quantity changes to 2, but the subtotal remains $59.00.",
        steps:
          "1. Open Shop Flowers\n2. Add Coral Charm to the cart\n3. Open View Cart\n4. Increase the quantity from 1 to 2\n5. Observe the subtotal",
      },
      "promo-code": {
        title: "Valid BLOOM20 promo code does not reduce checkout total",
        expected: "Applying BLOOM20 should reduce the order total by 20%.",
        actual:
          "A success message appears, but the checkout total remains unchanged.",
        steps:
          "1. Add any flower to the cart\n2. Proceed to checkout\n3. Enter BLOOM20 in the promo field\n4. Select Apply\n5. Observe the final total",
      },
      "wishlist-loss": {
        title: "Wishlist selection disappears after viewing product details",
        expected:
          "The selected flower should remain saved in the wishlist after navigating to and from product details.",
        actual:
          "The green wishlist heart becomes unselected after returning to the product list.",
        steps:
          "1. Select the heart on Peony Cloud\n2. Verify the heart turns green\n3. Select View details\n4. Select Back to Product List\n5. Observe the wishlist heart",
      },
    };
    const r = reports[bugScenario];
    setBugTriggered(true);
    setBugTitle(r.title);
    setBugExpected(r.expected);
    setBugActual(r.actual);
    setBugSteps(r.steps);
    showToast("Bug reproduced — now document your findings");
  };
  const reset = () => {
    setDelivery("standard");
    setFile("");
    setSortAsc(true);
    setOrders(initialOrders);
    setSelectedOrder(null);
    setCartItems([]);
    setCartOpen(false);
    setWishlist([]);
    setWishlistOpen(false);
    setCheckoutOpen(false);
    setPromoCode("");
    setPromoApplied(false);
    setOrderPlaced(false);
    setProductSearch("");
    setFlowerType("All");
    setSelectedProduct(null);
    setVisualVariant("spacing");
    setVisualCompared(false);
    setVisualOverlay(false);
    setChatbotCase("delivery");
    setChatbotFailure(false);
    setChatbotRan(false);
    setApiMode("success");
    setApiStatus("idle");
    setApiElapsed(0);
    setA11yMode("none");
    setA11yRan(false);
    setMessages([
      "Hi! I’m Flora. Ask about bouquets, delivery, returns, or discounts.",
    ]);
    showToast("Sandbox reset successfully");
  };
  const sortOrders = () => {
    const next = !sortAsc;
    setSortAsc(next);
    setOrders(
      [...orders].sort((a, b) =>
        next ? a.total - b.total : b.total - a.total,
      ),
    );
  };
  const download = () => {
    const csv =
      "Order,Customer,Bouquet,Total,Status\n" +
      orders
        .map((o) => `${o.id},${o.customer},${o.bouquet},${o.total},${o.status}`)
        .join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "petalcart-orders.csv";
    a.click();
    URL.revokeObjectURL(a.href);
    showToast("Order report downloaded");
  };

  const submitSignup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    const confirmPassword = String(form.get("confirmPassword") || "");
    const errors: SignupErrors = {};
    if (!name) {
      errors.name = "Full name is required.";
    } else if (name.length < 2) {
      errors.name = "Enter at least 2 characters.";
    }
    if (!email) {
      errors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Enter a valid email address.";
    }
    if (!password) {
      errors.password = "Password is required.";
    } else if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      errors.password =
        "Use 8+ characters with uppercase, lowercase, and a number.";
    }
    if (!confirmPassword) {
      errors.confirmPassword = "Please confirm your password.";
    } else if (password !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }
    const normalizedEmail = email.toLowerCase();
    const users = readStoredUsers();
    if (!errors.email && users.some((user) => user.email === normalizedEmail)) {
      errors.email = "An account with this email already exists.";
    }
    setSignupErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }
    const user: StoredUser = {
      id: window.crypto.randomUUID(),
      name,
      email: normalizedEmail,
      passwordHash: await hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    window.localStorage.setItem(
      USERS_STORAGE_KEY,
      JSON.stringify([...users, user]),
    );
    formElement.reset();
    setSignupOpen(false);
    showToast("Account created successfully — you can now log in");
  };

  const submitLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "")
      .trim()
      .toLowerCase();
    const password = String(form.get("password") || "");
    const errors: LoginErrors = {};
    if (!email) errors.email = "Email address is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      errors.email = "Enter a valid email address.";
    if (!password) errors.password = "Password is required.";
    if (Object.keys(errors).length > 0) {
      setLoginErrors(errors);
      return;
    }
    const user = readStoredUsers().find((account) => account.email === email);
    if (!user) {
      setLoginErrors({ email: "No account was found for this email." });
      return;
    }
    const passwordHash = await hashPassword(password);
    if (passwordHash !== user.passwordHash) {
      setLoginErrors({ password: "Incorrect password. Please try again." });
      return;
    }
    const sessionUser: SessionUser = {
      id: user.id,
      name: user.name,
      email: user.email,
    };
    window.localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify(sessionUser),
    );
    setCurrentUser(sessionUser);
    setLoginErrors({});
    setLoginOpen(false);
    showToast(`Welcome back, ${user.name}!`);
  };
  const logout = () => {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    setCurrentUser(null);
    showToast("You have logged out successfully");
  };
  const sendChat = () => {
    const q = chatText.trim();
    if (!q) return;

    const { intents, confidence } = recognizeIntent(q);
    const entities = extractEntities(q);
    const context = getContext();

    if (
      /(when|arrive|arrival|ship|shipping|delivered|delivery|status)/i.test(q)
    ) {
      if (!context.lastOrderId) {
        setMessages((m) => [
          ...m,
          q,
          "Please provide your order ID (e.g., FL-2072) so I can check its status.",
        ]);
        setChatText("");
        return;
      }

      setMessages((m) => [
        ...m,
        q,
        `Order ${context.lastOrderId} is currently being prepared and is expected to arrive within 2–3 business days.`,
      ]);

      setChatText("");
      return;
    }

    if (entities.orderId) {
      updateContext({ lastOrderId: entities.orderId });

      setMessages((m) => [
        ...m,
        q,
        `Tracking order ${entities.orderId}. Your order is currently being prepared.`,
      ]);

      setChatText("");
      return;
    }

    if (entities.promoCode) {
      setMessages((m) => [
        ...m,
        q,
        `Promo code ${entities.promoCode} applied successfully! You received 10% off your order.`,
      ]);

      setChatText("");
      return;
    }

    setLastIntent(intents.join(", ").toUpperCase());
    setLastConfidence(confidence);

    const answer =
      intents.length > 0
        ? intents.map((i) => getResponse(i)).join("\n\n")
        : "I'm sorry, I can only help with PetalCart questions such as bouquets, flower prices, order tracking, delivery, returns, and promotions.";

    setMessages((m) => [...m, q, answer]);
    setChatText("");
  };

  function getResponse(intent: string) {
    switch (intent) {
      case "delivery":
        return "We offer free standard delivery on orders over $45. If you need your flowers sooner, express delivery arrives the next day.";
      case "returns":
        return "You can return flowers within 24 hours if they arrive damaged.";
      case "promotion":
        return "Use code PETAL10 to receive 10% off your order.";
      case "order":
        return "I'd be happy to help! 🌸 To place an order, browse our flowers, add your favorites to the cart, proceed to checkout, enter your delivery details, apply a promo code if you have one, and complete your purchase.";
      case "tracking":
        return "You can track your order using your order ID. For example, enter FL-2072 to view its current delivery status.";
      case "cancellation":
        return "You can cancel your order before it has been shipped. Please provide your order ID so we can assist you.";
      default:
        return "I'm sorry, I didn't understand that. I can help with bouquets, delivery, returns, and promotions. What would you like to know?";
    }
  }

  return (
    <main>
      <AdvancedLabNav />
      <div className="announcement">
        <span>⚗</span> Welcome to PetalCart Automation Lab — a safe sandbox to
        practice, test, and perfect.
        <button onClick={reset} data-testid="reset-sandbox">
          ↻ Reset sandbox
        </button>
      </div>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="PetalCart home">
          <span className="brand-mark">⚗</span>
          <span>
            <strong>PetalCart</strong>
            <small>Automation Lab</small>
          </span>
        </a>
        <nav aria-label="Primary navigation">
          <a href="#catalog">Shop Flowers</a>
          <a href="#labs">Practice Lab</a>
          <a href="#bug-lab">Create Bug</a>
          <a href="#scenarios">Test Scenarios</a>
          <a href="#guide">Guide</a>
        </nav>
        <div className="header-controls">
          <div className="auth-actions" aria-label="Account actions">
            {currentUser ? (
              <>
                <span
                  className="user-greeting"
                  data-testid="user-greeting"
                  title={currentUser.email}
                >
                  Hi, {currentUser.name}
                </span>
                <button
                  className="login-action logout-action"
                  type="button"
                  onClick={logout}
                  data-testid="logout"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  className="login-action"
                  type="button"
                  onClick={() => {
                    setLoginErrors({});
                    setLoginOpen(true);
                  }}
                  data-testid="open-login"
                >
                  Login
                </button>
                <button
                  className="signup-action"
                  type="button"
                  onClick={() => {
                    setSignupErrors({});
                    setSignupOpen(true);
                  }}
                  data-testid="open-signup"
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
          <div className="header-actions">
            <button
              onClick={openSearch}
              aria-label="Search flowers"
              data-testid="header-search"
            >
              ⌕ <span>Search</span>
            </button>
            <button
              onClick={openWishlist}
              aria-label={`View wishlist with ${wishlist.length} items`}
              data-testid="view-wishlist"
            >
              ♥ <span>Wishlist ({wishlist.length})</span>
            </button>
            <button
              onClick={() => setCartOpen(true)}
              aria-label={`View cart with ${cartCount} items`}
              data-testid="view-cart"
            >
              🛒 <span>Cart ({cartCount})</span>
            </button>
          </div>
        </div>
      </header>
      <AdvancedLabNav />

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">Automation practice, in full bloom</p>
          <h1>
            Test every flow.
            <br />
            Grow every skill.
          </h1>
          <p className="lede">
            Practice realistic e-commerce interactions in a premium flower shop
            environment. Build confidence. Ship quality.
          </p>
          <div className="hero-buttons">
            <a className="primary" href="#labs">
              Start practicing
            </a>
            <a className="secondary" href="#scenarios">
              View test scenarios
            </a>
          </div>
          <div className="metrics">
            <span>
              ◉ <b>25+</b> test flows
            </span>
            <span>⌘ Accessible controls</span>
            <span>↻ Reset anytime</span>
          </div>
        </div>
        <div className="hero-visual">
          <div className="grid-lines" />
          <img
            src="/bouquet-production.png"
            alt="Coral, blush, and cream bouquet in a glass vase"
          />
          <article className="product-card">
            <span className="badge">Best seller</span>
            <h2>Coral Charm Bouquet</h2>
            <p>Roses, ranunculus, lisianthus & seasonal greens.</p>
            <div className="price">$59.00</div>
            <button
              onClick={() =>
                addToCart({
                  id: "coral-charm",
                  name: "Coral Charm",
                  price: 59,
                  icon: "🌹",
                })
              }
              data-testid="add-to-cart"
            >
              ＋ Add to cart
            </button>
          </article>
          </div>
      </section>

      <section className="feature-rail" aria-label="Practice features">
        <a href="#alerts">
          ♧ <span>Alerts</span>
        </a>
        <a href="#upload">
          ⇧ <span>Uploads</span>
        </a>
        <a href="#orders">
          ▦ <span>Tables</span>
        </a>
        <a href="#shadow">
          〈/〉 <span>Shadow DOM</span>
        </a>
        <button onClick={() => setChatOpen(true)}>
          ▣ <span>Chatbot</span>
        </button>
      </section>

      <section className="catalog" id="catalog">
        {selectedProduct ? (
          <div className="product-detail" data-testid="product-details">
            <button
              className="back-products"
              onClick={backToProducts}
              data-testid="back-to-products"
            >
              ← Back to Product List
            </button>
            <div className="detail-grid">
              <div
                className={`detail-art flower-art ${selectedProduct.color} ${selectedProduct.image ? "photo" : ""}`}
              >
                {selectedProduct.image ? (
                  <img
                    src={selectedProduct.image}
                    alt={selectedProduct.imageAlt}
                  />
                ) : (
                  <span aria-hidden="true">{selectedProduct.icon}</span>
                )}
                <em>Freshly arranged</em>
              </div>
              <div className="detail-copy">
                <p className="eyebrow">{selectedProduct.type} collection</p>
                <h2>{selectedProduct.name}</h2>
                <div className="detail-rating" aria-label="Rated 4.8 out of 5">
                  ★★★★★ <span>4.8 · 126 reviews</span>
                </div>
                <p className="detail-description">
                  A hand-tied arrangement prepared by our floral studio using
                  premium seasonal stems. Each bouquet is designed for lasting
                  beauty and delivered in recyclable, flower-safe packaging.
                </p>
                <ul>
                  <li>✓ Hand-arranged by expert florists</li>
                  <li>✓ Freshness guaranteed for 7 days</li>
                  <li>✓ Complimentary message card</li>
                  <li>✓ Carefully packaged for delivery</li>
                </ul>
                <div className="detail-purchase">
                  <div>
                    <span>Price</span>
                    <strong>${selectedProduct.price.toFixed(2)}</strong>
                    <small>{selectedProduct.stock}</small>
                  </div>
                  <button
                    onClick={() =>
                      addToCart({
                        id: selectedProduct.id,
                        name: selectedProduct.name,
                        price: selectedProduct.price,
                        icon: selectedProduct.icon,
                      })
                    }
                    data-testid={`detail-add-${selectedProduct.id}`}
                  >
                    ＋ Add to cart
                  </button>
                </div>
                <button className="continue-shopping" onClick={backToProducts}>
                  Continue shopping
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="catalog-heading">
              <div>
                <p className="eyebrow">The flower collection</p>
                <h2>Shop flowers</h2>
                <p>
                  Browse twelve testable products and practice search,
                  filtering, cards, prices, availability, and cart updates.
                </p>
              </div>
              <div className="catalog-controls">
                <label>
                  <span>Search products</span>
                  <input
                    type="search"
                    placeholder="Search flowers…"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    data-testid="product-search"
                  />
                </label>
                <label>
                  <span>Flower type</span>
                  <select
                    value={flowerType}
                    onChange={(e) => setFlowerType(e.target.value)}
                    data-testid="flower-type-filter"
                  >
                    <option>All</option>
                    {[...new Set(flowers.map((f) => f.type))].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
            <div className="catalog-count" role="status">
              Showing{" "}
              <b>
                {
                  flowers.filter(
                    (f) =>
                      (flowerType === "All" || f.type === flowerType) &&
                      f.name
                        .toLowerCase()
                        .includes(productSearch.toLowerCase()),
                  ).length
                }
              </b>{" "}
              flowers
            </div>
            <div className="product-grid" data-testid="product-list">
              {flowers
                .filter(
                  (f) =>
                    (flowerType === "All" || f.type === flowerType) &&
                    f.name.toLowerCase().includes(productSearch.toLowerCase()),
                )
                .map((flower, i) => (
                  <article
                    className="flower-card"
                    key={flower.id}
                    data-testid={`product-${flower.id}`}
                  >
                    <div
                      className={`flower-art ${flower.color} ${flower.image ? "photo" : ""}`}
                    >
                      {flower.image ? (
                        <img src={flower.image} alt={flower.imageAlt} />
                      ) : (
                        <span aria-hidden="true">{flower.icon}</span>
                      )}
                      {i < 3 && (
                        <em>
                          {i === 0
                            ? "Best seller"
                            : i === 1
                              ? "New"
                              : "Seasonal"}
                        </em>
                      )}
                      <button
                        className={
                          wishlist.includes(flower.id) ? "wish-selected" : ""
                        }
                        aria-pressed={wishlist.includes(flower.id)}
                        aria-label={`${wishlist.includes(flower.id) ? "Remove" : "Add"} ${flower.name} ${wishlist.includes(flower.id) ? "from" : "to"} wishlist`}
                        data-testid={`wishlist-${flower.id}`}
                        onClick={() => toggleWishlist(flower.id, flower.name)}
                      >
                        {wishlist.includes(flower.id) ? "♥" : "♡"}
                      </button>
                    </div>
                    <div className="flower-info">
                      <p>{flower.type}</p>
                      <h3>{flower.name}</h3>
                      <div className="flower-meta">
                        <strong>${flower.price.toFixed(2)}</strong>
                        <span>{flower.stock}</span>
                      </div>
                      <div className="product-actions">
                        <button
                          onClick={() => {
                            setSelectedProduct(flower);
                            window.setTimeout(
                              () =>
                                document
                                  .getElementById("catalog")
                                  ?.scrollIntoView({ behavior: "smooth" }),
                              0,
                            );
                          }}
                          data-testid={`view-${flower.id}`}
                        >
                          View details
                        </button>
                        <button
                          onClick={() =>
                            addToCart({
                              id: flower.id,
                              name: flower.name,
                              price: flower.price,
                              icon: flower.icon,
                            })
                          }
                          data-testid={`add-${flower.id}`}
                        >
                          ＋ Add to cart
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
            </div>
            {flowers.filter(
              (f) =>
                (flowerType === "All" || f.type === flowerType) &&
                f.name.toLowerCase().includes(productSearch.toLowerCase()),
            ).length === 0 && (
              <div className="empty-products" data-testid="no-products">
                <span>♧</span>
                <h3>No flowers found</h3>
                <p>Try a different search or flower type.</p>
                <button
                  onClick={() => {
                    setProductSearch("");
                    setFlowerType("All");
                  }}
                >
                  Clear filters
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <section className="lab-intro" id="labs">
        <p className="eyebrow">Hands-on practice lab</p>
        <h2>Real controls. Predictable results.</h2>
        <p>
          Every element has accessible labels and stable test IDs, making the
          page ideal for Playwright, Selenium, Cypress, and manual QA practice.
        </p>
      </section>

      <section className="lab-grid">
        <article className="lab-card" id="alerts">
          <div className="lab-number">01</div>
          <h3>Delivery radio buttons</h3>
          <p>
            Select a delivery method and verify checked states, labels, and
            pricing.
          </p>
          <fieldset>
            <legend>Choose delivery</legend>
            {[
              ["standard", "Standard · Free"],
              ["express", "Express · $12"],
              ["pickup", "Studio pickup · Free"],
            ].map(([v, l]) => (
              <label key={v}>
                <input
                  type="radio"
                  name="delivery"
                  value={v}
                  checked={delivery === v}
                  onChange={() => setDelivery(v)}
                  data-testid={`delivery-${v}`}
                />
                <span>{l}</span>
              </label>
            ))}
          </fieldset>
          <div className="selection">
            Selected: <b>{delivery}</b>
          </div>
          <button
            className="outline"
            onClick={() =>
              window.confirm("Confirm this delivery method?") &&
              showToast("Delivery choice confirmed")
            }
            data-testid="confirm-alert"
          >
            Open confirmation alert
          </button>
        </article>

        <article className="lab-card" id="upload">
          <div className="lab-number">02</div>
          <h3>Upload & download</h3>
          <p>
            Upload a gift-message file, then download a realistic order report.
          </p>
          <label className="upload-zone">
            <input
              type="file"
              accept=".txt,.pdf,.doc,.docx"
              onChange={(e) => setFile(e.target.files?.[0]?.name || "")}
              data-testid="gift-message-upload"
            />
            <span className="upload-icon">⇧</span>
            <b>{file || "Choose a gift-message file"}</b>
            <small>TXT, PDF, or DOC · up to 5 MB</small>
          </label>
          <button
            className="download"
            onClick={download}
            data-testid="download-orders"
          >
            ↓ Download order CSV
          </button>
        </article>

        <article className="lab-card" id="shadow">
          <div className="lab-number">03</div>
          <h3>Shadow DOM</h3>
          <p>
            Locate an element encapsulated inside an open shadow root and
            retrieve its discount code.
          </p>
          <div className="code-label">#flower-shadow-host → shadowRoot</div>
          <ShadowFlower />
          <button
            className="outline"
            onClick={() =>
              showToast("Hint: locate the host, then pierce its shadow root")
            }
          >
            Show locator hint
          </button>
        </article>
      </section>

      <section className="orders-section" id="orders">
        <div>
          <p className="eyebrow">Dynamic data table</p>
          <h2>Flower order manager</h2>
          <p>
            Practice sorting, row targeting, status assertions, responsive
            tables, and detailed order views.
          </p>
        </div>
        <div className="table-actions">
          <button onClick={sortOrders} data-testid="sort-total">
            Sort total {sortAsc ? "↑" : "↓"}
          </button>
          <button
            onClick={() => {
              setOrders((o) => [
                ...o,
                {
                  id: `FL-${1038 - o.length}`,
                  customer: "Emma Stone",
                  bouquet: "Peony Cloud",
                  total: 64,
                  status: "Processing",
                },
              ]);
              showToast("New order added");
            }}
            data-testid="add-order"
          >
            ＋ Add mock order
          </button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Bouquet</th>
                <th>Total</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} data-testid={`order-${o.id}`}>
                  <td>
                    <b>{o.id}</b>
                  </td>
                  <td>{o.customer}</td>
                  <td>{o.bouquet}</td>
                  <td>${o.total.toFixed(2)}</td>
                  <td>
                    <span className={`status ${o.status.toLowerCase()}`}>
                      {o.status}
                    </span>
                  </td>
                  <td>
                    <button
                      aria-label={`View ${o.id}`}
                      onClick={() => setSelectedOrder(o)}
                      data-testid={`view-order-${o.id}`}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bug-lab" id="bug-lab">
        <div className="bug-heading">
          <p className="eyebrow">Interactive defect lab</p>
          <h2>Create your first bug report</h2>
          <p>
            Experience a realistic e-commerce defect, reproduce it, and turn
            your observations into a clear text report.
          </p>
        </div>
        <div className="bug-workspace">
          <div className="bug-simulator">
            <div className="bug-step">
              <span>1</span>
              <div>
                <h3>Choose a defect</h3>
                <p>Select a controlled bug scenario to investigate.</p>
              </div>
            </div>
            <label className="scenario-select">
              Bug scenario
              <select
                value={bugScenario}
                onChange={(e) => {
                  setBugScenario(e.target.value);
                  setBugTriggered(false);
                }}
                data-testid="bug-scenario"
              >
                <option value="cart-total">Cart subtotal calculation</option>
                <option value="promo-code">Promo code discount</option>
                <option value="wishlist-loss">Wishlist persistence</option>
              </select>
            </label>
            <div
              className={`demo-browser ${bugTriggered ? "has-bug" : ""}`}
              data-testid="bug-simulator"
            >
              <div className="demo-bar">
                <i />
                <i />
                <i />
                <span>petalcart.test/cart</span>
              </div>
              <div className="demo-content">
                {bugScenario === "cart-total" && (
                  <div className="demo-scenario">
                    <div className="demo-flower">
                      🌹{" "}
                      <span>
                        Coral Charm
                        <br />
                        <small>Quantity: {bugTriggered ? 2 : 1}</small>
                      </span>
                    </div>
                    <div className="demo-total">
                      <span>Subtotal</span>
                      <strong>$59.00</strong>
                      {bugTriggered && <em>Expected $118.00</em>}
                    </div>
                  </div>
                )}
                {bugScenario === "promo-code" && (
                  <div className="demo-scenario">
                    <div className="demo-promo">
                      BLOOM20 <b>✓ Applied</b>
                    </div>
                    <div className="demo-total">
                      <span>Total</span>
                      <strong>$59.00</strong>
                      {bugTriggered && <em>Expected $47.20</em>}
                    </div>
                  </div>
                )}
                {bugScenario === "wishlist-loss" && (
                  <div className="demo-scenario">
                    <div className="demo-flower">
                      🌸{" "}
                      <span>
                        Peony Cloud
                        <br />
                        <small>Wishlist</small>
                      </span>
                      <b className="demo-heart">{bugTriggered ? "♡" : "♥"}</b>
                    </div>
                    {bugTriggered && <em>Selection was lost</em>}
                  </div>
                )}
              </div>
            </div>
            <button
              className="trigger-bug"
              onClick={triggerBug}
              data-testid="trigger-bug"
            >
              ⚡ Reproduce bug
            </button>
            {bugTriggered && (
              <div className="bug-observed" role="status">
                <b>Bug reproduced!</b>
                <span>
                  Compare the expected and actual behavior, then complete the
                  report.
                </span>
              </div>
            )}
          </div>
          <div className="bug-reporter">
            <div className="bug-step">
              <span>2</span>
              <div>
                <h3>Document the bug</h3>
                <p>
                  Use specific, observable language. Avoid vague words such as
                  “broken.”
                </p>
              </div>
            </div>
            <div className="report-hint">
              <b>How to write a strong text report</b>
              <ol>
                <li>
                  <strong>Title:</strong> State what failed, where, and under
                  what condition.
                </li>
                <li>
                  <strong>Steps:</strong> List the exact actions needed to
                  reproduce it.
                </li>
                <li>
                  <strong>Expected:</strong> Describe what should happen.
                </li>
                <li>
                  <strong>Actual:</strong> Describe what happened instead.
                </li>
                <li>
                  <strong>Evidence:</strong> Include environment, screenshots,
                  logs, or video.
                </li>
              </ol>
            </div>
            <div className="bug-form">
              <label>
                Bug title
                <input
                  value={bugTitle}
                  onChange={(e) => setBugTitle(e.target.value)}
                  placeholder="Example: Cart total remains unchanged…"
                  data-testid="bug-title"
                />
              </label>
              <div className="bug-form-row">
                <label>
                  Severity
                  <select
                    value={bugSeverity}
                    onChange={(e) => setBugSeverity(e.target.value)}
                    data-testid="bug-severity"
                  >
                    <option>Critical</option>
                    <option>Major</option>
                    <option>Minor</option>
                    <option>Trivial</option>
                  </select>
                </label>
                <label>
                  Environment
                  <select data-testid="bug-environment">
                    <option>Chrome · Windows 11</option>
                    <option>Firefox · macOS</option>
                    <option>Safari · iPhone 15</option>
                    <option>Chrome · Android</option>
                  </select>
                </label>
              </div>
              <label>
                Steps to reproduce
                <textarea
                  value={bugSteps}
                  onChange={(e) => setBugSteps(e.target.value)}
                  rows={6}
                  data-testid="bug-steps"
                />
              </label>
              <label>
                Expected result
                <textarea
                  value={bugExpected}
                  onChange={(e) => setBugExpected(e.target.value)}
                  rows={3}
                  data-testid="bug-expected"
                />
              </label>
              <label>
                Actual result
                <textarea
                  value={bugActual}
                  onChange={(e) => setBugActual(e.target.value)}
                  rows={3}
                  data-testid="bug-actual"
                />
              </label>
            </div>
          </div>
          <div className="bug-output">
            <div className="bug-step">
              <span>3</span>
              <div>
                <h3>Preview text report</h3>
                <p>Your structured report updates while you type.</p>
              </div>
            </div>
            <pre data-testid="bug-report-preview">{`BUG REPORT\n===========\n\nTitle: ${bugTitle || "[Add a clear title]"}\nSeverity: ${bugSeverity}\nEnvironment: Chrome · Windows 11\n\nSteps to Reproduce:\n${bugSteps || "[Add numbered steps]"}\n\nExpected Result:\n${bugExpected || "[Describe expected behavior]"}\n\nActual Result:\n${bugActual || "[Describe observed behavior]"}\n\nReproducibility: 100%\nAttachments: Screenshot / video / console logs`}</pre>
            <div className="report-actions">
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(
                    `Title: ${bugTitle}\nSeverity: ${bugSeverity}\n\nSteps:\n${bugSteps}\n\nExpected:\n${bugExpected}\n\nActual:\n${bugActual}`,
                  );
                  showToast("Bug report copied");
                }}
                data-testid="copy-bug-report"
              >
                Copy report
              </button>
              <button
                onClick={() => {
                  const text = `BUG REPORT\nTitle: ${bugTitle}\nSeverity: ${bugSeverity}\n\nSteps:\n${bugSteps}\n\nExpected:\n${bugExpected}\n\nActual:\n${bugActual}`;
                  const a = document.createElement("a");
                  a.href = URL.createObjectURL(
                    new Blob([text], { type: "text/plain" }),
                  );
                  a.download = "petalcart-bug-report.txt";
                  a.click();
                  URL.revokeObjectURL(a.href);
                }}
                data-testid="download-bug-report"
              >
                Download .txt
              </button>
            </div>
          </div>
        </div>
      </section>

      <ScenarioGrid
        onOpenWishlistCart={openWishlistCartLab}
        onOpenCheckout={openCheckoutWizard}
      />

      <footer id="guide">
        <div className="brand">
          <span className="brand-mark">⚗</span>
          <span>
            <strong>PetalCart</strong>
            <small>Automation Lab</small>
          </span>
        </div>
        <p>Built for safe, repeatable e-commerce automation practice.</p>
        <button onClick={reset}>Reset all test data</button>
      </footer>

      {toast && (
        <div className="toast" role="status" data-testid="toast">
          ✓ {toast}
        </div>
      )}
      {selectedOrder && (
        <>
          <button
            className="order-backdrop"
            aria-label="Close order details"
            onClick={() => setSelectedOrder(null)}
          />
          <aside
            className="order-detail-panel"
            aria-label={`Order details for ${selectedOrder.id}`}
            data-testid="order-detail-panel"
          >
            <header>
              <div>
                <p className="eyebrow">Order details</p>
                <h2>{selectedOrder.id}</h2>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
              >
                ×
              </button>
            </header>
            <div className="order-panel-body">
              <div className="order-status-banner">
                <span
                  className={`status ${selectedOrder.status.toLowerCase()}`}
                >
                  {selectedOrder.status}
                </span>
                <p>
                  {selectedOrder.status === "Delivered"
                    ? "Delivered successfully"
                    : selectedOrder.status === "Ready"
                      ? "Packed and ready for dispatch"
                      : "The floral studio is preparing this order"}
                </p>
              </div>
              <section>
                <h3>Customer</h3>
                <dl>
                  <div>
                    <dt>Name</dt>
                    <dd>{selectedOrder.customer}</dd>
                  </div>
                  <div>
                    <dt>Email</dt>
                    <dd>
                      {selectedOrder.customer
                        .toLowerCase()
                        .replaceAll(" ", ".")}
                      @example.com
                    </dd>
                  </div>
                  <div>
                    <dt>Phone</dt>
                    <dd>+1 (555) 014-20{selectedOrder.id.slice(-2)}</dd>
                  </div>
                </dl>
              </section>
              <section>
                <h3>Delivery address</h3>
                <p>
                  {140 + Number(selectedOrder.id.slice(-1))} Flower Lane
                  <br />
                  Columbia, MD 21044
                  <br />
                  United States
                </p>
                <span className="delivery-chip">Standard delivery · Free</span>
              </section>
              <section>
                <h3>Order items</h3>
                <article className="order-product">
                  <div>💐</div>
                  <span>
                    <b>{selectedOrder.bouquet}</b>
                    <small>Premium hand-tied bouquet · Qty 1</small>
                  </span>
                  <strong>${selectedOrder.total.toFixed(2)}</strong>
                </article>
                <dl className="order-costs">
                  <div>
                    <dt>Subtotal</dt>
                    <dd>${selectedOrder.total.toFixed(2)}</dd>
                  </div>
                  <div>
                    <dt>Delivery</dt>
                    <dd>Free</dd>
                  </div>
                  <div>
                    <dt>Total</dt>
                    <dd>${selectedOrder.total.toFixed(2)}</dd>
                  </div>
                </dl>
              </section>
              <section>
                <h3>Order timeline</h3>
                <ol className="order-timeline">
                  <li className="done">
                    <i />
                    Order placed <time>Jul 18 · 9:42 AM</time>
                  </li>
                  <li className="done">
                    <i />
                    Payment confirmed <time>Jul 18 · 9:43 AM</time>
                  </li>
                  <li
                    className={
                      selectedOrder.status !== "Processing" ? "done" : "current"
                    }
                  >
                    <i />
                    Bouquet prepared{" "}
                    <time>
                      {selectedOrder.status !== "Processing"
                        ? "Jul 18 · 11:15 AM"
                        : "In progress"}
                    </time>
                  </li>
                  <li
                    className={
                      selectedOrder.status === "Delivered"
                        ? "done"
                        : selectedOrder.status === "Ready"
                          ? "current"
                          : ""
                    }
                  >
                    <i />
                    Dispatched{" "}
                    <time>
                      {selectedOrder.status === "Delivered"
                        ? "Jul 18 · 1:20 PM"
                        : selectedOrder.status === "Ready"
                          ? "Ready next"
                          : "Pending"}
                    </time>
                  </li>
                  <li
                    className={
                      selectedOrder.status === "Delivered" ? "done" : ""
                    }
                  >
                    <i />
                    Delivered{" "}
                    <time>
                      {selectedOrder.status === "Delivered"
                        ? "Jul 18 · 3:05 PM"
                        : "Pending"}
                    </time>
                  </li>
                </ol>
              </section>
            </div>
            <footer>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(selectedOrder.id);
                  showToast("Order number copied");
                }}
              >
                Copy order number
              </button>
              <button onClick={() => setSelectedOrder(null)}>
                Close details
              </button>
            </footer>
          </aside>
        </>
      )}
      {wishlistOpen && (
        <>
          <button
            className="cart-backdrop"
            aria-label="Close wishlist"
            onClick={() => setWishlistOpen(false)}
          />
          <aside
            className="cart-drawer wishlist-drawer"
            aria-label="Wishlist"
            data-testid="wishlist-drawer"
          >
            <header>
              <div>
                <p className="eyebrow">Saved flowers</p>
                <h2>My wishlist</h2>
              </div>
              <button
                onClick={() => setWishlistOpen(false)}
                aria-label="Close wishlist"
              >
                ×
              </button>
            </header>
            {wishlist.length === 0 ? (
              <div className="empty-cart" data-testid="empty-wishlist">
                <span>♡</span>
                <h3>Your wishlist is empty</h3>
                <p>Select the heart on any flower to save it here.</p>
                <button onClick={() => setWishlistOpen(false)}>
                  Browse flowers
                </button>
              </div>
            ) : (
              <>
                <div className="wishlist-list">
                  {flowers
                    .filter((f) => wishlist.includes(f.id))
                    .map((flower) => (
                      <article
                        key={flower.id}
                        data-testid={`wishlist-item-${flower.id}`}
                      >
                        <div
                          className={
                            "wishlist-thumb flower-art " +
                            flower.color +
                            (flower.image ? " photo" : "")
                          }
                        >
                          {flower.image ? (
                            <img src={flower.image} alt="" />
                          ) : (
                            <span aria-hidden="true">{flower.icon}</span>
                          )}
                        </div>
                        <div>
                          <p>{flower.type}</p>
                          <h3>{flower.name}</h3>
                          <strong>${flower.price.toFixed(2)}</strong>
                          <div className="wishlist-actions">
                            <button
                              onClick={() => {
                                setSelectedProduct(flower);
                                setWishlistOpen(false);
                                window.setTimeout(
                                  () =>
                                    document
                                      .getElementById("catalog")
                                      ?.scrollIntoView({ behavior: "smooth" }),
                                  0,
                                );
                              }}
                            >
                              View details
                            </button>
                            <button
                              onClick={() =>
                                addToCart({
                                  id: flower.id,
                                  name: flower.name,
                                  price: flower.price,
                                  icon: flower.icon,
                                })
                              }
                            >
                              Add to cart
                            </button>
                          </div>
                        </div>
                        <button
                          className="wishlist-remove"
                          onClick={() => toggleWishlist(flower.id, flower.name)}
                          aria-label={`Remove ${flower.name} from wishlist`}
                        >
                          ×
                        </button>
                      </article>
                    ))}
                </div>
                <button
                  className="clear-wishlist"
                  onClick={() => setWishlist([])}
                  data-testid="clear-wishlist"
                >
                  Clear wishlist
                </button>
              </>
            )}
          </aside>
        </>
      )}
      {cartOpen && (
        <>
          <button
            className="cart-backdrop"
            aria-label="Close cart"
            onClick={() => setCartOpen(false)}
          />
          <aside
            className="cart-drawer"
            aria-label="Shopping cart"
            data-testid="cart-drawer"
          >
            <header>
              <div>
                <p className="eyebrow">Your selection</p>
                <h2>Shopping cart</h2>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                aria-label="Close shopping cart"
              >
                ×
              </button>
            </header>
            {cartItems.length === 0 ? (
              <div className="empty-cart" data-testid="empty-cart">
                <span>♧</span>
                <h3>Your cart is empty</h3>
                <p>Add a flower arrangement and it will appear here.</p>
                <button onClick={() => setCartOpen(false)}>
                  Continue shopping
                </button>
              </div>
            ) : (
              <>
                <div className="cart-list">
                  {cartItems.map((item) => (
                    <article key={item.id} data-testid={`cart-item-${item.id}`}>
                      <div className="cart-thumb" aria-hidden="true">
                        {item.icon}
                      </div>
                      <div className="cart-details">
                        <h3>{item.name}</h3>
                        <p>${item.price.toFixed(2)} each</p>
                        <div
                          className="quantity"
                          aria-label={`Quantity for ${item.name}`}
                        >
                          <button
                            onClick={() => changeQty(item.id, -1)}
                            aria-label={`Decrease ${item.name} quantity`}
                          >
                            −
                          </button>
                          <span data-testid={`quantity-${item.id}`}>
                            {item.qty}
                          </span>
                          <button
                            onClick={() => changeQty(item.id, 1)}
                            aria-label={`Increase ${item.name} quantity`}
                          >
                            ＋
                          </button>
                        </div>
                      </div>
                      <div className="cart-line-total">
                        <strong>${(item.price * item.qty).toFixed(2)}</strong>
                        <button
                          onClick={() =>
                            setCartItems((items) =>
                              items.filter((i) => i.id !== item.id),
                            )
                          }
                          aria-label={`Remove ${item.name}`}
                        >
                          Remove
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
                <div className="cart-summary">
                  <div>
                    <span>Items</span>
                    <b>{cartCount}</b>
                  </div>
                  <div>
                    <span>Delivery</span>
                    <b>Calculated at checkout</b>
                  </div>
                  <div className="subtotal">
                    <span>Subtotal</span>
                    <strong data-testid="cart-subtotal">
                      ${cartSubtotal.toFixed(2)}
                    </strong>
                  </div>
                  <button
                    className="checkout-button"
                    onClick={() => {
                      setCartOpen(false);
                      setCheckoutOpen(true);
                      setOrderPlaced(false);
                    }}
                    data-testid="proceed-checkout"
                  >
                    Proceed to checkout
                  </button>
                  <button
                    className="clear-cart"
                    onClick={() => setCartItems([])}
                    data-testid="clear-cart"
                  >
                    Clear cart
                  </button>
                </div>
              </>
            )}
          </aside>
        </>
      )}
      {checkoutOpen && (
        <div
          className="checkout-page"
          role="dialog"
          aria-modal="true"
          aria-label="Checkout"
          data-testid="checkout-page"
        >
          <header>
            <button
              onClick={() => {
                setCheckoutOpen(false);
                setCartOpen(true);
              }}
              data-testid="back-to-cart"
            >
              ← Back to cart
            </button>
            <div className="brand">
              <span className="brand-mark">⚗</span>
              <span>
                <strong>PetalCart</strong>
                <small>Secure practice checkout</small>
              </span>
            </div>
            <button
              onClick={() => setCheckoutOpen(false)}
              aria-label="Close checkout"
            >
              ×
            </button>
          </header>
          {orderPlaced ? (
            <section className="order-success" data-testid="order-confirmation">
              <span>✓</span>
              <p className="eyebrow">Mock payment approved</p>
              <h2>Thank you for your order!</h2>
              <p>
                Your practice order <b>FL-{Math.floor(2000 + cartSubtotal)}</b>{" "}
                has been confirmed. A delivery email would normally be sent now.
              </p>
              <button
                onClick={() => {
                  setOrderPlaced(false);
                  setCheckoutOpen(false);
                  setCartItems([]);
                  setPromoCode("");
                  setPromoApplied(false);
                }}
              >
                Continue shopping
              </button>
            </section>
          ) : (
            <form
              className="checkout-layout"
              onSubmit={(e) => {
                e.preventDefault();
                setOrderPlaced(true);
              }}
            >
              <div className="checkout-form">
                <div className="checkout-title">
                  <p className="eyebrow">Checkout</p>
                  <h1>Delivery & payment</h1>
                  <p>
                    Practice form only. Do not enter real payment information.
                  </p>
                </div>
                <fieldset>
                  <legend>
                    <span>1</span> Contact information
                  </legend>
                  <div className="form-grid">
                    <label className="full">
                      Email address
                      <input
                        required
                        type="email"
                        placeholder="test@example.com"
                        data-testid="checkout-email"
                      />
                    </label>
                    <label>
                      First name
                      <input
                        required
                        placeholder="First name"
                        data-testid="first-name"
                      />
                    </label>
                    <label>
                      Last name
                      <input
                        required
                        placeholder="Last name"
                        data-testid="last-name"
                      />
                    </label>
                  </div>
                </fieldset>
                <fieldset>
                  <legend>
                    <span>2</span> Delivery address
                  </legend>
                  <div className="form-grid">
                    <label className="full">
                      Street address
                      <input
                        required
                        placeholder="123 Flower Lane"
                        data-testid="address-line"
                      />
                    </label>
                    <label className="full">
                      Apartment, suite, etc.{" "}
                      <input
                        placeholder="Optional"
                        data-testid="address-line-2"
                      />
                    </label>
                    <label>
                      City
                      <input required placeholder="City" data-testid="city" />
                    </label>
                    <label>
                      State / Province
                      <input
                        required
                        placeholder="State or province"
                        data-testid="state"
                      />
                    </label>
                    <label>
                      ZIP / Postal code
                      <input
                        required
                        placeholder="ZIP code"
                        data-testid="postal-code"
                      />
                    </label>
                    <label>
                      Country
                      <select
                        required
                        defaultValue="United States"
                        data-testid="country"
                      >
                        <option>United States</option>
                        <option>Canada</option>
                        <option>United Kingdom</option>
                        <option>India</option>
                        <option>Australia</option>
                        <option>Germany</option>
                        <option>France</option>
                        <option>Singapore</option>
                        <option>United Arab Emirates</option>
                        <option>Other</option>
                      </select>
                    </label>
                  </div>
                </fieldset>
                <fieldset>
                  <legend>
                    <span>3</span> Card details
                  </legend>
                  <div className="practice-note">
                    🔒 Practice checkout — use test values only
                  </div>
                  <div className="form-grid">
                    <label className="full">
                      Name on card
                      <input
                        required
                        placeholder="Test Customer"
                        autoComplete="off"
                        data-testid="card-name"
                      />
                    </label>
                    <label className="full">
                      Card number
                      <input
                        required
                        inputMode="numeric"
                        pattern="[0-9 ]{15,19}"
                        placeholder="4242 4242 4242 4242"
                        autoComplete="off"
                        data-testid="card-number"
                      />
                    </label>
                    <label>
                      Expiration
                      <input
                        required
                        placeholder="MM/YY"
                        pattern="(0[1-9]|1[0-2])/[0-9]{2}"
                        autoComplete="off"
                        data-testid="card-expiry"
                      />
                    </label>
                    <label>
                      Security code
                      <input
                        required
                        placeholder="CVC"
                        inputMode="numeric"
                        pattern="[0-9]{3,4}"
                        autoComplete="off"
                        data-testid="card-cvc"
                      />
                    </label>
                  </div>
                </fieldset>
                <button
                  className="place-order"
                  type="submit"
                  data-testid="place-order"
                >
                  Place mock order · $
                  {(promoApplied ? cartSubtotal * 0.8 : cartSubtotal).toFixed(
                    2,
                  )}
                </button>
              </div>
              <aside className="checkout-summary">
                <h2>Order summary</h2>
                <div className="checkout-items">
                  {cartItems.map((item) => (
                    <div key={item.id}>
                      <span className="summary-icon">
                        {item.icon}
                        <b>{item.qty}</b>
                      </span>
                      <span>
                        {item.name}
                        <small>${item.price.toFixed(2)} each</small>
                      </span>
                      <strong>${(item.price * item.qty).toFixed(2)}</strong>
                    </div>
                  ))}
                </div>
                <div className="promo">
                  <label htmlFor="promo">Promo code</label>
                  <div>
                    <input
                      id="promo"
                      value={promoCode}
                      onChange={(e) => {
                        setPromoCode(e.target.value);
                        setPromoApplied(false);
                      }}
                      placeholder="Enter code"
                      data-testid="promo-code"
                    />
                    <button
                      type="button"
                      onClick={applyPromo}
                      data-testid="apply-promo"
                    >
                      Apply
                    </button>
                  </div>
                  {promoApplied && (
                    <p data-testid="promo-success">✓ BLOOM20 applied</p>
                  )}
                  <small>Testing hint: try BLOOM20</small>
                </div>
                <dl>
                  <div>
                    <dt>Subtotal</dt>
                    <dd>${cartSubtotal.toFixed(2)}</dd>
                  </div>
                  {promoApplied && (
                    <div className="discount">
                      <dt>Discount (20%)</dt>
                      <dd>−${(cartSubtotal * 0.2).toFixed(2)}</dd>
                    </div>
                  )}
                  <div>
                    <dt>Delivery</dt>
                    <dd>Free</dd>
                  </div>
                  <div className="checkout-total">
                    <dt>Total</dt>
                    <dd data-testid="checkout-total">
                      $
                      {(promoApplied
                        ? cartSubtotal * 0.8
                        : cartSubtotal
                      ).toFixed(2)}
                    </dd>
                  </div>
                </dl>
              </aside>
            </form>
          )}
        </div>
      )}
      {signupOpen && (
        <div
          className="auth-overlay"
          role="presentation"
          data-testid="signup-overlay"
        >
          <section
            className="auth-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="signup-title"
            data-testid="signup-dialog"
          >
            <button
              className="auth-close"
              type="button"
              onClick={() => {
                setSignupOpen(false);
                setSignupErrors({});
              }}
              aria-label="Close sign up form"
            >
              ×
            </button>
            <div className="auth-brand">
              <span className="brand-mark">⚗</span>
              <div>
                <strong>PetalCart</strong>
                <small>Automation Lab</small>
              </div>
            </div>
            <p className="eyebrow">Create your account</p>
            <h2 id="signup-title">Sign up for PetalCart</h2>
            <p className="auth-intro">
              Save favorite flowers and enjoy a faster practice checkout.
            </p>
            <form
              className="auth-form"
              onSubmit={submitSignup}
              noValidate
              data-testid="signup-form"
            >
              <label htmlFor="signup-name">
                Full name
                <input
                  id="signup-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Full name"
                  aria-invalid={Boolean(signupErrors.name)}
                  aria-describedby={
                    signupErrors.name ? "signup-name-error" : undefined
                  }
                  onChange={() =>
                    signupErrors.name &&
                    setSignupErrors((errors) => ({
                      ...errors,
                      name: undefined,
                    }))
                  }
                  data-testid="signup-name"
                />
                {signupErrors.name && (
                  <small
                    className="field-error"
                    id="signup-name-error"
                    role="alert"
                    data-testid="signup-name-error"
                  >
                    {signupErrors.name}
                  </small>
                )}
              </label>
              <label htmlFor="signup-email">
                Email address
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  aria-invalid={Boolean(signupErrors.email)}
                  aria-describedby={
                    signupErrors.email ? "signup-email-error" : undefined
                  }
                  onChange={() =>
                    signupErrors.email &&
                    setSignupErrors((errors) => ({
                      ...errors,
                      email: undefined,
                    }))
                  }
                  data-testid="signup-email"
                />
                {signupErrors.email && (
                  <small
                    className="field-error"
                    id="signup-email-error"
                    role="alert"
                    data-testid="signup-email-error"
                  >
                    {signupErrors.email}
                  </small>
                )}
              </label>
              <label htmlFor="signup-password">
                Password
                <input
                  id="signup-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Create a password"
                  aria-invalid={Boolean(signupErrors.password)}
                  aria-describedby={
                    signupErrors.password
                      ? "signup-password-error"
                      : "signup-password-hint"
                  }
                  onChange={() =>
                    signupErrors.password &&
                    setSignupErrors((errors) => ({
                      ...errors,
                      password: undefined,
                    }))
                  }
                  data-testid="signup-password"
                />
                <small className="field-hint" id="signup-password-hint">
                  At least 8 characters, including uppercase, lowercase, and a
                  number.
                </small>
                {signupErrors.password && (
                  <small
                    className="field-error"
                    id="signup-password-error"
                    role="alert"
                    data-testid="signup-password-error"
                  >
                    {signupErrors.password}
                  </small>
                )}
              </label>
              <label htmlFor="signup-confirm-password">
                Confirm password
                <input
                  id="signup-confirm-password"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Enter the password again"
                  aria-invalid={Boolean(signupErrors.confirmPassword)}
                  aria-describedby={
                    signupErrors.confirmPassword
                      ? "signup-confirm-password-error"
                      : undefined
                  }
                  onChange={() =>
                    signupErrors.confirmPassword &&
                    setSignupErrors((errors) => ({
                      ...errors,
                      confirmPassword: undefined,
                    }))
                  }
                  data-testid="signup-confirm-password"
                />
                {signupErrors.confirmPassword && (
                  <small
                    className="field-error"
                    id="signup-confirm-password-error"
                    role="alert"
                    data-testid="signup-confirm-password-error"
                  >
                    {signupErrors.confirmPassword}
                  </small>
                )}
              </label>
              <button
                className="auth-submit"
                type="submit"
                data-testid="signup-submit"
              >
                Create account
              </button>
            </form>
            <p className="auth-switch">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setSignupOpen(false);
                  setSignupErrors({});
                  setLoginErrors({});
                  setLoginOpen(true);
                }}
                data-testid="switch-to-login"
              >
                Login
              </button>
            </p>
            <small className="auth-practice-note">
              Practice website — do not use a real password.
            </small>
          </section>
        </div>
      )}
      {loginOpen && (
        <div
          className="auth-overlay"
          role="presentation"
          data-testid="login-overlay"
        >
          <section
            className="auth-dialog login-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="login-title"
            data-testid="login-dialog"
          >
            <button
              className="auth-close"
              type="button"
              onClick={() => {
                setLoginOpen(false);
                setLoginErrors({});
              }}
              aria-label="Close login form"
            >
              ×
            </button>
            <div className="auth-brand">
              <span className="brand-mark">⚗</span>
              <div>
                <strong>PetalCart</strong>
                <small>Automation Lab</small>
              </div>
            </div>
            <p className="eyebrow">Welcome back</p>
            <h2 id="login-title">Login to PetalCart</h2>
            <p className="auth-intro">Access your saved practice account.</p>
            <form
              className="auth-form"
              onSubmit={submitLogin}
              noValidate
              data-testid="login-form"
            >
              <label htmlFor="login-email">
                Email address
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  aria-invalid={Boolean(loginErrors.email)}
                  aria-describedby={
                    loginErrors.email ? "login-email-error" : undefined
                  }
                  onChange={() =>
                    loginErrors.email &&
                    setLoginErrors((errors) => ({
                      ...errors,
                      email: undefined,
                    }))
                  }
                  data-testid="login-email"
                />
                {loginErrors.email && (
                  <small
                    className="field-error"
                    id="login-email-error"
                    role="alert"
                    data-testid="login-email-error"
                  >
                    {loginErrors.email}
                  </small>
                )}
              </label>
              <label htmlFor="login-password">
                Password
                <input
                  id="login-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  aria-invalid={Boolean(loginErrors.password)}
                  aria-describedby={
                    loginErrors.password ? "login-password-error" : undefined
                  }
                  onChange={() =>
                    loginErrors.password &&
                    setLoginErrors((errors) => ({
                      ...errors,
                      password: undefined,
                    }))
                  }
                  data-testid="login-password"
                />
                {loginErrors.password && (
                  <small
                    className="field-error"
                    id="login-password-error"
                    role="alert"
                    data-testid="login-password-error"
                  >
                    {loginErrors.password}
                  </small>
                )}
              </label>
              <button
                className="auth-submit"
                type="submit"
                data-testid="login-submit"
              >
                Login
              </button>
            </form>
            <p className="auth-switch">
              Need an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setLoginOpen(false);
                  setLoginErrors({});
                  setSignupErrors({});
                  setSignupOpen(true);
                }}
                data-testid="switch-to-signup"
              >
                Sign Up
              </button>
            </p>
            <small className="auth-practice-note">
              Use only credentials created in this practice website.
            </small>
          </section>
        </div>
      )}
      <button
        className="chat-fab"
        onClick={() => setChatOpen((v) => !v)}
        aria-label="Open Flora chatbot"
        data-testid="chatbot-toggle"
      >
        ✿
      </button>
      {chatOpen && (
        <aside className="chat-panel" aria-label="Flora chatbot">
          <header>
            <div>
              <b>Flora</b>
              <small>
                <i /> Online · test assistant
              </small>
            </div>
            <button
              onClick={() => setChatOpen(false)}
              aria-label="Close chatbot"
            >
              ×
            </button>
          </header>
          <div className="chat-messages">
            {messages.map((m, i) => (
              <p key={i} className={i % 2 ? "user" : "bot"}>
                {m}
              </p>
            ))}
          </div>
          <div className="quick-replies">
            {["Delivery", "Returns", "Discount code"].map((q) => (
              <button key={q} onClick={() => setChatText(q)}>
                {q}
              </button>
            ))}
          </div>
          <div className="chat-input">
            <input
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendChat()}
              placeholder="Ask Flora…"
              aria-label="Chat message"
              data-testid="chat-input"
            />
            <button onClick={sendChat} data-testid="chat-send">
              ➤
            </button>
          </div>
        </aside>
      )}
    </main>
  );
}
