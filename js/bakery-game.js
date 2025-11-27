// Game State
const gameState = {
  cash: 150,
  day: 1,
  totalDays: 7,
  totalProfit: 0,
  totalItemsSold: 0,
  customerRating: 5.0,

  selectedProducts: [],
  production: {},
  quality: null,
  prices: {},
  discountStrategy: null,
  schedule: null,

  inventory: {},
  dailyHistory: [],

  qualityMultipliers: {
    standard: { cost: 1.0, priceTolerance: 1.0, appeal: 1.0 },
    organic: { cost: 1.5, priceTolerance: 1.3, appeal: 1.15 },
    premium: { cost: 1.4, priceTolerance: 1.25, appeal: 1.2 },
  },
};

// Product Data
const products = {
  cupcakes: {
    name: "Cupcakes",
    icon: "🧁",
    cost: 0.75,
    batchTime: 30,
    batchSize: 12,
    shelfLife: 2,
    appeal: 0.6,
    minPrice: 2.5,
    maxPrice: 5.0,
    suggestedMin: 3.0,
    suggestedMax: 4.0,
  },
  cookies: {
    name: "Cookies",
    icon: "🍪",
    cost: 0.4,
    batchTime: 20,
    batchSize: 24,
    shelfLife: 4,
    appeal: 0.4,
    minPrice: 1.0,
    maxPrice: 3.5,
    suggestedMin: 1.5,
    suggestedMax: 2.5,
  },
  bread: {
    name: "Artisan Bread",
    icon: "🍞",
    cost: 2.0,
    batchTime: 90,
    batchSize: 6,
    shelfLife: 1,
    appeal: 0.2,
    minPrice: 5.0,
    maxPrice: 12.0,
    suggestedMin: 7.0,
    suggestedMax: 9.0,
  },
  brownies: {
    name: "Brownies",
    icon: "🟫",
    cost: 1.2,
    batchTime: 40,
    batchSize: 16,
    shelfLife: 3,
    appeal: 0.4,
    minPrice: 2.5,
    maxPrice: 6.5,
    suggestedMin: 3.5,
    suggestedMax: 5.0,
  },
};

// Schedule Data
const schedules = {
  morning: {
    name: "Morning Only",
    cost: 0,
    minCustomers: 30,
    maxCustomers: 50,
    freshPreference: 1.2,
  },
  afternoon: {
    name: "Afternoon Only",
    cost: 0,
    minCustomers: 40,
    maxCustomers: 70,
    freshPreference: 0.9,
  },
  allday: {
    name: "All Day",
    cost: 30,
    minCustomers: 70,
    maxCustomers: 120,
    freshPreference: 1.0,
  },
};

// Discount Strategies
const discountStrategies = {
  throwaway: { recovery: 0, loyaltyBonus: 0 },
  half: { recovery: 0.7, loyaltyBonus: 0 },
  clearance: { recovery: 0.9, loyaltyBonus: 0 },
  donate: { recovery: 0, loyaltyBonus: 0.2 },
};

// Initialize game
function initGame() {
  updateDisplay();
}

// Toggle product selection
function toggleProduct(productId) {
  const index = gameState.selectedProducts.indexOf(productId);

  if (index > -1) {
    gameState.selectedProducts.splice(index, 1);
    document
      .querySelector(`[onclick="toggleProduct('${productId}')"]`)
      .classList.remove("selected");
  } else {
    if (gameState.selectedProducts.length < 3) {
      gameState.selectedProducts.push(productId);
      document
        .querySelector(`[onclick="toggleProduct('${productId}')"]`)
        .classList.add("selected");
    } else {
      alert("You can only select up to 3 products!");
    }
  }

  document.getElementById("step1NextBtn").disabled =
    gameState.selectedProducts.length === 0;
}

// Navigate between steps
function goToStep(stepNumber) {
  // Hide all steps
  for (let i = 1; i <= 6; i++) {
    document.getElementById(`step${i}`).classList.add("hidden");
    document.getElementById(`step${i}Indicator`).classList.remove("active");
    if (i < stepNumber) {
      document.getElementById(`step${i}Indicator`).classList.add("completed");
    } else {
      document
        .getElementById(`step${i}Indicator`)
        .classList.remove("completed");
    }
  }

  // Show current step
  document.getElementById(`step${stepNumber}`).classList.remove("hidden");
  document.getElementById(`step${stepNumber}Indicator`).classList.add("active");

  // Setup step-specific content
  if (stepNumber === 2) {
    setupProductionStep();
  } else if (stepNumber === 4) {
    setupPricingStep();
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Setup production step
function setupProductionStep() {
  const grid = document.getElementById("productionGrid");
  grid.innerHTML = "";

  gameState.selectedProducts.forEach((productId) => {
    const product = products[productId];
    if (!gameState.production[productId]) {
      gameState.production[productId] = 0;
    }

    const item = document.createElement("div");
    item.className = "production-item";
    item.innerHTML = `
            <div class="production-header">
                <div class="production-icon">${product.icon}</div>
                <div class="production-info">
                    <h3>${product.name}</h3>
                    <div class="production-details">
                        ${product.batchTime} min per batch (${
      product.batchSize
    } items) • $${product.cost.toFixed(2)} each
                    </div>
                </div>
            </div>
            <div class="production-controls">
                <div class="quantity-control">
                    <button class="qty-btn" onclick="adjustProduction('${productId}', -${
      product.batchSize
    })">-</button>
                    <div class="qty-display" id="prod_${productId}">0</div>
                    <button class="qty-btn" onclick="adjustProduction('${productId}', ${
      product.batchSize
    })">+</button>
                </div>
            </div>
            <div class="production-summary">
                <span>Batches: <strong id="batches_${productId}">0</strong></span>
                <span>Time: <strong id="time_${productId}">0</strong> min</span>
                <span>Cost: <strong id="cost_${productId}">$0.00</strong></span>
            </div>
        `;
    grid.appendChild(item);
  });

  updateProductionConstraints();
}

// Adjust production quantity
function adjustProduction(productId, amount) {
  const product = products[productId];
  const newQty = Math.max(0, gameState.production[productId] + amount);

  // Calculate constraints
  const totalTime = calculateTotalTime({
    ...gameState.production,
    [productId]: newQty,
  });
  const totalCost = calculateTotalCost({
    ...gameState.production,
    [productId]: newQty,
  });

  if (totalTime <= 360 && totalCost <= gameState.cash) {
    gameState.production[productId] = newQty;
    updateProductionDisplay(productId);
    updateProductionConstraints();
  } else if (totalTime > 360) {
    alert("Not enough time! You only have 6 hours (360 minutes) per day.");
  } else {
    alert("Not enough cash!");
  }
}

// Update production display
function updateProductionDisplay(productId) {
  const product = products[productId];
  const qty = gameState.production[productId];
  const batches = qty / product.batchSize;
  const time = batches * product.batchTime;
  const cost = qty * product.cost;

  document.getElementById(`prod_${productId}`).textContent = qty;
  document.getElementById(`batches_${productId}`).textContent = batches;
  document.getElementById(`time_${productId}`).textContent = time;
  document.getElementById(`cost_${productId}`).textContent =
    "$" + cost.toFixed(2);
}

// Calculate total time
function calculateTotalTime(production) {
  let totalTime = 0;
  for (let productId in production) {
    const product = products[productId];
    const qty = production[productId];
    const batches = qty / product.batchSize;
    totalTime += batches * product.batchTime;
  }
  return totalTime;
}

// Calculate total cost
function calculateTotalCost(production) {
  let totalCost = 0;
  for (let productId in production) {
    const product = products[productId];
    const qty = production[productId];
    const qualityMod = gameState.quality
      ? gameState.qualityMultipliers[gameState.quality].cost
      : 1.0;
    totalCost += qty * product.cost * qualityMod;
  }
  return totalCost;
}

// Update production constraints
function updateProductionConstraints() {
  const totalTime = calculateTotalTime(gameState.production);
  const totalCost = calculateTotalCost(gameState.production);

  const timePercent = (totalTime / 360) * 100;
  const costPercent = (totalCost / gameState.cash) * 100;

  const timeBar = document.getElementById("timeBar");
  timeBar.style.width = Math.min(100, timePercent) + "%";
  timeBar.className = "constraint-fill";
  if (timePercent > 90) timeBar.classList.add("danger");
  else if (timePercent > 75) timeBar.classList.add("warning");

  const costBar = document.getElementById("costBar");
  costBar.style.width = Math.min(100, costPercent) + "%";
  costBar.className = "constraint-fill";
  if (costPercent > 90) costBar.classList.add("danger");
  else if (costPercent > 75) costBar.classList.add("warning");

  document.getElementById("timeUsed").textContent = `${totalTime} / 360 min`;
  document.getElementById("costUsed").textContent = `$${totalCost.toFixed(
    2
  )} / $${gameState.cash.toFixed(2)}`;

  // Enable/disable next button
  const hasProduction = Object.values(gameState.production).some(
    (qty) => qty > 0
  );
  document.getElementById("step2NextBtn").disabled = !hasProduction;
}

// Select quality
function selectQuality(quality) {
  gameState.quality = quality;

  document.querySelectorAll(".quality-card").forEach((card) => {
    card.classList.remove("selected");
  });
  event.target.closest(".quality-card").classList.add("selected");

  document.getElementById("step3NextBtn").disabled = false;

  // Recalculate costs with quality modifier
  updateProductionConstraints();
}

// Setup pricing step
function setupPricingStep() {
  const grid = document.getElementById("pricingGrid");
  grid.innerHTML = "";

  gameState.selectedProducts.forEach((productId) => {
    const product = products[productId];
    const qualityMod = gameState.qualityMultipliers[gameState.quality];
    const adjustedCost = product.cost * qualityMod.cost;

    if (!gameState.prices[productId]) {
      gameState.prices[productId] =
        (product.suggestedMin + product.suggestedMax) / 2;
    }

    const item = document.createElement("div");
    item.className = "pricing-item";
    item.innerHTML = `
            <div class="production-header">
                <div class="production-icon">${product.icon}</div>
                <div class="production-info">
                    <h3>${product.name}</h3>
                </div>
            </div>
            <div class="pricing-slider-container">
                <input type="range" class="price-slider" id="price_${productId}" 
                    min="${Math.floor(product.minPrice * 100)}" 
                    max="${Math.floor(product.maxPrice * 100)}" 
                    value="${Math.floor(gameState.prices[productId] * 100)}" 
                    step="25"
                    oninput="updatePrice('${productId}')">
            </div>
            <div class="price-display">
                <div class="price-amount" id="priceDisplay_${productId}">
                    $${gameState.prices[productId].toFixed(2)}
                </div>
            </div>
            <div class="price-indicators">
                <div class="price-indicator">
                    <div class="indicator-label">Your Cost</div>
                    <div class="indicator-value">$${adjustedCost.toFixed(
                      2
                    )}</div>
                </div>
                <div class="price-indicator">
                    <div class="indicator-label">Margin</div>
                    <div class="indicator-value" id="margin_${productId}">
                        ${(
                          ((gameState.prices[productId] - adjustedCost) /
                            gameState.prices[productId]) *
                          100
                        ).toFixed(0)}%
                    </div>
                </div>
                <div class="price-indicator">
                    <div class="indicator-label">Suggested</div>
                    <div class="indicator-value">
                        $${product.suggestedMin.toFixed(
                          2
                        )} - $${product.suggestedMax.toFixed(2)}
                    </div>
                </div>
            </div>
        `;
    grid.appendChild(item);
  });
}

// Update price
function updatePrice(productId) {
  const value = document.getElementById(`price_${productId}`).value;
  const price = value / 100;
  gameState.prices[productId] = price;

  document.getElementById(`priceDisplay_${productId}`).textContent =
    "$" + price.toFixed(2);

  const product = products[productId];
  const qualityMod = gameState.qualityMultipliers[gameState.quality];
  const adjustedCost = product.cost * qualityMod.cost;
  const margin = ((price - adjustedCost) / price) * 100;

  document.getElementById(`margin_${productId}`).textContent =
    margin.toFixed(0) + "%";
}

// Select discount strategy
function selectDiscount(strategy) {
  gameState.discountStrategy = strategy;

  document.querySelectorAll(".discount-card").forEach((card) => {
    card.classList.remove("selected");
  });
  event.target.closest(".discount-card").classList.add("selected");

  document.getElementById("step5NextBtn").disabled = false;
}

// Select schedule
function selectSchedule(schedule) {
  gameState.schedule = schedule;

  document.querySelectorAll(".schedule-card").forEach((card) => {
    card.classList.remove("selected");
  });
  event.target.closest(".schedule-card").classList.add("selected");

  document.getElementById("step6NextBtn").disabled = false;
}

// Start day simulation
function startDay() {
  // Initialize inventory for the day
  for (let productId in gameState.production) {
    if (!gameState.inventory[productId]) {
      gameState.inventory[productId] = [];
    }

    const qty = gameState.production[productId];
    if (qty > 0) {
      gameState.inventory[productId].push({
        quantity: qty,
        age: 0,
        cost:
          products[productId].cost *
          gameState.qualityMultipliers[gameState.quality].cost,
      });
    }
  }

  // Deduct production costs
  const productionCost = calculateTotalCost(gameState.production);
  const scheduleCost = schedules[gameState.schedule].cost;
  gameState.cash -= productionCost + scheduleCost;

  // Simulate sales
  const results = simulateDay();

  // Show results
  showDayResults(results);
}

// Simulate day
function simulateDay() {
  const schedule = schedules[gameState.schedule];
  const customerCount =
    Math.floor(
      Math.random() * (schedule.maxCustomers - schedule.minCustomers + 1)
    ) + schedule.minCustomers;

  // Add loyalty bonus from previous day's donation
  const loyaltyBonus =
    gameState.dailyHistory.length > 0 &&
    gameState.dailyHistory[gameState.dailyHistory.length - 1].donated
      ? 0.2
      : 0;

  const effectiveCustomers = Math.floor(customerCount * (1 + loyaltyBonus));

  let revenue = 0;
  let itemsSold = 0;
  const salesByProduct = {};

  // Process sales for each product
  for (let productId of gameState.selectedProducts) {
    const product = products[productId];
    const price = gameState.prices[productId];
    const qualityMod = gameState.qualityMultipliers[gameState.quality];

    // Calculate interested customers
    let interestedCustomers = Math.floor(
      effectiveCustomers * product.appeal * qualityMod.appeal
    );

    // Price sensitivity
    const avgPrice = (product.suggestedMin + product.suggestedMax) / 2;
    const priceRatio = price / (avgPrice * qualityMod.priceTolerance);
    let priceSensitivity = 1.0;

    if (priceRatio > 1.2) priceSensitivity = 0.5;
    else if (priceRatio > 1.0) priceSensitivity = 0.8;
    else if (priceRatio < 0.8) priceSensitivity = 1.2;

    interestedCustomers = Math.floor(interestedCustomers * priceSensitivity);

    // Process inventory (fresh first, then day-old)
    let sold = 0;
    const inventory = gameState.inventory[productId] || [];

    for (let i = 0; i < inventory.length && interestedCustomers > 0; i++) {
      const batch = inventory[i];

      // Freshness factor
      let freshnessFactor = 1.0;
      if (batch.age === 1) {
        freshnessFactor = getDiscountedFreshness(product.shelfLife);
      } else if (batch.age >= product.shelfLife) {
        continue; // Too old, skip
      }

      const effectivePrice =
        batch.age === 0 ? price : getDiscountedPrice(price);
      const buyersForBatch = Math.min(
        Math.floor(
          interestedCustomers * freshnessFactor * schedule.freshPreference
        ),
        batch.quantity
      );

      sold += buyersForBatch;
      revenue += buyersForBatch * effectivePrice;
      batch.quantity -= buyersForBatch;
      interestedCustomers -= buyersForBatch;
    }

    salesByProduct[productId] = sold;
    itemsSold += sold;
  }

  // Age inventory
  for (let productId in gameState.inventory) {
    gameState.inventory[productId] = gameState.inventory[productId]
      .map((batch) => ({
        ...batch,
        age: batch.age + 1,
      }))
      .filter((batch) => batch.quantity > 0);
  }

  // Calculate waste
  let wasteCount = 0;
  let wasteCost = 0;

  for (let productId in gameState.inventory) {
    const product = products[productId];
    gameState.inventory[productId] = gameState.inventory[productId].filter(
      (batch) => {
        if (batch.age > product.shelfLife) {
          wasteCount += batch.quantity;
          wasteCost += batch.quantity * batch.cost;
          return false;
        }
        return true;
      }
    );
  }

  // Daily profit
  const scheduleCost = schedules[gameState.schedule].cost;
  const productionCost = calculateTotalCost(gameState.production);
  const expenses = productionCost + scheduleCost;
  const profit = revenue - expenses;

  // Update game state
  gameState.cash += revenue;
  gameState.totalProfit += profit;
  gameState.totalItemsSold += itemsSold;

  // Update customer rating
  const qualityBonus =
    gameState.quality === "premium"
      ? 0.2
      : gameState.quality === "organic"
      ? 0.15
      : 0;
  const priceBonus = Object.values(gameState.prices).every((p) => {
    const productId = Object.keys(gameState.prices).find(
      (k) => gameState.prices[k] === p
    );
    const product = products[productId];
    return p <= product.suggestedMax;
  })
    ? 0.1
    : -0.1;

  gameState.customerRating = Math.max(
    1.0,
    Math.min(
      5.0,
      gameState.customerRating +
        qualityBonus +
        priceBonus -
        (wasteCount > 10 ? 0.2 : 0)
    )
  );

  // Store daily history
  const donated = gameState.discountStrategy === "donate" && wasteCount > 0;

  gameState.dailyHistory.push({
    day: gameState.day,
    revenue,
    expenses,
    profit,
    itemsSold,
    salesByProduct,
    wasteCount,
    wasteCost,
    donated,
  });

  return {
    revenue,
    expenses,
    profit,
    itemsSold,
    salesByProduct,
    wasteCount,
    wasteCost,
  };
}

// Get discounted freshness factor
function getDiscountedFreshness(shelfLife) {
  const strategy = discountStrategies[gameState.discountStrategy];
  return strategy.recovery;
}

// Get discounted price
function getDiscountedPrice(originalPrice) {
  if (gameState.discountStrategy === "half") {
    return originalPrice * 0.5;
  } else if (gameState.discountStrategy === "clearance") {
    return originalPrice * 0.25;
  }
  return 0;
}

// Show day results
function showDayResults(results) {
  document.getElementById("dayResultIcon").textContent =
    results.profit > 0 ? "🎉" : results.profit === 0 ? "😐" : "😢";
  document.getElementById(
    "dayResultTitle"
  ).textContent = `Day ${gameState.day} Complete!`;

  let message = "";
  if (results.profit > 50) {
    message = "Excellent work! You made great profit today!";
  } else if (results.profit > 0) {
    message = "Good job! You made a profit today.";
  } else if (results.profit === 0) {
    message = "You broke even today. Try to improve your margins!";
  } else {
    message = "You lost money today. Review your strategy!";
  }
  document.getElementById("dayResultMessage").textContent = message;

  document.getElementById("dayRevenue").textContent =
    "$" + results.revenue.toFixed(2);
  document.getElementById("dayRevenue").className = "result-value positive";

  document.getElementById("dayExpenses").textContent =
    "$" + results.expenses.toFixed(2);

  const profitEl = document.getElementById("dayProfit");
  profitEl.textContent = "$" + Math.abs(results.profit).toFixed(2);
  profitEl.className =
    results.profit >= 0 ? "result-value positive" : "result-value negative";

  document.getElementById("dayItemsSold").textContent = results.itemsSold;

  // Show remaining inventory
  const invContainer = document.getElementById("remainingInventory");
  invContainer.innerHTML = "";

  let hasInventory = false;
  for (let productId in gameState.inventory) {
    const batches = gameState.inventory[productId];
    const totalQty = batches.reduce((sum, b) => sum + b.quantity, 0);

    if (totalQty > 0) {
      hasInventory = true;
      const product = products[productId];
      const avgAge =
        batches.reduce((sum, b) => sum + b.age * b.quantity, 0) / totalQty;

      const item = document.createElement("div");
      item.className = "inventory-item";
      item.innerHTML = `
                <div class="inventory-product">${product.icon} ${
        product.name
      }</div>
                <div class="inventory-count">${totalQty}</div>
                <div class="inventory-age">${avgAge.toFixed(0)} day(s) old</div>
            `;
      invContainer.appendChild(item);
    }
  }

  if (!hasInventory) {
    invContainer.innerHTML =
      '<div style="text-align: center; color: var(--text-secondary); padding: 2rem;">All inventory sold out! 🎉</div>';
  }

  // Show/hide end game button
  if (gameState.day >= gameState.totalDays) {
    document.getElementById("endGameBtn").style.display = "block";
  }

  updateDisplay();
  document.getElementById("dayResultsModal").classList.add("active");
}

// Next day
function nextDay() {
  document.getElementById("dayResultsModal").classList.remove("active");

  if (gameState.day >= gameState.totalDays) {
    showFinalResults();
    return;
  }

  gameState.day++;

  // Reset production for new day
  gameState.production = {};

  // Go back to step 2
  goToStep(2);
}

// End game
function endGame() {
  document.getElementById("dayResultsModal").classList.remove("active");
  showFinalResults();
}

// Show final results
function showFinalResults() {
  const avgRating = gameState.customerRating;
  const totalWaste = gameState.dailyHistory.reduce(
    (sum, d) => sum + d.wasteCount,
    0
  );
  const totalProduced =
    gameState.dailyHistory.reduce((sum, d) => {
      return (
        sum + Object.values(d.salesByProduct).reduce((s, qty) => s + qty, 0)
      );
    }, 0) + totalWaste;
  const wasteRate = totalProduced > 0 ? (totalWaste / totalProduced) * 100 : 0;

  document.getElementById("finalProfit").textContent =
    "$" + gameState.totalProfit.toFixed(2);
  document.getElementById("finalItemsSold").textContent =
    gameState.totalItemsSold;
  document.getElementById("finalRating").textContent =
    avgRating.toFixed(1) + "⭐";
  document.getElementById("finalWaste").textContent =
    wasteRate.toFixed(1) + "%";

  // Calculate scores
  const profitScore = Math.min(
    100,
    Math.max(0, (gameState.totalProfit / 200) * 100)
  );
  const efficiencyScore = Math.min(
    100,
    Math.max(0, (1 - wasteRate / 100) * 100)
  );
  const planningScore = Math.min(100, Math.max(0, avgRating * 20));

  setTimeout(() => {
    document.getElementById("profitBar").style.width = profitScore + "%";
    document.getElementById("profitScore").textContent =
      Math.round(profitScore) + "/100";

    document.getElementById("efficiencyBar").style.width =
      efficiencyScore + "%";
    document.getElementById("efficiencyScore").textContent =
      Math.round(efficiencyScore) + "/100";

    document.getElementById("planningBar").style.width = planningScore + "%";
    document.getElementById("planningScore").textContent =
      Math.round(planningScore) + "/100";
  }, 500);

  // Generate insights
  const insights = [];

  if (gameState.totalProfit > 200) {
    insights.push({
      icon: "🎯",
      text: "Outstanding profit! You have excellent business skills!",
    });
  } else if (gameState.totalProfit > 100) {
    insights.push({
      icon: "👍",
      text: "Good profit! You understand the basics well.",
    });
  } else if (gameState.totalProfit > 0) {
    insights.push({
      icon: "📊",
      text: "Positive profit is good, but there's room to optimize pricing and production.",
    });
  } else {
    insights.push({
      icon: "💡",
      text: "Review your costs vs. prices. Small adjustments can make a big difference!",
    });
  }

  if (wasteRate < 10) {
    insights.push({
      icon: "♻️",
      text: "Excellent waste management! You matched production to demand well.",
    });
  } else if (wasteRate < 25) {
    insights.push({
      icon: "📦",
      text: "Decent waste control, but try to produce closer to actual demand.",
    });
  } else {
    insights.push({
      icon: "⚠️",
      text: "High waste rate. Consider making smaller batches or improving forecasting.",
    });
  }

  if (avgRating >= 4.5) {
    insights.push({
      icon: "⭐",
      text: "Customers love your products! Quality and pricing are spot-on.",
    });
  } else if (avgRating >= 3.5) {
    insights.push({
      icon: "😊",
      text: "Good customer satisfaction. Small improvements in quality could boost ratings.",
    });
  } else {
    insights.push({
      icon: "🔧",
      text: "Customer satisfaction needs work. Review quality choices and pricing.",
    });
  }

  // Find best and worst days
  const bestDay = gameState.dailyHistory.reduce((best, day) =>
    day.profit > best.profit ? day : best
  );
  const worstDay = gameState.dailyHistory.reduce((worst, day) =>
    day.profit < worst.profit ? day : worst
  );

  insights.push({
    icon: "📈",
    text: `Best day: Day ${bestDay.day} with $${bestDay.profit.toFixed(
      2
    )} profit!`,
  });

  if (worstDay.profit < 0) {
    insights.push({
      icon: "📉",
      text: `Toughest day: Day ${worstDay.day} with $${Math.abs(
        worstDay.profit
      ).toFixed(2)} loss.`,
    });
  }

  const insightsContainer = document.getElementById("insightsContainer");
  insightsContainer.innerHTML = insights
    .map(
      (insight) => `
        <div class="insight-card">
            <span class="insight-icon">${insight.icon}</span>
            <span class="insight-text">${insight.text}</span>
        </div>
    `
    )
    .join("");

  document.getElementById("finalResultsModal").classList.add("active");
}

// Update display
function updateDisplay() {
  document.getElementById("cashDisplay").textContent =
    "$" + gameState.cash.toFixed(2);
  document.getElementById("dayDisplay").textContent =
    gameState.day + "/" + gameState.totalDays;
  document.getElementById("profitDisplay").textContent =
    "$" + gameState.totalProfit.toFixed(2);
  document.getElementById("itemsSoldDisplay").textContent =
    gameState.totalItemsSold;
  document.getElementById("ratingDisplay").textContent =
    gameState.customerRating.toFixed(1);
}

// Initialize on load
window.addEventListener("load", initGame);
