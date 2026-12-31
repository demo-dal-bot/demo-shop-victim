/**
 * DemoShop Storefront Crash Simulator (Person C)
 *
 * Plain ES module JS with ZERO API keys.
 * Sends realistic production crash events to Person B's POST /api/webhook-crash
 * using payloads loaded from /demo-data/sample-crashes.json (with an inline backup).
 */

const WEBHOOK_ENDPOINT = "/api/webhook-crash";
const SAMPLE_CRASHES_URL = "../demo-data/sample-crashes.json";

// Minimal inline backup in case sample-crashes.json fails to load locally.
const FALLBACK_CRASHES = {
  "crash-payment-null-coupon": {
    id: "crash-payment-null-coupon",
    severity: "CRITICAL",
    service: "demo-shop-victim",
    environment: "production",
    http_status: 500,
    route: "POST /api/checkout",
    file_path: "src/payment.js",
    line: 42,
    error_type: "TypeError",
    error_message: "Cannot read properties of null (reading 'trim')",
    stack_trace:
      "TypeError: Cannot read properties of null (reading 'trim')\n" +
      "    at applyCoupon (src/payment.js:42:22)\n" +
      "    at handleCheckout (src/payment.js:78:25)",
    request_payload: {
      order_id: "ORD-8842",
      amount_inr: 2499,
      currency: "INR",
      coupon: null,
      customer_id: "cust_1042"
    },
    source: "demo-store"
  },
  "crash-orders-missing-await": {
    id: "crash-orders-missing-await",
    severity: "HIGH",
    service: "demo-shop-victim",
    environment: "production",
    http_status: 500,
    route: "GET /api/orders/:id/confirm",
    file_path: "src/orders.js",
    line: 27,
    error_type: "TypeError",
    error_message: "Cannot read properties of undefined (reading 'toLowerCase')",
    stack_trace:
      "TypeError: Cannot read properties of undefined (reading 'toLowerCase')\n" +
      "    at sendOrderConfirmation (src/orders.js:27:31)\n" +
      "    at getOrderReceipt (src/orders.js:54:18)",
    request_payload: {
      order_id: "ORD-8843",
      user_id: "usr_2091",
      channel: "email"
    },
    source: "demo-store"
  }
};

const couponInput = document.getElementById("coupon-input");
const heroBtn = document.getElementById("btn-hero-crash");
const backupBtn = document.getElementById("btn-backup-crash");
const statusDot = document.getElementById("status-dot");
const statusText = document.getElementById("status-text");
const responseLog = document.getElementById("response-log");

let crashCatalog = { ...FALLBACK_CRASHES };

async function loadCrashCatalog() {
  try {
    const res = await fetch(SAMPLE_CRASHES_URL);
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.crashes)) {
      const next = {};
      for (const crash of data.crashes) {
        if (crash && crash.id) next[crash.id] = crash;
      }
      crashCatalog = { ...FALLBACK_CRASHES, ...next };
    }
  } catch {
    // Keep FALLBACK_CRASHES so the demo button always works.
  }
}

function setStatus(kind, message, detailsObj) {
  statusDot.className = "dot";
  if (kind === "ok") statusDot.classList.add("ok");
  if (kind === "err") statusDot.classList.add("err");
  if (kind === "warn") statusDot.classList.add("warn");

  statusText.textContent = message;
  responseLog.textContent = JSON.stringify(detailsObj, null, 2);
}

function setButtonsDisabled(disabled) {
  heroBtn.disabled = disabled;
  backupBtn.disabled = disabled;
}

async function triggerCrash(crashId, extraOverrides = {}) {
  const template = crashCatalog[crashId];
  if (!template) {
    setStatus("err", `Unknown crash template: ${crashId}`, { crashId });
    return;
  }

  const payload = {
    ...template,
    timestamp: new Date().toISOString(),
    request_payload: {
      ...(template.request_payload || {}),
      ...extraOverrides
    }
  };

  setButtonsDisabled(true);
  setStatus("warn", `Sending crash to ${WEBHOOK_ENDPOINT}...`, { sent: payload });

  try {
    const res = await fetch(WEBHOOK_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const rawText = await res.text();
    let body;
    try {
      body = JSON.parse(rawText);
    } catch {
      body = rawText || "(empty response body)";
    }

    if (res.ok) {
      setStatus("ok", `Webhook accepted (HTTP ${res.status}) — check Dashboard!`, {
        status: res.status,
        endpoint: WEBHOOK_ENDPOINT,
        response: body,
        sent: payload
      });
    } else if (res.status === 404 || res.status === 405) {
      setStatus(
        "warn",
        `HTTP ${res.status} — /api/webhook-crash is not deployed yet (Person B owns it).`,
        {
          status: res.status,
          endpoint: WEBHOOK_ENDPOINT,
          response: body,
          sent: payload
        }
      );
    } else {
      setStatus("err", `Webhook returned HTTP ${res.status}.`, {
        status: res.status,
        endpoint: WEBHOOK_ENDPOINT,
        response: body,
        sent: payload
      });
    }
  } catch (err) {
    setStatus(
      "err",
      `Network error reaching ${WEBHOOK_ENDPOINT} (is the server running?).`,
      {
        error: err.message,
        sent: payload
      }
    );
  } finally {
    setButtonsDisabled(false);
  }
}

heroBtn.addEventListener("click", () => {
  const rawCoupon = couponInput.value.trim();
  const couponValue = rawCoupon.length > 0 ? rawCoupon : null;
  triggerCrash("crash-payment-null-coupon", { coupon: couponValue });
});

backupBtn.addEventListener("click", () => {
  triggerCrash("crash-orders-missing-await");
});

loadCrashCatalog();
