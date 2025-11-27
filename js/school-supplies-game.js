// school-supplies-game.js

// Game State
const gameState = {
  budget: 300,
  spent: 0,
  currentStep: 1,
  currentWeek: 1,

  // Player decisions
  inventory: {},
  location: null,
  pricing: {
    week2: "market",
    week3: "market",
    week4: "market",
  },
  marketing: [],
  strategy: null,

  // Simulation data
  weeklyRevenue: [],
  weeklyCustomers: [],
  weeklyProfits: [],
  totalRevenue: 0,
  totalCosts: 0,
  totalCustomers: 0,
  salesLog: [],

  // Inventory tracking
  soldItems: {},
  remainingInventory: {},
};

// Product Catalog
const products = [
  {
    id: "notebooks",
    name: "Notebooks",
    icon: "📓",
    type: "commodity",
    wholesale: 0.5,
    bulkPrice: 0.4,
    bulkMin: 100,
    minOrder: 20,
    suggestedRetail: 2.5,
    demand: "very high",
    competition: "heavy",
    description: "Essential item - every student needs notebooks",
  },
  {
    id: "pencils",
    name: "Pencil Packs",
    icon: "✏️",
    type: "commodity",
    wholesale: 1.0,
    bulkPrice: 0.8,
    bulkMin: 50,
    minOrder: 10,
    suggestedRetail: 4.0,
    demand: "very high",
    competition: "heavy",
    description: "10-pack of pencils - high demand item",
  },
  {
    id: "backpacks",
    name: "Backpacks",
    icon: "🎒",
    type: "mid-range",
    wholesale: 12.0,
    bulkPrice: 10.0,
    bulkMin: 20,
    minOrder: 5,
    suggestedRetail: 40.0,
    demand: "high",
    competition: "moderate",
    description: "One per student - good profit margin",
  },
  {
    id: "calculators",
    name: "Calculators",
    icon: "🔢",
    type: "premium",
    wholesale: 15.0,
    bulkPrice: 12.0,
    bulkMin: 15,
    minOrder: 3,
    suggestedRetail: 45.0,
    demand: "medium",
    competition: "low",
    description: "Scientific calculators for advanced students",
  },
  {
    id: "markers",
    name: "Marker Sets",
    icon: "🖍️",
    type: "nice-to-have",
    wholesale: 3.0,
    bulkPrice: 2.5,
    bulkMin: 30,
    minOrder: 10,
    suggestedRetail: 10.0,
    demand: "medium",
    competition: "moderate",
    description: "Colored markers - nice-to-have item",
  },
  {
    id: "binders",
    name: "Premium Binders",
    icon: "📁",
    type: "premium",
    wholesale: 4.0,
    bulkPrice: 3.2,
    bulkMin: 40,
    minOrder: 10,
    suggestedRetail: 12.0,
    demand: "medium-high",
    competition: "low",
    description: "Quality binders - good margin",
  },
  {
    id: "accessories",
    name: "Sticky Notes",
    icon: "📝",
    type: "nice-to-have",
    wholesale: 0.75,
    bulkPrice: 0.6,
    bulkMin: 50,
    minOrder: 15,
    suggestedRetail: 3.5,
    demand: "low-medium",
    competition: "heavy",
    description: "Sticky notes and accessories",
  },
];

// Locations
const locations = [
  {
    id: "garage",
    name: "Garage Sale",
    icon: "🏠",
    cost: 0,
    traffic: 25,
    description: "Sell from home - free but limited visibility",
    features: [
      "Free location",
      "20-30 customers/week",
      "Neighborhood only",
      "Lower credibility",
    ],
  },
  {
    id: "community",
    name: "Community Center",
    icon: "🏢",
    cost: 60,
    traffic: 80,
    description: "Good foot traffic in central location",
    features: [
      "$20/week for 3 weeks",
      "60-100 customers/week",
      "Good visibility",
      "Moderate credibility",
    ],
  },
  {
    id: "school",
    name: "School Event Booth",
    icon: "🏫",
    cost: 80,
    traffic: 200,
    description: "Week 2 only - huge traffic with school endorsement",
    features: [
      "One-time $80 fee",
      "150-250 customers (Week 2)",
      "School endorsed",
      "Very high trust",
    ],
  },
  {
    id: "mall",
    name: "Strip Mall Pop-Up",
    icon: "🏬",
    cost: 200,
    traffic: 125,
    description: "Professional appearance, highest visibility",
    features: [
      "$200 for 3 weeks",
      "100-150 customers/week",
      "Professional image",
      "High credibility",
    ],
  },
];

// Marketing Options
const marketingOptions = [
  {
    id: "social",
    name: "Social Media Blitz",
    icon: "📱",
    cost: 20,
    boost: 500,
    description:
      "Posts in parent groups and school pages - reaches 500+ people",
  },
  {
    id: "school",
    name: "School Partnership",
    icon: "🤝",
    cost: 30,
    boost: 400,
    credibility: 1.3,
    description: "Get on school's recommended vendor list - builds trust",
  },
  {
    id: "flyers",
    name: "Flyers & Posters",
    icon: "📄",
    cost: 15,
    boost: 300,
    description:
      "Traditional marketing around neighborhood - reaches 300+ families",
  },
  {
    id: "event",
    name: "Grand Opening",
    icon: "🎉",
    cost: 40,
    boost: 600,
    description: "Week 2 launch party with demos - creates buzz and excitement",
  },
];

// Strategies
const strategies = [
  {
    id: "service",
    name: "Convenience & Service",
    icon: "😊",
    description: "Focus on helpful service and local convenience",
    effect: { priceToleranceadd: 1.15, satisfaction: 1.2 },
  },
  {
    id: "premium",
    name: "Premium Selection",
    icon: "⭐",
    description: "Stock better quality, charge more for premium experience",
    effect: { premiumBoost: 1.4, priceToleranceadd: 1.25 },
  },
  {
    id: "bundles",
    name: "Bundle Deals",
    icon: "📦",
    description: "Create complete back-to-school packs at 10% discount",
    effect: { basketSize: 1.5, bundleDiscount: 0.9 },
  },
  {
    id: "matching",
    name: "Price Matching",
    icon: "💯",
    description: "Match competitor prices, win through convenience",
    effect: { priceToleranceadd: 1.05, volume: 1.3 },
  },
];

// Initialize game
function initGame() {
  renderProducts();
  renderLocations();
  renderPricingTable();
  renderMarketing();
  renderStrategies();
  updateStats();
}

// Render products
function renderProducts() {
  const grid = document.getElementById("productGrid");
  grid.innerHTML = products
    .map((product) => {
      const qty = gameState.inventory[product.id] || 0;
      const unitCost =
        qty >= product.bulkMin ? product.bulkPrice : product.wholesale;
      const totalCost = qty * unitCost;

      return `
            <div class="product-card ${
              qty > 0 ? "selected" : ""
            }" data-product="${product.id}">
                <div class="product-header">
                    <div class="product-icon">${product.icon}</div>
                    <div class="product-badge ${product.type}">${
        product.type
      }</div>
                </div>
                <h3 class="product-title">${product.name}</h3>
                <div class="product-details">
                    <div class="detail-row">
                        <span class="detail-label">Wholesale:</span>
                        <span class="detail-value">$${product.wholesale.toFixed(
                          2
                        )}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Bulk (${
                          product.bulkMin
                        }+):</span>
                        <span class="detail-value">$${product.bulkPrice.toFixed(
                          2
                        )}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Suggested Retail:</span>
                        <span class="detail-value">$${product.suggestedRetail.toFixed(
                          2
                        )}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Min Order:</span>
                        <span class="detail-value">${
                          product.minOrder
                        } units</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Demand:</span>
                        <span class="detail-value">${product.demand}</span>
                    </div>
                </div>
                <p style="font-size: 0.875rem; color: var(--text-secondary); margin: 1rem 0;">${
                  product.description
                }</p>
                <div class="quantity-control">
                    <button class="quantity-btn" onclick="adjustQuantity('${
                      product.id
                    }', -${product.minOrder})">-</button>
                    <div class="quantity-display">${qty}</div>
                    <button class="quantity-btn" onclick="adjustQuantity('${
                      product.id
                    }', ${product.minOrder})">+</button>
                </div>
                <div class="product-cost">Total: $${totalCost.toFixed(2)}</div>
            </div>
        `;
    })
    .join("");
}

// Adjust product quantity
function adjustQuantity(productId, change) {
  const product = products.find((p) => p.id === productId);
  const currentQty = gameState.inventory[productId] || 0;
  const newQty = Math.max(0, currentQty + change);

  // Calculate cost difference
  const oldUnitCost =
    currentQty >= product.bulkMin ? product.bulkPrice : product.wholesale;
  const newUnitCost =
    newQty >= product.bulkMin ? product.bulkPrice : product.wholesale;

  const oldCost = currentQty * oldUnitCost;
  const newCost = newQty * newUnitCost;
  const costDiff = newCost - oldCost;

  // Check budget
  if (gameState.spent + costDiff > gameState.budget) {
    alert(
      "Not enough budget! You have $" +
        (gameState.budget - gameState.spent).toFixed(2) +
        " remaining."
    );
    return;
  }

  // Update inventory and costs
  gameState.inventory[productId] = newQty;
  gameState.spent += costDiff;

  // Update display
  renderProducts();
  updateStats();
}

// Render locations
function renderLocations() {
  const grid = document.getElementById("locationGrid");
  grid.innerHTML = locations
    .map(
      (location) => `
        <div class="option-card ${
          gameState.location === location.id ? "selected" : ""
        }" 
             onclick="selectLocation('${location.id}')">
            <div class="option-icon">${location.icon}</div>
            <h3 class="option-title">${location.name}</h3>
            <div class="option-price">$${location.cost.toFixed(2)}</div>
            <p class="option-description">${location.description}</p>
            <ul class="option-features">
                ${location.features
                  .map((f) => `<li><span>✓</span>${f}</li>`)
                  .join("")}
            </ul>
        </div>
    `
    )
    .join("");
}

// Select location
function selectLocation(locationId) {
  const oldLocation = locations.find((l) => l.id === gameState.location);
  const newLocation = locations.find((l) => l.id === locationId);

  const costDiff = newLocation.cost - (oldLocation ? oldLocation.cost : 0);

  if (gameState.spent + costDiff > gameState.budget) {
    alert("Not enough budget!");
    return;
  }

  gameState.location = locationId;
  gameState.spent += costDiff;

  renderLocations();
  updateStats();
  document.getElementById("step2Next").disabled = false;
}

// Render pricing table
function renderPricingTable() {
  const table = document.getElementById("pricingTable");
  const weeks = [
    { id: "week2", name: "Week 2", subtitle: "Peak Demand - Urgent shopping" },
    { id: "week3", name: "Week 3", subtitle: "Mid Season - Demand declining" },
    { id: "week4", name: "Week 4", subtitle: "Late Season - School started" },
  ];

  const pricingLevels = [
    {
      id: "premium",
      label: "Premium",
      detail: "+20% above retail",
      multiplier: 1.2,
    },
    {
      id: "market",
      label: "Market Rate",
      detail: "Suggested retail",
      multiplier: 1.0,
    },
    {
      id: "discount",
      label: "Discount",
      detail: "-15% below retail",
      multiplier: 0.85,
    },
    {
      id: "clearance",
      label: "Clearance",
      detail: "-40% below retail",
      multiplier: 0.6,
    },
  ];

  table.innerHTML = `
        <div class="pricing-header">Weekly Pricing Strategy</div>
        ${weeks
          .map(
            (week) => `
            <div class="pricing-row">
                <div class="week-label">
                    <div>${week.name}</div>
                    <div class="week-info">${week.subtitle}</div>
                </div>
                <div class="pricing-options">
                    ${pricingLevels
                      .map(
                        (level) => `
                        <div class="pricing-option ${
                          gameState.pricing[week.id] === level.id
                            ? "selected"
                            : ""
                        }"
                             onclick="selectPricing('${week.id}', '${
                          level.id
                        }')">
                            <div class="pricing-option-label">${
                              level.label
                            }</div>
                            <div class="pricing-option-detail">${
                              level.detail
                            }</div>
                        </div>
                    `
                      )
                      .join("")}
                </div>
            </div>
        `
          )
          .join("")}
    `;
}

// Select pricing
function selectPricing(week, level) {
  gameState.pricing[week] = level;
  renderPricingTable();
}

// Render marketing
function renderMarketing() {
  const grid = document.getElementById("marketingGrid");
  grid.innerHTML = marketingOptions
    .map((option) => {
      const selected = gameState.marketing.includes(option.id);
      return `
            <div class="marketing-option ${selected ? "selected" : ""}"
                 onclick="toggleMarketing('${option.id}')">
                <div class="marketing-checkbox">
                    ${selected ? "✓" : ""}
                </div>
                <div class="marketing-content">
                    <div class="marketing-header">
                        <div>
                            <span style="font-size: 1.5rem; margin-right: 0.5rem;">${
                              option.icon
                            }</span>
                            <span class="marketing-title">${option.name}</span>
                        </div>
                        <div class="marketing-cost">$${option.cost}</div>
                    </div>
                    <p class="marketing-description">${option.description}</p>
                </div>
            </div>
        `;
    })
    .join("");
}

// Toggle marketing
function toggleMarketing(optionId) {
  const option = marketingOptions.find((o) => o.id === optionId);
  const index = gameState.marketing.indexOf(optionId);

  if (index > -1) {
    gameState.marketing.splice(index, 1);
    gameState.spent -= option.cost;
  } else {
    if (gameState.spent + option.cost > gameState.budget) {
      alert("Not enough budget!");
      return;
    }
    gameState.marketing.push(optionId);
    gameState.spent += option.cost;
  }

  renderMarketing();
  updateStats();
}

// Render strategies
function renderStrategies() {
  const grid = document.getElementById("strategyGrid");
  grid.innerHTML = strategies
    .map(
      (strategy) => `
        <div class="option-card ${
          gameState.strategy === strategy.id ? "selected" : ""
        }"
             onclick="selectStrategy('${strategy.id}')">
            <div class="option-icon">${strategy.icon}</div>
            <h3 class="option-title">${strategy.name}</h3>
            <p class="option-description">${strategy.description}</p>
        </div>
    `
    )
    .join("");
}

// Select strategy
function selectStrategy(strategyId) {
  gameState.strategy = strategyId;
  renderStrategies();
  document.getElementById("step5Next").disabled = false;
}

// Update stats display
function updateStats() {
  document.getElementById("budgetDisplay").textContent =
    "$" + gameState.budget.toFixed(2);
  document.getElementById("spentDisplay").textContent =
    "$" + gameState.spent.toFixed(2);
  document.getElementById("remainingDisplay").textContent =
    "$" + (gameState.budget - gameState.spent).toFixed(2);
}

// Go to step
function goToStep(step) {
  // Hide all steps
  for (let i = 1; i <= 6; i++) {
    document.getElementById(`step${i}`).classList.remove("active");
    document
      .getElementById(`step${i}Circle`)
      .classList.remove("active", "completed");
    document.querySelectorAll(".step-label")[i - 1].classList.remove("active");
  }

  // Mark completed steps
  for (let i = 1; i < step; i++) {
    document.getElementById(`step${i}Circle`).classList.add("completed");
  }

  // Show current step
  document.getElementById(`step${step}`).classList.add("active");
  document.getElementById(`step${step}Circle`).classList.add("active");
  document.querySelectorAll(".step-label")[step - 1].classList.add("active");

  // Update progress bar
  const progress = ((step - 1) / 5) * 100;
  document.getElementById("progressFill").style.width = progress + "%";

  gameState.currentStep = step;

  // Scroll to top
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Start simulation
async function startSimulation() {
  // Validate selections
  if (Object.keys(gameState.inventory).length === 0) {
    alert("Please select some inventory!");
    return;
  }
  if (!gameState.location) {
    alert("Please select a location!");
    return;
  }
  if (!gameState.strategy) {
    alert("Please select a competitive strategy!");
    return;
  }

  // Initialize remaining inventory
  gameState.remainingInventory = { ...gameState.inventory };
  gameState.soldItems = {};
  products.forEach((p) => (gameState.soldItems[p.id] = 0));

  // Hide steps, show simulation
  document.getElementById("step5").classList.remove("active");
  document.getElementById("simulationScreen").classList.add("active");
  document.getElementById("weekDisplay").textContent = "Week 2";

  // Run week 2
  await simulateWeek(2);
}

// Simulate a week
async function simulateWeek(weekNum) {
  gameState.currentWeek = weekNum;

  const weekTitles = {
    2: {
      title: "Week 2: Peak Season!",
      subtitle: "School starts soon - parents are shopping urgently!",
    },
    3: {
      title: "Week 3: Mid Season",
      subtitle: "Demand is declining - some price sensitivity",
    },
    4: {
      title: "Week 4: Late Season",
      subtitle: "School has started - only stragglers shopping",
    },
  };

  document.getElementById("weekTitle").textContent = weekTitles[weekNum].title;
  document.getElementById("weekSubtitle").textContent =
    weekTitles[weekNum].subtitle;
  document.getElementById("salesLog").innerHTML = "";

  // Show loading
  document.getElementById("loadingOverlay").classList.add("active");
  document.getElementById(
    "loadingText"
  ).textContent = `Simulating Week ${weekNum}...`;

  await new Promise((resolve) => setTimeout(resolve, 1000));

  // Calculate customers
  const baseTraffic = locations.find(
    (l) => l.id === gameState.location
  ).traffic;
  const marketingBoost = gameState.marketing.reduce((sum, m) => {
    const option = marketingOptions.find((o) => o.id === m);
    return sum + (option.boost || 0);
  }, 0);

  // Week modifiers
  const weekModifiers = { 2: 1.0, 3: 0.6, 4: 0.25 };
  const totalCustomers = Math.floor(
    (baseTraffic + marketingBoost * 0.1) * weekModifiers[weekNum]
  );

  let weekRevenue = 0;
  let weekCustomerCount = 0;

  // Simulate customers
  for (let i = 0; i < totalCustomers; i++) {
    await new Promise((resolve) => setTimeout(resolve, 50));

    const result = simulateCustomer(weekNum);
    if (result.purchased) {
      weekRevenue += result.total;
      weekCustomerCount++;
      addSaleEntry(result, true);
    } else {
      if (Math.random() < 0.2) {
        // Show some non-sales
        addSaleEntry(result, false);
      }
    }

    // Update displays periodically
    if (i % 5 === 0) {
      updateInventoryDisplay();
      document.getElementById("revenueDisplay").textContent =
        "$" + weekRevenue.toFixed(2);
      document.getElementById("customersDisplay").textContent =
        weekCustomerCount;
    }
  }

  // Store week results
  gameState.weeklyRevenue.push(weekRevenue);
  gameState.weeklyCustomers.push(weekCustomerCount);
  gameState.totalRevenue += weekRevenue;
  gameState.totalCustomers += weekCustomerCount;

  // Hide loading
  document.getElementById("loadingOverlay").classList.remove("active");

  // Final update
  updateInventoryDisplay();
  document.getElementById("revenueDisplay").textContent =
    "$" + weekRevenue.toFixed(2);
  document.getElementById("customersDisplay").textContent = weekCustomerCount;

  // Show next week button or finish
  if (weekNum < 4) {
    document.getElementById("nextWeekBtn").style.display = "block";
  } else {
    // Show results
    await new Promise((resolve) => setTimeout(resolve, 2000));
    showResults();
  }
}

// Simulate individual customer
function simulateCustomer(weekNum) {
  const budget = 10 + Math.random() * 70; // $10-$80
  const strategy = strategies.find((s) => s.id === gameState.strategy);
  const pricingLevel = gameState.pricing[`week${weekNum}`];

  const pricingMultipliers = {
    premium: 1.2,
    market: 1.0,
    discount: 0.85,
    clearance: 0.6,
  };

  const priceMultiplier = pricingMultipliers[pricingLevel];

  // Determine what they need
  const needs = [];
  if (Math.random() < 0.9) needs.push("notebooks");
  if (Math.random() < 0.9) needs.push("pencils");
  if (Math.random() < 0.7) needs.push("backpacks");
  if (Math.random() < 0.3) needs.push("calculators");
  if (Math.random() < 0.4) needs.push("markers");
  if (Math.random() < 0.5) needs.push("binders");
  if (Math.random() < 0.3) needs.push("accessories");

  const cart = [];
  let total = 0;

  for (const productId of needs) {
    if (gameState.remainingInventory[productId] > 0) {
      const product = products.find((p) => p.id === productId);
      const price = product.suggestedRetail * priceMultiplier;

      // Purchase probability calculation
      let purchaseProb = 0.5;

      // Week affects price sensitivity
      if (weekNum === 2) {
        purchaseProb = 0.8; // High urgency
      } else if (weekNum === 3) {
        purchaseProb = pricingLevel === "discount" ? 0.7 : 0.5;
      } else {
        purchaseProb = pricingLevel === "clearance" ? 0.8 : 0.3;
      }

      // Location credibility
      const locationBonus = {
        garage: 0,
        community: 0.1,
        school: 0.3,
        mall: 0.15,
      };
      purchaseProb += locationBonus[gameState.location];

      // Strategy effect
      purchaseProb *= strategy.effect.priceToleranceadd || 1.0;

      // Price comparison to suggested retail
      if (priceMultiplier <= 1.0) purchaseProb += 0.2;
      if (priceMultiplier >= 1.2) purchaseProb -= 0.2;

      // Budget check
      if (total + price > budget) continue;

      if (Math.random() < purchaseProb) {
        cart.push({ product: product.name, price });
        total += price;
        gameState.remainingInventory[productId]--;
        gameState.soldItems[productId]++;
      }
    }
  }

  return {
    purchased: cart.length > 0,
    cart,
    total,
    budget,
  };
}

// Add sale entry to log
function addSaleEntry(result, purchased) {
  const log = document.getElementById("salesLog");
  const entry = document.createElement("div");
  entry.className = "sale-entry" + (purchased ? "" : " no-sale");

  if (purchased) {
    entry.innerHTML = `
            <div class="sale-header">
                <span class="sale-customer">Customer #${
                  gameState.totalCustomers + 1
                }</span>
                <span class="sale-amount">$${result.total.toFixed(2)}</span>
            </div>
            <div class="sale-items">
                ${result.cart.map((item) => item.product).join(", ")}
            </div>
        `;
  } else {
    entry.innerHTML = `
            <div class="sale-header">
                <span class="sale-customer">Customer browsed</span>
                <span style="color: var(--text-secondary);">No purchase</span>
            </div>
            <div class="sale-items">Price too high or out of stock</div>
        `;
  }

  log.insertBefore(entry, log.firstChild);

  // Keep only last 20 entries
  while (log.children.length > 20) {
    log.removeChild(log.lastChild);
  }
}

// Update inventory display
function updateInventoryDisplay() {
  const list = document.getElementById("inventoryList");
  list.innerHTML = products
    .map((product) => {
      const remaining = gameState.remainingInventory[product.id] || 0;
      const isLow = remaining < 5 && remaining > 0;

      return `
            <div class="inventory-item">
                <span class="inventory-name">${product.icon} ${
        product.name
      }</span>
                <span class="inventory-qty ${
                  isLow ? "low" : ""
                }">${remaining} left</span>
            </div>
        `;
    })
    .join("");
}

// Next week
async function nextWeek() {
  document.getElementById("nextWeekBtn").style.display = "none";
  await simulateWeek(gameState.currentWeek + 1);
}

// Show results
function showResults() {
  document.getElementById("simulationScreen").classList.remove("active");
  document.getElementById("resultsScreen").classList.add("active");

  // Calculate final metrics
  const totalCost = gameState.spent;
  const unsoldValue = products.reduce((sum, product) => {
    const remaining = gameState.remainingInventory[product.id] || 0;
    const unitCost =
      gameState.inventory[product.id] >= product.bulkMin
        ? product.bulkPrice
        : product.wholesale;
    return sum + remaining * unitCost;
  }, 0);

  const cashProfit = gameState.totalRevenue - totalCost;
  const roi = (cashProfit / totalCost) * 100;

  // Calculate sell-through rate
  const totalPurchased = products.reduce(
    (sum, p) => sum + (gameState.inventory[p.id] || 0),
    0
  );
  const totalSold = products.reduce(
    (sum, p) => sum + (gameState.soldItems[p.id] || 0),
    0
  );
  const sellThrough = (totalSold / totalPurchased) * 100;

  // Calculate score
  let score = 0;
  if (cashProfit > 400) score += 35;
  else if (cashProfit > 250) score += 25;
  else if (cashProfit > 150) score += 15;
  else if (cashProfit > 75) score += 10;

  if (sellThrough > 85) score += 30;
  else if (sellThrough > 70) score += 20;
  else if (sellThrough > 60) score += 10;

  // Week 2 revenue percentage
  const week2Pct = (gameState.weeklyRevenue[0] / gameState.totalRevenue) * 100;
  if (week2Pct > 50) score += 20;
  else if (week2Pct > 40) score += 15;
  else if (week2Pct > 30) score += 10;

  // Customer service
  if (gameState.totalCustomers > 200) score += 15;
  else if (gameState.totalCustomers > 150) score += 10;
  else if (gameState.totalCustomers > 100) score += 5;

  score = Math.min(100, score);

  // Display results
  document.getElementById("resultsScore").textContent = score + "/100";
  document.getElementById("totalRevenue").textContent =
    "$" + gameState.totalRevenue.toFixed(2);
  document.getElementById("totalProfit").textContent =
    "$" + cashProfit.toFixed(2);
  document.getElementById("roiValue").textContent = roi.toFixed(1) + "%";
  document.getElementById("totalCustomers").textContent =
    gameState.totalCustomers;

  // Results message
  let message = "";
  let icon = "";
  if (score >= 85) {
    icon = "🏆";
    message = "Outstanding! You're a seasonal business expert!";
  } else if (score >= 70) {
    icon = "🎉";
    message = "Great job! You managed your seasonal business well!";
  } else if (score >= 55) {
    icon = "👍";
    message = "Good effort! You're learning the ropes!";
  } else {
    icon = "📚";
    message = "Keep learning! Seasonal timing is tricky!";
  }

  document.getElementById("resultsIcon").textContent = icon;
  document.getElementById("resultsMessage").textContent = message;

  // Weekly chart
  const maxRevenue = Math.max(...gameState.weeklyRevenue);
  const chart = document.getElementById("weeklyChart");
  chart.innerHTML = gameState.weeklyRevenue
    .map((revenue, i) => {
      const height = (revenue / maxRevenue) * 100;
      return `
            <div class="bar" style="height: ${height}%">
                $${revenue.toFixed(0)}
                <div class="bar-label">Week ${i + 2}</div>
            </div>
        `;
    })
    .join("");

  // Inventory analysis
  const analysis = document.getElementById("inventoryAnalysis");
  analysis.innerHTML = `
        <div class="detail-row" style="padding: 1rem; background: var(--background); border-radius: 8px; margin-bottom: 1rem;">
            <span>Sell-Through Rate:</span>
            <span style="font-weight: 800; color: var(--primary-color);">${sellThrough.toFixed(
              1
            )}%</span>
        </div>
        <div class="detail-row" style="padding: 1rem; background: var(--background); border-radius: 8px; margin-bottom: 1rem;">
            <span>Total Items Purchased:</span>
            <span style="font-weight: 800;">${totalPurchased}</span>
        </div>
        <div class="detail-row" style="padding: 1rem; background: var(--background); border-radius: 8px; margin-bottom: 1rem;">
            <span>Total Items Sold:</span>
            <span style="font-weight: 800; color: var(--success-color);">${totalSold}</span>
        </div>
        <div class="detail-row" style="padding: 1rem; background: var(--background); border-radius: 8px;">
            <span>Unsold Inventory Value:</span>
            <span style="font-weight: 800; color: var(--warning-color);">$${unsoldValue.toFixed(
              2
            )}</span>
        </div>
    `;

  // Generate insights
  const insights = document.getElementById("insightsContainer");
  const insightsList = [];

  if (week2Pct > 55) {
    insightsList.push({
      type: "success",
      icon: "✅",
      title: "Perfect Timing!",
      text: `You captured ${week2Pct.toFixed(
        0
      )}% of sales in peak Week 2. Excellent seasonal strategy!`,
    });
  } else if (week2Pct < 40) {
    insightsList.push({
      type: "warning",
      icon: "⚠️",
      title: "Missed Peak",
      text: `Only ${week2Pct.toFixed(
        0
      )}% of sales came in Week 2. You may have been understocked or overpriced during peak demand.`,
    });
  }

  if (sellThrough > 80) {
    insightsList.push({
      type: "success",
      icon: "✅",
      title: "Excellent Inventory Management",
      text: `${sellThrough.toFixed(
        0
      )}% sell-through rate! You matched supply to demand perfectly.`,
    });
  } else if (sellThrough < 60) {
    insightsList.push({
      type: "danger",
      icon: "❌",
      title: "Overstock Issue",
      text: `Only ${sellThrough.toFixed(
        0
      )}% sold. You bought too much inventory or priced too high.`,
    });
  }

  if (roi > 100) {
    insightsList.push({
      type: "success",
      icon: "💰",
      title: "Outstanding ROI",
      text: `${roi.toFixed(
        0
      )}% return on investment! You more than doubled your money!`,
    });
  }

  // Best selling product
  const bestSeller = products.reduce((best, product) => {
    const sold = gameState.soldItems[product.id] || 0;
    return sold > (gameState.soldItems[best.id] || 0) ? product : best;
  });

  insightsList.push({
    type: "info",
    icon: "📊",
    title: "Best Seller",
    text: `${bestSeller.name} was your top seller with ${
      gameState.soldItems[bestSeller.id]
    } units sold!`,
  });

  insights.innerHTML = insightsList
    .map(
      (insight) => `
        <div class="insight-box ${insight.type}">
            <div class="insight-title">
                <span>${insight.icon}</span>
                <span>${insight.title}</span>
            </div>
            <p>${insight.text}</p>
        </div>
    `
    )
    .join("");
}

// Initialize game on load
window.addEventListener("load", initGame);
