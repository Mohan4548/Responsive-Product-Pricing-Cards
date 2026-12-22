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
    Starter: { includedSeats: 1, ctaLabel: "Start 14-day free trial" },
    Professional: { includedSeats: 5, ctaLabel: "Choose Professional" },
    Team: { includedSeats: 20, ctaLabel: "Choose Team" },
  };

  const REGIONAL_TAX = {
    IN: { rate: 0.18, label: "Estimated tax (18% GST)" },
    US: { rate: 0.08, label: "Estimated tax (8% Sales Tax)" },
    UK: { rate: 0.2, label: "Estimated tax (20% VAT)" },
    EU: { rate: 0.19, label: "Estimated tax (19% VAT)" },
    SG: { rate: 0.09, label: "Estimated tax (9% GST)" },
  };

  const PROMO_CODES = {
    NEXORA10: { rate: 0.1, label: "10% off" },
    SAVE20: { rate: 0.2, label: "20% off" },
  };

  const YEARLY_DISCOUNT_FACTOR = 0.8;
  const SUBSCRIPTION_STORAGE_KEY = "nexora-subscription";

  const siteHeader = document.querySelector(".site-header");
  const navLinks = Array.from(document.querySelectorAll(".main-nav a"));
  const billingButtons = Array.from(document.querySelectorAll(".billing-option"));
  const currencyButtons = Array.from(document.querySelectorAll(".currency-option"));
  const planCards = Array.from(document.querySelectorAll(".plan-card"));
  const planButtons = Array.from(document.querySelectorAll(".plan-card .plan-button"));
  const selectionStatus = document.querySelector(".selection-status");
  const headerCta = document.querySelector(".header-cta");

  const teamSizeSlider = document.querySelector("#team-size-slider");
  const teamSizeOutput = document.querySelector("#team-size-output");
  const estimatorRecommendation = document.querySelector("#estimator-recommendation");
  const presetChips = Array.from(document.querySelectorAll("[data-preset-seats]"));

  const activeSubBar = document.querySelector("#active-subscription-bar");
  const activeSubTitle = document.querySelector("#active-sub-title");
  const activeSubMeta = document.querySelector("#active-sub-meta");
  const activeSubManageBtn = document.querySelector("#active-sub-manage");
  const activeSubReceiptBtn = document.querySelector("#active-sub-receipt");
  const activeSubCancelBtn = document.querySelector("#active-sub-cancel");

  const compareToggle = document.querySelector("#compare-toggle");
  const compareDiffToggle = document.querySelector("#compare-diff-toggle");
  const comparePanel = document.querySelector("#compare-panel");
  const sharedCompareRows = Array.from(document.querySelectorAll('.compare-table tbody tr[data-shared="true"]'));
  const faqTriggers = Array.from(document.querySelectorAll(".faq-trigger"));
  const appToast = document.querySelector("#app-toast");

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
  const summaryTaxLabel = document.querySelector("#summary-tax-label");
  const summaryTaxPrice = document.querySelector("#summary-tax-price");
  const summaryPeriodNote = document.querySelector("#summary-period-note");
  const summaryTotalPrice = document.querySelector("#summary-total-price");

  const checkoutForm = document.querySelector("#modal-step-checkout");
  const checkoutSummaryLabel = document.querySelector("#checkout-summary-label");
  const checkoutSummaryTotal = document.querySelector("#checkout-summary-total");
  const checkoutWorkspaceInput = document.querySelector("#checkout-workspace");
  const checkoutEmailInput = document.querySelector("#checkout-email");
  const checkoutRegionSelect = document.querySelector("#checkout-region");
  const paymentTabs = Array.from(document.querySelectorAll(".payment-tab"));
  const paymentPanels = {
    card: document.querySelector("#pay-panel-card"),
    upi: document.querySelector("#pay-panel-upi"),
    invoice: document.querySelector("#pay-panel-invoice"),
  };
  const cardBrandBadge = document.querySelector("#card-brand-badge");
  const cardNumberInput = document.querySelector("#card-number");
  const cardExpiryInput = document.querySelector("#card-expiry");
  const cardCvcInput = document.querySelector("#card-cvc");
  const upiIdInput = document.querySelector("#upi-id");
  const poNumberInput = document.querySelector("#po-number");
  const checkoutError = document.querySelector("#checkout-error");
  const checkoutBackBtn = document.querySelector("#checkout-back");

  const receiptDetails = document.querySelector("#receipt-details");
  const receiptDownloadBtn = document.querySelector("#receipt-download");
  const receiptPrintBtn = document.querySelector("#receipt-print");
  const receiptDoneBtn = document.querySelector("#receipt-done");

  const talkToSalesBtn = document.querySelector("#talk-to-sales-btn");
  const salesModalBackdrop = document.querySelector("#sales-modal");
  const salesCloseBtn = document.querySelector("#sales-close");
  const salesCancelBtn = document.querySelector("#sales-cancel");
  const salesForm = document.querySelector("#sales-form");
  const salesNameInput = document.querySelector("#sales-name");
  const salesEmailInput = document.querySelector("#sales-email");
  const salesSeatsSelect = document.querySelector("#sales-seats");
  const salesNotesInput = document.querySelector("#sales-notes");
  const salesError = document.querySelector("#sales-error");

  let selectedPeriod = "monthly";
  let selectedCurrency = "INR";
  let previewSeats = 1;
  let activePlanName = "Professional";
  let appliedPromo = null;
  let paymentMethod = "card";
  let activeSubscription = null;
  let latestTotals = null;
  let lastTriggerButton = null;
  let toastTimer = null;

  function showToast(message) {
    if (!appToast) {
      return;
    }
    appToast.textContent = message;
    appToast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      appToast.hidden = true;
    }, 3200);
  }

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

  function getActiveTaxConfig() {
    const regionCode = checkoutRegionSelect?.value || "IN";
    return REGIONAL_TAX[regionCode] || REGIONAL_TAX.IN;
  }

  function detectCardBrand(digits) {
    if (/^4/.test(digits)) {
      return "VISA";
    }
    if (/^(5[1-5]|2[2-7])/.test(digits)) {
      return "MASTERCARD";
    }
    if (/^3[47]/.test(digits)) {
      return "AMEX";
    }
    if (/^(60|65|81|82)/.test(digits)) {
      return "RUPAY";
    }
    return "CARD";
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
    const taxConfig = getActiveTaxConfig();
    const taxAmount = Math.round(taxable * taxConfig.rate);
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
      taxLabel: taxConfig.label,
      taxAmount,
      total,
    };
  }

  function getRecommendedPlanForSeats(seats) {
    if (seats <= 1) {
      return "Starter";
    }
    if (seats <= 5) {
      return "Professional";
    }
    return "Team";
  }

  function updatePricingDisplay(animate = false) {
    const currencyConfig = CURRENCIES[selectedCurrency];
    const periodLabel = selectedPeriod === "monthly" ? "per month" : "per year";
    const recommendedPlan = previewSeats > 1 ? getRecommendedPlanForSeats(previewSeats) : null;

    if (teamSizeOutput) {
      teamSizeOutput.textContent = `${previewSeats} ${previewSeats === 1 ? "seat" : "seats"}`;
    }
    if (estimatorRecommendation) {
      if (previewSeats === 1) {
        estimatorRecommendation.textContent = "Adjust seats to preview total cost and recommended tier.";
      } else {
        const recMeta = PLAN_META[recommendedPlan];
        estimatorRecommendation.textContent = `Recommended for ${previewSeats} seats: ${recommendedPlan} (includes up to ${recMeta.includedSeats} seats).`;
      }
    }
    presetChips.forEach((chip) => {
      chip.classList.toggle("is-active", Number(chip.dataset.presetSeats) === previewSeats);
    });

    planCards.forEach((card) => {
      const planName = card.dataset.plan;
      const meta = PLAN_META[planName];
      const priceRow = card.querySelector(".price-row");
      const priceEl = card.querySelector(".price");
      const currencyEl = card.querySelector(".price-currency");
      const billingLabelEl = card.querySelector(".billing-label");
      const savingsPill = card.querySelector(".plan-savings-pill");
      const subtextEl = card.querySelector(".price-subtext");
      const fitBadge = card.querySelector(".fit-badge");
      const seatEstimateNote = card.querySelector(".seat-estimate-note");

      const monthlyValue = convertFromInr(Number(priceEl.dataset.monthly));
      const yearlyValue = convertFromInr(Number(priceEl.dataset.yearly));
      const activeValue = selectedPeriod === "monthly" ? monthlyValue : yearlyValue;

      if (animate && priceRow) {
        priceRow.classList.add("is-updating");
        window.setTimeout(() => priceRow.classList.remove("is-updating"), 140);
      }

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

      const isRecommended = recommendedPlan === planName;
      card.classList.toggle("is-recommended", isRecommended);
      if (fitBadge) {
        fitBadge.hidden = !isRecommended;
        if (isRecommended) {
          fitBadge.textContent = `Best for ${previewSeats} seats`;
        }
      }

      if (seatEstimateNote) {
        if (previewSeats > 1) {
          const extraSeats = Math.max(0, previewSeats - meta.includedSeats);
          const estTotal = activeValue + extraSeats * getExtraSeatCost();
          seatEstimateNote.textContent =
            extraSeats > 0
              ? `Est. for ${previewSeats} seats: ${formatMoney(estTotal)}/${selectedPeriod === "monthly" ? "mo" : "yr"} (+${extraSeats} extra)`
              : `Covers all ${previewSeats} seats: ${formatMoney(estTotal)}/${selectedPeriod === "monthly" ? "mo" : "yr"}`;
          seatEstimateNote.hidden = false;
        } else {
          seatEstimateNote.hidden = true;
        }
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

  function setBillingPeriod(period, animate = false) {
    if (period !== "monthly" && period !== "yearly") {
      throw new RangeError(`Unsupported billing period: ${period}`);
    }
    selectedPeriod = period;
    updateToggleButtons();
    updatePricingDisplay(animate);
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
    updatePricingDisplay(true);
    if (!modalBackdrop.hidden) {
      updateModalSummary();
    }
  }

  function setPreviewSeats(seats) {
    previewSeats = Math.max(1, Math.min(30, Number.parseInt(seats, 10) || 1));
    if (teamSizeSlider) {
      teamSizeSlider.value = String(previewSeats);
      const pct = ((previewSeats - 1) / 29) * 100;
      teamSizeSlider.style.setProperty("--slider-pct", `${pct.toFixed(1)}%`);
    }
    updatePricingDisplay(false);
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

    if (summaryTaxLabel) {
      summaryTaxLabel.textContent = totals.taxLabel;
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
        subtitle: "Enter your organization details to provision your workspace.",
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
      "NEXORA TECHNOLOGIES INC. — SUBSCRIPTION INVOICE",
      "=================================================",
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
      `Total Paid     : ${subscription.totalFormatted} (${subscription.taxLabel || "incl. tax"})`,
      "",
      "Thank you for choosing Nexora.",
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
      seatInput.value = String(previewSeats > 1 ? previewSeats : meta.includedSeats);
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
    showToast(`Promo ${code} applied (${promo.label}).`);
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
        return "Enter a valid card number (12–16 digits).";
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
      const brand = detectCardBrand(digits);
      return `${brand} ending in ${digits.slice(-4) || "8841"}`;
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
      setBillingPeriod(button.dataset.period, true);
    });
  });

  teamSizeSlider?.addEventListener("input", () => {
    setPreviewSeats(teamSizeSlider.value);
  });

  presetChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      setPreviewSeats(chip.dataset.presetSeats);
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
    showToast(`Receipt #${activeSubscription?.invoiceId} downloaded.`);
  });

  activeSubCancelBtn?.addEventListener("click", () => {
    saveSubscription(null);
    selectionStatus.textContent = "Subscription cancelled. Select any plan to start again.";
    showToast("Subscription cancelled.");
  });

  compareDiffToggle?.addEventListener("click", () => {
    const showDiffOnly = compareDiffToggle.getAttribute("aria-pressed") !== "true";
    compareDiffToggle.setAttribute("aria-pressed", String(showDiffOnly));
    sharedCompareRows.forEach((row) => {
      row.hidden = showDiffOnly;
    });
  });

  compareToggle?.addEventListener("click", () => {
    const willExpand = comparePanel.hidden;
    comparePanel.hidden = !willExpand;
    compareToggle.setAttribute("aria-expanded", String(willExpand));
    const labelSpan = compareToggle.querySelector("span:first-child");
    if (labelSpan) {
      labelSpan.textContent = willExpand ? "Collapse table" : "Expand table";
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
    if (cardBrandBadge) {
      cardBrandBadge.textContent = detectCardBrand(digits);
    }
  });

  checkoutRegionSelect?.addEventListener("change", updateModalSummary);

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
      taxLabel: latestTotals.taxLabel,
      paymentLabel: buildPaymentLabel(),
      totalFormatted: formatMoney(latestTotals.total),
    };

    saveSubscription(subscription);
    renderReceipt(subscription);
    setModalStep("receipt");
    selectionStatus.textContent = `Active plan: ${subscription.plan} (${subscription.seats} ${subscription.seats === 1 ? "seat" : "seats"}, ${subscription.period === "monthly" ? "Monthly" : "Yearly"}) — ${subscription.totalFormatted}.`;
    showToast(`${subscription.plan} plan activated!`);
  });

  receiptDownloadBtn?.addEventListener("click", () => {
    downloadReceiptFile(activeSubscription);
    showToast(`Receipt #${activeSubscription?.invoiceId} downloaded.`);
  });

  receiptPrintBtn?.addEventListener("click", () => {
    window.print();
  });

  function openSalesModal() {
    if (!salesModalBackdrop) {
      return;
    }
    salesError.textContent = "";
    salesModalBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    salesNameInput?.focus();
  }

  function closeSalesModal() {
    if (!salesModalBackdrop || salesModalBackdrop.hidden) {
      return;
    }
    salesModalBackdrop.hidden = true;
    document.body.style.overflow = "";
    talkToSalesBtn?.focus();
  }

  talkToSalesBtn?.addEventListener("click", openSalesModal);
  salesCloseBtn?.addEventListener("click", closeSalesModal);
  salesCancelBtn?.addEventListener("click", closeSalesModal);
  salesModalBackdrop?.addEventListener("click", (event) => {
    if (event.target === salesModalBackdrop) {
      closeSalesModal();
    }
  });

  salesForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = salesNameInput.value.trim();
    const email = salesEmailInput.value.trim();
    if (name.length < 2) {
      salesError.textContent = "Please enter your full name.";
      salesNameInput.focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      salesError.textContent = "Please enter a valid work email address.";
      salesEmailInput.focus();
      return;
    }
    const seatsRange = salesSeatsSelect.value;
    salesForm.reset();
    closeSalesModal();
    selectionStatus.textContent = `Enterprise quote request received for ${name} (${seatsRange} seats). Our team will reply to ${email}.`;
    showToast("Enterprise quote request sent!");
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
    if (event.key === "Escape" && salesModalBackdrop && !salesModalBackdrop.hidden) {
      closeSalesModal();
      return;
    }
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

  const syncHeaderScroll = () => {
    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", window.scrollY > 12);
    }
  };
  window.addEventListener("scroll", syncHeaderScroll, { passive: true });
  syncHeaderScroll();

  if ("IntersectionObserver" in window && navLinks.length > 0) {
    const sectionMap = new Map(
      navLinks
        .map((link) => {
          const id = link.getAttribute("href")?.slice(1);
          const section = id ? document.getElementById(id) : null;
          return section ? [section, link] : null;
        })
        .filter(Boolean)
    );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }
          const activeLink = sectionMap.get(entry.target);
          if (!activeLink) {
            return;
          }
          navLinks.forEach((link) => link.classList.toggle("is-current", link === activeLink));
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    sectionMap.forEach((_, section) => observer.observe(section));
  }

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const sheenTargets = Array.from(document.querySelectorAll(".plan-card, .highlight-card"));
    sheenTargets.forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        card.style.setProperty("--my", `${event.clientY - rect.top}px`);
      });
    });
  }

  setPreviewSeats(1);
  setBillingPeriod("monthly");
  restoreSubscription();
});
