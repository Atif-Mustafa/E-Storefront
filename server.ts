import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import fs from "fs";

// Initialize application
const app = express();
const PORT = 3000;

app.use(express.json());

// In-Memory Database / Session-level stores with robust seeded data
let USERS = [
  {
    id: "u-1",
    email: "customer@example.com",
    name: "John Customer",
    password: "password123", // simulation
    role: "CUSTOMER",
    addresses: [
      {
        id: "addr-1",
        name: "John Storey",
        street: "123 Market Street",
        city: "San Francisco",
        state: "CA",
        zip: "94103",
        country: "USA",
        isDefault: true
      }
    ],
    wishlist: ["p-2", "p-4"]
  },
  {
    id: "u-2",
    email: "admin@example.com",
    name: "Jane Admin",
    password: "adminpassword",
    role: "ADMIN",
    addresses: [],
    wishlist: []
  }
];

let PRODUCTS = [
  {
    id: "p-1",
    name: "Quantum UltraBook 14",
    description: "Experience unparalleled swiftness with the state-of-the-art laptop configured with 16GB unified RAM, high refresh rate OLED display, and high-efficiency thermal cooling.",
    price: 1199.99,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1496181130204-755241524eab?auto=format&fit=crop&q=80&w=600",
    stock: 25,
    rating: 4.8,
    reviewsCount: 142,
    variants: ["16GB RAM / 512GB SSD", "32GB RAM / 1TB SSD"],
    specifications: {
      "Processor": "Quantum Octa-Core",
      "Display": "14-inch OLED (120Hz)",
      "Battery": "15 Hours Battery Life",
      "Weight": "1.2 kg"
    }
  },
  {
    id: "p-2",
    name: "Heritage Leather Backpack",
    description: "Handcrafted from full-grain vegetable-tanned leather. Designed to fit laptops up to 16 inches. Equipped with vintage brass hardware and padded adjustable straps.",
    price: 189.99,
    category: "Apparel & Accessories",
    image: "https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&q=80&w=600",
    stock: 40,
    rating: 4.6,
    reviewsCount: 88,
    variants: ["Tan Brown", "Charcoal Black"],
    specifications: {
      "Material": "Full-Grain Leather",
      "Volume": "22 Liters",
      "Padded Laptop Sleeve": "Yes"
    }
  },
  {
    id: "p-3",
    name: "Nebula Aero Running Shoes",
    description: "Lightweight mesh construct featuring shock-absorbing sole tech for ultimate spring and endurance. Designed for professional athletes and daily commuters alike.",
    price: 145.00,
    category: "Footwear",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=600",
    stock: 55,
    rating: 4.7,
    reviewsCount: 204,
    variants: ["Red / Size 9", "Red / Size 10", "Black / Size 9", "Black / Size 10"],
    specifications: {
      "Weight": "240g",
      "Midsole": "AeroFoam Response",
      "Upper": "Hyperscale Mesh"
    }
  },
  {
    id: "p-4",
    name: "Omni Pro ANC Headphones",
    description: "Immersive audiophile-grade audio powered by custom 40mm dynamic drivers and smart active noise cancellation with three levels of ambient safety bypass.",
    price: 299.99,
    category: "Electronics",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=600",
    stock: 15,
    rating: 4.9,
    reviewsCount: 312,
    variants: ["Classic Black", "Arctic White"],
    specifications: {
      "Driver": "40mm Beryllium High-Def",
      "BATTERY_LIFE": "45 Hours",
      "Connectivity": "Bluetooth 5.3 & Wired"
    }
  },
  {
    id: "p-5",
    name: "Minimalist Brass Desk Lamp",
    description: "Clean brass finishes paired with a heavy marble stone base. Includes a dimmable LED smart bulb and standard linen weave lamp shade.",
    price: 89.50,
    category: "Home & Living",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&q=80&w=600",
    stock: 12,
    rating: 4.5,
    reviewsCount: 54,
    variants: ["Gold Brass", "Bronze Rust"],
    specifications: {
      "Base": "Genuine Italian Nero Marble",
      "Height": "45 cm",
      "Switch Type": "Dimmable Rotary"
    }
  },
  {
    id: "p-6",
    name: "Explorer Chrono Wristwatch",
    description: "Sealed titanium housing paired with synthetic sapphire glass. Water-resistant up to 100 meters, featuring automatic movement with clear case back.",
    price: 450.00,
    category: "Apparel & Accessories",
    image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&q=80&w=600",
    stock: 8,
    rating: 4.9,
    reviewsCount: 35,
    variants: ["Titanium / Silver", "Titanium / Matte Black"],
    specifications: {
      "Case": "41mm Titanium Alloy",
      "Glass": "Scratch-Resistant Sapphire",
      "Waterproofing": "10 ATM (100m)"
    }
  }
];

let ORDERS = [
  {
    orderId: "ord-883912",
    userId: "u-1",
    createdAt: "2026-06-01T12:30:00Z",
    items: [
      {
        id: "p-3",
        name: "Nebula Aero Running Shoes",
        price: 145.00,
        quantity: 1,
        variant: "Red / Size 9",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=600"
      }
    ],
    subtotal: 145.00,
    discount: 14.50,
    shippingFee: 15.00,
    total: 145.50,
    couponApplied: "SAVE10",
    status: "DELIVERED",
    paymentMethod: "Razorpay (UPI)",
    paymentStatus: "PAID",
    shippingAddress: {
      name: "John Storey",
      street: "123 Market Street",
      city: "San Francisco",
      state: "CA",
      zip: "94103",
      country: "USA"
    }
  },
  {
    orderId: "ord-552194",
    userId: "u-1",
    createdAt: "2026-06-04T15:45:00Z",
    items: [
      {
        id: "p-5",
        name: "Minimalist Brass Desk Lamp",
        price: 89.50,
        quantity: 1,
        variant: "Gold Brass",
        image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&q=80&w=600"
      }
    ],
    subtotal: 89.50,
    discount: 0.00,
    shippingFee: 15.00,
    total: 104.50,
    couponApplied: null,
    status: "PROCESSING",
    paymentMethod: "Stripe Credit Card",
    paymentStatus: "PAID",
    shippingAddress: {
      name: "John Storey",
      street: "123 Market Street",
      city: "San Francisco",
      state: "CA",
      zip: "94103",
      country: "USA"
    }
  }
];

let COUPONS = [
  { code: "SAVE10", type: "PERCENTAGE", value: 10, minSpend: 100 },
  { code: "FLAT50", type: "FLAT", value: 50, minSpend: 250 },
  { code: "WELCOME", type: "PERCENTAGE", value: 15, minSpend: 50 }
];

// Helper to simulate simple JWT tokens
function generateToken(user: any) {
  return `mock-jwt-header.${Buffer.from(JSON.stringify(user)).toString("base64")}.mock-signature`;
}

function verifyTokenAndGetUser(token: string | undefined) {
  if (!token || !token.startsWith("Bearer ")) return null;
  try {
    const raw = token.split(" ")[1];
    const payloadPart = raw.split(".")[1];
    if (!payloadPart) return null;
    const decoded = JSON.parse(Buffer.from(payloadPart, "base64").toString("utf-8"));
    return USERS.find(u => u.id === decoded.id) || null;
  } catch (e) {
    return null;
  }
}

// REST API Endpoints

// 1. AUTHENTICATION MODULE
app.post("/api/auth/register", (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email and password are required fields." });
  }

  const existing = USERS.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ error: "A user with this email address already exists." });
  }

  const newUser = {
    id: `u-${Date.now()}`,
    email: email.toLowerCase(),
    name,
    password,
    role: "CUSTOMER",
    addresses: [],
    wishlist: []
  };

  USERS.push(newUser);
  const token = generateToken({ id: newUser.id, role: newUser.role });
  res.status(201).json({
    token,
    user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role, wishlist: newUser.wishlist, addresses: newUser.addresses }
  });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const user = USERS.find(u => u.email.toLowerCase() === email?.toLowerCase() && u.password === password);
  if (!user) {
    return res.status(401).json({ error: "Invalid email credentials or incorrect password value." });
  }

  const token = generateToken({ id: user.id, role: user.role });
  res.status(200).json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role, wishlist: user.wishlist, addresses: user.addresses }
  });
});

app.post("/api/auth/refresh", (req, res) => {
  // Simulator to simulate token rotation refresh
  const user = verifyTokenAndGetUser(req.headers.authorization);
  if (!user) {
    return res.status(403).json({ error: "Refresh expired or signature is invalid." });
  }
  const newToken = generateToken({ id: user.id, role: user.role });
  res.json({ token: newToken });
});

app.get("/api/auth/user", (req, res) => {
  const user = verifyTokenAndGetUser(req.headers.authorization);
  if (!user) return res.status(401).json({ error: "Unauthorized access token." });
  res.json({ id: user.id, name: user.name, email: user.email, role: user.role, wishlist: user.wishlist, addresses: user.addresses });
});

// Addresses persistence
app.post("/api/auth/addresses", (req, res) => {
  const user = verifyTokenAndGetUser(req.headers.authorization);
  if (!user) return res.status(401).json({ error: "Unauthorized access token." });

  const { name, street, city, state, zip, country } = req.body;
  if (!name || !street || !city || !state || !zip || !country) {
    return res.status(400).json({ error: "All structural postal parameters must be submitted." });
  }

  const newAddr = {
    id: `addr-${Date.now()}`,
    name,
    street,
    city,
    state,
    zip,
    country,
    isDefault: user.addresses.length === 0
  };

  user.addresses.push(newAddr);
  res.status(201).json(user.addresses);
});

app.delete("/api/auth/addresses/:id", (req, res) => {
  const user = verifyTokenAndGetUser(req.headers.authorization);
  if (!user) return res.status(401).json({ error: "Unauthorized." });

  user.addresses = user.addresses.filter(a => a.id !== req.params.id);
  res.json(user.addresses);
});

// Wishlist interaction
app.post("/api/auth/wishlist", (req, res) => {
  const user = verifyTokenAndGetUser(req.headers.authorization);
  if (!user) return res.status(401).json({ error: "Unauthorized." });

  const { productId } = req.body;
  if (!productId) return res.status(400).json({ error: "productId parameter is mandatory." });

  const index = user.wishlist.indexOf(productId);
  if (index === -1) {
    user.wishlist.push(productId);
  } else {
    user.wishlist.splice(index, 1);
  }

  res.json(user.wishlist);
});


// 2. PRODUCT MODULE
app.get("/api/products", (req, res) => {
  const { query, category, minPrice, maxPrice, sort } = req.query;
  let filtered = [...PRODUCTS];

  if (query) {
    const term = String(query).toLowerCase();
    filtered = filtered.filter(p => p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term));
  }

  if (category && category !== "All") {
    filtered = filtered.filter(p => p.category.toLowerCase() === String(category).toLowerCase());
  }

  if (minPrice) {
    filtered = filtered.filter(p => p.price >= parseFloat(String(minPrice)));
  }

  if (maxPrice) {
    filtered = filtered.filter(p => p.price <= parseFloat(String(maxPrice)));
  }

  // Sort
  if (sort === "price-asc") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sort === "price-desc") {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sort === "rating") {
    filtered.sort((a, b) => b.rating - a.rating);
  }

  res.json(filtered);
});

app.get("/api/products/:id", (req, res) => {
  const prod = PRODUCTS.find(p => p.id === req.params.id);
  if (!prod) return res.status(404).json({ error: "The selected product could not be found." });
  res.json(prod);
});

// Admin product endpoints
app.post("/api/admin/products", (req, res) => {
  const user = verifyTokenAndGetUser(req.headers.authorization);
  if (!user || user.role !== "ADMIN") return res.status(403).json({ error: "Admin clearance required." });

  const { name, description, price, category, image, stock, variants, specifications } = req.body;
  if (!name || isNaN(price) || !category) {
    return res.status(400).json({ error: "Name, numeric price, and categorized label parameters apply." });
  }

  const newProd = {
    id: `p-${Date.now()}`,
    name,
    description: description || "No summary write-up available.",
    price: parseFloat(price),
    category,
    image: image || "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=600",
    stock: parseInt(stock, 10) || 10,
    rating: 5.0,
    reviewsCount: 0,
    variants: variants || ["Default Variant"],
    specifications: specifications || { "Status": "Released New" }
  };

  PRODUCTS.push(newProd);
  res.status(201).json(newProd);
});

app.put("/api/admin/products/:id", (req, res) => {
  const user = verifyTokenAndGetUser(req.headers.authorization);
  if (!user || user.role !== "ADMIN") return res.status(403).json({ error: "Forbidden access." });

  const prodIdx = PRODUCTS.findIndex(p => p.id === req.params.id);
  if (prodIdx === -1) return res.status(404).json({ error: "Product is not available to edit." });

  const { name, description, price, category, image, stock, variants, specifications } = req.body;
  PRODUCTS[prodIdx] = {
    ...PRODUCTS[prodIdx],
    name: name !== undefined ? name : PRODUCTS[prodIdx].name,
    description: description !== undefined ? description : PRODUCTS[prodIdx].description,
    price: price !== undefined ? parseFloat(price) : PRODUCTS[prodIdx].price,
    category: category !== undefined ? category : PRODUCTS[prodIdx].category,
    image: image !== undefined ? image : PRODUCTS[prodIdx].image,
    stock: stock !== undefined ? parseInt(stock, 10) : PRODUCTS[prodIdx].stock,
    variants: variants !== undefined ? variants : PRODUCTS[prodIdx].variants,
    specifications: specifications !== undefined ? specifications : PRODUCTS[prodIdx].specifications
  };

  res.json(PRODUCTS[prodIdx]);
});

app.delete("/api/admin/products/:id", (req, res) => {
  const user = verifyTokenAndGetUser(req.headers.authorization);
  if (!user || user.role !== "ADMIN") return res.status(403).json({ error: "Access forbidden." });

  const exists = PRODUCTS.some(p => p.id === req.params.id);
  if (!exists) return res.status(404).json({ error: "Specified catalog item was not found." });

  PRODUCTS = PRODUCTS.filter(p => p.id !== req.params.id);
  res.json({ success: true, message: "Target element catalog item successfully removed." });
});


// 3. COUPONS & CART MODULE HANDLERS
app.post("/api/coupons/validate", (req, res) => {
  const { code, cartSubtotal } = req.body;
  if (!code) return res.status(400).json({ error: "Code keyword parameter is dynamic & necessary." });

  const coupon = COUPONS.find(c => c.code.toUpperCase() === code.toUpperCase());
  if (!coupon) return res.status(400).json({ error: "The provided promo code is not valid." });

  if (cartSubtotal < coupon.minSpend) {
    return res.status(400).json({ error: `You must spend at least $${coupon.minSpend} to use code ${coupon.code}.` });
  }

  res.json({
    valid: true,
    code: coupon.code,
    type: coupon.type,
    value: coupon.value
  });
});


// 4. ORDER & TRANSFORMATION LOGIC
app.get("/api/orders", (req, res) => {
  const user = verifyTokenAndGetUser(req.headers.authorization);
  if (!user) return res.status(401).json({ error: "Session expired or access unauthorized." });

  if (user.role === "ADMIN") {
    // Return all records for analytics dashboard review
    return res.json(ORDERS);
  }

  // Else return user specific ledger logs
  res.json(ORDERS.filter(o => o.userId === user.id));
});

app.post("/api/orders", (req, res) => {
  const user = verifyTokenAndGetUser(req.headers.authorization);
  if (!user) return res.status(401).json({ error: "You must authenticate to place an electronic invoice." });

  const { items, subtotal, discount, shippingFee, total, couponApplied, paymentMethod, shippingAddress } = req.body;
  if (!items || items.length === 0 || !shippingAddress) {
    return res.status(400).json({ error: "Cart inventory elements and full delivery addresses are vital." });
  }

  // Real-time stock adjustment check
  for (const item of items) {
    const parentProd = PRODUCTS.find(p => p.id === item.id);
    if (!parentProd) {
      return res.status(400).json({ error: `Selected catalog item [${item.name}] was removed.` });
    }
    if (parentProd.stock < item.quantity) {
      return res.status(400).json({ error: `Insufficient inventory for catalog item [${item.name}]. Only ${parentProd.stock} left.` });
    }
  }

  // Deduct inventory stock levels
  for (const item of items) {
    const parentProd = PRODUCTS.find(p => p.id === item.id);
    if (parentProd) {
      parentProd.stock -= item.quantity;
    }
  }

  const generatedId = `ord-${Math.floor(100000 + Math.random() * 900000)}`;
  const orderRecord = {
    orderId: generatedId,
    userId: user.id,
    createdAt: new Date().toISOString(),
    items,
    subtotal: parseFloat(subtotal),
    discount: parseFloat(discount),
    shippingFee: parseFloat(shippingFee),
    total: parseFloat(total),
    couponApplied: couponApplied || null,
    status: paymentMethod === "Cash on Delivery" ? "PROCESSING" : "PROCESSING",
    paymentMethod,
    paymentStatus: paymentMethod === "Cash on Delivery" ? "UNPAID" : "PAID",
    shippingAddress
  };

  ORDERS.unshift(orderRecord);
  res.status(201).json(orderRecord);
});

// Admin update order state
app.put("/api/admin/orders/:id", (req, res) => {
  const user = verifyTokenAndGetUser(req.headers.authorization);
  if (!user || user.role !== "ADMIN") return res.status(403).json({ error: "Admin privilege required." });

  const ord = ORDERS.find(o => o.orderId === req.params.id);
  if (!ord) return res.status(404).json({ error: "Provided order index does not exist." });

  const { status, paymentStatus } = req.body;
  if (status) ord.status = status;
  if (paymentStatus) ord.paymentStatus = paymentStatus;

  res.json(ord);
});


// 5. PAYMENT MODULE GATEWAY WEBHOOKS
app.post("/api/payments/verify/razorpay", (req, res) => {
  const { signature, paymentId, orderId } = req.body;
  if (!signature || !paymentId || !orderId) {
    return res.status(400).json({ error: "Malformed request. Require payment checksum signature parameters." });
  }
  // Authentic simulation response
  res.json({ success: true, message: "UPI Secure verification checksum valid." });
});

app.post("/api/payments/webhook/stripe", (req, res) => {
  const { eventType, orderId } = req.body;
  // Authentic API webhook simulator response
  res.json({ received: true, simulatedType: eventType || "charge.succeeded" });
});


// 6. ANALYTICS & DASHBOARDS
app.get("/api/admin/analytics", (req, res) => {
  const user = verifyTokenAndGetUser(req.headers.authorization);
  if (!user || user.role !== "ADMIN") return res.status(403).json({ error: "Admin credentials mandatory." });

  const totalSales = ORDERS.reduce((sum, o) => o.paymentStatus === "PAID" ? sum + o.total : sum, 0);
  const totalOrders = ORDERS.length;
  const totalCustomers = USERS.filter(u => u.role === "CUSTOMER").length;
  const outOfStockItems = PRODUCTS.filter(p => p.stock === 0).length;

  res.json({
    summary: {
      totalSales: parseFloat(totalSales.toFixed(2)),
      totalOrders,
      totalCustomers,
      outOfStockItems
    },
    salesTrend: [
      { date: "May 31", revenue: 450 },
      { date: "Jun 01", revenue: 145.50 },
      { date: "Jun 02", revenue: 800 },
      { date: "Jun 03", revenue: 0 },
      { date: "Jun 04", revenue: 104.50 },
      { date: "Jun 05", revenue: 1200 },
      { date: "Jun 06", revenue: parseFloat(totalSales.toFixed(0)) }
    ],
    categoryShare: [
      { name: "Electronics", value: PRODUCTS.filter(p => p.category === "Electronics").length },
      { name: "Apparel & Accessories", value: PRODUCTS.filter(p => p.category === "Apparel & Accessories").length },
      { name: "Footwear", value: PRODUCTS.filter(p => p.category === "Footwear").length },
      { name: "Home & Living", value: PRODUCTS.filter(p => p.category === "Home & Living").length }
    ]
  });
});

// Serve frontend build paths or boot dev Vite server middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Dev server configuration
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    // Production build configuration
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`E-Commerce Core Full-Stack Node serving at http://localhost:${PORT}`);
  });
}

startServer();
