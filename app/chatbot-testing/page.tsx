"use client";
import { useState } from "react";
import { recognizeIntent } from "@/src/chatbot/intentRecognizer";
import { extractEntities } from "@/src/chatbot/entityExtractor";
import { getContext, updateContext } from "@/src/chatbot/contextMemory";
import SimulationNotice from "../components/SimulationNotice";
import "./test-cases.css";
import Link from "next/link";
export default function ChatbotTestingPage() {
  const [chatbotCase, setChatbotCase] = useState("delivery");
  const [chatbotFailure, setChatbotFailure] = useState(false);
  const [chatbotRan, setChatbotRan] = useState(false);
  const [chatbotLastRun, setChatbotLastRun] = useState("");
  const [chatbotRunCount, setChatbotRunCount] = useState(0);
  const [chatbotExecutionTime, setChatbotExecutionTime] = useState(0);
  const [chatbotHistory, setChatbotHistory] = useState<string[]>([]);
  const [chatText, setChatText] = useState("");
  const [messages, setMessages] = useState<string[]>([]);
  const [lastIntent, setLastIntent] = useState("");
  const [toast, setToast] = useState("");
  const [lastConfidence, setLastConfidence] = useState(0);
// Chatbot Phase 1 – Core response test cases
const coreResponseTestCases = [
  "Verify delivery-information response",
  "Verify returns-policy response",
  "Verify promotion response",
  "Verify order-placement response",
  "Verify order-tracking response",
  "Verify order-cancellation response",
  "Verify fallback response for unsupported questions",
];

// Chatbot Phase 2 – Intent recognition test cases
const intentRecognitionTestCases = [
  "Verify correct delivery intent detection",
  "Verify correct returns intent detection",
  "Verify correct promotion intent detection",
  "Verify different order phrases detect order intent",
  "Verify tracking intent with an order ID",
  "Verify cancellation intent",
  "Verify random text detects fallback intent",
  "Verify multiple intents in one message",
];

// Chatbot Phase 3 – Entity extraction test cases
const entityExtractionTestCases = [
  "Verify order ID extraction",
  "Verify promo-code extraction",
  "Verify discount-percentage extraction",
  "Verify order ID and promo code together",
  "Verify missing entity handling",
  "Verify invalid promo-code handling",
];

// Chatbot Phase 4 – Context memory test cases
const contextMemoryTestCases = [
  "Verify the chatbot remembers the last order ID",
  "Verify tracking uses the remembered order ID",
  "Verify the chatbot remembers the last promo code",
  "Verify discount questions use the remembered promo code",
  "Verify context updates when a new value is provided",
  "Verify missing context prompts for required information",
];

// Chatbot automation runner test cases
const chatbotRunnerTestCases = [
  "Verify user message appears before bot response",
  "Verify the correct response content",
  "Verify incorrect-response injection produces failure",
  "Verify pass and fail assertion counts",
  "Verify execution time is recorded",
  "Verify test-run count increases",
  "Verify pass percentage is calculated",
  "Verify recent history keeps the latest five runs",
];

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
  function getIncorrectResponse(intent: string) {
    switch (intent) {
      case "delivery":
        return "We don't provide delivery services.";
      case "returns":
        return "Flowers cannot be returned under any circumstances.";
      case "promotion":
        return "There are currently no discounts available.";
      case "order":
        return "We cannot place orders through this website.";
      case "tracking":
        return "Order tracking is not available.";
      case "cancellation":
        return "Orders cannot be cancelled once they are placed.";
      default:
        return "Yes, I can help repair your bicycle.";
    }
  }
  function handleOrderTracking(q: string, orderId?: string) {
    const context = getContext();
    if (orderId) {
      updateContext({ lastOrderId: orderId });
      return `Tracking order ${orderId}. Your order is currently being prepared.`;
    }
    if (!context.lastOrderId) {
      return "Please provide your order ID (e.g., FL-2072) so I can check its status.";
    }
    return `Order ${context.lastOrderId} is currently being prepared and is expected to arrive within 2–3 business days.`;
  }
  function handlePromo(promoCode?: string) {
    if (!promoCode) {
      return "Please provide a valid promo code.";
    }

    updateContext({ lastPromoCode: promoCode });

    alert(JSON.stringify(getContext()));

    return `Promo code ${promoCode} applied successfully! You received 10% off your order.`;
  }
  const sendChat = () => {
    console.log("sendChat called");
    const q = chatText.trim();
    if (!q) return;
    const { intents, confidence } = recognizeIntent(q);
    console.log(intents);
    const entities = extractEntities(q);
    console.log("User message:", q);
    console.log("Entities:", entities);
    const context = getContext();
    console.log("Context:", context);
    console.log("Entities:", entities);
    if (
      /(discount|how much|offer|promo|coupon)/i.test(q) &&
      !entities.promoCode
    ) {
      console.log("Promo context block executed");
      if (!context.lastPromoCode) {
        setMessages((m) => [...m, q, "Please provide your promo code."]);
      } else {
        setMessages((m) => [
          ...m,
          q,
          `Your promo code ${context.lastPromoCode} gives you 10% off your order.`,
        ]);
      }

      setChatText("");
      return;
    }
    if (
      /(when|arrive|arrival|ship|shipping|delivered|delivery|status)/i.test(q)
    ) {
      setMessages((m) => [...m, q, handleOrderTracking(q)]);
      setChatText("");
      return;
    }
    if (entities.orderId) {
      setMessages((m) => [...m, q, handleOrderTracking(q, entities.orderId)]);
      setChatText("");
      return;
    }
    console.log("Order ID:", entities.orderId);
    let answer = "";
    if (entities.promoCode) {
      setMessages((m) => [...m, q, handlePromo(entities.promoCode)]);
      setChatText("");
      return;
    }
    console.log("Promo Code:", entities.promoCode);
    console.log("Percentage:", entities.percentage);
    console.log("Percentage value:", entities.percentage);
    if (entities.percentage !== undefined) {
      console.log("Percentage block executed");
      answer = `Sorry, I can't apply a ${entities.percentage}% discount directly. If you have a promo code (e.g., PETAL10), I can apply it to your order.`;
    } else {
      answer =
        intents.length > 0
          ? intents.map((i) => getResponse(i)).join("\n\n")
          : "I'm sorry, I can only help with PetalCart questions such as bouquets, flower prices, order tracking, delivery, returns, and promotions.";
    }

    setLastIntent(intents.join(", ").toUpperCase());
    setLastConfidence(confidence);

    setMessages((m) => [...m, q, answer]);

    setChatText("");
  };
  const chatbotTests = [
    {
      id: "delivery",
      message: "When can my flowers be delivered?",
      intent: "Delivery information",
      expected: "Mentions standard or next-day delivery",
      response:
        "Standard delivery is free over $45. Express delivery arrives the next day.",
    },
    {
      id: "returns",
      message: "Can I return damaged flowers?",
      intent: "Returns policy",
      expected: "Mentions the 24-hour return policy",
      response:
        "You can return flowers within 24 hours if they arrive damaged.",
    },
    {
      id: "discount",
      message: "Do you have a discount code?",
      intent: "Promotion help",
      expected: "Provides a valid discount code",
      response: "Use code PETAL10 to receive 10% off your order.",
    },
    {
      id: "order",
      message: "Can you place an order for me?",
      intent: "Order placement",
      expected: "Guides the customer through placing an order",
      response:
        "I'd be happy to help! Browse our flowers, add them to your cart, proceed to checkout, enter your delivery details, apply a promo code if you have one, and complete your purchase.",
    },
    {
      id: "order-2",
      message: "I want to order flowers.",
      intent: "Order placement",
      expected: "Guides the customer through placing an order",
      response:
        "I'd be happy to help! Browse our flowers, add them to your cart, proceed to checkout, enter your delivery details, apply a promo code if you have one, and complete your purchase.",
    },
    {
      id: "order-3",
      message: "Can you order flowers for me?",
      intent: "Order placement",
      expected: "Guides the customer through placing an order",
      response:
        "I'd be happy to help! Browse our flowers, add them to your cart, proceed to checkout, enter your delivery details, apply a promo code if you have one, and complete your purchase.",
    },
    {
      id: "order-4",
      message: "How do I place an order?",
      intent: "Order placement",
      expected: "Explains the ordering process",
      response:
        "I'd be happy to help! Browse our flowers, add them to your cart, proceed to checkout, enter your delivery details, apply a promo code if you have one, and complete your purchase.",
    },
    {
      id: "tracking",
      message: "Where is my order FL-2072?",
      intent: "Order tracking",
      expected: "Guides the customer to track an order",
      response:
        "You can track your order using your order ID. For example, enter FL-2072 to view its current delivery status.",
    },
    {
      id: "cancel-order",
      message: "Can I cancel my order?",
      intent: "Order cancellation",
      expected: "Explains the cancellation process",
      response:
        "You can cancel your order before it has been shipped. Please provide your order ID so we can assist you.",
    },
    {
      id: "fallback",
      message: "Can you tune my bicycle?",
      intent: "Fallback",
      expected: "Explains supported flower-shop topics",
      response:
        "I'm sorry, I didn't understand that. I can help with bouquets, delivery, returns, and promotions. What would you like to know?",
    },
    {
      id: "fallback-2",
      message: "What is quantum computing?",
      intent: "Fallback",
      expected: "Explains supported flower-shop topics",
      response:
        "I'm sorry, I didn't understand that. I can help with bouquets, delivery, returns, and promotions. What would you like to know?",
    },
    {
      id: "fallback-3",
      message: "asdkjhaskjdh",
      intent: "Fallback",
      expected: "Explains supported flower-shop topics",
      response:
        "I'm sorry, I didn't understand that. I can help with bouquets, delivery, returns, and promotions. What would you like to know?",
    },
  ];
  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  };

  return (
    <>
    <header className="site-header">
  <a className="brand" href="/" aria-label="PetalCart home">
    <span className="brand-mark">⚗</span>

    <span>
      <strong>PetalCart</strong>
      <small>Automation Lab</small>
    </span>
  </a>

  <nav aria-label="Primary navigation">
    <a href="/#catalog">Shop Flowers</a>
    <a href="/#labs">Practice Lab</a>
    <a href="/#bug-lab">Create Bug</a>
    <a href="/#scenarios">Test Scenarios</a>
    <a href="/#guide">Guide</a>
  </nav>
</header>
    <main className="chatbot-testing-page">
      <section className="chatbot-lab" id="chatbot-testing">
        <div className="chatbot-test-heading">
          <h3 className="eyebrow">Chatbot automation testing</h3>
          <h2>Test Flora’s intent and response</h2>
          <h3>
            Run repeatable conversation cases and verify intent routing,
            response content, message order, and fallback behavior.
          </h3>
        </div>
        <SimulationNotice>
          Flora uses fixed, local responses for deterministic testing. It is not
          connected to an AI model or live conversational service.
        </SimulationNotice>
        <div className="chatbot-test-layout">
          <aside className="chatbot-cases">
            <h3>Test cases</h3>
            {chatbotTests.map((test, i) => (
              <button
                key={test.id}
                className={chatbotCase === test.id ? "active" : ""}
                onClick={() => {
                  setChatbotCase(test.id);
                  setChatbotRan(false);
                }}
                data-testid={`chatbot-case-${test.id}`}
              >
                <span>0{i + 1}</span>
                <div>
                  <b>{test.intent}</b>
                  <small>{test.message}</small>
                </div>
              </button>
            ))}
          </aside>

          <div className="chatbot-runner">
            {(() => {
              const test = chatbotTests.find((t) => t.id === chatbotCase)!;
              const result = recognizeIntent(test.message);
              const passed = chatbotFailure ? 2 : 4;
              const failed = chatbotFailure ? 2 : 0;

              const actual = chatbotFailure
                ? getIncorrectResponse(result.intent ?? "unknown")
                : result.intents.length > 0
                  ? result.intents.map((i) => getResponse(i)).join("\n\n")
                  : getResponse("unknown");
              return (
                <>
                  <div className="runner-bar">
                    <span>Flora test session</span>
                    <i>● Online</i>
                  </div>

                  <div className="runner-messages">
                    <p className="runner-bot">Hi! I’m Flora. How can I help?</p>
                    <p className="runner-user">{test.message}</p>

                    {chatbotRan && (
                      <p
                        className="runner-bot"
                        data-testid="chatbot-actual-response"
                      >
                        {actual}
                      </p>
                    )}
                  </div>

                  <div className="runner-actions">
                    <label>
                      <input
                        type="checkbox"
                        checked={chatbotFailure}
                        onChange={(e) => {
                          setChatbotFailure(e.target.checked);
                          setChatbotRan(false);
                        }}
                        data-testid="inject-chatbot-failure"
                      />{" "}
                      Inject incorrect response
                    </label>

                    <button
                      onClick={() => {
                        const start = performance.now();

                        setChatbotRan(true);

                        const end = performance.now();
                        setChatbotExecutionTime(
                          Math.max(1, Math.round(end - start)),
                        );
                        setChatbotLastRun(new Date().toLocaleTimeString());
                        showToast("Chatbot test executed successfully");
                        setChatbotRunCount((prev) => prev + 1);
                        setChatbotHistory((prev) => [
                          `${new Date().toLocaleTimeString()} - ${chatbotCase} - ${chatbotFailure ? "FAILED" : "PASSED"}`,
                          ...prev.slice(0, 4),
                        ]);
                      }}
                      data-testid="run-chatbot-test"
                    >
                      ▶ Run test
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
          <aside className="chatbot-assertions">
            <h3>Assertions</h3>
            {(() => {
              const test = chatbotTests.find((t) => t.id === chatbotCase)!;
              const result = recognizeIntent(test.message);
              const assertions = [
                ["User message sent", true],
                ["Intent detected correctly", !chatbotFailure],
                [test.expected, !chatbotFailure],
                ["Bot reply follows user message", true],
              ];
              const totalTests = assertions.length;
              const passedTests = assertions.filter(([, pass]) => pass).length;
              const passPercentage = Math.round(
                (passedTests / totalTests) * 100,
              );

              return (
                <>
                  {assertions.map(([label, pass], i) => (
                    <div
                      key={String(label)}
                      className={
                        !chatbotRan ? "pending" : pass ? "pass" : "fail"
                      }
                    >
                      <span>{!chatbotRan ? "○" : pass ? "✓" : "×"}</span>
                      <p>{label}</p>
                    </div>
                  ))}
                  {chatbotRan && (
                    <div
                      className={`chatbot-summary ${chatbotFailure ? "failed" : "passed"}`}
                      role="status"
                      data-testid="chatbot-test-result"
                    >
                      <b>
                        {chatbotFailure
                          ? `${2} passed · ${2} failed`
                          : `${4} passed · ${0} failed`}
                      </b>
                      <small>
                        {chatbotFailure
                          ? "Test failed — review response mapping"
                          : "All chatbot assertions passed"}
                      </small>
                      <p data-testid="chatbot-execution-time">
                        Execution Time: {chatbotExecutionTime} ms
                      </p>
                      <p data-testid="chatbot-run-count">
                        Test Runs: {chatbotRunCount}
                      </p>
                      <p data-testid="chatbot-pass-percentage">
                        Pass Rate: {passPercentage}%
                      </p>
                      <p data-testid="chatbot-overall-status">
                        Overall Status:{" "}
                        {passPercentage === 100 ? "PASSED ✅" : "FAILED ❌"}
                      </p>
                      {chatbotHistory.length > 0 && (
                        <div className="chatbot-history">
                          <h4 style={{ fontWeight: "bold", fontSize: "18px" }}>
                            Recent Test Runs
                          </h4>

                          <ul data-testid="chatbot-history">
                            {chatbotHistory.map((item, index) => (
                              <li key={index}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </>
              );
            })()}
          </aside>
        </div>
      </section>
      {/* Chatbot Testing – Phase 1 to Phase 4 and runner test cases */}
<section className="chatbot-test-case-section">
  <h2>Chatbot Testing Test Cases</h2>

  <div className="chatbot-test-case-grid">
    <article>
      <h3>Core Responses</h3>
      <ol>
        {coreResponseTestCases.map((testCase) => (
          <li key={testCase}>{testCase}</li>
        ))}
      </ol>
    </article>

    <article>
      <h3>Intent Recognition</h3>
      <ol>
        {intentRecognitionTestCases.map((testCase) => (
          <li key={testCase}>{testCase}</li>
        ))}
      </ol>
    </article>

    <article>
      <h3>Entity Extraction</h3>
      <ol>
        {entityExtractionTestCases.map((testCase) => (
          <li key={testCase}>{testCase}</li>
        ))}
      </ol>
    </article>

    <article>
      <h3>Context Memory</h3>
      <ol>
        {contextMemoryTestCases.map((testCase) => (
          <li key={testCase}>{testCase}</li>
        ))}
      </ol>
    </article>

    <article>
      <h3>Automation Runner</h3>
      <ol>
        {chatbotRunnerTestCases.map((testCase) => (
          <li key={testCase}>{testCase}</li>
        ))}
      </ol>
    </article>
  </div>
</section>
    </main>
    </>
  );
}
