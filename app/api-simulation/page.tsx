"use client";

import AdvancedLabNav from "../components/AdvancedLabNav";
import SimulationNotice from "../components/SimulationNotice";
import { useEffect, useRef, useState } from "react";
import "./security.css";
import "./performance.css";
import "./test-cases.css";
import "./api-testing.css";

export default function ApiSimulationPage() {
  const [apiMode, setApiMode] = useState("success");
  const [apiStatus, setApiStatus] = useState("idle");
  const [isHydrated, setIsHydrated] = useState(false);
  const [apiElapsed, setApiElapsed] = useState(0);
  const apiTimer = useRef<ReturnType<typeof window.setTimeout> | null>(null);
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [securityScenario, setSecurityScenario] = useState("valid-token");
  const [securityResult, setSecurityResult] = useState("");
  // Phase 5 – Performance and reliability testing state
const [performanceScenario, setPerformanceScenario] = useState("normal");
const [performanceResult, setPerformanceResult] = useState("");
const [performanceTime, setPerformanceTime] = useState<number | null>(null);
const [retryCount, setRetryCount] = useState(0);
// Phase 6 – API Data Validation state
const [validationScenario, setValidationScenario] = useState("valid-data");
const [validationResult, setValidationResult] = useState("");


// Phase 4 – Authentication and security test cases
const securityTestCases = [
  "Verify access with a valid token",
  "Verify request without a token",
  "Verify access with an invalid token",
  "Verify access with an expired token",
  "Verify insufficient role permissions",
  "Verify protected endpoint access",
  "Verify authorization header masking",
  "Verify error response schema",
  "Verify sensitive information is not exposed",
  "Verify Reset Test clears the result",
];

// Phase 5 – Performance and reliability test cases
const performanceTestCases = [
  "Verify normal API response",
  "Verify response completes under 500 ms",
  "Verify slow-response handling",
  "Verify request-timeout handling",
  "Verify retry after temporary failure",
  "Verify retry count is recorded",
  "Verify request succeeds after retry",
  "Verify 429 Too Many Requests handling",
  "Verify Retry-After value",
  "Verify network-failure handling",
  "Verify failure after maximum retries",
  "Verify response status and schema",
  "Verify response-time measurement",
  "Verify performance assertions",
  "Verify reliability assertions",
];
// Phase 1 – Basic API simulation test cases
const basicApiTestCases = [
  "Verify successful GET request",
  "Verify flower catalog response",
  "Verify empty response scenario",
  "Verify delayed response scenario",
  "Verify loading indicator appears",
  "Verify response status is displayed",
  "Verify response headers are displayed",
  "Verify response body matches the expected schema",
];

// Phase 2 – Status code and error test cases
const errorResponseTestCases = [
  "Verify 200 OK response",
  "Verify 201 Created response",
  "Verify 400 Bad Request response",
  "Verify 401 Unauthorized response",
  "Verify 403 Forbidden response",
  "Verify 404 Not Found response",
  "Verify 500 Internal Server Error response",
  "Verify error message and error schema",
  "Verify response-time pass or fail result",
];

// Phase 3 – CRUD operation test cases
const crudTestCases = [
  "Verify POST creates a new flower",
  "Verify POST returns 201 Created",
  "Verify PUT completely updates a flower",
  "Verify PUT returns the updated object",
  "Verify PATCH partially updates a flower",
  "Verify PATCH returns only the updated fields",
  "Verify DELETE removes a flower",
  "Verify DELETE returns 204 No Content",
  "Verify request headers and request body",
  "Verify catalog preview reflects each operation",
];

const dataValidationTestCases = [
  "Verify complete API response data",
  "Verify all required fields are present",
  "Verify missing required field handling",
  "Verify field data types are correct",
  "Verify invalid data type handling",
  "Verify response values match expected values",
  "Verify duplicate product ID detection",
  "Verify valid data returns PASS",
  "Verify invalid data returns FAIL",
  "Verify displayed JSON changes with the selected scenario",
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
    {
      id: "garden-glow-deluxe",
      name: "Garden Glow Deluxe",
      type: "Mixed",
      price: 79,
      icon: "🌼",
      color: "gold",
      stock: "In stock",
      image: "/products/garden-glow-deluxe.webp",
      imageAlt:
        "Luxury arrangement with golden ranunculus, peach dahlias, white roses, eucalyptus, and seasonal greenery in a glass vase",
    },
  ];

  useEffect(() => {
  setIsHydrated(true);
}, []);

  const updatedFlower = flowers[12];
  const flower = flowers.find((f) => f.id === "garden-glow");
  const runApiSimulation = () => {
    cancelApiTimer();
    setApiStatus("loading");
    setApiElapsed(0);
    const mode = apiMode;
    const delay =
      mode === "delayed"
        ? Math.floor(Math.random() * 1500) + 1500
        : Math.floor(Math.random() * 600) + 200;
    apiTimer.current = setTimeout(() => {
      setApiStatus(mode === "delayed" ? "success" : mode);
      setApiElapsed(delay);
      apiTimer.current = null;
    }, delay);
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
  let apiMethod = "GET";
  let apiEndpoint = "/api/v1/flowers?featured=true";

  switch (apiStatus) {
    case "created":
      apiMethod = "POST";
      apiEndpoint = "/api/v1/flowers";
      break;
    case "updated": // 200 OK
      apiMethod = "PUT";
      apiEndpoint = "/api/v1/flowers/101";
      break;

    case "patched": // 200 OK
      apiMethod = "PATCH";
      apiEndpoint = "/api/v1/flowers/101";
      break;

    case "deleted": // 204 No Content
      apiMethod = "DELETE";
      apiEndpoint = "/api/v1/flowers/101";
      break;

    case "forbidden":
      apiMethod = "GET";
      apiEndpoint = "/api/v1/admin";
      break;

    case "notfound":
      apiMethod = "GET";
      apiEndpoint = "/api/v1/flowers/999";
      break;

    case "servererror":
      apiMethod = "POST";
      apiEndpoint = "/api/v1/orders";
      break;
  }
// Phase 4 – Run API authentication and security test
  function runSecurityTest() {
  const responses: Record<string, object> = {
    "valid-token": {
      status: 200,
      message: "Authentication successful",
      access: "granted",
    },
    "missing-token": {
      status: 401,
      error: "UNAUTHORIZED",
      message: "Authentication token is required.",
    },
    "invalid-token": {
      status: 401,
      error: "INVALID_TOKEN",
      message: "The authentication token is invalid.",
    },
    "expired-token": {
      status: 401,
      error: "TOKEN_EXPIRED",
      message: "The authentication token has expired.",
    },
    "forbidden-role": {
      status: 403,
      error: "FORBIDDEN",
      message: "You do not have permission to access this resource.",
    },
  };

  setSecurityResult(
    JSON.stringify(responses[securityScenario], null, 2),
  );
}

// Phase 5 – Run performance and reliability test
function runPerformanceTest() {
  const results: Record<
    string,
    { time: number; retries: number; response: object }
  > = {
    normal: {
      time: 320,
      retries: 0,
      response: {
        status: 200,
        message: "Request completed successfully",
      },
    },
    slow: {
      time: 2200,
      retries: 0,
      response: {
        status: 200,
        message: "Request completed with a slow response",
      },
    },
    timeout: {
      time: 5000,
      retries: 0,
      response: {
        status: 408,
        error: "REQUEST_TIMEOUT",
        message: "The request exceeded the timeout limit.",
      },
    },
    retry: {
      time: 1250,
      retries: 2,
      response: {
        status: 200,
        message: "Request succeeded after two retries",
      },
    },
    "rate-limit": {
      time: 180,
      retries: 0,
      response: {
        status: 429,
        error: "TOO_MANY_REQUESTS",
        message: "Rate limit exceeded. Try again later.",
        retryAfter: 60,
      },
    },
    "network-error": {
      time: 0,
      retries: 3,
      response: {
        status: "N/A",
        error: "NETWORK_ERROR",
        message: "Unable to connect to the API server.",
      },
    },
  };

  const result = results[performanceScenario];

  setPerformanceTime(result.time);
  setRetryCount(result.retries);
  setPerformanceResult(JSON.stringify(result.response, null, 2));
}

//Phase 6 – Run API data validation test
const runDataValidation = () => {
  if (validationScenario === "valid-data") {
    setValidationResult("PASS: Response data is complete and valid.");
  } else if (validationScenario === "missing-field") {
    setValidationResult("FAIL: Required field 'price' is missing.");
  } else if (validationScenario === "invalid-type") {
    setValidationResult("FAIL: Field 'price' must be a number.");
  } else if (validationScenario === "duplicate-data") {
    setValidationResult("FAIL: Duplicate product ID detected.");
  }
};

const getValidationData = () => {
  switch (validationScenario) {
    case "missing-field":
      return {
        id: 12,
        name: "Garden Glow",
      };

    case "invalid-type":
      return {
        id: 12,
        name: "Garden Glow",
        price: "59",
      };

    case "duplicate-data":
      return [
        {
          id: 12,
          name: "Garden Glow",
          price: 59,
        },
        {
          id: 12,
          name: "Rose Reverie",
          price: 65,
        },
      ];

    default:
      return {
        id: 12,
        name: "Garden Glow",
        price: 59,
      };
  }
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
      <main>
        {
          <section className="api-lab" id="api-simulation">
            <div className="api-heading">
              <p className="eyebrow">API response simulation</p>
              <h2>Test the flower catalog endpoint</h2>
              <p>
                Control the mock server response and practice assertions for
                loading, successful, empty, failed, and slow requests.
              </p>
            </div>
            <SimulationNotice>
              Responses, status codes, delays, and JSON bodies are generated in
              the browser. No request is sent to a real backend API.
            </SimulationNotice>
            <div className="api-workbench">
              <div className="api-request">
                <div className="endpoint">
                  <span className="method">{apiMethod}</span>
                  <span className="endpoint-path">{apiEndpoint}</span>
                </div>
                <label>
                  Response scenario
                  <select
                    value={apiMode}
                    onChange={(e) => {
                      cancelApiTimer();
                      setApiMode(e.target.value);
                      setApiStatus("idle");
                      setApiElapsed(0);
                    }}
                    data-testid="api-scenario"
                  >
                    <option value="success">200 · Success</option>
                    <option value="empty">200 · Empty response</option>
                    <option value="delayed">200 · Delayed response</option>
                    <option value="created">201 · Created</option>
                    <option value="updated">200 · Updated </option>
                    <option value="patched">200 · Partially Updated</option>
                    <option value="deleted">204 · Deleted </option>
                    <option value="badrequest">400 · Bad Request</option>
                    <option value="unauthorized">401 · Unauthorized</option>
                    <option value="forbidden">403 · Forbidden</option>
                    <option value="notfound">404 · Not Found</option>
                    <option value="servererror">
                      500 Internal Server Error
                    </option>
                  </select>
                </label>
                
<button
  type="button"
  onClick={runApiSimulation}
  disabled={!isHydrated || apiStatus === "loading"}
  data-testid="send-api-request"
>
  {apiStatus === "loading" ? "Requesting…" : "▶ Send request"}
</button>

                <div className="api-headers">
                  <h4>Request Headers</h4>
                  <pre data-testid="api-request-headers">
                    {`Accept: application/json
Content-Type: application/json
Authorization: Bearer ********
User-Agent: PetalCart-TestLab/1.0`}
                  </pre>
                </div>
                <div className="api-headers">
                  <h4>Request Body</h4>
                  <pre data-testid="api-request-body">
                    {apiStatus === "success" || apiStatus === "empty"
                      ? "{}"
                      : apiStatus === "created"
                        ? JSON.stringify(
                            {
                              name: "Garden Glow",
                              type: "Mixed",
                              price: 72,
                              quantity: 1,
                            },
                            null,
                            2,
                          )
                        : apiStatus === "updated"
                          ? JSON.stringify(
                              {
                                id: 101,
                                name: "Garden Glow Deluxe",
                                type: "Mixed",
                                price: 79,
                                quantity: 2,
                              },
                              null,
                              2,
                            )
                          : apiStatus === "patched"
                            ? JSON.stringify(
                                {
                                  price: 79,
                                },
                                null,
                                2,
                              )
                            : apiStatus === "deleted"
                              ? "No Request Body"
                              : apiStatus === "badrequest"
                                ? JSON.stringify(
                                    {
                                      flowerId: "",
                                      quantity: 0,
                                    },
                                    null,
                                    2,
                                  )
                                : apiStatus === "unauthorized"
                                  ? "{}"
                                  : apiStatus === "forbidden"
                                    ? "{}"
                                    : apiStatus === "notfound"
                                      ? JSON.stringify(
                                          {
                                            flowerId: "flower-123",
                                          },
                                          null,
                                          2,
                                        )
                                      : "{}"}
                  </pre>
                </div>
                <div className="api-hints">
                  <b>Automation checks</b>
                  <ul>
                    <li>Assert the loading indicator appears.</li>
                    <li>Verify the HTTP status and response schema.</li>
                    <li>Confirm empty and error messages are visible.</li>
                    <li>Measure response time for the delayed case.</li>
                  </ul>
                </div>
              </div>
              <div className="api-preview">
                <header>
                  <span>Catalog preview</span>
                  <small data-testid="api-ui-state">State: {apiStatus}</small>
                </header>
                <div className="api-preview-body">
                  {apiStatus === "idle" && (
                    <div className="api-placeholder">
                      <span>↗</span>
                      <h3>Send a mock request</h3>
                      <p>Select a response scenario to begin.</p>
                    </div>
                  )}
                  {apiStatus === "loading" && (
                    <div
                      className="api-loading"
                      role="status"
                      data-testid="api-loading"
                    >
                      <i />
                      <i />
                      <i />
                      <p>Loading fresh flowers…</p>
                    </div>
                  )}
                  {apiStatus === "success" && (
                    <div className="api-products" data-testid="api-success">
                      {flowers.slice(0, 3).map((f) => (
                        <article key={f.id}>
                          <span>{f.icon}</span>
                          <div>
                            <b>{f.name}</b>
                            <small>
                              {f.type} · ${f.price}
                            </small>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}

                  {apiStatus === "empty" && (
                    <div className="api-empty" data-testid="api-empty">
                      <span>♧</span>
                      <h3>No featured flowers</h3>
                      <p>Try again later or browse the full catalog.</p>
                    </div>
                  )}

                  {apiStatus === "servererror" && (
                    <div
                      className="api-error"
                      role="alert"
                      data-testid="api-error"
                    >
                      <span>!</span>
                      <h3>We couldn’t load the flowers</h3>
                      <p>Internal server error. Please retry the request.</p>
                      <button onClick={runApiSimulation}>Retry</button>
                    </div>
                  )}
                  {apiStatus === "updated" && (
                    <div className="api-success">
                      <span>
                        <img
                          src="/products/garden-glow-delux.webp"
                          alt="Garden Glow Deluxe"
                          width={70}
                          height={70}
                        />
                      </span>
                      <div>
                        <h3>{flowers[12].name} updated successfully</h3>
                        <p>
                          The selected flower has been updated in the catalog.
                        </p>
                      </div>
                    </div>
                  )}
                  {apiStatus === "patched" && (
                    <div className="api-success">
                      <span className="success-icon" aria-hidden="true">
                        🌸
                      </span>
                      <h3>Price updated successfully</h3>

                      <div className="updated-details">
                        <p>
                          <strong>Flower:</strong> Garden Glow Deluxe
                        </p>
                        <p>
                          <strong>New price:</strong> $79.00
                        </p>
                      </div>

                      <p>The selected flower was partially updated.</p>
                    </div>
                  )}
                  {apiStatus === "deleted" && (
                    <div className="api-success">
                      <span></span>
                      <h3>Flower deleted successfully</h3>
                      <p>
                        The selected flower has been removed from the catalog.
                      </p>
                    </div>
                  )}

                  {apiStatus === "created" && (
                    <div className="api-products" data-testid="api-created">
                      <article>
                        <span>
                          <img
                            src="/products/garden-glow.webp"
                            alt="Garden Glow"
                            width={70}
                            height={70}
                          />
                        </span>
                        <div>
                          <b>Garden Glow</b>
                          <small>Mixed · $72</small>
                          <p style={{ color: "green", marginTop: "4px" }}>
                            New flower created successfully !!
                          </p>
                        </div>
                      </article>
                    </div>
                  )}
                  {apiStatus === "unauthorized" && (
                    <div className="api-error" data-testid="api-unauthorized">
                      <span>🔒</span>
                      <h3>Unauthorized</h3>
                      <h4>You must sign in to access the flower catalog.</h4>
                      <button onClick={runApiSimulation}>Login</button>
                    </div>
                  )}
                  {apiStatus === "badrequest" && (
                    <div className="api-error" data-testid="api-badrequest">
                      <span>⚠️</span>
                      <h3>Bad Request</h3>
                      <h4>
                        The request contains invalid or missing parameters.
                      </h4>
                      <button onClick={runApiSimulation}>Try Again</button>
                    </div>
                  )}
                  {apiStatus === "forbidden" && (
                    <div className="api-error" data-testid="api-forbidden">
                      <span>⛔</span>
                      <h3>Access Forbidden</h3>
                      <p>
                        You don't have permission to view this flower catalog.
                      </p>
                    </div>
                  )}
                  {apiStatus === "notfound" && (
                    <div className="api-empty" data-testid="api-notfound">
                      <span>🔍</span>
                      <h3>404 - Resource Not Found</h3>
                      <p>The requested flower could not be found.</p>
                    </div>
                  )}
                </div>
              </div>
              <div className="api-response">
                <header>
                  <span>Response inspector</span>
                  {apiStatus !== "idle" && apiStatus !== "loading" && (
                    <b className={apiStatus === "error" ? "bad" : "good"}>
                      {apiStatus === "error"
                        ? "500 Internal Server Error"
                        : "200 OK"}
                    </b>
                  )}
                </header>

                <div className="api-headers">
                  <h4>Response Headers</h4>
                  <pre
                    className="api-response-headers"
                    data-testid="api-response-headers"
                  >
                    {`Content-Type: application/json
Content-Length: 642
Server: PetalCart Mock API
Cache-Control: no-cache`}
                  </pre>
                </div>

                <pre
                  className="api-response-body"
                  data-testid="api-response-body"
                >
                  {apiStatus === "idle"
                    ? "// Response will appear here"
                    : apiStatus === "loading"
                      ? "// Waiting for server…"
                      : apiStatus === "error"
                        ? JSON.stringify(
                            {
                              error: "INTERNAL_SERVER_ERROR",
                              message: "Unable to retrieve flower catalog",
                              requestId: "req_fl_500",
                            },
                            null,
                            2,
                          )
                        : apiStatus === "empty"
                          ? JSON.stringify(
                              { data: [], count: 0, hasMore: false },
                              null,
                              2,
                            )
                          : apiStatus === "created"
                            ? JSON.stringify(
                                {
                                  id: "fl_1001",
                                  message: "Flower created successfully",
                                  status: "created",
                                  data: {
                                    id: "garden-glow",
                                    name: "Garden Glow",
                                    type: "Mixed",
                                    price: 72,
                                    inStock: true,
                                  },
                                },
                                null,
                                2,
                              )
                            : apiStatus === "updated"
                              ? JSON.stringify(
                                  {
                                    message: "Flower updated successfully",
                                    status: "updated",
                                    data: {
                                      id: 101,
                                      name: "Garden Glow Deluxe",
                                      type: "Mixed",
                                      price: 79,
                                      quantity: 2,
                                    },
                                  },
                                  null,
                                  2,
                                )
                              : apiStatus === "patched"
                                ? JSON.stringify(
                                    {
                                      message:
                                        "Flower partially updated successfully",
                                      status: "patched",
                                      data: {
                                        id: 101,
                                        price: 79,
                                      },
                                    },
                                    null,
                                    2,
                                  )
                                : apiStatus === "deleted"
                                  ? ""
                                  : apiStatus === "unauthorized"
                                    ? JSON.stringify(
                                        {
                                          error: "UNAUTHORIZED",
                                          message:
                                            "Authentication token is missing or invalid.",
                                          status: 401,
                                          timestamp: "2026-07-28T10:30:00Z",
                                        },
                                        null,
                                        2,
                                      )
                                    : apiStatus === "badrequest"
                                      ? JSON.stringify(
                                          {
                                            error: "BAD_REQUEST",
                                            message:
                                              "The request contains invalid or missing parameters.",
                                            status: 400,
                                            details: [
                                              "flowerId is required",
                                              "quantity must be greater than 0",
                                            ],
                                          },
                                          null,
                                          2,
                                        )
                                      : apiStatus === "servererror"
                                        ? JSON.stringify(
                                            {
                                              status: 500,
                                              error: "Internal Server Error",
                                              message:
                                                "Unable to process the request. Please try again.",
                                            },
                                            null,
                                            2,
                                          )
                                        : apiStatus === "forbidden"
                                          ? JSON.stringify(
                                              {
                                                error: "FORBIDDEN",
                                                message:
                                                  "No permission to access this resource.",
                                                status: 403,
                                                path: "/api/v1/flowers",
                                              },
                                              null,
                                              2,
                                            )
                                          : apiStatus === "notfound"
                                            ? JSON.stringify(
                                                {
                                                  error: "NOT_FOUND",
                                                  message:
                                                    "The requested flower was not found.",
                                                  status: 404,
                                                  path: "/api/v1/flowers/flower-123",
                                                },
                                                null,
                                                2,
                                              )
                                            : JSON.stringify(
                                                {
                                                  data: flowers
                                                    .slice(0, 3)
                                                    .map((f) => ({
                                                      id: f.id,
                                                      name: f.name,
                                                      price: f.price,
                                                      inStock: true,
                                                    })),
                                                  count: 3,
                                                  hasMore: true,
                                                },
                                                null,
                                                2,
                                              )}
                </pre>
                <dl>
                  <div>
                    <dt>Status assertion</dt>
                    <dd>
                      {apiStatus === "idle" || apiStatus === "loading"
                        ? "Pending"
                        : apiStatus === "success"
                          ? "✓ 200 OK"
                          : apiStatus === "empty"
                            ? "✓ 200 OK"
                            : apiStatus === "created"
                              ? "✓ 201 Created"
                              : apiStatus === "updated"
                                ? "✓ 200 OK"
                                : apiStatus === "patched"
                                  ? "✓ 200 OK"
                                  : apiStatus === "deleted"
                                    ? "✓ 204 No Content"
                                    : apiStatus === "badrequest"
                                      ? "✓ 400 Bad Request"
                                      : apiStatus === "unauthorized"
                                        ? "✓ 401 Unauthorized"
                                        : apiStatus === "forbidden"
                                          ? "✓ 403 Forbidden"
                                          : apiStatus === "notfound"
                                            ? "✓ 404 Not Found"
                                            : "✓ 500 Internal Server Error"}
                    </dd>
                  </div>
                  <div>
                    <dt>Schema assertion</dt>
                    <dd>
                      {apiStatus === "idle" || apiStatus === "loading"
                        ? "Pending"
                        : apiStatus === "success"
                          ? "✓ Product array"
                          : apiStatus === "empty"
                            ? "✓ Empty data array"
                            : apiStatus === "created"
                              ? "✓ Created object"
                              : apiStatus === "updated"
                                ? "✓ Updated object"
                                : apiStatus === "patched"
                                  ? "✓ Partially updated object"
                                  : apiStatus === "deleted"
                                    ? "✓ Empty response body"
                                    : apiStatus === "badrequest"
                                      ? "✓ Validation error"
                                      : apiStatus === "unauthorized"
                                        ? "✓ Authentication error"
                                        : apiStatus === "forbidden"
                                          ? "✓ Authorization error"
                                          : apiStatus === "notfound"
                                            ? "✓ Resource not found"
                                            : "✓ Error object"}
                    </dd>
                  </div>
                  <div>
                    <dt>Response time</dt>
                    <dd>
                      {apiElapsed
                        ? `${apiElapsed} ms ${apiElapsed < 500 ? "✓ PASS" : "✗ FAIL"}`
                        : "Pending"}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </section>
        }
        {/* Phase 4 and Phase 5 layout */}
        <div className="advanced-api-phases">
        {/* Phase 4 – API Authentication and Security Testing */}
        <section className="api-security-section">
          <h2>Authentication &amp; Security Testing</h2>
          <label htmlFor="security-scenario">Authentication scenario</label>
          <select
            id="security-scenario"
            value={securityScenario}
            onChange={(e) => setSecurityScenario(e.target.value)}
          >
            <option value="valid-token">Valid token</option>
            <option value="missing-token">Missing token</option>
            <option value="invalid-token">Invalid token</option>
            <option value="expired-token">Expired token</option>
            <option value="forbidden-role">Insufficient permissions</option>
          </select>
          {/* Phase 4 – Protected API endpoint */}
<div className="security-endpoint">
  <span>GET</span>
  <code>/api/v1/admin/flowers</code>
</div>
          {/* Phase 4 – Authentication request headers */}
<div className="security-request">
  <h3>Request Headers</h3>

  <pre>
    {securityScenario === "missing-token"
      ? `Accept: application/json
Authorization: Not provided`
      : securityScenario === "invalid-token"
        ? `Accept: application/json
Authorization: Bearer invalid-token`
        : securityScenario === "expired-token"
          ? `Accept: application/json
Authorization: Bearer expired-token`
          : `Accept: application/json
Authorization: Bearer ********`}
  </pre>
</div>
          <button
  type="button"
  onClick={runSecurityTest}
  data-testid="run-security-test"
>
  ▶ Run security test
</button>
{/* Phase 4 – Reset security test */}
<button
  type="button"
  className="security-reset"
  onClick={() => {
    setSecurityScenario("valid-token");
    setSecurityResult("");
  }}
>
  Reset test
</button>
{/* Phase 4 – Security test response */}
{securityResult && (
  <div className="security-response">
    <h3>Security Response</h3>

    <pre data-testid="security-response">
      {securityResult}
    </pre>
  </div>
)}
          {}
        </section>
        {/* Phase 5 – API Performance and Reliability Testing */}
<section className="api-performance-section">
  <h2>API Performance and Reliability Testing</h2>
{/* Phase 5 – Performance testing scenario */}
<label htmlFor="performance-scenario">Performance scenario</label>

<select
  id="performance-scenario"
  value={performanceScenario}
  onChange={(e) => {
    setPerformanceScenario(e.target.value);
    setPerformanceResult("");
    setPerformanceTime(null);
    setRetryCount(0);
  }}
>
  <option value="normal">Normal response</option>
  <option value="slow">Slow response</option>
  <option value="timeout">Request timeout</option>
  <option value="retry">Retry after failure</option>
  <option value="rate-limit">Rate limit exceeded</option>
  <option value="network-error">Network failure</option>
</select>
{/* Phase 5 – Performance and reliability assertions */}
<div className="performance-assertions">
  <p>
    <span>Performance assertion</span>
    <strong>
      {performanceScenario === "normal" ? "✓ Response under 500 ms" :
       performanceScenario === "slow" ? "✕ Response exceeded 500 ms" :
       performanceScenario === "timeout" ? "✕ Request timed out" :
       performanceScenario === "retry" ? "✓ Retry completed successfully" :
       performanceScenario === "rate-limit" ? "✓ 429 response handled" :
       "✕ Network connection failed"}
    </strong>
  </p>

  <p>
    <span>Reliability assertion</span>
    <strong>
      {performanceScenario === "retry"
        ? `✓ Succeeded after ${retryCount} retries`
        : performanceScenario === "network-error"
          ? `✕ Failed after ${retryCount} retries`
          : "✓ Expected behavior confirmed"}
    </strong>
  </p>
</div>
 {/* Phase 5 – Run performance test */}
<button
  type="button"
  onClick={runPerformanceTest}
  data-testid="run-performance-test"
>
  ▶ Run performance test
</button>
{/* Phase 5 – Performance test response */}
{performanceResult && (
  <div className="performance-response">
    <h3>Performance Response</h3>

    <pre data-testid="performance-response">
      {performanceResult}
    </pre>

    <div className="performance-metrics">
      <p>
        <span>Response time</span>
        <strong>{performanceTime} ms</strong>
      </p>

      <p>
        <span>Retry count</span>
        <strong>{retryCount}</strong>
      </p>
    </div>
  </div>
)}
</section>
{/* API Testing – Phase 4 and Phase 5 test cases */}
{/* API Testing – Phase 1 to Phase 5 test cases */}

</div>
<section className="api-phase-card">
  <h2>API Data Validation and Workflow Testing</h2>

  <div className="api-validation-controls">
    <label htmlFor="validation-scenario">
      Validation Scenario
    </label>

    <select
      id="validation-scenario"
      data-testid="validation-scenario"
      value={validationScenario}
      onChange={(e) => {
        setValidationScenario(e.target.value);
        setValidationResult("");
      }}
    >
      <option value="valid-data">Valid response data</option>
      <option value="missing-field">Missing required field</option>
      <option value="invalid-type">Invalid data type</option>
      <option value="duplicate-data">Duplicate product ID</option>
    </select>

    <button
      type="button"
      data-testid="run-data-validation"
      onClick={runDataValidation}
    >
      Run Data Validation
    </button>
  </div><div className="validation-response">
  <h3>API Response Data</h3>

  <pre data-testid="validation-response-data">
    {JSON.stringify(getValidationData(), null, 2)}
  </pre>
</div>

  {validationResult && (
    <div
      className={
        validationResult.startsWith("PASS")
          ? "validation-result validation-pass"
          : "validation-result validation-fail"
      }
      data-testid="validation-result"
    >
      {validationResult}
    </div>
  )}
</section>
<section className="api-test-cases">
  <h2>API Testing Test Cases</h2>

  <div className="test-case-columns">
    <article>
      <h3>Basic API Simulation</h3>
      <ol>
        {basicApiTestCases.map((testCase) => (
          <li key={testCase}>{testCase}</li>
        ))}
      </ol>
    </article>

    <article>
      <h3>Status Codes &amp; Error Handling</h3>
      <ol>
        {errorResponseTestCases.map((testCase) => (
          <li key={testCase}>{testCase}</li>
        ))}
      </ol>
    </article>

    <article>
      <h3>CRUD Operations</h3>
      <ol>
        {crudTestCases.map((testCase) => (
          <li key={testCase}>{testCase}</li>
        ))}
      </ol>
    </article>

    <article>
      <h3>Authentication &amp; Security</h3>
      <ol>
        {securityTestCases.map((testCase) => (
          <li key={testCase}>{testCase}</li>
        ))}
      </ol>
    </article>

    <article>
      <h3>Performance &amp; Reliability</h3>
      <ol>
        {performanceTestCases.map((testCase) => (
          <li key={testCase}>{testCase}</li>
        ))}
      </ol>
    </article>

    <article>
  <h3>Data Validation</h3>
  <ol>
    {dataValidationTestCases.map((testCase) => (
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
