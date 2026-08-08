import React, { useState, useEffect, useMemo, useCallback, createContext, useContext, useRef } from "react";
import { Heart, ShoppingCart, Search, Menu as MenuIcon, X, User, Plus, Minus, Trash2, ChevronRight, ChevronLeft, Star, MapPin, Flame, Truck, Leaf, Check, AlertCircle, LayoutDashboard, Package, Tags, Users, BarChart3, Settings, LogOut, Edit2, Eye, TrendingUp, TrendingDown, Clock, ArrowRight, Music2 } from "lucide-react";
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

/* ============================================================================
   BUN & FIRE — full front-end reference build
   ----------------------------------------------------------------------------
   This file simulates a REST API + database in memory (see "MOCK SERVER"
   below). Every function in mockApi mirrors an endpoint from the spec
   (GET /api/products, POST /api/orders, PUT /api/orders/:id/status, etc.)
   including artificial latency, so the UI genuinely awaits real async calls.
   Swapping mockApi's internals for real fetch() calls against an Express +
   PostgreSQL backend (see the schema comments) is the intended upgrade path.
   ============================================================================ */

/* ---------------------------- DESIGN TOKENS ---------------------------- */
const C = {
  orange: "#FF5A1F",
  orangeDark: "#E04B14",
  dark: "#111111",
  dark2: "#181818",
  white: "#FFFFFF",
  gray: "#A7A7A7",
  cream: "#FFF4E6",
};

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700;800;900&family=Inter:wght@400;500;600;700&display=swap');
`;

/* ------------------------------ MOCK DB -------------------------------- */
/*
  users(id, name, email, password_hash, phone, role, created_at)
  categories(id, name, image, sort_order, created_at)
  products(id, name, description, price, image, category_id, available,
           featured, bestseller, ingredients, calories, rating, created_at)
  orders(id, user_id, items[], subtotal, delivery_fee, discount, total,
         status, payment_method, delivery_address, notes, created_at)
  order_items(order_id, product_id, name, qty, unit_price, options)
  reviews(id, user_id, product_id, rating, comment, created_at)
*/

let DB_CATEGORIES = [
  { id: "burgers", name: "Burgers" },
  { id: "chicken", name: "Chicken" },
  { id: "sides", name: "Sides" },
  { id: "drinks", name: "Drinks" },
  { id: "desserts", name: "Desserts" },
];

let DB_PRODUCTS = [
  {
    id: "p1", name: "Firehouse Burger", category: "burgers",
    description: "Double beef patty, cheddar, caramelized onions & fire sauce.",
    price: 245, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=800&auto=format&fit=crop",
    rating: 4.9, bestseller: true, featured: true, available: true,
    calories: 780, ingredients: ["Beef patty x2", "Cheddar", "Caramelized onions", "Fire sauce", "Brioche bun"],
  },
  {
    id: "p2", name: "Double Smash", category: "burgers",
    description: "Two smashed beef patties, American cheese and signature sauce.",
    price: 220, image: "https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=800&auto=format&fit=crop",
    rating: 4.8, bestseller: true, featured: false, available: true,
    calories: 720, ingredients: ["Smashed beef x2", "American cheese", "Pickles", "Signature sauce"],
  },
  {
    id: "p3", name: "Crispy Chicken", category: "chicken",
    description: "Crispy chicken fillet, lettuce, cheese and spicy mayo.",
    price: 195, image: "https://images.unsplash.com/photo-1626074353765-517a681e40be?q=80&w=800&auto=format&fit=crop",
    rating: 4.7, bestseller: false, featured: true, available: true,
    calories: 650, ingredients: ["Crispy chicken fillet", "Lettuce", "Cheese", "Spicy mayo"],
  },
  {
    id: "p4", name: "Loaded Fries", category: "sides",
    description: "Crispy fries with cheese sauce and signature toppings.",
    price: 120, image: "https://images.unsplash.com/photo-1541014741259-de529411b96a?q=80&w=800&auto=format&fit=crop",
    rating: 4.6, bestseller: true, featured: false, available: true,
    calories: 540, ingredients: ["Fries", "Cheese sauce", "Bacon bits", "Chives"],
  },
  {
    id: "p5", name: "BBQ Wings", category: "chicken",
    description: "Crispy wings glazed with smoky BBQ sauce.",
    price: 180, image: "https://images.unsplash.com/photo-1608039755401-742074f0548d?q=80&w=800&auto=format&fit=crop",
    rating: 4.7, bestseller: false, featured: false, available: true,
    calories: 610, ingredients: ["Chicken wings", "BBQ glaze", "Sesame seeds"],
  },
  {
    id: "p6", name: "Chocolate Shake", category: "drinks",
    description: "Rich chocolate milkshake with whipped cream.",
    price: 110, image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?q=80&w=800&auto=format&fit=crop",
    rating: 4.8, bestseller: false, featured: false, available: true,
    calories: 480, ingredients: ["Milk", "Chocolate", "Whipped cream"],
  },
  {
    id: "p7", name: "Spicy Jalapeño Melt", category: "burgers",
    description: "Beef patty, pepper jack, jalapeños and chipotle mayo.",
    price: 235, image: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?q=80&w=800&auto=format&fit=crop",
    rating: 4.6, bestseller: false, featured: false, available: true,
    calories: 740, ingredients: ["Beef patty", "Pepper jack", "Jalapeños", "Chipotle mayo"],
  },
  {
    id: "p8", name: "Classic Fries", category: "sides",
    description: "Golden crispy fries, lightly salted.",
    price: 75, image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?q=80&w=800&auto=format&fit=crop",
    rating: 4.5, bestseller: false, featured: false, available: true,
    calories: 380, ingredients: ["Potatoes", "Sea salt"],
  },
  {
    id: "p9", name: "Iced Caramel Latte", category: "drinks",
    description: "Cold brew with caramel and a splash of cream.",
    price: 95, image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?q=80&w=800&auto=format&fit=crop",
    rating: 4.4, bestseller: false, featured: false, available: true,
    calories: 220, ingredients: ["Cold brew", "Caramel", "Cream"],
  },
  {
    id: "p10", name: "Molten Brownie", category: "desserts",
    description: "Warm chocolate brownie with a gooey molten center.",
    price: 130, image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=800&auto=format&fit=crop",
    rating: 4.9, bestseller: true, featured: true, available: true,
    calories: 560, ingredients: ["Chocolate", "Butter", "Flour", "Vanilla ice cream"],
  },
];

let DB_USERS = [
  { id: "u1", name: "Ahmed Mostafa", email: "ahmed@example.com", password: "password123", phone: "010 1234 5678", role: "customer", createdAt: "2025-11-02" },
  { id: "admin1", name: "Admin", email: "admin@bunandfire.com", password: "admin123", phone: "010 0000 0000", role: "admin", createdAt: "2025-01-01" },
];

let DB_ORDERS = [
  { id: "BF-1041", userId: "u1", customer: "Ahmed Mostafa", phone: "010 1234 5678", items: [{ productId: "p1", name: "Firehouse Burger", qty: 2, unitPrice: 245 }], subtotal: 490, deliveryFee: 40, discount: 0, total: 530, status: "delivered", paymentMethod: "Cash on Delivery", address: "Street 9, Maadi, Cairo", createdAt: "2026-08-01T12:30:00", timeline: ["confirmed", "preparing", "out_for_delivery", "delivered"] },
  { id: "BF-1045", userId: "u1", customer: "Ahmed Mostafa", phone: "010 1234 5678", items: [{ productId: "p4", name: "Loaded Fries", qty: 1, unitPrice: 120 }, { productId: "p6", name: "Chocolate Shake", qty: 1, unitPrice: 110 }], subtotal: 230, deliveryFee: 40, discount: 20, total: 250, status: "preparing", paymentMethod: "Card", address: "Street 9, Maadi, Cairo", createdAt: "2026-08-06T18:10:00", timeline: ["confirmed", "preparing"] },
  { id: "BF-1032", userId: "u2", customer: "Mariam Adel", phone: "011 9988 7766", items: [{ productId: "p2", name: "Double Smash", qty: 1, unitPrice: 220 }], subtotal: 220, deliveryFee: 40, discount: 0, total: 260, status: "delivered", paymentMethod: "Cash on Delivery", address: "New Cairo, 5th Settlement", createdAt: "2026-07-29T14:00:00", timeline: ["confirmed", "preparing", "out_for_delivery", "delivered"] },
  { id: "BF-1050", userId: "u3", customer: "Omar Hassan", phone: "012 5566 7788", items: [{ productId: "p3", name: "Crispy Chicken", qty: 2, unitPrice: 195 }, { productId: "p8", name: "Classic Fries", qty: 2, unitPrice: 75 }], subtotal: 540, deliveryFee: 40, discount: 0, total: 580, status: "pending", paymentMethod: "Card", address: "Zamalek, Cairo", createdAt: "2026-08-08T09:15:00", timeline: ["confirmed"] },
  { id: "BF-1029", userId: "u2", customer: "Mariam Adel", phone: "011 9988 7766", items: [{ productId: "p5", name: "BBQ Wings", qty: 1, unitPrice: 180 }], subtotal: 180, deliveryFee: 40, discount: 0, total: 220, status: "cancelled", paymentMethod: "Cash on Delivery", address: "New Cairo, 5th Settlement", createdAt: "2026-07-20T20:00:00", timeline: ["confirmed", "cancelled"] },
];

let DB_CUSTOMERS = [
  { id: "u1", name: "Ahmed Mostafa", email: "ahmed@example.com", phone: "010 1234 5678", orders: 2, totalSpent: 780, joined: "2025-11-02", status: "active" },
  { id: "u2", name: "Mariam Adel", email: "mariam@example.com", phone: "011 9988 7766", orders: 2, totalSpent: 480, joined: "2025-09-14", status: "active" },
  { id: "u3", name: "Omar Hassan", email: "omar@example.com", phone: "012 5566 7788", orders: 1, totalSpent: 580, joined: "2026-08-08", status: "active" },
];

const REVIEWS = [
  { id: "r1", name: "Ahmed M.", rating: 5, comment: "Best burger I've had in Cairo." },
  { id: "r2", name: "Mariam A.", rating: 5, comment: "The fries are insane." },
  { id: "r3", name: "Omar H.", rating: 5, comment: "Fast delivery and everything arrived hot." },
];

const LOCATIONS = [
  { id: "l1", name: "Maadi", address: "Street 9, Maadi", hours: "11 AM – 2 AM" },
  { id: "l2", name: "New Cairo", address: "90th Street, 5th Settlement", hours: "11 AM – 2 AM" },
  { id: "l3", name: "Zamalek", address: "26th July Street, Zamalek", hours: "11 AM – 2 AM" },
];

const REVENUE_WEEK = [
  { day: "Mon", revenue: 12400 }, { day: "Tue", revenue: 14100 }, { day: "Wed", revenue: 11800 },
  { day: "Thu", revenue: 15600 }, { day: "Fri", revenue: 21200 }, { day: "Sat", revenue: 24300 }, { day: "Sun", revenue: 18450 },
];
const ORDERS_WEEK = [
  { day: "Mon", orders: 62 }, { day: "Tue", orders: 71 }, { day: "Wed", orders: 58 },
  { day: "Thu", orders: 84 }, { day: "Fri", orders: 118 }, { day: "Sat", orders: 132 }, { day: "Sun", orders: 124 },
];
const GROWTH = [
  { month: "Mar", customers: 1820 }, { month: "Apr", customers: 2010 }, { month: "May", customers: 2230 },
  { month: "Jun", customers: 2490 }, { month: "Jul", customers: 2680 }, { month: "Aug", customers: 2841 },
];
const BEST_SELLERS = [
  { name: "Firehouse Burger", orders: 421 }, { name: "Double Smash", orders: 378 },
  { name: "Loaded Fries", orders: 312 }, { name: "Crispy Chicken", orders: 266 }, { name: "BBQ Wings", orders: 201 },
];

/* ------------------------------ MOCK API -------------------------------- */
const delay = (ms) => new Promise((res) => setTimeout(res, ms));
let uid = 100;
const nextId = (p) => `${p}${uid++}`;

const mockApi = {
  // GET /api/products
  async getProducts() { await delay(500); return [...DB_PRODUCTS]; },
  // POST /api/products
  async createProduct(data) {
    await delay(500);
    const p = { id: nextId("p"), rating: 0, bestseller: false, featured: false, available: true, ...data };
    DB_PRODUCTS = [p, ...DB_PRODUCTS];
    return p;
  },
  // PUT /api/products/:id
  async updateProduct(id, data) {
    await delay(500);
    DB_PRODUCTS = DB_PRODUCTS.map((p) => (p.id === id ? { ...p, ...data } : p));
    return DB_PRODUCTS.find((p) => p.id === id);
  },
  // DELETE /api/products/:id
  async deleteProduct(id) {
    await delay(400);
    DB_PRODUCTS = DB_PRODUCTS.filter((p) => p.id !== id);
    return { success: true };
  },
  async getCategories() { await delay(200); return [...DB_CATEGORIES]; },

  // POST /api/auth/login
  async login(email, password) {
    await delay(600);
    const u = DB_USERS.find((x) => x.email.toLowerCase() === email.toLowerCase() && x.password === password);
    if (!u) throw new Error("Invalid email or password.");
    return { user: { id: u.id, name: u.name, email: u.email, role: u.role }, token: "mock.jwt." + u.id };
  },
  // POST /api/auth/register
  async register({ name, email, phone, password }) {
    await delay(700);
    if (DB_USERS.some((x) => x.email.toLowerCase() === email.toLowerCase())) throw new Error("An account with this email already exists.");
    const u = { id: nextId("u"), name, email, phone, password, role: "customer", createdAt: new Date().toISOString().slice(0, 10) };
    DB_USERS.push(u);
    DB_CUSTOMERS.push({ id: u.id, name, email, phone, orders: 0, totalSpent: 0, joined: u.createdAt, status: "active" });
    return { user: { id: u.id, name: u.name, email: u.email, role: u.role }, token: "mock.jwt." + u.id };
  },

  // GET /api/orders  (optionally filtered by userId)
  async getOrders(userId) {
    await delay(500);
    const rows = [...DB_ORDERS].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return userId ? rows.filter((o) => o.userId === userId) : rows;
  },
  // POST /api/orders
  async createOrder(order) {
    await delay(900);
    const full = { id: nextId("BF-1"), status: "pending", timeline: ["confirmed"], createdAt: new Date().toISOString(), ...order };
    full.id = "BF-" + (1050 + Math.floor(Math.random() * 900));
    DB_ORDERS = [full, ...DB_ORDERS];
    const cust = DB_CUSTOMERS.find((c) => c.id === order.userId);
    if (cust) { cust.orders += 1; cust.totalSpent += order.total; }
    return full;
  },
  // PUT /api/orders/:id/status
  async updateOrderStatus(id, status) {
    await delay(400);
    DB_ORDERS = DB_ORDERS.map((o) => (o.id === id ? { ...o, status, timeline: [...new Set([...o.timeline, status])] } : o));
    return DB_ORDERS.find((o) => o.id === id);
  },
  async getCustomers() { await delay(500); return [...DB_CUSTOMERS]; },
};

/* ------------------------------ CONTEXTS -------------------------------- */
const AuthCtx = createContext(null);
const CartCtx = createContext(null);
const ToastCtx = createContext(null);

function useAuth() { return useContext(AuthCtx); }
function useCart() { return useContext(CartCtx); }
function useToast() { return useContext(ToastCtx); }

function money(n) { return `EGP ${Math.round(n).toLocaleString()}`; }

/* ------------------------------ TOASTS ----------------------------------- */
function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((msg, type = "success") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div style={{ position: "fixed", bottom: 20, left: "50%", transform: "translateX(-50%)", zIndex: 200, display: "flex", flexDirection: "column", gap: 8, width: "min(360px, 92vw)" }}>
        {toasts.map((t) => (
          <div key={t.id} style={{
            background: t.type === "error" ? "#2a1414" : C.dark2, color: C.white, borderRadius: 14, padding: "12px 16px",
            display: "flex", alignItems: "center", gap: 10, boxShadow: "0 10px 30px rgba(0,0,0,.35)",
            border: `1px solid ${t.type === "error" ? "#7a2b2b" : "#2a2a2a"}`, fontSize: 14, fontFamily: "Inter, sans-serif",
            animation: "toastIn .25s ease",
          }}>
            {t.type === "error" ? <AlertCircle size={18} color="#ff6b6b" /> : <Check size={18} color={C.orange} />}
            <span>{t.msg}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ------------------------------ CART PROVIDER ---------------------------- */
function CartProvider({ children }) {
  const [items, setItems] = useState([]); // {key, productId, name, image, unitPrice, qty, options}
  const [drawerOpen, setDrawerOpen] = useState(false);

  const addItem = useCallback((item) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.key === item.key);
      if (existing) return prev.map((i) => (i.key === item.key ? { ...i, qty: i.qty + item.qty } : i));
      return [...prev, item];
    });
  }, []);
  const updateQty = useCallback((key, qty) => {
    setItems((prev) => (qty <= 0 ? prev.filter((i) => i.key !== key) : prev.map((i) => (i.key === key ? { ...i, qty } : i))));
  }, []);
  const removeItem = useCallback((key) => setItems((prev) => prev.filter((i) => i.key !== key)), []);
  const clearCart = useCallback(() => setItems([]), []);

  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.qty * i.unitPrice, 0);

  const value = { items, addItem, updateQty, removeItem, clearCart, count, subtotal, drawerOpen, setDrawerOpen };
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

/* ------------------------------ AUTH PROVIDER ---------------------------- */
function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const login = async (email, password) => { const r = await mockApi.login(email, password); setUser(r.user); return r.user; };
  const register = async (data) => { const r = await mockApi.register(data); setUser(r.user); return r.user; };
  const logout = () => setUser(null);
  return <AuthCtx.Provider value={{ user, login, register, logout }}>{children}</AuthCtx.Provider>;
}

/* ------------------------------ SMALL UI --------------------------------- */
function Button({ children, variant = "primary", style, ...rest }) {
  const base = {
    fontFamily: "Poppins, sans-serif", fontWeight: 600, fontSize: 14, letterSpacing: 0.3,
    padding: "13px 26px", borderRadius: 12, border: "none", cursor: "pointer",
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
    transition: "transform .15s ease, background .15s ease, opacity .15s ease",
  };
  const variants = {
    primary: { background: C.orange, color: C.white },
    dark: { background: C.dark, color: C.white },
    outline: { background: "transparent", color: C.white, border: `1.5px solid ${C.white}` },
    outlineDark: { background: "transparent", color: C.dark, border: `1.5px solid ${C.dark}` },
    ghost: { background: "rgba(255,255,255,0.08)", color: C.white },
  };
  return (
    <button
      {...rest}
      style={{ ...base, ...variants[variant], ...style }}
      onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.97)")}
      onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
      onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
    >
      {children}
    </button>
  );
}

function Stars({ value, size = 13 }) {
  return (
    <span style={{ display: "inline-flex", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} fill={i <= Math.round(value) ? C.orange : "none"} color={C.orange} strokeWidth={1.5} />
      ))}
    </span>
  );
}

function Skeleton({ h = 16, w = "100%", r = 8 }) {
  return <div style={{ height: h, width: w, borderRadius: r, background: "linear-gradient(90deg,#2a2a2a 25%,#333 37%,#2a2a2a 63%)", backgroundSize: "400% 100%", animation: "shimmer 1.4s ease infinite" }} />;
}

function EmptyState({ icon, title, subtitle, action }) {
  return (
    <div style={{ textAlign: "center", padding: "60px 20px", color: C.gray, fontFamily: "Inter, sans-serif" }}>
      <div style={{ marginBottom: 14, display: "flex", justifyContent: "center" }}>{icon}</div>
      <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 19, color: C.dark, marginBottom: 6 }}>{title}</div>
      <div style={{ fontSize: 14, marginBottom: 20 }}>{subtitle}</div>
      {action}
    </div>
  );
}

function Modal({ open, onClose, children, maxWidth = 520 }) {
  if (!open) return null;
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.55)", zIndex: 150, display: "flex", alignItems: "center", justifyContent: "center", padding: 16, animation: "fadeIn .18s ease" }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: C.white, borderRadius: 20, maxWidth, width: "100%", maxHeight: "88vh", overflowY: "auto", animation: "popIn .2s ease" }}>
        {children}
      </div>
    </div>
  );
}

/* ------------------------------ NAVBAR ------------------------------------ */
function Navbar({ route, go }) {
  const cart = useCart();
  const auth = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { label: "Home", view: "home" },
    { label: "Menu", view: "menu" },
    { label: "About", view: "about" },
    { label: "Locations", view: "locations" },
    { label: "Contact", view: "contact" },
  ];

  return (
    <>
      <header style={{
        position: "sticky", top: 0, zIndex: 100, background: C.dark,
        borderBottom: scrolled ? "1px solid #262626" : "1px solid transparent",
        transition: "border-color .2s ease",
      }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div onClick={() => go("home")} style={{ cursor: "pointer", fontFamily: "Poppins, sans-serif", fontWeight: 900, fontSize: 21, color: C.white, letterSpacing: 0.3, display: "flex", alignItems: "center", gap: 6 }}>
            <Flame size={22} color={C.orange} fill={C.orange} /> BUN <span style={{ color: C.orange }}>&</span> FIRE
          </div>

          <nav className="hide-mobile" style={{ display: "flex", gap: 34 }}>
            {navLinks.map((l) => (
              <button key={l.view} onClick={() => go(l.view)} style={{
                background: "none", border: "none", cursor: "pointer", fontFamily: "Poppins, sans-serif",
                fontWeight: 600, fontSize: 14, color: route === l.view ? C.orange : C.white, padding: "6px 0",
                borderBottom: route === l.view ? `2px solid ${C.orange}` : "2px solid transparent", transition: "color .15s ease",
              }}>{l.label}</button>
            ))}
          </nav>

          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <button className="hide-mobile icon-btn" aria-label="Search" onClick={() => go("menu")}><Search size={19} color={C.white} /></button>
            <button className="icon-btn" aria-label="Account" onClick={() => go(auth.user ? "account" : "login")}><User size={19} color={C.white} /></button>
            <button className="icon-btn" aria-label="Cart" style={{ position: "relative" }} onClick={() => cart.setDrawerOpen(true)}>
              <ShoppingCart size={19} color={C.white} />
              {cart.count > 0 && (
                <span style={{ position: "absolute", top: 2, right: 2, background: C.orange, color: C.white, fontSize: 10, fontWeight: 700, borderRadius: 20, minWidth: 16, height: 16, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 3px", fontFamily: "Poppins" }}>{cart.count}</span>
              )}
            </button>
            <button className="show-mobile icon-btn" aria-label="Menu" onClick={() => setMobileOpen(true)}><MenuIcon size={20} color={C.white} /></button>
          </div>
        </div>
      </header>

      {/* mobile slide-in */}
      <div style={{ position: "fixed", inset: 0, zIndex: 190, pointerEvents: mobileOpen ? "auto" : "none" }}>
        <div onClick={() => setMobileOpen(false)} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,.5)", opacity: mobileOpen ? 1 : 0, transition: "opacity .25s ease" }} />
        <div style={{
          position: "absolute", top: 0, right: 0, height: "100%", width: "min(300px,84vw)", background: C.dark2,
          transform: mobileOpen ? "translateX(0)" : "translateX(100%)", transition: "transform .28s ease", padding: 22,
          display: "flex", flexDirection: "column", gap: 4,
        }}>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 18 }}>
            <button className="icon-btn" onClick={() => setMobileOpen(false)}><X size={22} color={C.white} /></button>
          </div>
          {navLinks.map((l) => (
            <button key={l.view} onClick={() => { go(l.view); setMobileOpen(false); }} style={{
              background: "none", border: "none", textAlign: "left", color: C.white, fontFamily: "Poppins, sans-serif",
              fontWeight: 600, fontSize: 18, padding: "14px 4px", borderBottom: "1px solid #2a2a2a", cursor: "pointer",
            }}>{l.label}</button>
          ))}
          <div style={{ marginTop: 20 }}>
            <Button variant="primary" style={{ width: "100%" }} onClick={() => { go(auth.user ? "account" : "login"); setMobileOpen(false); }}>
              {auth.user ? "MY ACCOUNT" : "LOGIN"}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

/* ------------------------------ CART DRAWER -------------------------------- */
function CartDrawer({ go }) {
  const cart = useCart();
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 180, pointerEvents: cart.drawerOpen ? "auto" : "none" }}>
      <div onClick={() => cart.setDrawerOpen(false)} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,.5)", opacity: cart.drawerOpen ? 1 : 0, transition: "opacity .25s ease" }} />
      <div style={{
        position: "absolute", top: 0, right: 0, height: "100%", width: "min(420px,92vw)", background: C.white,
        transform: cart.drawerOpen ? "translateX(0)" : "translateX(100%)", transition: "transform .3s ease",
        display: "flex", flexDirection: "column",
      }}>
        <div style={{ padding: "22px 22px 16px", borderBottom: "1px solid #eee", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 20 }}>YOUR ORDER</div>
          <button className="icon-btn-light" onClick={() => cart.setDrawerOpen(false)}><X size={20} /></button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "10px 22px" }}>
          {cart.items.length === 0 ? (
            <EmptyState
              icon={<ShoppingCart size={40} color={C.gray} />}
              title="Your cart is feeling lonely."
              subtitle="Add something delicious to get started."
              action={<Button onClick={() => { cart.setDrawerOpen(false); go("menu"); }}>BROWSE MENU</Button>}
            />
          ) : (
            cart.items.map((it) => (
              <div key={it.key} style={{ display: "flex", gap: 12, padding: "16px 0", borderBottom: "1px solid #f1f1f1" }}>
                <img src={it.image} alt={it.name} style={{ width: 68, height: 68, borderRadius: 12, objectFit: "cover", flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 14 }}>{it.name}</div>
                    <button onClick={() => cart.removeItem(it.key)} style={{ background: "none", border: "none", cursor: "pointer", color: "#bbb" }}><Trash2 size={16} /></button>
                  </div>
                  {it.optionsLabel && <div style={{ fontSize: 12, color: C.gray, marginTop: 2 }}>{it.optionsLabel}</div>}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, background: C.cream, borderRadius: 10, padding: "4px 8px" }}>
                      <button onClick={() => cart.updateQty(it.key, it.qty - 1)} style={{ background: "none", border: "none", cursor: "pointer", display: "flex" }}><Minus size={14} /></button>
                      <span style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 13, minWidth: 14, textAlign: "center" }}>{it.qty}</span>
                      <button onClick={() => cart.updateQty(it.key, it.qty + 1)} style={{ background: "none", border: "none", cursor: "pointer", display: "flex" }}><Plus size={14} /></button>
                    </div>
                    <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, color: C.orange, fontSize: 14 }}>{money(it.unitPrice * it.qty)}</div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.items.length > 0 && (
          <div style={{ padding: 22, borderTop: "1px solid #eee" }}>
            <Row label="Subtotal" value={money(cart.subtotal)} />
            <Row label="Delivery fee" value={money(40)} />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, paddingTop: 12, borderTop: "1px dashed #ddd" }}>
              <span style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 17 }}>Total</span>
              <span style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 17, color: C.orange }}>{money(cart.subtotal + 40)}</span>
            </div>
            <Button style={{ width: "100%", marginTop: 16, justifyContent: "space-between" }} onClick={() => { cart.setDrawerOpen(false); go("checkout"); }}>
              CHECKOUT <ArrowRight size={16} />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
function Row({ label, value }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "#555", marginBottom: 6, fontFamily: "Inter, sans-serif" }}>
      <span>{label}</span><span>{value}</span>
    </div>
  );
}

/* ------------------------------ PRODUCT CARD -------------------------------- */
function ProductCard({ product, go, favorites, toggleFavorite }) {
  const cart = useCart();
  const toast = useToast();
  const isFav = favorites.includes(product.id);
  const [justAdded, setJustAdded] = useState(false);

  const quickAdd = (e) => {
    e.stopPropagation();
    cart.addItem({ key: product.id, productId: product.id, name: product.name, image: product.image, unitPrice: product.price, qty: 1 });
    setJustAdded(true);
    toast(`${product.name} added to cart`);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <div onClick={() => go("product", { id: product.id })} className="product-card" style={{
      background: C.white, borderRadius: 18, overflow: "hidden", cursor: "pointer",
      boxShadow: "0 2px 10px rgba(0,0,0,.05)", border: "1px solid #f0e9dd", display: "flex", flexDirection: "column", height: "100%",
    }}>
      <div style={{ position: "relative", aspectRatio: "4/3", overflow: "hidden" }}>
        <img src={product.image} alt={product.name} className="product-img" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        {product.bestseller && (
          <span style={{ position: "absolute", top: 10, left: 10, background: C.orange, color: C.white, fontSize: 11, fontWeight: 700, padding: "5px 10px", borderRadius: 20, fontFamily: "Poppins" }}>BESTSELLER</span>
        )}
        <button onClick={(e) => { e.stopPropagation(); toggleFavorite(product.id); }} className="icon-btn-light" style={{ position: "absolute", top: 10, right: 10, background: "rgba(255,255,255,.9)", borderRadius: "50%", width: 32, height: 32 }}>
          <Heart size={16} color={C.orange} fill={isFav ? C.orange : "none"} />
        </button>
      </div>
      <div style={{ padding: 16, display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
          <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 15.5, color: C.dark }}>{product.name}</div>
        </div>
        <div style={{ fontSize: 13, color: C.gray, marginTop: 5, lineHeight: 1.5, fontFamily: "Inter, sans-serif", flex: 1 }}>{product.description}</div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 14 }}>
          <span style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 16, color: C.orange }}>{money(product.price)}</span>
          <button onClick={quickAdd} style={{
            background: justAdded ? "#1c9c5e" : C.dark, color: C.white, border: "none", borderRadius: 10, width: 38, height: 38,
            display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "background .2s ease",
          }} aria-label="Add to cart">
            {justAdded ? <Check size={17} /> : <Plus size={17} />}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ CATEGORY TABS -------------------------------- */
function CategoryTabs({ categories, active, onChange }) {
  return (
    <div className="scroll-x" style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 4 }}>
      {[{ id: "all", name: "All" }, ...categories].map((c) => (
        <button key={c.id} onClick={() => onChange(c.id)} style={{
          flexShrink: 0, padding: "10px 20px", borderRadius: 30, border: `1.5px solid ${active === c.id ? C.orange : "#e5ddcf"}`,
          background: active === c.id ? C.orange : "transparent", color: active === c.id ? C.white : C.dark,
          fontFamily: "Poppins, sans-serif", fontWeight: 600, fontSize: 13.5, cursor: "pointer", transition: "all .18s ease", whiteSpace: "nowrap",
        }}>{c.name}</button>
      ))}
    </div>
  );
}

/* ------------------------------ FOOTER -------------------------------- */
function Footer({ go }) {
  return (
    <footer style={{ background: C.dark, color: C.white, padding: "56px 20px 24px" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr", gap: 32 }} className="footer-grid">
          <div>
            <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 900, fontSize: 22, display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
              <Flame size={22} color={C.orange} fill={C.orange} /> BUN <span style={{ color: C.orange }}>&</span> FIRE
            </div>
            <p style={{ color: C.gray, fontSize: 13.5, lineHeight: 1.7, maxWidth: 300, fontFamily: "Inter, sans-serif" }}>Handmade burgers. Fresh ingredients. Zero compromises. Cairo's boldest kitchen, delivered hot.</p>
            <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
              {[Music2].map((Icon, i) => (
                <span key={i} className="icon-btn" style={{ background: "#1e1e1e", borderRadius: 10 }}><Icon size={17} /></span>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 14, marginBottom: 14 }}>NAVIGATE</div>
            {["home", "menu", "about", "locations", "contact"].map((v) => (
              <div key={v} onClick={() => go(v)} style={{ color: C.gray, fontSize: 13.5, marginBottom: 10, cursor: "pointer", textTransform: "capitalize", fontFamily: "Inter, sans-serif" }}>{v}</div>
            ))}
          </div>
          <div>
            <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 14, marginBottom: 14 }}>CONTACT</div>
            <div style={{ color: C.gray, fontSize: 13.5, marginBottom: 10, fontFamily: "Inter, sans-serif" }}>16116</div>
            <div style={{ color: C.gray, fontSize: 13.5, marginBottom: 10, fontFamily: "Inter, sans-serif" }}>hello@bunandfire.com</div>
            <div style={{ color: C.gray, fontSize: 13.5, fontFamily: "Inter, sans-serif" }}>Cairo, Egypt</div>
          </div>
        </div>
        <div style={{ borderTop: "1px solid #262626", marginTop: 40, paddingTop: 20, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
          <span style={{ color: "#777", fontSize: 12.5, fontFamily: "Inter, sans-serif" }}>© 2026 BUN & FIRE. Designed & Developed by youssef yasser.</span>
          <div style={{ display: "flex", gap: 18 }}>
            <span onClick={() => go("privacy")} style={{ color: "#777", fontSize: 12.5, cursor: "pointer", fontFamily: "Inter, sans-serif" }}>Privacy Policy</span>
            <span onClick={() => go("terms")} style={{ color: "#777", fontSize: 12.5, cursor: "pointer", fontFamily: "Inter, sans-serif" }}>Terms</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ================================ PAGES ================================= */

function HomePage({ go, favorites, toggleFavorite }) {
  const [products, setProducts] = useState(null);
  const [email, setEmail] = useState("");
  const [emailState, setEmailState] = useState("idle"); // idle | error | success
  const toast = useToast();

  useEffect(() => { mockApi.getProducts().then(setProducts); }, []);
  const featured = useMemo(() => (products || []).filter((p) => p.featured || p.bestseller).slice(0, 6), [products]);

  const submitNewsletter = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) { setEmailState("error"); return; }
    setEmailState("success");
    toast("10% discount code sent to your inbox");
  };

  return (
    <div>
      {/* HERO */}
      <section style={{ background: C.dark, position: "relative", overflow: "hidden" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "64px 20px 70px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40, alignItems: "center" }} className="hero-grid">
          <div className="hero-text" style={{ position: "relative", zIndex: 2 }}>
            <h1 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 900, fontSize: "clamp(42px,6vw,68px)", lineHeight: 1.02, color: C.white, margin: 0, letterSpacing: -1 }}>
              BURGERS<br />MADE TO<br /><span style={{ color: C.orange }}>BURN.</span>
            </h1>
            <p style={{ color: C.gray, fontSize: 17, marginTop: 20, maxWidth: 420, fontFamily: "Inter, sans-serif", lineHeight: 1.6 }}>Fresh ingredients. Handmade burgers. Zero compromises.</p>
            <div style={{ display: "flex", gap: 14, marginTop: 32, flexWrap: "wrap" }}>
              <Button onClick={() => go("menu")}>ORDER NOW <ArrowRight size={16} /></Button>
              <Button variant="outline" onClick={() => go("menu")}>VIEW MENU</Button>
            </div>
          </div>
          <div className="hero-img" style={{ position: "relative" }}>
            <div style={{ position: "absolute", width: 340, height: 340, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,90,31,.35), transparent 70%)", top: "50%", left: "50%", transform: "translate(-50%,-50%)", zIndex: 0 }} />
            <img src="https://images.unsplash.com/photo-1550317138-10000687a72b?q=80&w=1000&auto=format&fit=crop" alt="Signature burger" style={{ width: "100%", borderRadius: 24, position: "relative", zIndex: 1, boxShadow: "0 30px 60px rgba(0,0,0,.5)" }} />
          </div>
        </div>
      </section>

      {/* TRUST BAR */}
      <section style={{ background: C.dark2, borderTop: "1px solid #242424" }}>
        <div className="trust-grid" style={{ maxWidth: 1280, margin: "0 auto", padding: "22px 20px", display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16 }}>
          {[
            { icon: <Star size={18} color={C.orange} fill={C.orange} />, label: "4.9 Rating" },
            { icon: <Flame size={18} color={C.orange} />, label: "50K+ Burgers Sold" },
            { icon: <Truck size={18} color={C.orange} />, label: "30 Min Delivery" },
            { icon: <Leaf size={18} color={C.orange} />, label: "Fresh Ingredients" },
          ].map((t, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center", color: C.white, fontFamily: "Poppins, sans-serif", fontWeight: 600, fontSize: 13.5 }}>
              {t.icon}{t.label}
            </div>
          ))}
        </div>
      </section>

      {/* WHAT'S HOT */}
      <section style={{ background: C.cream, padding: "70px 20px" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <h2 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: "clamp(28px,4vw,38px)", margin: 0 }}>WHAT'S HOT 🔥</h2>
            <p style={{ color: "#8a8378", marginTop: 8, fontFamily: "Inter, sans-serif" }}>Our most-loved burgers.</p>
          </div>
          {!products ? (
            <div className="grid-4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 22 }}>
              {[1, 2, 3, 4].map((i) => <div key={i} style={{ background: C.white, borderRadius: 18, padding: 16, height: 320 }}><Skeleton h={180} r={14} /><div style={{ marginTop: 14 }}><Skeleton h={16} w="70%" /><div style={{ marginTop: 10 }}><Skeleton h={12} /></div></div></div>)}
            </div>
          ) : (
            <div className="grid-4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 22 }}>
              {featured.map((p) => <ProductCard key={p.id} product={p} go={go} favorites={favorites} toggleFavorite={toggleFavorite} />)}
            </div>
          )}
          <div style={{ textAlign: "center", marginTop: 40 }}>
            <Button variant="outlineDark" onClick={() => go("menu")}>SEE FULL MENU <ChevronRight size={16} /></Button>
          </div>
        </div>
      </section>

      {/* PROMO */}
      <section style={{ background: C.orange, padding: "60px 20px" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: 40, alignItems: "center" }} className="promo-grid">
          <div>
            <h2 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 900, fontSize: "clamp(30px,4.5vw,44px)", color: C.white, margin: 0, lineHeight: 1.05 }}>DOUBLE THE<br />FLAVOR.</h2>
            <p style={{ color: "rgba(255,255,255,.9)", fontSize: 16, marginTop: 16, fontFamily: "Inter, sans-serif" }}>Buy any two burgers and get fries on us.</p>
            <div style={{ marginTop: 26 }}><Button variant="dark" onClick={() => go("menu")}>CLAIM OFFER</Button></div>
          </div>
          <img src="https://images.unsplash.com/photo-1541014741259-de529411b96a?q=80&w=900&auto=format&fit=crop" alt="Loaded fries" style={{ width: "100%", borderRadius: 20, boxShadow: "0 20px 50px rgba(0,0,0,.25)" }} />
        </div>
      </section>

      {/* WHY US */}
      <section style={{ padding: "70px 20px", background: C.white }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <h2 style={{ textAlign: "center", fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: "clamp(26px,4vw,34px)", marginBottom: 40 }}>WHY BUN & FIRE?</h2>
          <div className="grid-4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 22 }}>
            {[
              { emoji: "🔥", title: "Made Fresh", text: "Every order is prepared fresh." },
              { emoji: "🥩", title: "Premium Beef", text: "100% premium beef." },
              { emoji: "⚡", title: "Fast Delivery", text: "Hot food at your door." },
              { emoji: "❤️", title: "Made With Love", text: "Because details matter." },
            ].map((f, i) => (
              <div key={i} style={{ padding: 26, borderRadius: 18, background: C.cream, textAlign: "center" }}>
                <div style={{ fontSize: 30 }}>{f.emoji}</div>
                <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 15.5, marginTop: 10 }}>{f.title}</div>
                <div style={{ fontSize: 13, color: "#8a8378", marginTop: 6, fontFamily: "Inter, sans-serif" }}>{f.text}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section style={{ padding: "70px 20px", background: C.cream }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 50, alignItems: "center" }} className="about-grid">
          <img src="https://images.unsplash.com/photo-1571805617705-4a1cd6f6bc72?q=80&w=900&auto=format&fit=crop" alt="Kitchen" style={{ width: "100%", borderRadius: 22 }} />
          <div>
            <h2 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: "clamp(24px,3.5vw,32px)", margin: 0, lineHeight: 1.2 }}>MORE THAN A BURGER.<br />IT'S A MOOD.</h2>
            <p style={{ color: "#7d7669", fontSize: 15, marginTop: 18, lineHeight: 1.7, fontFamily: "Inter, sans-serif", maxWidth: 440 }}>
              BUN & FIRE started with one idea: real ingredients, cooked with intent, served without pretense. Every patty is hand-formed, every sauce made in-house, every order fired up the moment it's placed.
            </p>
            <div style={{ marginTop: 24 }}><Button variant="outlineDark" onClick={() => go("about")}>OUR STORY <ArrowRight size={16} /></Button></div>
          </div>
        </div>
      </section>

      {/* REVIEWS */}
      <section style={{ padding: "70px 20px", background: C.white }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <h2 style={{ textAlign: "center", fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: "clamp(26px,4vw,34px)", marginBottom: 36 }}>PEOPLE ARE TALKING</h2>
          <div className="scroll-x grid-3" style={{ display: "flex", gap: 20, overflowX: "auto", paddingBottom: 6 }}>
            {REVIEWS.map((r) => (
              <div key={r.id} style={{ minWidth: 280, flex: "0 0 auto", background: C.cream, borderRadius: 18, padding: 24 }}>
                <Stars value={r.rating} size={15} />
                <p style={{ fontFamily: "Inter, sans-serif", fontSize: 14.5, marginTop: 12, color: "#4a4438", lineHeight: 1.6 }}>"{r.comment}"</p>
                <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 13.5, marginTop: 14 }}>{r.name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LOCATIONS */}
      <section style={{ padding: "70px 20px", background: C.cream }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <h2 style={{ textAlign: "center", fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: "clamp(26px,4vw,34px)", marginBottom: 36 }}>FIND US</h2>
          <div className="grid-3" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }}>
            {LOCATIONS.map((l) => (
              <div key={l.id} style={{ background: C.white, borderRadius: 18, padding: 24, border: "1px solid #f0e9dd" }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: C.orange, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}><MapPin size={20} color={C.white} /></div>
                <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 17 }}>{l.name}</div>
                <div style={{ fontSize: 13.5, color: "#8a8378", marginTop: 6, fontFamily: "Inter, sans-serif" }}>{l.address}</div>
                <div style={{ fontSize: 13.5, color: "#8a8378", marginTop: 3, fontFamily: "Inter, sans-serif" }}>{l.hours}</div>
                <button style={{ marginTop: 16, background: "none", border: "none", color: C.orange, fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>GET DIRECTIONS <ChevronRight size={14} /></button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section style={{ background: C.dark, padding: "70px 20px" }}>
        <div style={{ maxWidth: 560, margin: "0 auto", textAlign: "center" }}>
          <h2 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: "clamp(24px,3.5vw,32px)", color: C.white, margin: 0 }}>GET 10% OFF YOUR FIRST ORDER</h2>
          <p style={{ color: C.gray, marginTop: 12, fontFamily: "Inter, sans-serif" }}>Join the BUN & FIRE family and get exclusive offers.</p>
          <form onSubmit={submitNewsletter} style={{ display: "flex", gap: 10, marginTop: 26, flexWrap: "wrap", justifyContent: "center" }}>
            <input value={email} onChange={(e) => { setEmail(e.target.value); setEmailState("idle"); }} placeholder="Enter your email" style={{
              flex: "1 1 240px", padding: "13px 16px", borderRadius: 12, border: `1.5px solid ${emailState === "error" ? "#ff6b6b" : "#333"}`,
              background: "#1c1c1c", color: C.white, fontFamily: "Inter, sans-serif", fontSize: 14, outline: "none",
            }} />
            <Button type="submit">GET MY DISCOUNT</Button>
          </form>
          {emailState === "error" && <div style={{ color: "#ff6b6b", fontSize: 12.5, marginTop: 10, fontFamily: "Inter, sans-serif" }}>Please enter a valid email address.</div>}
          {emailState === "success" && <div style={{ color: "#5fd88f", fontSize: 12.5, marginTop: 10, fontFamily: "Inter, sans-serif" }}>You're in! Check your inbox for the code.</div>}
        </div>
      </section>
    </div>
  );
}

function MenuPage({ go, favorites, toggleFavorite, initialCategory }) {
  const [products, setProducts] = useState(null);
  const [categories, setCategories] = useState([]);
  const [active, setActive] = useState(initialCategory || "all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("popular");

  useEffect(() => {
    mockApi.getProducts().then(setProducts);
    mockApi.getCategories().then(setCategories);
  }, []);

  const filtered = useMemo(() => {
    if (!products) return [];
    let rows = products.filter((p) => (active === "all" || p.category === active) && p.name.toLowerCase().includes(query.toLowerCase()));
    if (sort === "price_low") rows = [...rows].sort((a, b) => a.price - b.price);
    if (sort === "price_high") rows = [...rows].sort((a, b) => b.price - a.price);
    if (sort === "popular") rows = [...rows].sort((a, b) => (b.bestseller === true) - (a.bestseller === true));
    return rows;
  }, [products, active, query, sort]);

  return (
    <div>
      <section style={{ background: C.dark, padding: "56px 20px 40px", textAlign: "center" }}>
        <h1 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 900, fontSize: "clamp(32px,5vw,46px)", color: C.white, margin: 0 }}>OUR MENU</h1>
        <p style={{ color: C.gray, marginTop: 10, fontFamily: "Inter, sans-serif" }}>Choose your craving.</p>
        <div style={{ maxWidth: 480, margin: "26px auto 0", position: "relative" }}>
          <Search size={18} color="#888" style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)" }} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search burgers, fries, drinks..." style={{
            width: "100%", padding: "14px 16px 14px 44px", borderRadius: 30, border: "1px solid #333", background: "#1c1c1c",
            color: C.white, fontFamily: "Inter, sans-serif", fontSize: 14, outline: "none",
          }} />
        </div>
      </section>

      <section style={{ background: C.cream, padding: "28px 20px 70px" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 26 }}>
            <CategoryTabs categories={categories} active={active} onChange={setActive} />
            <select value={sort} onChange={(e) => setSort(e.target.value)} style={{ padding: "10px 14px", borderRadius: 10, border: "1px solid #e5ddcf", fontFamily: "Inter, sans-serif", fontSize: 13, background: C.white, flexShrink: 0 }}>
              <option value="popular">Sort: Popular</option>
              <option value="price_low">Price: Low to High</option>
              <option value="price_high">Price: High to Low</option>
            </select>
          </div>

          {!products ? (
            <div className="grid-4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 22 }}>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => <div key={i} style={{ background: C.white, borderRadius: 18, padding: 16, height: 320 }}><Skeleton h={180} r={14} /><div style={{ marginTop: 14 }}><Skeleton h={16} w="70%" /></div></div>)}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState icon={<Search size={40} color={C.gray} />} title="No products found." subtitle="Try a different search or category." />
          ) : (
            <div className="grid-4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 22 }}>
              {filtered.map((p) => <ProductCard key={p.id} product={p} go={go} favorites={favorites} toggleFavorite={toggleFavorite} />)}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

const CHEESE_OPTIONS = [{ id: "cheddar", label: "Cheddar", price: 25 }, { id: "swiss", label: "Swiss", price: 30 }];
const EXTRA_OPTIONS = [{ id: "bacon", label: "Bacon", price: 50 }, { id: "jalapeno", label: "Jalapeño", price: 20 }, { id: "extra_cheese", label: "Extra Cheese", price: 25 }];
const SAUCE_OPTIONS = ["Classic", "Spicy", "BBQ"];

function ProductPage({ id, go, favorites, toggleFavorite }) {
  const [product, setProduct] = useState(undefined);
  const [patty, setPatty] = useState("single");
  const [cheese, setCheese] = useState([]);
  const [sauce, setSauce] = useState("Classic");
  const [extras, setExtras] = useState([]);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const cart = useCart();
  const toast = useToast();

  useEffect(() => {
    setProduct(undefined);
    mockApi.getProducts().then((rows) => setProduct(rows.find((p) => p.id === id) || null));
    setPatty("single"); setCheese([]); setSauce("Classic"); setExtras([]); setQty(1);
    window.scrollTo(0, 0);
  }, [id]);

  const isBurger = product && product.category === "burgers";

  const optionsTotal = useMemo(() => {
    let t = 0;
    if (isBurger && patty === "double") t += 60;
    cheese.forEach((c) => t += CHEESE_OPTIONS.find((x) => x.id === c).price);
    extras.forEach((e) => t += EXTRA_OPTIONS.find((x) => x.id === e).price);
    return t;
  }, [patty, cheese, extras, isBurger]);

  const unitPrice = product ? product.price + optionsTotal : 0;

  const toggle = (arr, setArr, id) => setArr(arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]);

  if (product === undefined) {
    return <div style={{ maxWidth: 1100, margin: "0 auto", padding: "60px 20px" }}><Skeleton h={400} r={20} /></div>;
  }
  if (product === null) {
    return <EmptyState icon={<AlertCircle size={40} color={C.gray} />} title="Product not found." subtitle="It may have been removed." action={<Button onClick={() => go("menu")}>BACK TO MENU</Button>} />;
  }

  const addToCart = () => {
    const optLabels = [];
    if (isBurger) optLabels.push(patty === "double" ? "Double patty" : "Single patty");
    cheese.forEach((c) => optLabels.push(CHEESE_OPTIONS.find((x) => x.id === c).label));
    if (isBurger) optLabels.push(sauce + " sauce");
    extras.forEach((e) => optLabels.push(EXTRA_OPTIONS.find((x) => x.id === e).label));
    const key = `${product.id}-${patty}-${cheese.join(",")}-${sauce}-${extras.join(",")}`;
    cart.addItem({ key, productId: product.id, name: product.name, image: product.image, unitPrice, qty, optionsLabel: optLabels.join(" · ") });
    setJustAdded(true);
    toast(`${product.name} added to cart`);
    setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <div style={{ background: C.white, padding: "48px 20px 80px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <button onClick={() => go("menu")} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, color: "#888", fontFamily: "Inter, sans-serif", fontSize: 13, marginBottom: 24 }}><ChevronLeft size={16} /> Back to menu</button>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 48 }} className="product-detail-grid">
          <div>
            <img src={product.image} alt={product.name} style={{ width: "100%", borderRadius: 22, aspectRatio: "1/1", objectFit: "cover" }} />
          </div>
          <div>
            <div style={{ fontSize: 12, fontFamily: "Poppins, sans-serif", fontWeight: 700, color: C.orange, textTransform: "uppercase", letterSpacing: 1 }}>{product.category}</div>
            <h1 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 32, margin: "8px 0" }}>{product.name}</h1>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Stars value={product.rating} /><span style={{ fontFamily: "Inter, sans-serif", fontSize: 13, color: "#888" }}>{product.rating}</span></div>
            <p style={{ color: "#666", fontFamily: "Inter, sans-serif", fontSize: 15, lineHeight: 1.7, marginTop: 16 }}>{product.description}</p>
            <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 22, color: C.orange, marginTop: 6 }}>{money(product.price)}</div>

            <div style={{ marginTop: 28, display: "flex", flexDirection: "column", gap: 22 }}>
              {isBurger && (
                <div>
                  <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 14, marginBottom: 10 }}>Patty</div>
                  <div style={{ display: "flex", gap: 10 }}>
                    {[{ id: "single", label: "Single" }, { id: "double", label: "Double +60" }].map((o) => (
                      <OptionPill key={o.id} label={o.label} active={patty === o.id} onClick={() => setPatty(o.id)} />
                    ))}
                  </div>
                </div>
              )}
              <div>
                <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 14, marginBottom: 10 }}>Cheese</div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  {CHEESE_OPTIONS.map((o) => (
                    <OptionPill key={o.id} label={`${o.label} +${o.price}`} active={cheese.includes(o.id)} onClick={() => toggle(cheese, setCheese, o.id)} />
                  ))}
                </div>
              </div>
              {isBurger && (
                <div>
                  <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 14, marginBottom: 10 }}>Sauce</div>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    {SAUCE_OPTIONS.map((s) => <OptionPill key={s} label={s} active={sauce === s} onClick={() => setSauce(s)} />)}
                  </div>
                </div>
              )}
              <div>
                <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 14, marginBottom: 10 }}>Extras</div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  {EXTRA_OPTIONS.map((o) => (
                    <OptionPill key={o.id} label={`${o.label} +${o.price}`} active={extras.includes(o.id)} onClick={() => toggle(extras, setExtras, o.id)} />
                  ))}
                </div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 30, gap: 16, flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, background: C.cream, borderRadius: 12, padding: "8px 16px" }}>
                <button onClick={() => setQty(Math.max(1, qty - 1))} style={{ background: "none", border: "none", cursor: "pointer" }}><Minus size={16} /></button>
                <span style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, minWidth: 16, textAlign: "center" }}>{qty}</span>
                <button onClick={() => setQty(qty + 1)} style={{ background: "none", border: "none", cursor: "pointer" }}><Plus size={16} /></button>
              </div>
              <button onClick={() => toggleFavorite(product.id)} className="icon-btn-light" style={{ border: "1px solid #eee", borderRadius: 12, padding: "10px 14px" }}>
                <Heart size={18} color={C.orange} fill={favorites.includes(product.id) ? C.orange : "none"} />
              </button>
            </div>

            <Button style={{ width: "100%", marginTop: 18 }} onClick={addToCart}>
              {justAdded ? <><Check size={16} /> ADDED TO CART</> : <>ADD TO CART — {money(unitPrice * qty)}</>}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
function OptionPill({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      padding: "10px 18px", borderRadius: 10, border: `1.5px solid ${active ? C.orange : "#e5e5e5"}`,
      background: active ? "#FFF1EA" : C.white, color: active ? C.orange : "#444", fontFamily: "Poppins, sans-serif",
      fontWeight: 600, fontSize: 13, cursor: "pointer", transition: "all .15s ease",
    }}>{label}</button>
  );
}

function CheckoutPage({ go }) {
  const cart = useCart();
  const auth = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: auth.user?.name || "", phone: "", email: auth.user?.email || "", governorate: "", area: "", street: "", building: "", apt: "", notes: "", method: "delivery", payment: "cod" });
  const [errors, setErrors] = useState({});
  const [placing, setPlacing] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const deliveryFee = form.method === "pickup" ? 0 : 40;
  const discount = 0;
  const total = cart.subtotal + deliveryFee - discount;

  if (cart.items.length === 0 && !placing) {
    return <EmptyState icon={<ShoppingCart size={40} color={C.gray} />} title="Your cart is empty." subtitle="Add items before checking out." action={<Button onClick={() => go("menu")}>BROWSE MENU</Button>} />;
  }

  const validate = () => {
    const req = ["name", "phone", "email"];
    if (form.method === "delivery") req.push("governorate", "area", "street", "building");
    const errs = {};
    req.forEach((k) => { if (!form[k].trim()) errs[k] = true; });
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) errs.email = true;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const placeOrder = async () => {
    if (!validate()) { toast("Please fix the highlighted fields.", "error"); return; }
    setPlacing(true);
    try {
      const order = await mockApi.createOrder({
        userId: auth.user?.id || "guest",
        customer: form.name, phone: form.phone,
        items: cart.items.map((i) => ({ productId: i.productId, name: i.name, qty: i.qty, unitPrice: i.unitPrice })),
        subtotal: cart.subtotal, deliveryFee, discount, total,
        paymentMethod: form.payment === "cod" ? "Cash on Delivery" : "Card",
        address: form.method === "pickup" ? "Pickup" : `${form.building}, ${form.street}, ${form.area}, ${form.governorate}`,
        notes: form.notes,
      });
      cart.clearCart();
      go("success", { id: order.id });
    } catch (e) {
      toast(e.message || "Something went wrong.", "error");
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div style={{ background: C.cream, padding: "44px 20px 90px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 30 }} className="checkout-grid">
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <FormSection title="Contact Information">
            <FieldGrid>
              <Field label="Name" value={form.name} onChange={set("name")} error={errors.name} />
              <Field label="Phone" value={form.phone} onChange={set("phone")} error={errors.phone} />
            </FieldGrid>
            <Field label="Email" value={form.email} onChange={set("email")} error={errors.email} />
          </FormSection>

          <FormSection title="Delivery Method">
            <div style={{ display: "flex", gap: 12 }}>
              <OptionPill label="Delivery" active={form.method === "delivery"} onClick={() => setForm((f) => ({ ...f, method: "delivery" }))} />
              <OptionPill label="Pickup" active={form.method === "pickup"} onClick={() => setForm((f) => ({ ...f, method: "pickup" }))} />
            </div>
          </FormSection>

          {form.method === "delivery" && (
            <FormSection title="Delivery Address">
              <FieldGrid>
                <Field label="Governorate" value={form.governorate} onChange={set("governorate")} error={errors.governorate} />
                <Field label="Area" value={form.area} onChange={set("area")} error={errors.area} />
              </FieldGrid>
              <FieldGrid>
                <Field label="Street" value={form.street} onChange={set("street")} error={errors.street} />
                <Field label="Building" value={form.building} onChange={set("building")} error={errors.building} />
              </FieldGrid>
              <Field label="Apartment" value={form.apt} onChange={set("apt")} />
              <Field label="Additional instructions" value={form.notes} onChange={set("notes")} textarea />
            </FormSection>
          )}

          <FormSection title="Payment">
            <div style={{ display: "flex", gap: 12 }}>
              <OptionPill label="Cash on Delivery" active={form.payment === "cod"} onClick={() => setForm((f) => ({ ...f, payment: "cod" }))} />
              <OptionPill label="Card (sandbox)" active={form.payment === "card"} onClick={() => setForm((f) => ({ ...f, payment: "card" }))} />
            </div>
            {form.payment === "card" && <div style={{ fontSize: 12, color: "#8a8378", marginTop: 10, fontFamily: "Inter, sans-serif" }}>Test/sandbox flow — no real card is charged.</div>}
          </FormSection>
        </div>

        <div>
          <div style={{ background: C.white, borderRadius: 18, padding: 24, position: "sticky", top: 90 }}>
            <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 17, marginBottom: 16 }}>Order Summary</div>
            {cart.items.map((it) => (
              <div key={it.key} style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, marginBottom: 10, fontFamily: "Inter, sans-serif" }}>
                <span style={{ color: "#555" }}>{it.qty}× {it.name}</span>
                <span style={{ fontWeight: 600 }}>{money(it.unitPrice * it.qty)}</span>
              </div>
            ))}
            <div style={{ borderTop: "1px dashed #ddd", marginTop: 12, paddingTop: 12 }}>
              <Row label="Subtotal" value={money(cart.subtotal)} />
              <Row label="Delivery fee" value={money(deliveryFee)} />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, paddingTop: 10, borderTop: "1px dashed #ddd" }}>
                <span style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800 }}>Total</span>
                <span style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, color: C.orange }}>{money(total)}</span>
              </div>
            </div>
            <Button style={{ width: "100%", marginTop: 20 }} onClick={placeOrder} disabled={placing}>
              {placing ? "PLACING ORDER…" : "PLACE ORDER"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
function FormSection({ title, children }) {
  return (
    <div style={{ background: C.white, borderRadius: 18, padding: 24 }}>
      <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 15, marginBottom: 16 }}>{title}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>{children}</div>
    </div>
  );
}
function FieldGrid({ children }) { return <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }} className="field-grid">{children}</div>; }
function Field({ label, value, onChange, error, textarea }) {
  const Comp = textarea ? "textarea" : "input";
  return (
    <label style={{ display: "block" }}>
      <div style={{ fontSize: 12.5, color: "#888", marginBottom: 6, fontFamily: "Inter, sans-serif" }}>{label}</div>
      <Comp value={value} onChange={onChange} rows={textarea ? 3 : undefined} style={{
        width: "100%", padding: "12px 14px", borderRadius: 10, border: `1.5px solid ${error ? "#ff6b6b" : "#e7e0d3"}`,
        fontFamily: "Inter, sans-serif", fontSize: 14, outline: "none", resize: textarea ? "vertical" : undefined, boxSizing: "border-box",
      }} />
    </label>
  );
}

function SuccessPage({ orderId, go }) {
  const [order, setOrder] = useState(undefined);
  useEffect(() => { mockApi.getOrders().then((rows) => setOrder(rows.find((o) => o.id === orderId))); }, [orderId]);
  const steps = [
    { key: "confirmed", label: "Order Confirmed" },
    { key: "preparing", label: "Kitchen Preparing" },
    { key: "out_for_delivery", label: "Out for Delivery" },
    { key: "delivered", label: "Delivered" },
  ];
  const doneIdx = order ? steps.findIndex((s) => s.key === order.status) : 0;
  return (
    <div style={{ background: C.cream, minHeight: "60vh", padding: "70px 20px", textAlign: "center" }}>
      <div style={{ fontSize: 46 }}>🔥</div>
      <h1 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: "clamp(26px,4vw,34px)", margin: "10px 0" }}>ORDER CONFIRMED!</h1>
      <p style={{ color: "#8a8378", fontFamily: "Inter, sans-serif" }}>Your order <strong>#{orderId}</strong> is being prepared.</p>

      <div style={{ maxWidth: 460, margin: "40px auto", background: C.white, borderRadius: 18, padding: 28 }}>
        {steps.map((s, i) => (
          <div key={s.key} style={{ display: "flex", alignItems: "center", gap: 12, textAlign: "left", marginBottom: i < steps.length - 1 ? 6 : 0 }}>
            <div style={{
              width: 26, height: 26, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
              background: i <= doneIdx ? C.orange : "#eee", color: i <= doneIdx ? C.white : "#999",
            }}>{i <= doneIdx ? <Check size={14} /> : i + 1}</div>
            <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600, fontSize: 14, color: i <= doneIdx ? C.dark : "#aaa" }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
        <Button onClick={() => go("track", { id: orderId })}>TRACK ORDER</Button>
        <Button variant="outlineDark" onClick={() => go("menu")}>BACK TO MENU</Button>
      </div>
    </div>
  );
}

function TrackOrderPage({ orderId, go }) {
  const [order, setOrder] = useState(undefined);
  useEffect(() => { mockApi.getOrders().then((rows) => setOrder(rows.find((o) => o.id === orderId) || null)); }, [orderId]);
  if (order === undefined) return <div style={{ padding: 60 }}><Skeleton h={200} /></div>;
  if (order === null) return <EmptyState icon={<AlertCircle size={40} color={C.gray} />} title="Order not found." subtitle="Check the order number and try again." />;
  return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: "60px 20px" }}>
      <h1 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 26 }}>Order #{order.id}</h1>
      <StatusBadge status={order.status} />
      <div style={{ marginTop: 24, background: C.cream, borderRadius: 16, padding: 20 }}>
        {order.items.map((it, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: 8, fontFamily: "Inter, sans-serif" }}>
            <span>{it.qty}× {it.name}</span><span>{money(it.unitPrice * it.qty)}</span>
          </div>
        ))}
        <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, marginTop: 12, paddingTop: 12, borderTop: "1px dashed #ddd", fontFamily: "Poppins, sans-serif" }}>
          <span>Total</span><span style={{ color: C.orange }}>{money(order.total)}</span>
        </div>
      </div>
      <Button style={{ marginTop: 24 }} variant="outlineDark" onClick={() => go("menu")}>BACK TO MENU</Button>
    </div>
  );
}

function LoginPage({ go }) {
  const auth = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState("ahmed@example.com");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setError(""); setLoading(true);
    try { await auth.login(email, password); toast("Welcome back!"); go("account"); }
    catch (err) { setError(err.message); } finally { setLoading(false); }
  };
  return (
    <AuthShell title="Welcome back" subtitle="Login to track your orders and favorites.">
      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Field label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Password" value={password} onChange={(e) => setPassword(e.target.value)} type="password" />
        {error && <div style={{ color: "#e04545", fontSize: 13, fontFamily: "Inter, sans-serif" }}>{error}</div>}
        <div style={{ textAlign: "right", fontSize: 12.5, color: C.orange, cursor: "pointer", fontFamily: "Inter, sans-serif" }}>Forgot password?</div>
        <Button type="submit" style={{ width: "100%" }} disabled={loading}>{loading ? "LOGGING IN…" : "LOGIN"}</Button>
      </form>
      <div style={{ textAlign: "center", fontSize: 13, marginTop: 18, color: "#888", fontFamily: "Inter, sans-serif" }}>
        Don't have an account? <span onClick={() => go("register")} style={{ color: C.orange, cursor: "pointer", fontWeight: 600 }}>Create Account</span>
      </div>
      <div style={{ textAlign: "center", fontSize: 11.5, marginTop: 14, color: "#bbb", fontFamily: "Inter, sans-serif" }}>Demo login prefilled — admin: admin@bunandfire.com / admin123</div>
    </AuthShell>
  );
}

function RegisterPage({ go }) {
  const auth = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = true;
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = true;
    if (!form.phone.trim()) errs.phone = true;
    if (form.password.length < 6) errs.password = true;
    if (form.confirm !== form.password) errs.confirm = true;
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try { await auth.register(form); toast("Account created — welcome!"); go("account"); }
    catch (err) { setErrors({ email: true }); toast(err.message, "error"); }
    finally { setLoading(false); }
  };
  return (
    <AuthShell title="Create account" subtitle="Join BUN & FIRE for faster checkout.">
      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Field label="Name" value={form.name} onChange={set("name")} error={errors.name} />
        <Field label="Email" value={form.email} onChange={set("email")} error={errors.email} />
        <Field label="Phone" value={form.phone} onChange={set("phone")} error={errors.phone} />
        <Field label="Password" value={form.password} onChange={set("password")} error={errors.password} type="password" />
        <Field label="Confirm Password" value={form.confirm} onChange={set("confirm")} error={errors.confirm} type="password" />
        <Button type="submit" style={{ width: "100%" }} disabled={loading}>{loading ? "CREATING…" : "CREATE ACCOUNT"}</Button>
      </form>
      <div style={{ textAlign: "center", fontSize: 13, marginTop: 18, color: "#888", fontFamily: "Inter, sans-serif" }}>
        Already have an account? <span onClick={() => go("login")} style={{ color: C.orange, cursor: "pointer", fontWeight: 600 }}>Login</span>
      </div>
    </AuthShell>
  );
}
function AuthShell({ title, subtitle, children }) {
  return (
    <div style={{ background: C.cream, minHeight: "70vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "60px 20px" }}>
      <div style={{ background: C.white, borderRadius: 20, padding: 36, width: "100%", maxWidth: 420 }}>
        <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 24 }}>{title}</div>
        <div style={{ color: "#8a8378", fontSize: 13.5, marginTop: 6, marginBottom: 24, fontFamily: "Inter, sans-serif" }}>{subtitle}</div>
        {children}
      </div>
    </div>
  );
}

function AccountPage({ go, sub }) {
  const auth = useAuth();
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => { if (auth.user) mockApi.getOrders(auth.user.id).then(setOrders); }, [auth.user]);

  if (!auth.user) return <EmptyState icon={<User size={40} color={C.gray} />} title="Please login" subtitle="Login to view your account." action={<Button onClick={() => go("login")}>LOGIN</Button>} />;

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "orders", label: "Orders" },
    { id: "profile", label: "Profile" },
    { id: "favorites", label: "Favorites" },
  ];
  const activeTab = sub || "overview";
  const filteredOrders = (orders || []).filter((o) => filter === "all" || (filter === "active" ? !["delivered", "cancelled"].includes(o.status) : o.status === filter));
  const totalSpent = (orders || []).reduce((s, o) => s + o.total, 0);
  const current = (orders || []).find((o) => !["delivered", "cancelled"].includes(o.status));

  return (
    <div style={{ background: C.cream, minHeight: "70vh" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 20px 80px", display: "grid", gridTemplateColumns: "220px 1fr", gap: 30 }} className="account-grid">
        <div className="hide-mobile" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {tabs.map((t) => (
            <button key={t.id} onClick={() => go("account", { sub: t.id })} style={{
              textAlign: "left", padding: "12px 16px", borderRadius: 10, border: "none", cursor: "pointer",
              background: activeTab === t.id ? C.white : "transparent", fontFamily: "Poppins, sans-serif",
              fontWeight: 600, fontSize: 14, color: activeTab === t.id ? C.orange : "#555",
            }}>{t.label}</button>
          ))}
          <button onClick={() => { auth.logout(); go("home"); }} style={{ textAlign: "left", padding: "12px 16px", borderRadius: 10, border: "none", cursor: "pointer", background: "transparent", color: "#c0392b", fontFamily: "Poppins, sans-serif", fontWeight: 600, fontSize: 14, marginTop: 8 }}>Logout</button>
        </div>

        <div className="show-mobile scroll-x" style={{ display: "flex", gap: 8, marginBottom: 4 }}>
          {tabs.map((t) => (
            <button key={t.id} onClick={() => go("account", { sub: t.id })} style={{
              flexShrink: 0, padding: "9px 16px", borderRadius: 30, border: `1.5px solid ${activeTab === t.id ? C.orange : "#e5ddcf"}`,
              background: activeTab === t.id ? C.orange : "transparent", color: activeTab === t.id ? C.white : C.dark,
              fontFamily: "Poppins, sans-serif", fontWeight: 600, fontSize: 13, cursor: "pointer",
            }}>{t.label}</button>
          ))}
        </div>

        <div>
          {activeTab === "overview" && (
            <div>
              <h1 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 24 }}>Welcome back, {auth.user.name.split(" ")[0]} 👋</h1>
              <div className="grid-3" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginTop: 24 }}>
                <StatMini label="Total Orders" value={orders ? orders.length : "…"} />
                <StatMini label="Total Spent" value={orders ? money(totalSpent) : "…"} />
                <StatMini label="Favorite Items" value="3" />
              </div>
              {current && (
                <div style={{ background: C.white, borderRadius: 16, padding: 22, marginTop: 22 }}>
                  <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 15 }}>Current Order</div>
                  <div style={{ color: "#888", fontSize: 13, marginTop: 4, fontFamily: "Inter, sans-serif" }}>#{current.id}</div>
                  <div style={{ marginTop: 10 }}><StatusBadge status={current.status} /></div>
                  <Button style={{ marginTop: 16 }} onClick={() => go("track", { id: current.id })}>TRACK ORDER</Button>
                </div>
              )}
            </div>
          )}

          {activeTab === "orders" && (
            <div>
              <h1 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 24, marginBottom: 18 }}>Order History</h1>
              <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
                {["all", "active", "delivered", "cancelled"].map((f) => (
                  <button key={f} onClick={() => setFilter(f)} style={{
                    padding: "8px 16px", borderRadius: 30, border: `1.5px solid ${filter === f ? C.orange : "#e5ddcf"}`,
                    background: filter === f ? C.orange : "transparent", color: filter === f ? C.white : C.dark,
                    fontFamily: "Poppins, sans-serif", fontWeight: 600, fontSize: 12.5, cursor: "pointer", textTransform: "capitalize",
                  }}>{f}</button>
                ))}
              </div>
              {!orders ? <Skeleton h={200} /> : filteredOrders.length === 0 ? (
                <EmptyState icon={<Package size={36} color={C.gray} />} title="No orders here." subtitle="Try a different filter." />
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {filteredOrders.map((o) => (
                    <div key={o.id} style={{ background: C.white, borderRadius: 14, padding: 18, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                      <div>
                        <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 14 }}>#{o.id}</div>
                        <div style={{ color: "#888", fontSize: 12.5, marginTop: 3, fontFamily: "Inter, sans-serif" }}>{new Date(o.createdAt).toLocaleDateString()} · {o.items.length} items</div>
                      </div>
                      <StatusBadge status={o.status} />
                      <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>{money(o.total)}</div>
                      <button onClick={() => go("track", { id: o.id })} style={{ background: "none", border: "none", color: C.orange, fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 12.5, cursor: "pointer" }}>VIEW DETAILS</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "profile" && (
            <div style={{ background: C.white, borderRadius: 16, padding: 24, maxWidth: 460 }}>
              <h1 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 22, marginBottom: 18 }}>Profile</h1>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <Field label="Name" value={auth.user.name} onChange={() => {}} />
                <Field label="Email" value={auth.user.email} onChange={() => {}} />
              </div>
            </div>
          )}

          {activeTab === "favorites" && (
            <div>
              <h1 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 24, marginBottom: 18 }}>Favorites</h1>
              <EmptyState icon={<Heart size={36} color={C.gray} />} title="Manage favorites from the menu." subtitle="Tap the heart icon on any product." action={<Button onClick={() => go("menu")}>BROWSE MENU</Button>} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
function StatMini({ label, value }) {
  return (
    <div style={{ background: C.white, borderRadius: 14, padding: 18 }}>
      <div style={{ fontSize: 12, color: "#888", fontFamily: "Inter, sans-serif" }}>{label}</div>
      <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 20, marginTop: 4 }}>{value}</div>
    </div>
  );
}
function StatusBadge({ status }) {
  const map = {
    pending: { bg: "#fff3d6", fg: "#a37700", label: "Pending" },
    preparing: { bg: "#ffe4d6", fg: C.orangeDark, label: "Preparing" },
    out_for_delivery: { bg: "#dbeafe", fg: "#1d4ed8", label: "Out for Delivery" },
    delivered: { bg: "#dcfce7", fg: "#15803d", label: "Delivered" },
    cancelled: { bg: "#fde2e2", fg: "#b91c1c", label: "Cancelled" },
    confirmed: { bg: "#fff3d6", fg: "#a37700", label: "Confirmed" },
  };
  const s = map[status] || map.pending;
  return <span style={{ background: s.bg, color: s.fg, fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 11.5, padding: "5px 12px", borderRadius: 20, display: "inline-block" }}>{s.label}</span>;
}

function StaticPage({ title, children }) {
  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "70px 20px" }}>
      <h1 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 32, marginBottom: 20 }}>{title}</h1>
      <div style={{ color: "#555", fontFamily: "Inter, sans-serif", fontSize: 15, lineHeight: 1.8 }}>{children}</div>
    </div>
  );
}

/* ============================== ADMIN =================================== */
function AdminGate({ children, go }) {
  const auth = useAuth();
  if (!auth.user) return <EmptyState icon={<User size={40} color={C.gray} />} title="Admin login required" subtitle="Sign in with an admin account." action={<Button onClick={() => go("login")}>LOGIN</Button>} />;
  if (auth.user.role !== "admin") return <EmptyState icon={<AlertCircle size={40} color={C.gray} />} title="Access denied" subtitle="This area is restricted to admins." action={<Button onClick={() => go("home")}>BACK HOME</Button>} />;
  return children;
}

function AdminLayout({ sub, go, children }) {
  const auth = useAuth();
  const [mobileNav, setMobileNav] = useState(false);
  const items = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "orders", label: "Orders", icon: Package },
    { id: "products", label: "Products", icon: Tags },
    { id: "categories", label: "Categories", icon: Tags },
    { id: "customers", label: "Customers", icon: Users },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
  ];
  return (
    <div style={{ background: "#f4f5f7", minHeight: "80vh", display: "grid", gridTemplateColumns: "240px 1fr" }} className="admin-shell">
      <aside className="hide-mobile" style={{ background: C.dark, padding: "26px 16px", display: "flex", flexDirection: "column" }}>
        <div onClick={() => go("home")} style={{ cursor: "pointer", fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 17, color: C.white, display: "flex", alignItems: "center", gap: 6, marginBottom: 30, padding: "0 8px" }}>
          <Flame size={18} color={C.orange} fill={C.orange} /> BUN & FIRE
        </div>
        {items.map((it) => (
          <button key={it.id} onClick={() => go("admin", { sub: it.id })} style={{
            display: "flex", alignItems: "center", gap: 10, padding: "12px 12px", borderRadius: 10, border: "none", cursor: "pointer",
            background: sub === it.id ? "rgba(255,90,31,.15)" : "transparent", color: sub === it.id ? C.orange : "#ccc",
            fontFamily: "Poppins, sans-serif", fontWeight: 600, fontSize: 13.5, marginBottom: 2, textAlign: "left",
          }}><it.icon size={17} />{it.label}</button>
        ))}
        <div style={{ flex: 1 }} />
        <button onClick={() => { auth.logout(); go("home"); }} style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 12px", borderRadius: 10, border: "none", cursor: "pointer", background: "transparent", color: "#e07070", fontFamily: "Poppins, sans-serif", fontWeight: 600, fontSize: 13.5 }}><LogOut size={17} />Logout</button>
      </aside>

      <div>
        <div className="show-mobile" style={{ background: C.dark, padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ color: C.white, fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>Admin</div>
          <button className="icon-btn" onClick={() => setMobileNav((v) => !v)}><MenuIcon size={20} color={C.white} /></button>
        </div>
        {mobileNav && (
          <div className="show-mobile" style={{ background: C.dark2, padding: 10, display: "flex", gap: 8, overflowX: "auto" }}>
            {items.map((it) => (
              <button key={it.id} onClick={() => { go("admin", { sub: it.id }); setMobileNav(false); }} style={{
                flexShrink: 0, padding: "9px 14px", borderRadius: 20, border: "none", cursor: "pointer",
                background: sub === it.id ? C.orange : "#242424", color: C.white, fontFamily: "Poppins, sans-serif", fontWeight: 600, fontSize: 12.5,
              }}>{it.label}</button>
            ))}
          </div>
        )}
        <div style={{ padding: "26px 20px 60px" }}>{children}</div>
      </div>
    </div>
  );
}

function AdminOverview() {
  const [orders, setOrders] = useState(null);
  useEffect(() => { mockApi.getOrders().then(setOrders); }, []);
  const todayRevenue = 18450, todayOrders = 124, customers = 2841, avgOrder = 287;
  return (
    <div>
      <h1 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 24, marginBottom: 20 }}>Overview</h1>
      <div className="grid-4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16 }}>
        <AdminStat label="Today's Revenue" value={money(todayRevenue)} change={12.5} up />
        <AdminStat label="Orders" value={todayOrders} change={8.2} up />
        <AdminStat label="Customers" value={customers.toLocaleString()} change={5.4} up />
        <AdminStat label="Average Order" value={money(avgOrder)} />
      </div>

      <div style={{ background: C.white, borderRadius: 16, padding: 22, marginTop: 22 }}>
        <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Revenue Overview</div>
        <div style={{ width: "100%", height: 260 }}>
          <ResponsiveContainer>
            <LineChart data={REVENUE_WEEK}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fontFamily: "Inter" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fontFamily: "Inter" }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v) => money(v)} />
              <Line type="monotone" dataKey="revenue" stroke={C.orange} strokeWidth={3} dot={{ r: 4, fill: C.orange }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ background: C.white, borderRadius: 16, padding: 22, marginTop: 22, overflowX: "auto" }}>
        <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Recent Orders</div>
        {!orders ? <Skeleton h={160} /> : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Inter, sans-serif", fontSize: 13, minWidth: 600 }}>
            <thead>
              <tr style={{ color: "#999", textAlign: "left" }}>
                {["Order", "Customer", "Total", "Status", "Date"].map((h) => <th key={h} style={{ padding: "8px 10px", fontWeight: 600 }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 6).map((o) => (
                <tr key={o.id} style={{ borderTop: "1px solid #f1f1f1" }}>
                  <td style={{ padding: "10px" }}>#{o.id}</td>
                  <td style={{ padding: "10px" }}>{o.customer}</td>
                  <td style={{ padding: "10px", fontWeight: 700 }}>{money(o.total)}</td>
                  <td style={{ padding: "10px" }}><StatusBadge status={o.status} /></td>
                  <td style={{ padding: "10px", color: "#888" }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
function AdminStat({ label, value, change, up }) {
  return (
    <div style={{ background: C.white, borderRadius: 16, padding: 20 }}>
      <div style={{ fontSize: 12.5, color: "#888", fontFamily: "Inter, sans-serif" }}>{label}</div>
      <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 22, marginTop: 6 }}>{value}</div>
      {change !== undefined && (
        <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 8, color: up ? "#15803d" : "#b91c1c", fontSize: 12, fontFamily: "Inter, sans-serif" }}>
          {up ? <TrendingUp size={13} /> : <TrendingDown size={13} />}{change}%
        </div>
      )}
    </div>
  );
}

function AdminOrders() {
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const toast = useToast();
  const load = () => mockApi.getOrders().then(setOrders);
  useEffect(() => { load(); }, []);

  const filtered = (orders || []).filter((o) => filter === "all" || o.status === filter);
  const setStatus = async (id, status) => {
    await mockApi.updateOrderStatus(id, status);
    toast(`Order #${id} marked ${status.replace("_", " ")}`);
    load();
    if (selected && selected.id === id) setSelected((s) => ({ ...s, status }));
  };
  const nextStatus = { pending: "preparing", preparing: "out_for_delivery", out_for_delivery: "delivered" };

  return (
    <div>
      <h1 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 24, marginBottom: 18 }}>Orders</h1>
      <div className="scroll-x" style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {["all", "pending", "preparing", "out_for_delivery", "delivered", "cancelled"].map((f) => (
          <button key={f} onClick={() => setFilter(f)} style={{
            flexShrink: 0, padding: "8px 16px", borderRadius: 30, border: `1.5px solid ${filter === f ? C.orange : "#ddd"}`,
            background: filter === f ? C.orange : C.white, color: filter === f ? C.white : "#444",
            fontFamily: "Poppins, sans-serif", fontWeight: 600, fontSize: 12, cursor: "pointer", textTransform: "capitalize",
          }}>{f.replace("_", " ")}</button>
        ))}
      </div>

      {!orders ? <Skeleton h={300} /> : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.map((o) => (
            <div key={o.id} onClick={() => setSelected(o)} style={{ background: C.white, borderRadius: 14, padding: 16, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, cursor: "pointer" }}>
              <div style={{ minWidth: 90 }}><div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 13.5 }}>#{o.id}</div><div style={{ fontSize: 12, color: "#888", fontFamily: "Inter, sans-serif" }}>{o.customer}</div></div>
              <StatusBadge status={o.status} />
              <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>{money(o.total)}</div>
              <div style={{ display: "flex", gap: 8 }}>
                {nextStatus[o.status] && (
                  <button onClick={(e) => { e.stopPropagation(); setStatus(o.id, nextStatus[o.status]); }} style={{ background: C.dark, color: C.white, border: "none", borderRadius: 8, padding: "8px 12px", fontSize: 11.5, fontFamily: "Poppins, sans-serif", fontWeight: 600, cursor: "pointer" }}>
                    Mark {nextStatus[o.status].replace("_", " ")}
                  </button>
                )}
                <button onClick={(e) => { e.stopPropagation(); setSelected(o); }} className="icon-btn-light" style={{ border: "1px solid #eee", borderRadius: 8, padding: 8 }}><Eye size={15} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!selected} onClose={() => setSelected(null)}>
        {selected && (
          <div style={{ padding: 26 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 19 }}>#{selected.id}</div>
                <div style={{ marginTop: 6 }}><StatusBadge status={selected.status} /></div>
              </div>
              <button onClick={() => setSelected(null)} className="icon-btn-light"><X size={20} /></button>
            </div>
            <div style={{ marginTop: 18, fontFamily: "Inter, sans-serif", fontSize: 13.5, color: "#555", display: "flex", flexDirection: "column", gap: 6 }}>
              <div><strong>Customer:</strong> {selected.customer}</div>
              <div><strong>Phone:</strong> {selected.phone}</div>
              <div><strong>Address:</strong> {selected.address}</div>
              <div><strong>Payment:</strong> {selected.paymentMethod}</div>
              <div><strong>Date:</strong> {new Date(selected.createdAt).toLocaleString()}</div>
              {selected.notes && <div><strong>Notes:</strong> {selected.notes}</div>}
            </div>
            <div style={{ marginTop: 16, borderTop: "1px solid #eee", paddingTop: 16 }}>
              {selected.items.map((it, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, marginBottom: 8, fontFamily: "Inter, sans-serif" }}>
                  <span>{it.qty}× {it.name}</span><span>{money(it.unitPrice * it.qty)}</span>
                </div>
              ))}
              <Row label="Subtotal" value={money(selected.subtotal)} />
              <Row label="Delivery" value={money(selected.deliveryFee)} />
              {selected.discount > 0 && <Row label="Discount" value={"-" + money(selected.discount)} />}
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, marginTop: 8, fontFamily: "Poppins, sans-serif" }}><span>Total</span><span style={{ color: C.orange }}>{money(selected.total)}</span></div>
            </div>
            {nextStatus[selected.status] && (
              <Button style={{ width: "100%", marginTop: 18 }} onClick={() => setStatus(selected.id, nextStatus[selected.status])}>MARK AS {nextStatus[selected.status].replace("_", " ").toUpperCase()}</Button>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

function AdminProducts() {
  const [products, setProducts] = useState(null);
  const [editing, setEditing] = useState(null); // product or {} for new
  const toast = useToast();
  const load = () => mockApi.getProducts().then(setProducts);
  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    await mockApi.deleteProduct(id);
    toast("Product deleted");
    load();
  };
  const save = async (data) => {
    if (data.id) await mockApi.updateProduct(data.id, data);
    else await mockApi.createProduct(data);
    toast(data.id ? "Product updated" : "Product created");
    setEditing(null);
    load();
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <h1 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 24 }}>Products</h1>
        <Button onClick={() => setEditing({})}><Plus size={16} /> ADD PRODUCT</Button>
      </div>
      {!products ? <Skeleton h={300} /> : (
        <div style={{ background: C.white, borderRadius: 16, overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Inter, sans-serif", fontSize: 13, minWidth: 720 }}>
            <thead><tr style={{ color: "#999", textAlign: "left" }}>{["", "Product", "Category", "Price", "Availability", "Actions"].map((h) => <th key={h} style={{ padding: "12px 14px", fontWeight: 600 }}>{h}</th>)}</tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} style={{ borderTop: "1px solid #f1f1f1" }}>
                  <td style={{ padding: "10px 14px" }}><img src={p.image} style={{ width: 44, height: 44, borderRadius: 8, objectFit: "cover" }} /></td>
                  <td style={{ padding: "10px 14px", fontWeight: 600 }}>{p.name}</td>
                  <td style={{ padding: "10px 14px", textTransform: "capitalize", color: "#888" }}>{p.category}</td>
                  <td style={{ padding: "10px 14px", fontWeight: 700 }}>{money(p.price)}</td>
                  <td style={{ padding: "10px 14px" }}><span style={{ fontSize: 11.5, fontWeight: 700, color: p.available ? "#15803d" : "#b91c1c" }}>{p.available ? "Available" : "Unavailable"}</span></td>
                  <td style={{ padding: "10px 14px" }}>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={() => setEditing(p)} className="icon-btn-light" style={{ border: "1px solid #eee", borderRadius: 8, padding: 7 }}><Edit2 size={14} /></button>
                      <button onClick={() => remove(p.id)} className="icon-btn-light" style={{ border: "1px solid #eee", borderRadius: 8, padding: 7, color: "#c0392b" }}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Modal open={!!editing} onClose={() => setEditing(null)}>
        {editing && <ProductForm initial={editing} onCancel={() => setEditing(null)} onSave={save} />}
      </Modal>
    </div>
  );
}
function ProductForm({ initial, onCancel, onSave }) {
  const [f, setF] = useState({
    id: initial.id, name: initial.name || "", description: initial.description || "", price: initial.price || "",
    category: initial.category || "burgers", image: initial.image || "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=800&auto=format&fit=crop",
    ingredients: (initial.ingredients || []).join(", "), calories: initial.calories || "", available: initial.available ?? true,
    featured: initial.featured ?? false, bestseller: initial.bestseller ?? false,
  });
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target && e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  return (
    <div style={{ padding: 26 }}>
      <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 19, marginBottom: 18 }}>{initial.id ? "Edit Product" : "Create Product"}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Field label="Product name" value={f.name} onChange={set("name")} />
        <Field label="Description" value={f.description} onChange={set("description")} textarea />
        <FieldGrid>
          <Field label="Price (EGP)" value={f.price} onChange={set("price")} />
          <label style={{ display: "block" }}>
            <div style={{ fontSize: 12.5, color: "#888", marginBottom: 6, fontFamily: "Inter, sans-serif" }}>Category</div>
            <select value={f.category} onChange={set("category")} style={{ width: "100%", padding: "12px 14px", borderRadius: 10, border: "1.5px solid #e7e0d3", fontFamily: "Inter, sans-serif", fontSize: 14 }}>
              {DB_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
        </FieldGrid>
        <Field label="Image URL" value={f.image} onChange={set("image")} />
        <Field label="Ingredients (comma separated)" value={f.ingredients} onChange={set("ingredients")} />
        <Field label="Calories" value={f.calories} onChange={set("calories")} />
        <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
          <Checkbox label="Available" checked={f.available} onChange={set("available")} />
          <Checkbox label="Featured" checked={f.featured} onChange={set("featured")} />
          <Checkbox label="Bestseller" checked={f.bestseller} onChange={set("bestseller")} />
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 22 }}>
        <Button variant="outlineDark" onClick={onCancel} style={{ flex: 1 }}>CANCEL</Button>
        <Button style={{ flex: 1 }} onClick={() => onSave({ ...f, price: Number(f.price) || 0, calories: Number(f.calories) || 0, ingredients: f.ingredients.split(",").map((s) => s.trim()).filter(Boolean) })}>
          {initial.id ? "SAVE CHANGES" : "CREATE PRODUCT"}
        </Button>
      </div>
    </div>
  );
}
function Checkbox({ label, checked, onChange }) {
  return (
    <label style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: "Inter, sans-serif", fontSize: 13.5, cursor: "pointer" }}>
      <input type="checkbox" checked={checked} onChange={onChange} style={{ width: 16, height: 16, accentColor: C.orange }} />{label}
    </label>
  );
}

function AdminCategories() {
  const [cats, setCats] = useState(DB_CATEGORIES);
  const [products, setProducts] = useState([]);
  useEffect(() => { mockApi.getProducts().then(setProducts); }, []);
  const countFor = (id) => products.filter((p) => p.category === id).length;
  return (
    <div>
      <h1 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 24, marginBottom: 18 }}>Categories</h1>
      <div className="grid-3" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
        {cats.map((c) => (
          <div key={c.id} style={{ background: C.white, borderRadius: 16, padding: 20 }}>
            <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 16 }}>{c.name}</div>
            <div style={{ color: "#888", fontSize: 12.5, marginTop: 6, fontFamily: "Inter, sans-serif" }}>{countFor(c.id)} products</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 16, fontSize: 12.5, color: "#999", fontFamily: "Inter, sans-serif" }}>Categories drive the filter tabs on the Menu page. Add/reorder support wires up to the same product table above.</div>
    </div>
  );
}

function AdminCustomers() {
  const [customers, setCustomers] = useState(null);
  useEffect(() => { mockApi.getCustomers().then(setCustomers); }, []);
  return (
    <div>
      <h1 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 24, marginBottom: 18 }}>Customers</h1>
      {!customers ? <Skeleton h={260} /> : (
        <div style={{ background: C.white, borderRadius: 16, overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Inter, sans-serif", fontSize: 13, minWidth: 640 }}>
            <thead><tr style={{ color: "#999", textAlign: "left" }}>{["Name", "Email", "Phone", "Orders", "Total Spent", "Joined", "Status"].map((h) => <th key={h} style={{ padding: "12px 14px", fontWeight: 600 }}>{h}</th>)}</tr></thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id} style={{ borderTop: "1px solid #f1f1f1" }}>
                  <td style={{ padding: "10px 14px", fontWeight: 600 }}>{c.name}</td>
                  <td style={{ padding: "10px 14px", color: "#888" }}>{c.email}</td>
                  <td style={{ padding: "10px 14px", color: "#888" }}>{c.phone}</td>
                  <td style={{ padding: "10px 14px" }}>{c.orders}</td>
                  <td style={{ padding: "10px 14px", fontWeight: 700 }}>{money(c.totalSpent)}</td>
                  <td style={{ padding: "10px 14px", color: "#888" }}>{c.joined}</td>
                  <td style={{ padding: "10px 14px" }}><span style={{ fontSize: 11.5, fontWeight: 700, color: "#15803d" }}>Active</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function AdminAnalytics() {
  const [range, setRange] = useState("7d");
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
        <h1 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 24 }}>Analytics</h1>
        <div style={{ display: "flex", gap: 8 }}>
          {[["7d", "7 Days"], ["30d", "30 Days"], ["90d", "90 Days"], ["1y", "1 Year"]].map(([v, l]) => (
            <button key={v} onClick={() => setRange(v)} style={{ padding: "8px 14px", borderRadius: 20, border: `1.5px solid ${range === v ? C.orange : "#ddd"}`, background: range === v ? C.orange : C.white, color: range === v ? C.white : "#444", fontFamily: "Poppins, sans-serif", fontWeight: 600, fontSize: 12, cursor: "pointer" }}>{l}</button>
          ))}
        </div>
      </div>
      <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <ChartCard title="Revenue">
          <ResponsiveContainer><LineChart data={REVENUE_WEEK}><CartesianGrid strokeDasharray="3 3" stroke="#eee" /><XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} /><Tooltip formatter={(v) => money(v)} /><Line type="monotone" dataKey="revenue" stroke={C.orange} strokeWidth={3} dot={false} /></LineChart></ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Orders">
          <ResponsiveContainer><BarChart data={ORDERS_WEEK}><CartesianGrid strokeDasharray="3 3" stroke="#eee" /><XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} /><Tooltip /><Bar dataKey="orders" fill={C.dark} radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Customer Growth">
          <ResponsiveContainer><AreaChart data={GROWTH}><defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.orange} stopOpacity={0.4} /><stop offset="95%" stopColor={C.orange} stopOpacity={0} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="#eee" /><XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} /><Tooltip /><Area type="monotone" dataKey="customers" stroke={C.orange} fill="url(#g1)" strokeWidth={2} /></AreaChart></ResponsiveContainer>
        </ChartCard>
        <div style={{ background: C.white, borderRadius: 16, padding: 20 }}>
          <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 14, marginBottom: 14 }}>Best Sellers</div>
          {BEST_SELLERS.map((b, i) => (
            <div key={b.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: i < BEST_SELLERS.length - 1 ? "1px solid #f2f2f2" : "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ width: 22, height: 22, borderRadius: "50%", background: C.cream, color: C.orangeDark, fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Poppins" }}>{i + 1}</span>
                <span style={{ fontFamily: "Inter, sans-serif", fontSize: 13.5 }}>{b.name}</span>
              </div>
              <span style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 13 }}>{b.orders}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
function ChartCard({ title, children }) {
  return (
    <div style={{ background: C.white, borderRadius: 16, padding: 20 }}>
      <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 14, marginBottom: 10 }}>{title}</div>
      <div style={{ width: "100%", height: 220 }}>{children}</div>
    </div>
  );
}

function AdminHome({ sub, go }) {
  return (
    <AdminGate go={go}>
      <AdminLayout sub={sub || "overview"} go={go}>
        {(!sub || sub === "overview") && <AdminOverview />}
        {sub === "orders" && <AdminOrders />}
        {sub === "products" && <AdminProducts />}
        {sub === "categories" && <AdminCategories />}
        {sub === "customers" && <AdminCustomers />}
        {sub === "analytics" && <AdminAnalytics />}
      </AdminLayout>
    </AdminGate>
  );
}

/* ================================ APP ==================================== */
function AppInner() {
  const [route, setRoute] = useState({ view: "home", params: {} });
  const [favorites, setFavorites] = useState([]);
  const cart = useCart();

  const go = (view, params = {}) => {
    setRoute({ view, params });
    window.scrollTo(0, 0);
  };
  const toggleFavorite = (id) => setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

  let page;
  switch (route.view) {
    case "home": page = <HomePage go={go} favorites={favorites} toggleFavorite={toggleFavorite} />; break;
    case "menu": page = <MenuPage go={go} favorites={favorites} toggleFavorite={toggleFavorite} initialCategory={route.params.category} />; break;
    case "product": page = <ProductPage id={route.params.id} go={go} favorites={favorites} toggleFavorite={toggleFavorite} />; break;
    case "checkout": page = <CheckoutPage go={go} />; break;
    case "success": page = <SuccessPage orderId={route.params.id} go={go} />; break;
    case "track": page = <TrackOrderPage orderId={route.params.id} go={go} />; break;
    case "login": page = <LoginPage go={go} />; break;
    case "register": page = <RegisterPage go={go} />; break;
    case "account": page = <AccountPage go={go} sub={route.params.sub} />; break;
    case "admin": page = <AdminHome sub={route.params.sub} go={go} />; break;
    case "about": page = <StaticPage title="Our Story">BUN & FIRE started with one idea: real ingredients, cooked with intent. What began as a single kitchen in Maadi has grown into three locations across Cairo, but the promise hasn't changed — handmade burgers, fresh every time, fired up the moment you order.</StaticPage>; break;
    case "locations": page = <div style={{ padding: "60px 20px" }}><div style={{ maxWidth: 1100, margin: "0 auto" }}><h1 style={{ fontFamily: "Poppins, sans-serif", fontWeight: 800, fontSize: 30, marginBottom: 30 }}>Locations</h1><div className="grid-3" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }}>{LOCATIONS.map((l) => (<div key={l.id} style={{ background: C.cream, borderRadius: 18, padding: 24 }}><MapPin size={22} color={C.orange} /><div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 17, marginTop: 10 }}>{l.name}</div><div style={{ color: "#8a8378", fontSize: 13.5, marginTop: 6 }}>{l.address}</div><div style={{ color: "#8a8378", fontSize: 13.5 }}>{l.hours}</div></div>))}</div></div></div>; break;
    case "contact": page = <StaticPage title="Contact Us">Call us at 16116, email hello@bunandfire.com, or visit any of our Cairo locations. We're open 11 AM – 2 AM, every day.</StaticPage>; break;
    case "privacy": page = <StaticPage title="Privacy Policy">This is a demo build. In production this page would describe how BUN & FIRE collects, stores, and protects customer data in line with applicable regulations.</StaticPage>; break;
    case "terms": page = <StaticPage title="Terms of Service">This is a demo build. In production this page would set out the terms governing orders, delivery, refunds, and use of the BUN & FIRE platform.</StaticPage>; break;
    default: page = <HomePage go={go} favorites={favorites} toggleFavorite={toggleFavorite} />;
  }

  return (
    <div style={{ fontFamily: "Inter, sans-serif", background: C.white, minHeight: "100vh" }}>
      <Navbar route={route.view} go={go} />
      {page}
      <Footer go={go} />
      <CartDrawer go={go} />
    </div>
  );
}

export default function App() {
  return (
    <>
      <style>{`
        ${FONTS}
        * { box-sizing: border-box; }
        body, html { margin: 0; }
        button { font-family: inherit; }
        input, select, textarea { font-family: inherit; }
        input:focus, select:focus, textarea:focus, button:focus-visible { outline: 2px solid ${C.orange}; outline-offset: 1px; }
        .icon-btn { width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; background: none; border: none; cursor: pointer; border-radius: 10px; transition: background .15s ease; }
        .icon-btn:hover { background: rgba(255,255,255,0.08); }
        .icon-btn-light { background: none; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: background .15s ease; }
        .icon-btn-light:hover { background: rgba(0,0,0,0.05); }
        .product-card { transition: transform .2s ease, box-shadow .2s ease; }
        .product-card:hover { transform: translateY(-4px); box-shadow: 0 14px 30px rgba(0,0,0,.1); }
        .product-card:hover .product-img { transform: scale(1.05); }
        .product-img { transition: transform .3s ease; }
        .scroll-x::-webkit-scrollbar { display: none; }
        .scroll-x { scrollbar-width: none; -ms-overflow-style: none; }
        @keyframes shimmer { 0% { background-position: 100% 0; } 100% { background-position: -100% 0; } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes popIn { from { opacity: 0; transform: scale(.96); } to { opacity: 1; transform: scale(1); } }
        @keyframes toastIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .show-mobile { display: none; }
        @media (max-width: 860px) {
          .hide-mobile { display: none !important; }
          .show-mobile { display: flex !important; }
          .hero-grid { grid-template-columns: 1fr !important; }
          .hero-img { order: -1; margin-bottom: 10px; }
          .hero-text h1 { font-size: 42px !important; }
          .grid-4 { grid-template-columns: repeat(2,1fr) !important; }
          .grid-3 { grid-template-columns: 1fr !important; }
          .grid-2 { grid-template-columns: 1fr !important; }
          .trust-grid { grid-template-columns: repeat(2,1fr) !important; }
          .promo-grid, .about-grid, .checkout-grid, .product-detail-grid, .account-grid, .footer-grid { grid-template-columns: 1fr !important; }
          .field-grid { grid-template-columns: 1fr !important; }
          .admin-shell { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 480px) {
          .grid-4 { grid-template-columns: 1fr !important; }
        }
      `}</style>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <AppInner />
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </>
  );
}
