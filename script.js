"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const CURRENCIES = {
    INR: {
      symbol: "₹",
      locale: "en-IN",
      rate: 1,
      unitWord: "rupees",
      extraSeatMonthly: 199,
      addonMonthly: 499,
    },
    USD: {
      symbol: "$",
      locale: "en-US",
      rate: 0.012,
      unitWord: "dollars",
      extraSeatMonthly: 3,
      addonMonthly: 6,
    },
    EUR: {
      symbol: "€",
      locale: "en-IE",
      rate: 0.011,
      unitWord: "euros",
      extraSeatMonthly: 3,
      addonMonthly: 5,
    },
  };

  const PLAN_META = {
    Starter: { includedSeats: 1, ctaLabel: "Start Free" },
    Professional: { includedSeats: 5, ctaLabel: "Choose Professional" },
    Team: { includedSeats: 20, ctaLabel: "Choose Team" },
  };

  const PROMO_CODES = {
    NEXORA10: { rate: 0.1, label: "10% off" },
    SAVE20: { rate: 0.2, label: "20% off" },
  };

  const YEARLY_DISCOUNT_FACTOR = 0.8;
  const TAX_RATE = 0.18;
  const SUBSCRIPTION_STORAGE_KEY = "nexora-subscription";

  const billingButtons = Array.from(document.querySelectorAll(".billing-option"));
  const currencyButtons = Array.from(document.querySelectorAll(".currency-option"));
  const planCards = Array.from(document.querySelectorAll(".plan-card"));
  const planButtons = Array.from(document.querySelectorAll(".plan-card .plan-button"));
  const selectionStatus = document.querySelector(".selection-status");
  const headerCta = document.querySelector(".header-cta");

  const activeSubBar = document.querySelector("#active-subscription-bar");
  const activeSubTitle = document.querySelector("#active-sub-title");
  const activeSubMeta = document.querySelector("#active-sub-meta");
  const activeSubManageBtn = document.querySelector("#active-sub-manage");
  const activeSubReceiptBtn = document.querySelector("#active-sub-receipt");
  const activeSubCancelBtn = document.querySelector("#active-sub-cancel");

  const compareToggle = document.querySelector("#compare-toggle");
  const comparePanel = document.querySelector("#compare-panel");
  const faqTriggers = Array.from(document.querySelectorAll(".faq-trigger"));

  const modalBackdrop = document.querySelector("#plan-modal");
  const modalDialog = modalBackdrop.querySelector(".plan-modal-dialog");
  const modalEyebrow = document.querySelector("#modal-eyebrow");
  const modalPlanTitle = document.querySelector("#modal-plan-title");
  const modalPlanSubtitle = document.querySelector("#modal-plan-subtitle");
  const modalCloseBtn = document.querySelector("#modal-close");
  const modalCancelBtn = document.querySelector("#modal-cancel");
  const modalToCheckoutBtn = document.querySelector("#modal-to-checkout");
  const modalStepPills = Array.from(document.querySelectorAll(".modal-step"));
  const modalPanes = {
    configure: document.querySelector("#modal-step-configure"),
    checkout: document.querySelector("#modal-step-checkout"),
    receipt: document.querySelector("#modal-step-receipt"),
  };

  const modalCycleButtons = Array.from(document.querySelectorAll("[data-modal-period]"));
  const seatDecreaseBtn = document.querySelector("#seat-decrease");
  const seatIncreaseBtn = document.querySelector("#seat-increase");
  const seatInput = document.querySelector("#seat-count");
  const addonCheckbox = document.querySelector("#priority-addon");
  const addonPriceLabel = document.querySelector("#addon-price-label");
  const promoInput = document.querySelector("#promo-input");
  const promoApplyBtn = document.querySelector("#promo-apply");
  const promoStatus = document.querySelector("#promo-status");

  const summaryPlanName = document.querySelector("#summary-plan-name");
  const summaryBasePrice = document.querySelector("#summary-base-price");
  const summaryExtraSeatsRow = document.querySelector("#summary-extra-seats-row");
  const summaryExtraSeatsCount = document.querySelector("#summary-extra-seats-count");
  const summaryExtraSeatsPrice = document.querySelector("#summary-extra-seats-price");
  const summaryAddonRow = document.querySelector("#summary-addon-row");
  const summaryAddonPrice = document.querySelector("#summary-addon-price");
  const summaryDiscountRow = document.querySelector("#summary-discount-row");
  const summaryPromoCode = document.querySelector("#summary-promo-code");
  const summaryDiscountAmount = document.querySelector("#summary-discount-amount");
  const summaryTaxPrice = document.querySelector("#summary-tax-price");
  const summaryPeriodNote = document.querySelector("#summary-period-note");
  const summaryTotalPrice = document.querySelector("#summary-total-price");

  const checkoutForm = document.querySelector("#modal-step-checkout");
  const checkoutSummaryLabel = document.querySelector("#checkout-summary-label");
  const checkoutSummaryTotal = document.querySelector("#checkout-summary-total");
  const checkoutWorkspaceInput = document.querySelector("#checkout-workspace");
  const checkoutEmailInput = document.querySelector("#checkout-email");
  const paymentTabs = Array.from(document.querySelectorAll(".payment-tab"));
  const paymentPanels = {
    card: document.querySelector("#pay-panel-card"),
    upi: document.querySelector("#pay-panel-upi"),
    invoice: document.querySelector("#pay-panel-invoice"),
  };
  const cardNumberInput = document.querySelector("#card-number");
  const cardExpiryInput = document.querySelector("#card-expiry");
  const cardCvcInput = document.querySelector("#card-cvc");
  const upiIdInput = document.querySelector("#upi-id");
  const poNumberInput = document.querySelector("#po-number");
  const checkoutError = document.querySelector("#checkout-error");
  const checkoutBackBtn = document.querySelector("#checkout-back");

  const receiptDetails = document.querySelector("#receipt-details");
  const receiptDownloadBtn = document.querySelector("#receipt-download");
  const receiptDoneBtn = document.querySelector("#receipt-done");

  let selectedPeriod = "monthly";
  let selectedCurrency = "INR";
  let activePlanName = "Professional";
  let appliedPromo = null;
  let paymentMethod = "card";
  let activeSubscription = null;
  let latestTotals = null;
  let lastTriggerButton = null;

  function formatNumber(amount, currencyCode = selectedCurrency) {
    return new Intl.NumberFormat(CURRENCIES[currencyCode].locale, {
      maximumFractionDigits: 0,
    }).format(amount);
  }

  function formatMoney(amount, currencyCode = selectedCurrency) {
    return `${CURRENCIES[currencyCode].symbol}${formatNumber(amount, currencyCode)}`;
  }

  function convertFromInr(inrAmount, currencyCode = selectedCurrency) {
    return Math.max(1, Math.round(inrAmount * CURRENCIES[currencyCode].rate));
  }

  function getPlanBaseAmount(planName, period = selectedPeriod, currencyCode = selectedCurrency) {
    const card = planCards.find((item) => item.dataset.plan === planName);
    const priceEl = card?.querySelector(".price");
    if (!priceEl) {
      throw new Error(`Missing price element for plan: ${planName}`);
    }

    const attr = period === "monthly" ? "monthly" : "yearly";
    const inrValue = Number(priceEl.dataset[attr]);
    if (!Number.isFinite(inrValue)) {
      throw new Error(`Missing valid ${attr} price for plan: ${planName}`);
    }
    return convertFromInr(inrValue, currencyCode);
  }

  function getAddonCost(period = selectedPeriod, currencyCode = selectedCurrency) {
    const monthly = CURRENCIES[currencyCode].addonMonthly;
    return period === "monthly" ? monthly : Math.round(monthly * 12 * YEARLY_DISCOUNT_FACTOR);
  }

  function getExtraSeatCost(period = selectedPeriod, currencyCode = selectedCurrency) {
    const monthly = CURRENCIES[currencyCode].extraSeatMonthly;
    return period === "monthly" ? monthly : Math.round(monthly * 12 * YEARLY_DISCOUNT_FACTOR);
  }

  function clampSeats(value) {
    const parsed = Number.parseInt(value, 10);
    if (!Number.isFinite(parsed) || parsed < 1) {
      return 1;
    }
    return Math.min(100, parsed);
  }

  function calculateTotals() {
    const meta = PLAN_META[activePlanName];
    const seats = clampSeats(seatInput.value);
    const basePrice = getPlanBaseAmount(activePlanName, selectedPeriod);
    const extraSeats = Math.max(0, seats - meta.includedSeats);
    const extraSeatsTotal = extraSeats * getExtraSeatCost();
    const addonCost = addonCheckbox.checked ? getAddonCost() : 0;
    const subtotal = basePrice + extraSeatsTotal + addonCost;
    const discountAmount = appliedPromo ? Math.round(subtotal * appliedPromo.rate) : 0;
    const taxable = Math.max(0, subtotal - discountAmount);
    const taxAmount = Math.round(taxable * TAX_RATE);
    const total = taxable + taxAmount;

    return {
      seats,
      includedSeats: meta.includedSeats,
      basePrice,
      extraSeats,
      extraSeatsTotal,
      addonEnabled: addonCheckbox.checked,
      addonCost,
      subtotal,
      discountAmount,
      taxAmount,
      total,
    };
  }

  function updatePricingDisplay() {
    const currencyConfig = CURRENCIES[selectedCurrency];
    const periodLabel = selectedPeriod === "monthly" ? "per month" : "per year";

    planCards.forEach((card) => {
      const priceEl = card.querySelector(".price");
      const currencyEl = card.querySelector(".price-currency");
      const billingLabelEl = card.querySelector(".billing-label");
      const savingsPill = card.querySelector(".plan-savings-pill");
      const subtextEl = card.querySelector(".price-subtext");

      const monthlyValue = convertFromInr(Number(priceEl.dataset.monthly));
      const yearlyValue = convertFromInr(Number(priceEl.dataset.yearly));
      const activeValue = selectedPeriod === "monthly" ? monthlyValue : yearlyValue;

      currencyEl.textContent = currencyConfig.symbol;
      priceEl.textContent = formatNumber(activeValue);
      priceEl.setAttribute(
        "aria-label",
        `${formatNumber(activeValue)} ${currencyConfig.unitWord} ${periodLabel}`
      );
      billingLabelEl.textContent = periodLabel;

      if (selectedPeriod === "yearly") {
        const annualSavings = Math.max(0, monthlyValue * 12 - yearlyValue);
        const monthlyEquivalent = Math.round(yearlyValue / 12);
        savingsPill.textContent = `Save ${formatMoney(annualSavings)}`;
        savingsPill.hidden = false;
        subtextEl.textContent = `~${formatMoney(monthlyEquivalent)}/mo billed annually`;
      } else {
        savingsPill.hidden = true;
        subtextEl.textContent = "Billed monthly";
      }
    });
  }

  function updateToggleButtons() {
    billingButtons.forEach((button) => {
      const isActive = button.dataset.period === selectedPeriod;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    currencyButtons.forEach((button) => {
      const isActive = button.dataset.currency === selectedCurrency;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  }

  function syncPlanCardStates() {
    planCards.forEach((card) => {
      const planName = card.dataset.plan;
      const btn = card.querySelector(".plan-button");
      const meta = PLAN_META[planName];
      const isCurrentSub = activeSubscription?.plan === planName;
      card.classList.toggle("is-selected", isCurrentSub);

      if (!btn || !meta) {
        return;
      }

      if (isCurrentSub) {
        btn.innerHTML = `Current Plan <span aria-hidden="true">✓</span>`;
      } else if (activeSubscription) {
        btn.innerHTML = `Switch to ${planName} <span aria-hidden="true">→</span>`;
      } else {
        btn.innerHTML = `${meta.ctaLabel} <span aria-hidden="true">→</span>`;
      }
    });

    if (headerCta) {
      if (activeSubscription) {
        headerCta.innerHTML = `Manage plan <span aria-hidden="true">↗</span>`;
      } else {
        headerCta.innerHTML = `Get started <span aria-hidden="true">↗</span>`;
      }
    }
  }

  function renderActiveSubscriptionBar() {
    if (!activeSubscription) {
      activeSubBar.hidden = true;
      syncPlanCardStates();
      return;
    }

    const periodLabel = activeSubscription.period === "monthly" ? "Monthly" : "Yearly";
    activeSubTitle.textContent = `${activeSubscription.workspace} — ${activeSubscription.plan} (${periodLabel})`;
    activeSubMeta.textContent = `${activeSubscription.seats} ${activeSubscription.seats === 1 ? "seat" : "seats"} · Total ${activeSubscription.totalFormatted} · Next renewal ${activeSubscription.renewalDate} · Invoice #${activeSubscription.invoiceId}`;
    activeSubBar.hidden = false;
    syncPlanCardStates();
  }

  function saveSubscription(subscription) {
    activeSubscription = subscription;
    try {
      if (subscription) {
        localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, JSON.stringify(subscription));
      } else {
        localStorage.removeItem(SUBSCRIPTION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors in restricted contexts.
    }
    renderActiveSubscriptionBar();
  }

  function setBillingPeriod(period) {
    if (period !== "monthly" && period !== "yearly") {
      throw new RangeError(`Unsupported billing period: ${period}`);
    }
    selectedPeriod = period;
    updateToggleButtons();
    updatePricingDisplay();
    if (!modalBackdrop.hidden) {
      updateModalSummary();
    }
  }

  function setCurrency(currencyCode) {
    if (!Object.prototype.hasOwnProperty.call(CURRENCIES, currencyCode)) {
      throw new RangeError(`Unsupported currency: ${currencyCode}`);
    }
    selectedCurrency = currencyCode;
    updateToggleButtons();
    updatePricingDisplay();
    if (!modalBackdrop.hidden) {
      updateModalSummary();
    }
  }

  function updateModalSummary() {
    const totals = calculateTotals();
    latestTotals = totals;
    seatInput.value = String(totals.seats);

    modalPlanTitle.textContent = `${activePlanName} plan`;
    summaryPlanName.textContent = `${activePlanName} · ${totals.includedSeats} ${totals.includedSeats === 1 ? "seat" : "seats"}`;
    summaryBasePrice.textContent = formatMoney(totals.basePrice);

    const periodUnit = selectedPeriod === "monthly" ? "mo" : "yr";
    addonPriceLabel.textContent = `+${formatMoney(getAddonCost())}/${periodUnit}`;

    if (totals.extraSeats > 0) {
      summaryExtraSeatsRow.hidden = false;
      summaryExtraSeatsCount.textContent = String(totals.extraSeats);
      summaryExtraSeatsPrice.textContent = formatMoney(totals.extraSeatsTotal);
    } else {
      summaryExtraSeatsRow.hidden = true;
    }

    if (totals.addonEnabled) {
      summaryAddonRow.hidden = false;
      summaryAddonPrice.textContent = formatMoney(totals.addonCost);
    } else {
      summaryAddonRow.hidden = true;
    }

    if (appliedPromo && totals.discountAmount > 0) {
      summaryDiscountRow.hidden = false;
      summaryPromoCode.textContent = appliedPromo.code;
      summaryDiscountAmount.textContent = `-${formatMoney(totals.discountAmount)}`;
    } else {
      summaryDiscountRow.hidden = true;
    }

    summaryTaxPrice.textContent = formatMoney(totals.taxAmount);
    summaryPeriodNote.textContent =
      selectedPeriod === "monthly" ? "Billed monthly" : "Billed yearly (20% savings applied)";
    summaryTotalPrice.textContent = formatMoney(totals.total);

    modalCycleButtons.forEach((btn) => {
      const isActive = btn.dataset.modalPeriod === selectedPeriod;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    checkoutSummaryLabel.textContent = `${activePlanName} · ${totals.seats} ${totals.seats === 1 ? "seat" : "seats"} · ${selectedPeriod === "monthly" ? "Monthly" : "Yearly"}`;
    checkoutSummaryTotal.textContent = formatMoney(totals.total);
  }

  function setModalStep(stepName) {
    const order = ["configure", "checkout", "receipt"];
    const stepIndex = order.indexOf(stepName);

    const headers = {
      configure: {
        eyebrow: "Step 1 of 3 · Configure",
        title: `${activePlanName} plan`,
        subtitle: "Customize seats, billing cycle, add-ons, and promo codes.",
      },
      checkout: {
        eyebrow: "Step 2 of 3 · Checkout",
        title: "Billing details",
        subtitle: "Enter workspace information to complete your sandbox order.",
      },
      receipt: {
        eyebrow: "Step 3 of 3 · Receipt",
        title: "Subscription confirmed",
        subtitle: "Your workspace plan is active. Download your receipt anytime.",
      },
    };

    const meta = headers[stepName];
    modalEyebrow.textContent = meta.eyebrow;
    modalPlanTitle.textContent = meta.title;
    modalPlanSubtitle.textContent = meta.subtitle;

    order.forEach((name, idx) => {
      modalPanes[name].hidden = name !== stepName;
      const pill = modalStepPills[idx];
      if (pill) {
        pill.classList.toggle("is-active", name === stepName);
        pill.classList.toggle("is-done", idx < stepIndex);
      }
    });

    if (stepName === "checkout") {
      checkoutError.textContent = "";
      checkoutWorkspaceInput.focus();
    } else if (stepName === "receipt") {
      receiptDownloadBtn.focus();
    }
  }

  function setPaymentMethod(method) {
    paymentMethod = method;
    paymentTabs.forEach((tab) => {
      const active = tab.dataset.payMethod === method;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-pressed", String(active));
    });
    Object.entries(paymentPanels).forEach(([key, panel]) => {
      panel.hidden = key !== method;
    });
    checkoutError.textContent = "";
  }

  function renderReceipt(subscription) {
    const rows = [
      ["Invoice ID", `#${subscription.invoiceId}`],
      ["Issued on", subscription.issuedDate],
      ["Next renewal", subscription.renewalDate],
      ["Workspace", subscription.workspace],
      ["Billing email", subscription.email],
      [
        "Plan",
        `${subscription.plan} (${subscription.seats} ${subscription.seats === 1 ? "seat" : "seats"})`,
      ],
      ["Billing cycle", subscription.period === "monthly" ? "Monthly" : "Yearly"],
      ["Payment method", subscription.paymentLabel],
      ["Total paid", subscription.totalFormatted],
    ];

    receiptDetails.innerHTML = "";
    rows.forEach(([label, value]) => {
      const row = document.createElement("div");
      row.className = "receipt-row";
      const dt = document.createElement("dt");
      dt.textContent = label;
      const dd = document.createElement("dd");
      dd.textContent = value;
      row.append(dt, dd);
      receiptDetails.append(row);
    });
  }

  function downloadReceiptFile(subscription) {
    if (!subscription) {
      return;
    }
    const lines = [
      "NEXORA SUBSCRIPTION RECEIPT (SANDBOX)",
      "=====================================",
      `Invoice ID     : #${subscription.invoiceId}`,
      `Issued Date    : ${subscription.issuedDate}`,
      `Next Renewal   : ${subscription.renewalDate}`,
      `Workspace      : ${subscription.workspace}`,
      `Billing Email  : ${subscription.email}`,
      `Plan           : ${subscription.plan}`,
      `Seats          : ${subscription.seats}`,
      `Billing Cycle  : ${subscription.period}`,
      `Add-on SLA     : ${subscription.addonEnabled ? "Included" : "No"}`,
      `Promo Code     : ${subscription.promoCode || "None"}`,
      `Payment Method : ${subscription.paymentLabel}`,
      `Total Paid     : ${subscription.totalFormatted} (incl. 18% GST)`,
      "",
      "Thank you for trying Nexora.",
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `nexora-receipt-${subscription.invoiceId}.txt`;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function openPlanModal(planName, triggerEl, prefillFromActive = false) {
    activePlanName = planName;
    lastTriggerButton = triggerEl;
    const meta = PLAN_META[planName];

    if (prefillFromActive && activeSubscription) {
      if (activeSubscription.currency && CURRENCIES[activeSubscription.currency]) {
        selectedCurrency = activeSubscription.currency;
      }
      if (activeSubscription.period) {
        selectedPeriod = activeSubscription.period;
      }
      updateToggleButtons();
      updatePricingDisplay();
      seatInput.value = String(activeSubscription.seats);
      addonCheckbox.checked = Boolean(activeSubscription.addonEnabled);
      checkoutWorkspaceInput.value = activeSubscription.workspace;
      checkoutEmailInput.value = activeSubscription.email;
      if (activeSubscription.promoCode && PROMO_CODES[activeSubscription.promoCode]) {
        appliedPromo = {
          code: activeSubscription.promoCode,
          ...PROMO_CODES[activeSubscription.promoCode],
        };
        promoInput.value = activeSubscription.promoCode;
        promoStatus.textContent = `${appliedPromo.code} applied (${appliedPromo.label}).`;
        promoStatus.classList.remove("is-error");
      }
    } else {
      seatInput.value = String(meta.includedSeats);
      addonCheckbox.checked = false;
      appliedPromo = null;
      promoInput.value = "";
      promoStatus.textContent = "";
      promoStatus.classList.remove("is-error");
    }

    setPaymentMethod("card");
    updateModalSummary();
    setModalStep("configure");
    modalBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    modalCloseBtn.focus();
  }

  function closePlanModal() {
    if (modalBackdrop.hidden) {
      return;
    }
    modalBackdrop.hidden = true;
    document.body.style.overflow = "";
    if (lastTriggerButton && typeof lastTriggerButton.focus === "function") {
      lastTriggerButton.focus();
    }
  }

  function handlePlanSelection(planName, triggerEl) {
    const periodLabel = selectedPeriod === "monthly" ? "Monthly" : "Yearly";
    selectionStatus.textContent = `Configuring ${planName} — ${periodLabel} billing (${selectedCurrency}).`;
    const shouldPrefill = Boolean(activeSubscription && activeSubscription.plan === planName);
    openPlanModal(planName, triggerEl, shouldPrefill);
  }

  function applyPromoCode() {
    const code = promoInput.value.trim().toUpperCase();
    promoStatus.classList.remove("is-error");

    if (!code) {
      appliedPromo = null;
      promoStatus.textContent = "Promo code cleared.";
      updateModalSummary();
      return;
    }

    const promo = PROMO_CODES[code];
    if (!promo) {
      promoStatus.textContent = "Invalid code. Try NEXORA10 or SAVE20.";
      promoStatus.classList.add("is-error");
      return;
    }

    appliedPromo = { code, ...promo };
    promoStatus.textContent = `${code} applied (${promo.label}).`;
    updateModalSummary();
  }

  function validateCheckout() {
    const workspace = checkoutWorkspaceInput.value.trim();
    const email = checkoutEmailInput.value.trim();

    if (workspace.length < 2) {
      checkoutWorkspaceInput.focus();
      return "Please enter a workspace or company name.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      checkoutEmailInput.focus();
      return "Please enter a valid billing email address.";
    }

    if (paymentMethod === "card") {
      const digits = cardNumberInput.value.replace(/\D/g, "");
      const expiry = cardExpiryInput.value.trim();
      const cvc = cardCvcInput.value.replace(/\D/g, "");

      if (digits.length < 12) {
        cardNumberInput.focus();
        return "Enter a sandbox card number with at least 12 digits (e.g. 4242 4242 4242 4242).";
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
        cardExpiryInput.focus();
        return "Enter card expiry as MM/YY.";
      }
      if (cvc.length < 3) {
        cardCvcInput.focus();
        return "Enter a 3 or 4 digit CVC.";
      }
    } else if (paymentMethod === "upi") {
      if (!/^[\w.-]+@[\w.-]+$/.test(upiIdInput.value.trim())) {
        upiIdInput.focus();
        return "Enter a valid UPI ID (e.g. name@upi).";
      }
    }

    return null;
  }

  function formatDate(date) {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  }

  function buildPaymentLabel() {
    if (paymentMethod === "card") {
      const digits = cardNumberInput.value.replace(/\D/g, "");
      return `Card ending in ${digits.slice(-4) || "4242"}`;
    }
    if (paymentMethod === "upi") {
      return `UPI (${upiIdInput.value.trim()})`;
    }
    const po = poNumberInput.value.trim();
    return po ? `Invoice (${po})` : "Corporate Invoice";
  }

  function restoreSubscription() {
    try {
      const raw = localStorage.getItem(SUBSCRIPTION_STORAGE_KEY);
      if (!raw) {
        renderActiveSubscriptionBar();
        return;
      }
      const parsed = JSON.parse(raw);
      if (parsed && PLAN_META[parsed.plan]) {
        activeSubscription = parsed;
        selectionStatus.textContent = `Active plan: ${parsed.plan} (${parsed.seats} ${parsed.seats === 1 ? "seat" : "seats"}, ${parsed.period === "monthly" ? "Monthly" : "Yearly"}).`;
      }
    } catch {
      activeSubscription = null;
    }
    renderActiveSubscriptionBar();
  }

  billingButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setBillingPeriod(button.dataset.period);
    });
  });

  currencyButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setCurrency(button.dataset.currency);
    });
  });

  planButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const planCard = button.closest("[data-plan]");
      if (planCard) {
        handlePlanSelection(planCard.dataset.plan, button);
      }
    });
  });

  headerCta?.addEventListener("click", (event) => {
    if (activeSubscription) {
      event.preventDefault();
      openPlanModal(activeSubscription.plan, headerCta, true);
    }
  });

  activeSubManageBtn?.addEventListener("click", () => {
    if (activeSubscription) {
      openPlanModal(activeSubscription.plan, activeSubManageBtn, true);
    }
  });

  activeSubReceiptBtn?.addEventListener("click", () => {
    downloadReceiptFile(activeSubscription);
  });

  activeSubCancelBtn?.addEventListener("click", () => {
    saveSubscription(null);
    selectionStatus.textContent = "Subscription cancelled. Select any plan to start again.";
  });

  compareToggle?.addEventListener("click", () => {
    const willExpand = comparePanel.hidden;
    comparePanel.hidden = !willExpand;
    compareToggle.setAttribute("aria-expanded", String(willExpand));
    const labelSpan = compareToggle.querySelector("span:first-child");
    if (labelSpan) {
      labelSpan.textContent = willExpand ? "Hide full comparison" : "Show full comparison";
    }
  });

  faqTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const answerId = trigger.getAttribute("aria-controls");
      const answerEl = document.getElementById(answerId);
      if (!answerEl) {
        return;
      }
      const nextExpanded = trigger.getAttribute("aria-expanded") !== "true";
      trigger.setAttribute("aria-expanded", String(nextExpanded));
      answerEl.hidden = !nextExpanded;
    });
  });

  modalCycleButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setBillingPeriod(button.dataset.modalPeriod);
    });
  });

  seatDecreaseBtn?.addEventListener("click", () => {
    seatInput.value = String(clampSeats(Number(seatInput.value) - 1));
    updateModalSummary();
  });

  seatIncreaseBtn?.addEventListener("click", () => {
    seatInput.value = String(clampSeats(Number(seatInput.value) + 1));
    updateModalSummary();
  });

  seatInput?.addEventListener("change", updateModalSummary);
  addonCheckbox?.addEventListener("change", updateModalSummary);
  promoApplyBtn?.addEventListener("click", applyPromoCode);
  promoInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      applyPromoCode();
    }
  });

  modalToCheckoutBtn?.addEventListener("click", () => {
    updateModalSummary();
    setModalStep("checkout");
  });

  checkoutBackBtn?.addEventListener("click", () => {
    setModalStep("configure");
  });

  paymentTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      setPaymentMethod(tab.dataset.payMethod);
    });
  });

  cardNumberInput?.addEventListener("input", () => {
    const digits = cardNumberInput.value.replace(/\D/g, "").slice(0, 16);
    cardNumberInput.value = digits.replace(/(.{4})/g, "$1 ").trim();
  });

  cardExpiryInput?.addEventListener("input", () => {
    const digits = cardExpiryInput.value.replace(/\D/g, "").slice(0, 4);
    cardExpiryInput.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  });

  checkoutForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const error = validateCheckout();
    if (error) {
      checkoutError.textContent = error;
      return;
    }

    const now = new Date();
    const renewal = new Date(now);
    if (selectedPeriod === "monthly") {
      renewal.setMonth(renewal.getMonth() + 1);
    } else {
      renewal.setFullYear(renewal.getFullYear() + 1);
    }

    const invoiceId = `NX-${now.getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const subscription = {
      invoiceId,
      issuedDate: formatDate(now),
      renewalDate: formatDate(renewal),
      workspace: checkoutWorkspaceInput.value.trim(),
      email: checkoutEmailInput.value.trim(),
      plan: activePlanName,
      period: selectedPeriod,
      currency: selectedCurrency,
      seats: latestTotals.seats,
      addonEnabled: latestTotals.addonEnabled,
      promoCode: appliedPromo ? appliedPromo.code : null,
      paymentLabel: buildPaymentLabel(),
      totalFormatted: formatMoney(latestTotals.total),
    };

    saveSubscription(subscription);
    renderReceipt(subscription);
    setModalStep("receipt");
    selectionStatus.textContent = `Active plan: ${subscription.plan} (${subscription.seats} ${subscription.seats === 1 ? "seat" : "seats"}, ${subscription.period === "monthly" ? "Monthly" : "Yearly"}) — ${subscription.totalFormatted}.`;
  });

  receiptDownloadBtn?.addEventListener("click", () => {
    downloadReceiptFile(activeSubscription);
  });

  receiptDoneBtn?.addEventListener("click", closePlanModal);
  modalCloseBtn?.addEventListener("click", closePlanModal);
  modalCancelBtn?.addEventListener("click", closePlanModal);
  modalBackdrop?.addEventListener("click", (event) => {
    if (event.target === modalBackdrop) {
      closePlanModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (modalBackdrop.hidden) {
      return;
    }
    if (event.key === "Escape") {
      closePlanModal();
      return;
    }
    if (event.key === "Tab") {
      const focusables = Array.from(
        modalDialog.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);

      if (focusables.length === 0) {
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  const yearElement = document.querySelector("#copyright-year");
  if (yearElement) {
    yearElement.textContent = String(new Date().getFullYear());
  }

  setBillingPeriod("monthly");
  restoreSubscription();
});
