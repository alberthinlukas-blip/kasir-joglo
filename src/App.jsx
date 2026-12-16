import { useState, useEffect, useCallback } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { collection, addDoc, setDoc, onSnapshot, doc, updateDoc, deleteDoc, writeBatch } from "firebase/firestore";
import { db } from "./firebase";
import CustomerMenu from "./CustomerMenu";

const fmt = (n) => new Intl.NumberFormat("id-ID").format(Math.round(n));
const fmtRp = (n) => `Rp ${fmt(n)}`;
const fmtDate = (iso) => {
  if (!iso) return "-";
  try {
    const d = new Date(iso);
    return isNaN(d.getTime()) ? "Data rusak" : d.toLocaleDateString("id-ID", {
      day: "2-digit", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  } catch (e) {
    return "Format salah";
  }
};

const DB_USERS = {
  "Lucas": { password: "040900", role: "owner" },
  "Budi": { password: "123456", role: "karyawan" }
};

const INIT_STOCK = [
  { id: "s01", name: "Mie Instan", unit: "pcs", quantity: 160, minQty: 40 },
  { id: "s02", name: "Beras", unit: "kg", quantity: 20, minQty: 5 },
  { id: "s03", name: "Telur", unit: "butir", quantity: 60, minQty: 15 },
  { id: "s04", name: "Kentang Crinkle", unit: "kg", quantity: 4.05, minQty: 1 },
  { id: "s05", name: "Sosis Curah", unit: "kg", quantity: 1.975, minQty: 0.5 },
  { id: "s06", name: "Nugget Curah", unit: "kg", quantity: 1.77, minQty: 0.5 },
  { id: "s07", name: "Roti Tawar", unit: "lembar", quantity: 40, minQty: 10 },
  { id: "s08", name: "Pisang", unit: "pcs", quantity: 30, minQty: 5 },
  { id: "s09", name: "Singkong", unit: "kg", quantity: 5, minQty: 1 },
  { id: "s10", name: "Tempe", unit: "papan", quantity: 20, minQty: 5 },
  { id: "s11", name: "Tepung Terigu", unit: "kg", quantity: 5, minQty: 1 },
  { id: "s12", name: "Lontong", unit: "pcs", quantity: 30, minQty: 10 },
  { id: "s13", name: "Rendang Sapi", unit: "porsi", quantity: 15, minQty: 3 },
  { id: "s14", name: "Biji / Bubuk Kopi", unit: "kg", quantity: 2, minQty: 0.5 },
  { id: "s15", name: "Susu UHT", unit: "liter", quantity: 12, minQty: 3 },
  { id: "s16", name: "Gula Aren Cair", unit: "liter", quantity: 2, minQty: 0.5 },
  { id: "s17", name: "Matcha Powder", unit: "gram", quantity: 500, minQty: 100 },
  { id: "s18", name: "Teh Bubuk", unit: "pack", quantity: 21, minQty: 5 },
  { id: "s19", name: "Gula Pasir", unit: "kg", quantity: 5, minQty: 1 },
  { id: "s20", name: "Meses Cokelat", unit: "kg", quantity: 3, minQty: 0.5 }
];

const INIT_MENU = [
  // COFFEE
  { id: "m01", name: "Americano", category: "Coffee", price: 18000, icon: "☕", ingredients: [{ stockId: "s14", qty: 0.018 }] },
  { id: "m02", name: "Manual Brew", category: "Coffee", price: 20000, icon: "🫖", ingredients: [{ stockId: "s14", qty: 0.015 }] },
  { id: "m03", name: "Mont Blanc", category: "Coffee", price: 25000, icon: "🍨", ingredients: [{ stockId: "s14", qty: 0.018 }, { stockId: "s15", qty: 0.05 }] },
  { id: "m04", name: "Kopi Susu Aren", category: "Coffee", price: 25000, icon: "🧋", ingredients: [{ stockId: "s14", qty: 0.018 }, { stockId: "s15", qty: 0.12 }, { stockId: "s16", qty: 0.025 }] },
  { id: "m05", name: "Kopi Susu Butterscotch", category: "Coffee", price: 25000, icon: "🧋", ingredients: [{ stockId: "s14", qty: 0.018 }, { stockId: "s15", qty: 0.12 }] },
  { id: "m06", name: "Kopi Susu Salted Caramel", category: "Coffee", price: 25000, icon: "🧋", ingredients: [{ stockId: "s14", qty: 0.018 }, { stockId: "s15", qty: 0.12 }] },
  { id: "m07", name: "Kopi Susu Rhum", category: "Coffee", price: 25000, icon: "🧋", ingredients: [{ stockId: "s14", qty: 0.018 }, { stockId: "s15", qty: 0.12 }] },
  { id: "m08", name: "Kopi Susu Coconut", category: "Coffee", price: 25000, icon: "🥥", ingredients: [{ stockId: "s14", qty: 0.018 }, { stockId: "s15", qty: 0.12 }] },
  { id: "m09", name: "Kopi Susu Almond", category: "Coffee", price: 25000, icon: "🌰", ingredients: [{ stockId: "s14", qty: 0.018 }, { stockId: "s15", qty: 0.12 }] },
  { id: "m10", name: "Kopi Susu Tiramisu", category: "Coffee", price: 25000, icon: "🍰", ingredients: [{ stockId: "s14", qty: 0.018 }, { stockId: "s15", qty: 0.12 }] },
  { id: "m11", name: "Kopi Susu Avocado", category: "Coffee", price: 25000, icon: "🥑", ingredients: [{ stockId: "s14", qty: 0.018 }, { stockId: "s15", qty: 0.12 }] },
  { id: "m12", name: "Kopi Susu Irish Cream", category: "Coffee", price: 25000, icon: "🥛", ingredients: [{ stockId: "s14", qty: 0.018 }, { stockId: "s15", qty: 0.12 }] },
  { id: "m13", name: "Kopi Susu Pisang", category: "Coffee", price: 25000, icon: "🍌", ingredients: [{ stockId: "s14", qty: 0.018 }, { stockId: "s15", qty: 0.12 }] },

  // NON COFFEE
  { id: "m14", name: "Matcha", category: "Non Coffee", price: 28000, icon: "🍵", ingredients: [{ stockId: "s17", qty: 5 }, { stockId: "s15", qty: 0.15 }] },
  { id: "m15", name: "Tea (Iced/Hot)", category: "Non Coffee", price: 6000, icon: "🧊", ingredients: [{ stockId: "s18", qty: 0.05 }, { stockId: "s19", qty: 0.025 }] },

  // SNACK
  { id: "m16", name: "Roti Panggang Kresna", category: "Snack", price: 18000, icon: "🍞", ingredients: [{ stockId: "s07", qty: 2 }, { stockId: "s03", qty: 1 }] },
  { id: "m17", name: "Kresna Garlic Toast", category: "Snack", price: 23000, icon: "🥖", ingredients: [{ stockId: "s07", qty: 2 }, { stockId: "s04", qty: 0.1 }] },
  { id: "m18", name: "Pisang Goreng Kresna", category: "Snack", price: 15000, icon: "🍌", ingredients: [{ stockId: "s08", qty: 2 }, { stockId: "s11", qty: 0.05 }, { stockId: "s20", qty: 0.015 }] },
  { id: "m19", name: "Mix Platter", category: "Snack", price: 20000, icon: "🍟", ingredients: [{ stockId: "s04", qty: 0.1 }, { stockId: "s05", qty: 0.05 }, { stockId: "s06", qty: 0.05 }] },
  { id: "m20", name: "Singkong Goreng", category: "Snack", price: 12000, icon: "🍠", ingredients: [{ stockId: "s09", qty: 0.25 }] },
  { id: "m21", name: "Bakwan Goreng", category: "Snack", price: 10000, icon: "🥟", ingredients: [{ stockId: "s11", qty: 0.1 }] },
  { id: "m22", name: "Tempe Mendoan", category: "Snack", price: 10000, icon: "🫘", ingredients: [{ stockId: "s10", qty: 0.5 }, { stockId: "s11", qty: 0.05 }] },

  // FOOD
  { id: "m23", name: "Nasi Goreng Kresna", category: "Food", price: 20000, icon: "🍛", ingredients: [{ stockId: "s02", qty: 0.2 }, { stockId: "s03", qty: 1 }] },
  { id: "m24", name: "Magelangan Kresna", category: "Food", price: 20000, icon: "🍳", ingredients: [{ stockId: "s02", qty: 0.15 }, { stockId: "s01", qty: 1 }, { stockId: "s03", qty: 1 }] },
  { id: "m25", name: "Mie Nyemek Kresna", category: "Food", price: 19000, icon: "🍜", ingredients: [{ stockId: "s01", qty: 1 }, { stockId: "s03", qty: 1 }] },
  { id: "m26", name: "Mie Goreng Kresna", category: "Food", price: 18000, icon: "🍝", ingredients: [{ stockId: "s01", qty: 1 }, { stockId: "s03", qty: 1 }] },
  { id: "m27", name: "Lontong Sayur Kresna", category: "Food", price: 18000, icon: "🍲", ingredients: [{ stockId: "s12", qty: 1 }, { stockId: "s03", qty: 1 }] },
  { id: "m28", name: "Lontong Sayur", category: "Food", price: 15000, icon: "🥣", ingredients: [{ stockId: "s12", qty: 1 }] },
  { id: "m29", name: "Lontong Sayur Rendang", category: "Food", price: 20000, icon: "🥘", ingredients: [{ stockId: "s12", qty: 1 }, { stockId: "s13", qty: 1 }] }
];

const C = {
  bg: "#F7EDD8", surface: "#FFFDF5", surfaceAlt: "#FFF8EC", border: "#E0C89A", borderLight: "#EDD9AC",
  primary: "#4A2000", primaryMid: "#5C2E00", accent: "#C8860A", accentLight: "#FFD98A", text: "#2C1810",
  textMid: "#5C3A1E", textLight: "#A07850", textMuted: "#C4956A", green: "#4A7C59", greenBg: "#EAF5EE",
  red: "#C0392B", redBg: "#FDEDEC", blue: "#2471A3", blueBg: "#E8F4FD", purple: "#8E44AD", purpleBg: "#F4ECF7",
};

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;700&family=Source+Serif+4:ital,wght@0,300;0,400;0,600;1,400&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:${C.bg};font-family:'Source Serif 4',Georgia,serif;color:${C.text}}
  ::-webkit-scrollbar{width:5px}
  ::-webkit-scrollbar-track{background:${C.bg}}
  ::-webkit-scrollbar-thumb{background:${C.border};border-radius:4px}
  .card{background:${C.surface};border-radius:14px;box-shadow:0 2px 12px rgba(74,32,0,.08);border:1px solid ${C.borderLight}}
  .btn{transition:all .18s;cursor:pointer;border:none;font-family:inherit}
  .btn:hover{filter:brightness(1.07);transform:translateY(-1px)}
  .btn:active{transform:translateY(0) scale(.98)}
  .nav-tab{transition:all .18s;cursor:pointer;border:none;font-family:'Source Serif 4',serif;white-space:nowrap}
  .menu-tile{transition:all .2s;cursor:pointer}
  .menu-tile:hover{transform:translateY(-3px);box-shadow:0 10px 24px rgba(74,32,0,.14)!important}
  .pill{cursor:pointer;transition:all .15s;border:none;font-family:inherit}
  .pill:hover{opacity:.85}
  .inp{width:100%;padding:.55rem .85rem;border:1.5px solid ${C.border};border-radius:9px;font-family:inherit;font-size:.9rem;background:#FFFBF3;color:${C.text};outline:none;transition:border .15s}
  .inp:focus{border-color:${C.accent}}
  .overlay{position:fixed;inset:0;background:rgba(44,24,16,.55);z-index:200;display:flex;align-items:center;justify-content:center;padding:1rem;backdrop-filter:blur(4px)}
  .modal{background:${C.surface};border-radius:18px;padding:1.5rem;width:100%;max-width:430px;box-shadow:0 28px 72px rgba(74,32,0,.28)}

  .print-only { display: none; }
  @media print {
    @page { margin: 0; }
    .no-print { display: none !important; }
    body, html { visibility: hidden; margin: 0; padding: 0; }
    .print-only { 
      display: block !important; 
      visibility: visible; 
      position: static !important; 
      width: 300px; 
      margin: 0 auto; 
      font-size: 14px; 
      color: black !important; 
      font-family: monospace !important; 
    }
    .print-only * { visibility: visible; }
    .garis-putus { border-bottom: 2px dashed #000 !important; margin: 10px 0 !important; }
    .print-flex { display: flex !important; justify-content: space-between !important; }
  }
`;

export default function RestaurantJoglo() {
  const isCustomerView = typeof window !== "undefined" && (
  window.location.search.includes("menu=1") || window.location.pathname === "/menu"
);
if (isCustomerView) return <CustomerMenu />;

  const [authUser, setAuthUser] = useState(null);
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });

  const [tab, setTab] = useState("kasir");
  const [menu, setMenu] = useState([]);
  const [stock, setStock] = useState([]);
  const [txns, setTxns] = useState([]);
  const [cart, setCart] = useState([]);
  const [catFilter, setCatFilter] = useState("Semua");
  const [search, setSearch] = useState("");
  
  const [showPay, setShowPay] = useState(false);
  const [payMethod, setPayMethod] = useState("Tunai");
  const [cashIn, setCashIn] = useState("");
  const [discount, setDiscount] = useState("");
  const [orderType, setOrderType] = useState("Dine-in");
  const [orderNote, setOrderNote] = useState("");
  const [qrOrders, setQrOrders] = useState([]);
const [showQrModal, setShowQrModal] = useState(false);
const [activeQrId, setActiveQrId] = useState(null);

  const [receipt, setReceipt] = useState(null);
  const [showCart, setShowCart] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [menuModal, setMenuModal] = useState(null);
  const [stockModal, setStockModal] = useState(null);
  const [menuForm, setMenuForm] = useState({ name: "", category: "", price: "", icon: "🍽️", ingredients: [] });
  const [stockForm, setStockForm] = useState({});
  const [isMobile, setIsMobile] = useState(window.innerWidth < 680);
  const [confirmDel, setConfirmDel] = useState(null);

  const [repStart, setRepStart] = useState("");
  const [repEnd, setRepEnd] = useState("");

  const [txnEditModal, setTxnEditModal] = useState(null);
  const [txnForm, setTxnForm] = useState({});
  const [confirmDelTxn, setConfirmDelTxn] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const NAV_TABS = [
    { key: "kasir", icon: "🧾", label: "Kasir", roles: ["owner", "karyawan"] },
    { key: "menu", icon: "📋", label: "Menu", roles: ["owner"] },
    { key: "laporan", icon: "📊", label: "Laporan", roles: ["owner"] },
    { key: "stok", icon: "📦", label: "Stok", roles: ["owner", "karyawan"] },
  ];

  useEffect(() => {
    const h = () => setIsMobile(window.innerWidth < 680);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);

  useEffect(() => {
    try { const r = localStorage.getItem("jg_auth"); if (r) setAuthUser(JSON.parse(r)); } catch {}

    const unsubTxns = onSnapshot(collection(db, "txns"), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const validData = data.filter(d => d && d.date);
      validData.sort((a, b) => new Date(b.date) - new Date(a.date));
      setTxns(validData);
    });

    const unsubMenu = onSnapshot(collection(db, "menu"), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMenu(data.length > 0 ? data : INIT_MENU);
    });

    const unsubStock = onSnapshot(collection(db, "stock"), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setStock(data.length > 0 ? data : INIT_STOCK);
    });

    const unsubQr = onSnapshot(collection(db, "qr_orders"), (snapshot) => {
  const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
  const pending = data
    .filter(d => d.status === "pending")
    .sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
  setQrOrders(pending);
});

    return () => { unsubTxns(); unsubMenu(); unsubStock(); unsubQr(); };
  }, []);

  useEffect(() => {
    if (authUser) localStorage.setItem("jg_auth", JSON.stringify(authUser));
    else localStorage.removeItem("jg_auth");
  }, [authUser]);

  const doLogin = (e) => {
    e.preventDefault();
    const user = DB_USERS[loginForm.username];
    if (user && user.password === loginForm.password) {
      setAuthUser({ username: loginForm.username, role: user.role });
      setTab("kasir");
      setLoginForm({ username: "", password: "" });
    } else {
      alert("Username atau Password salah!");
    }
  };

  const doLogout = () => { if (window.confirm("Yakin ingin logout?")) setAuthUser(null); };

 const addToCart = useCallback((item) => {
  const key = item.cartKey || item.id;
  setCart((p) => {
    const ex = p.find((c) => (c.cartKey || c.id) === key);
    return ex
      ? p.map((c) => ((c.cartKey || c.id) === key ? { ...c, qty: c.qty + 1 } : c))
      : [...p, { ...item, cartKey: key, qty: 1 }];
  });
}, []);

const decCart = useCallback((key) => {
  setCart((p) => {
    const ex = p.find((c) => (c.cartKey || c.id) === key);
    return ex?.qty === 1
      ? p.filter((c) => (c.cartKey || c.id) !== key)
      : p.map((c) => ((c.cartKey || c.id) === key ? { ...c, qty: c.qty - 1 } : c));
  });
}, []);

  // KALKULASI KASIR: SUBTOTAL, DISKON, PAJAK, TOTAL
  const cartSubtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const cartQty = cart.reduce((s, c) => s + c.qty, 0);
  
  const discountAmt = Number(discount) || 0;
  const cartTotal = Math.max(0, cartSubtotal - discountAmt);
  const cartTax = cartTotal - (cartTotal / 1.11);

  // SINKRONISASI STOK DINAMIS BERDASARKAN RESEP DI FIREBASE
  const applyStockDiff = async (oldItems, newItems) => {
    const stockChanges = {}; 
    const aggregate = (items, isRevert) => {
      for (const item of items) {
        const liveMenu = menu.find((m) => m.id === item.id);
        const recipe = isRevert
          ? (Array.isArray(item.ingredients) ? item.ingredients : (liveMenu?.ingredients || []))
          : (Array.isArray(liveMenu?.ingredients) ? liveMenu.ingredients : (item.ingredients || []));

        for (const ing of recipe) {
          if (!ing.stockId || !ing.qty) continue;
          const stockTarget = stock.find((s) => s.id === ing.stockId);
          if (stockTarget) {
            const change = Number(ing.qty) * (item.qty || 1);
            if (!stockChanges[stockTarget.id]) {
              stockChanges[stockTarget.id] = {
                docId: stockTarget.id,
                current: Number(stockTarget.quantity) || 0,
                diff: 0,
              };
            }
            stockChanges[stockTarget.id].diff += (isRevert ? change : -change);
          }
        }
      }
    };
    if (oldItems) aggregate(oldItems, true); 
    if (newItems) aggregate(newItems, false);

    const batch = writeBatch(db);
    for (const key in stockChanges) {
      const s = stockChanges[key];
      if (s.diff !== 0) {
        const newQty = Number((s.current + s.diff).toFixed(3));
        batch.update(doc(db, "stock", s.docId), { quantity: newQty });
      }
    }
    await batch.commit();
  };

  const doPayment = async () => {
    if (!cart.length) return;
    const tx = {
      no: `INV${String(txns.length + 1).padStart(4, "0")}`,
      date: new Date().toISOString(),
      items: [...cart],
      subtotal: cartSubtotal,
      discount: discountAmt,
      tax: cartTax,
      total: cartTotal,
      method: payMethod,
      cash: payMethod === "Tunai" ? Number(cashIn) : cartTotal,
      change: payMethod === "Tunai" ? Number(cashIn) - cartTotal : 0,
      cashier: authUser.username,
      orderType: orderType,
      orderNote: orderNote
    };

    try {
      await addDoc(collection(db, "txns"), tx);
      await applyStockDiff(null, cart);
      if (activeQrId) {
        try {
          await updateDoc(doc(db, "qr_orders", activeQrId), {
            status: "paid",
            paidAt: new Date().toISOString(),
            invoiceNo: tx.no
          });
        } catch (err) {
          console.error(err);
        }
        setActiveQrId(null);
      }

      setReceipt(tx);
      setCart([]);
      setShowPay(false);
      setShowCart(false);
      setCashIn("");
      setDiscount("");
      setOrderNote("");
      setOrderType("Dine-in");
    } catch (e) {
      alert("Gagal memproses pembayaran. Pastikan internet aktif!");
      console.error(e);
    }
  };
  const acceptAndPayQrOrder = (qr) => {
    try {
      if (cart.length > 0 && !window.confirm("Keranjang kasir masih berisi item. Ganti dengan pesanan QR ini?")) return;
      setCart((qr.items || []).map((it) => ({ ...it, cartKey: it.cartKey || it.id })));
      setOrderType(qr.orderType || "Dine-in");
      const labelNote = qr.orderType === "Dine-in"
        ? `Meja ${qr.tableNo}${qr.note ? ` (${qr.note})` : ""}`
        : `${qr.tableNo}${qr.note ? ` (${qr.note})` : ""}`;
      setOrderNote(labelNote);
      setActiveQrId(qr.id);
      setTab("kasir");
      setShowPay(true);
    } catch (err) {
      alert("Gagal memuat pesanan QR: " + err.message);
    }
  };

  const rejectQrOrder = async (qr) => {
    if (!window.confirm(`Tolak pesanan dari ${qr.orderType === "Dine-in" ? `Meja ${qr.tableNo}` : qr.tableNo}?`)) return;
    try {
      await updateDoc(doc(db, "qr_orders", qr.id), { status: "cancelled" });
    } catch (err) {
      alert("Gagal menolak pesanan: " + err.message);
    }
  };

  const handlePrintAndClose = () => {
    window.onafterprint = () => {
      setReceipt(null);
      window.onafterprint = null;
    };
    window.print();
  };

  const payOk = (payMethod !== "Tunai" || Number(cashIn) >= cartTotal) && (orderType !== "Dine-in" || orderNote.trim() !== "");

  const resetDatabase = async () => {
    if (!window.confirm("Beneran mau hapus semua Menu & Stok lama dan ganti dengan 29 Menu Fixed & Stok Joglo Kresna?")) return;
    try {
      for (const m of menu) await deleteDoc(doc(db, "menu", m.id));
      for (const s of stock) await deleteDoc(doc(db, "stock", s.id));
      for (const s of INIT_STOCK) {
        await setDoc(doc(db, "stock", s.id), { name: s.name, unit: s.unit, quantity: s.quantity, minQty: s.minQty });
      }
      for (const m of INIT_MENU) {
        await setDoc(doc(db, "menu", m.id), {
          name: m.name,
          category: m.category,
          price: m.price,
          icon: m.icon,
          ingredients: m.ingredients || []
        });
      }
      alert("Selesai! 29 Menu Fixed dan Stok Joglo Kresna berhasil disinkronkan.");
    } catch (e) {
      console.error(e);
      alert("Gagal mereset database. Cek koneksi internet.");
    }
  };

  const resetTransactions = async () => {
    const scope = (repStart || repEnd) ? "transaksi sesuai filter tanggal" : "SEMUA riwayat transaksi";
    if (!window.confirm(`⚠️ PERINGATAN: Yakin mau menghapus ${scope}? (Perhatian: Ini TIDAK akan mengembalikan stok bahan). Lanjutkan?`)) return;

    setIsDeleting(true);
    try {
      const toDelete = filteredTxns; 
      if (toDelete.length === 0) { alert("Tidak ada transaksi yang perlu dihapus."); setIsDeleting(false); return; }

      const CHUNK = 500;
      for (let i = 0; i < toDelete.length; i += CHUNK) {
        const chunk = toDelete.slice(i, i + CHUNK);
        const batch = writeBatch(db);
        chunk.forEach(t => batch.delete(doc(db, "txns", t.id)));
        await batch.commit();
      }
      alert(`Bersih! ${toDelete.length} transaksi berhasil dihapus.`);
    } catch (e) {
      console.error(e);
      alert("Gagal menghapus sebagian transaksi. Coba lagi!");
    } finally {
      setIsDeleting(false);
    }
  };

  const openTxnEdit = (tx) => {
    setTxnForm({
      id: tx.id,
      no: tx.no,
      date: tx.date,
      originalItems: JSON.parse(JSON.stringify(tx.items)), 
      items: JSON.parse(JSON.stringify(tx.items)),
      subtotal: tx.subtotal || tx.total,
      discount: tx.discount || 0,
      total: tx.total,
      method: tx.method || "Tunai",
      cash: tx.cash || tx.total,
      change: tx.change || 0,
      cashier: tx.cashier || "-",
      orderType: tx.orderType || "Dine-in",
      orderNote: tx.orderNote || "",
    });
    setTxnEditModal("edit");
  };

  const saveTxnEdit = async () => {
    if (!txnForm.id) return alert("Error: ID tidak valid");
    const updatedSubtotal = txnForm.items.reduce((s, i) => s + (i.price * i.qty), 0);
    const updatedDiscount = Number(txnForm.discount) || 0;
    const updatedTotal = Math.max(0, updatedSubtotal - updatedDiscount);
    const updatedTax = updatedTotal - (updatedTotal / 1.11);
    const updatedChange = txnForm.method === "Tunai" ? Number(txnForm.cash) - updatedTotal : 0;
    
    try {
      await applyStockDiff(txnForm.originalItems, txnForm.items);
      const docRef = doc(db, "txns", txnForm.id);
      await updateDoc(docRef, {
        subtotal: updatedSubtotal,
        discount: updatedDiscount,
        tax: updatedTax,
        total: updatedTotal,
        method: txnForm.method,
        cash: txnForm.method === "Tunai" ? Number(txnForm.cash) : updatedTotal,
        change: updatedChange,
        items: txnForm.items,
        orderType: txnForm.orderType,
        orderNote: txnForm.orderNote
      });
      setTxnEditModal(null);
    } catch (e) { 
      console.error(e);
      alert("Gagal update transaksi & stok."); 
    }
  };

  const confirmDeleteTxn = (tx) => setConfirmDelTxn(tx);

  const doDeleteTxn = async () => {
    if (!confirmDelTxn?.id) return;
    try {
      await applyStockDiff(confirmDelTxn.items, null);
      const docRef = doc(db, "txns", confirmDelTxn.id);
      await deleteDoc(docRef);
      setConfirmDelTxn(null);
    } catch (e) { 
      console.error(e);
      alert("Gagal hapus transaksi."); 
    }
  };

  const txnItemDec = (idx) => {
    setTxnForm(p => {
      const items = [...p.items];
      if (items[idx].qty <= 1) items.splice(idx, 1);
      else items[idx] = { ...items[idx], qty: items[idx].qty - 1 };
      return { ...p, items };
    });
  };

  const txnItemInc = (idx) => {
    setTxnForm(p => {
      const items = [...p.items];
      items[idx] = { ...items[idx], qty: items[idx].qty + 1 };
      return { ...p, items };
    });
  };

  // KELOLA MENU & RESEP DINAMIS (BISA LEWAT HP)
  const openMenuEdit = (item) => {
    if (item) {
      setMenuForm({
        ...item,
        ingredients: Array.isArray(item.ingredients) ? JSON.parse(JSON.stringify(item.ingredients)) : []
      });
      setMenuModal("edit");
    } else {
      setMenuForm({ name: "", category: "Coffee", price: "", icon: "🍽️", ingredients: [] });
      setMenuModal("new");
    }
  };

  const addMenuIngredient = () => {
    const defaultStockId = stock.length > 0 ? stock[0].id : "";
    setMenuForm((p) => ({
      ...p,
      ingredients: [...(p.ingredients || []), { stockId: defaultStockId, qty: "" }]
    }));
  };

  const updateMenuIngredient = (idx, field, val) => {
    setMenuForm((p) => {
      const next = [...(p.ingredients || [])];
      next[idx] = { ...next[idx], [field]: field === "qty" ? val : val };
      return { ...p, ingredients: next };
    });
  };

  const removeMenuIngredient = (idx) => {
    setMenuForm((p) => {
      const next = [...(p.ingredients || [])];
      next.splice(idx, 1);
      return { ...p, ingredients: next };
    });
  };

  const saveMenu = async () => {
    if (!menuForm.name || !menuForm.price) return;
    const cleanIngredients = (menuForm.ingredients || [])
      .filter((ing) => ing.stockId && Number(ing.qty) > 0)
      .map((ing) => ({ stockId: ing.stockId, qty: Number(ing.qty) }));

    const itemData = {
      name: menuForm.name,
      category: menuForm.category || "Umum",
      price: Number(menuForm.price),
      icon: menuForm.icon || "🍽️",
      ingredients: cleanIngredients
    };

    try {
      if (menuModal === "new") await addDoc(collection(db, "menu"), itemData);
      else await updateDoc(doc(db, "menu", menuForm.id), itemData);
      setMenuModal(null);
    } catch (e) {
      alert("Gagal menyimpan menu ke Cloud!");
    }
  };

  const openStockEdit = (item) => {
    setStockForm(item ? { ...item } : { name: "", unit: "", quantity: "", minQty: "" });
    setStockModal(item ? "edit" : "new");
  };

  const saveStock = async () => {
    if (!stockForm.name) return;
    const itemData = { name: stockForm.name, unit: stockForm.unit || "pcs", quantity: Number(stockForm.quantity), minQty: Number(stockForm.minQty) };
    try {
      if (stockModal === "new") await addDoc(collection(db, "stock"), itemData);
      else await updateDoc(doc(db, "stock", stockForm.id), itemData);
      setStockModal(null);
    } catch (e) { alert("Gagal menyimpan stok ke Cloud!"); }
  };

  const handleDelete = async (type, id) => {
    try {
      await deleteDoc(doc(db, type, id));
      setConfirmDel(null);
    } catch (e) { alert("Gagal menghapus data dari Cloud!"); }
  };

  const categories = ["Semua", ...new Set(menu.map((m) => m.category || "Umum"))];
  const filteredMenu = menu.filter((m) => {
    const mc = catFilter === "Semua" || (m.category || "Umum") === catFilter;
    const mq = (m.name || "").toLowerCase().includes(search.toLowerCase());
    return mc && mq;
  });

  const filteredTxns = txns.filter(t => {
    if (!t || !t.date) return false;
    if (repStart && new Date(t.date) < new Date(repStart + "T00:00:00")) return false;
    if (repEnd && new Date(t.date) > new Date(repEnd + "T23:59:59")) return false;
    return true;
  });

  // REKAP LAPORAN DENGAN DISKON & PAJAK
  const totalFilteredRev = filteredTxns.reduce((s, t) => s + (t.total || 0), 0);
  const totalFilteredDiscount = filteredTxns.reduce((s, t) => s + (t.discount || 0), 0);
  const totalFilteredTax = filteredTxns.reduce((s, t) => s + (t.tax !== undefined ? t.tax : ((t.total || 0) - ((t.total || 0) / 1.11))), 0);
  const netRevenue = totalFilteredRev - totalFilteredTax;

  const itemSales = {};
  filteredTxns.forEach(tx => {
    if (tx.items && Array.isArray(tx.items)) {
      tx.items.forEach(item => {
        const itemName = item.name || "Menu Tak Bernama";
        if (!itemSales[itemName]) itemSales[itemName] = { qty: 0, rev: 0, icon: item.icon || "🍽️" };
        itemSales[itemName].qty += (item.qty || 1);
        itemSales[itemName].rev += ((item.qty || 1) * (item.price || 0));
      });
    }
  });

  const bestSellers = Object.entries(itemSales)
    .map(([name, data]) => ({ name, ...data }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  const chartData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dt = txns.filter((t) => t.date && new Date(t.date).toDateString() === d.toDateString());
    return {
      hari: d.toLocaleDateString("id-ID", { weekday: "short", day: "numeric" }),
      pendapatan: dt.reduce((s, t) => s + (t.total || 0), 0),
    };
  });

  const lowStock = stock.filter((s) => (s.quantity || 0) <= (s.minQty || 0));

  const escapeCSV = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const exportToCSV = () => {
    if (filteredTxns.length === 0) return alert("Belum ada transaksi di rentang tanggal ini.");
    const headers = ["Nomor Invoice", "Tanggal", "Tipe Pesanan", "Catatan", "Rincian Pesanan", "Metode", "Subtotal (Rp)", "Diskon (Rp)", "Pajak (Rp)", "Total Final (Rp)", "Kasir"];
    const rows = filteredTxns.map(t => {
      const calcTax = t.tax !== undefined ? t.tax : ((t.total || 0) - ((t.total || 0) / 1.11));
      return [
        escapeCSV(t.no || "-"),
        escapeCSV(t.date ? new Date(t.date).toLocaleString("id-ID") : "-"),
        escapeCSV(t.orderType || "Dine-in"),
        escapeCSV(t.orderNote || "-"),
        escapeCSV(Array.isArray(t.items) ? t.items.map(i => `${i.name || "Menu"} (x${i.qty || 1})`).join(" | ") : "-"),
        escapeCSV(t.method || "Tunai"),
        escapeCSV(t.subtotal || t.total || 0),
        escapeCSV(t.discount || 0),
        escapeCSV(Math.round(calcTax)),
        escapeCSV(t.total || 0),
        escapeCSV(t.cashier || "System"),
      ];
    });
    const csvContent = "data:text/csv;charset=utf-8,\uFEFF"
      + headers.map(escapeCSV).join(",") + "\n"
      + rows.map(r => r.join(",")).join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `Laporan_Penjualan_Joglo_${new Date().toLocaleDateString("id-ID").replace(/\//g, "-")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const txnFormSubtotal = txnForm.items ? txnForm.items.reduce((s, i) => s + (i.price * i.qty), 0) : 0;
  const txnFormDiscount = Number(txnForm.discount) || 0;
  const txnFormTotal = Math.max(0, txnFormSubtotal - txnFormDiscount);
  const txnFormChange = txnForm.method === "Tunai" ? Number(txnForm.cash || 0) - txnFormTotal : 0;

  const CartPanel = ({ asModal = false }) => (
    <div className={asModal ? "" : "card"} style={{
      background: C.surface, borderRadius: asModal ? 18 : 14, padding: "1rem",
      display: "flex", flexDirection: "column", height: asModal ? "auto" : "calc(100vh - 128px)",
      maxHeight: asModal ? "85vh" : "calc(100vh - 128px)",
      position: asModal ? "relative" : "sticky", top: asModal ? "auto" : 112,
      overflow: asModal ? "hidden" : "visible",
    }}>
      <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: C.primary, marginBottom: "0.75rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
        🧾 Pesanan
        {cartQty > 0 && <span style={{ background: C.accent, color: "white", borderRadius: 99, fontSize: ".68rem", fontWeight: 700, padding: "1px 7px" }}>{cartQty} item</span>}
      </div>

      {cart.length === 0 ? (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: C.textMuted, fontSize: ".85rem", textAlign: "center", gap: ".5rem", padding: "1.5rem" }}>
          <div style={{ fontSize: "2.5rem" }}>🍽️</div>
          Pilih menu untuk<br />memulai pesanan
        </div>
      ) : (
        <>
          <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: ".45rem", marginBottom: ".75rem" }}>
            {cart.map((c) => (
              <div key={c.id} style={{ display: "flex", alignItems: "center", gap: ".5rem", padding: ".5rem .6rem", background: C.surfaceAlt, borderRadius: 9 }}>
                <span style={{ fontSize: "1.2rem" }}>{c.icon}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: ".78rem", fontWeight: 600, color: C.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</div>
                  <div style={{ fontSize: ".72rem", color: C.accent }}>{fmtRp(c.price)}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: ".3rem" }}>
                  <button className="btn" onClick={() => decCart(c.id)}
                    style={{ width: 22, height: 22, borderRadius: "50%", border: `1.5px solid ${C.accent}`, background: "white", color: C.accent, fontSize: "1.1rem", display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 1, paddingBottom: 1 }}>−</button>
                  <span style={{ fontSize: ".85rem", fontWeight: 700, minWidth: 16, textAlign: "center" }}>{c.qty}</span>
                  <button className="btn" onClick={() => addToCart(c)}
                    style={{ width: 22, height: 22, borderRadius: "50%", background: C.accent, border: "none", color: "white", fontSize: "1.1rem", display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 1, paddingBottom: 1 }}>+</button>
                </div>
              </div>
            ))}
          </div>

          <div style={{ borderTop: `1.5px dashed ${C.border}`, paddingTop: ".75rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: ".75rem", alignItems: "center" }}>
              <span style={{ fontFamily: "'Playfair Display',serif", fontSize: ".9rem", color: C.primary }}>Subtotal</span>
              <span style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.1rem", fontWeight: 700, color: C.accent }}>{fmtRp(cartSubtotal)}</span>
            </div>
            <div style={{ display: "flex", gap: ".5rem" }}>
              <button className="btn" onClick={() => { setCart([]); setShowCart(false); }}
                style={{ flex: 1, padding: ".55rem", background: "#F0E0C0", color: C.primaryMid, borderRadius: 9, fontSize: ".78rem" }}>
                🗑️ Batal
              </button>
              <button className="btn" onClick={() => { setShowPay(true); setShowCart(false); }}
                style={{ flex: 2, padding: ".55rem", background: C.accent, color: "white", borderRadius: 9, fontFamily: "'Playfair Display',serif", fontSize: ".88rem", fontWeight: 700 }}>
                💳 Lanjut Bayar
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );

  if (!authUser) {
    return (
      <div style={{ fontFamily: "'Source Serif 4',Georgia,serif", background: C.bg, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
        <style>{styles}</style>
        <div className="card" style={{ width: "100%", maxWidth: 360, padding: "2.5rem 2rem", textAlign: "center" }}>
          <div style={{ fontSize: "3.5rem", marginBottom: "1rem" }}>🏛️</div>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.4rem", color: C.primary, marginBottom: ".2rem", fontWeight: 700 }}>Joglo Kresna</div>
          <div style={{ fontSize: ".85rem", color: C.textLight, marginBottom: "2.5rem" }}>Sistem Keamanan Mesin Kasir</div>

          <form onSubmit={doLogin} style={{ display: "flex", flexDirection: "column", gap: "1rem", textAlign: "left" }}>
            <div>
              <label style={{ fontSize: ".75rem", fontWeight: 600, color: C.primaryMid, marginBottom: ".3rem", display: "block" }}>Username Kasir</label>
              <input required className="inp" placeholder="Ketik Lucas atau Budi..." value={loginForm.username} onChange={(e) => setLoginForm(p => ({ ...p, username: e.target.value }))} />
            </div>
            <div>
              <label style={{ fontSize: ".75rem", fontWeight: 600, color: C.primaryMid, marginBottom: ".3rem", display: "block" }}>Password / PIN</label>
              <input required className="inp" type="password" placeholder="••••••" value={loginForm.password} onChange={(e) => setLoginForm(p => ({ ...p, password: e.target.value }))} />
            </div>
            <button type="submit" className="btn" style={{ background: C.accent, color: "white", padding: ".85rem", borderRadius: 9, fontFamily: "'Playfair Display',serif", fontSize: "1.05rem", fontWeight: 700, marginTop: "1rem" }}>
              Buka Mesin Kasir
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "'Source Serif 4',Georgia,serif", background: C.bg, minHeight: "100vh", color: C.text }}>
      <style>{styles}</style>

      <header className="no-print" style={{ background: C.primary, padding: ".7rem 1.25rem", display: "flex", alignItems: "center", gap: "1rem", position: "sticky", top: 0, zIndex: 50, boxShadow: "0 2px 20px rgba(0,0,0,.3)" }}>
        <div style={{ fontSize: "1.5rem" }}>🏛️</div>
        <div>
          <div style={{ fontFamily: "'Playfair Display',serif", color: C.accentLight, fontSize: "1.05rem", fontWeight: 700, letterSpacing: ".04em" }}>Joglo Kresna</div>
          <div style={{ color: "#C4956A", fontSize: ".65rem", letterSpacing: ".1em" }}>SISTEM KASIR PRO</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: ".6rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: ".75rem", marginRight: ".75rem", borderRight: `1px solid ${C.primaryMid}`, paddingRight: "1.25rem" }}>
            <div style={{ textAlign: "right", display: isMobile ? "none" : "block" }}>
              <div style={{ fontSize: ".8rem", fontWeight: 700, color: C.surface }}>{authUser.username}</div>
              <div style={{ fontSize: ".6rem", color: C.accentLight, fontWeight: 600 }}>{authUser.role.toUpperCase()}</div>
            </div>
            <button className="btn" onClick={doLogout} style={{ background: C.red, color: "white", borderRadius: 8, padding: ".35rem .7rem", fontSize: ".75rem", fontWeight: 600 }}>
              Logout
            </button>
          </div>

<button className="btn" onClick={() => { setTab("kasir"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
  style={{ background: qrOrders.length > 0 ? C.accent : "rgba(255,255,255,0.12)", color: "white", borderRadius: 99, padding: ".32rem .75rem", fontSize: ".75rem", fontWeight: 700, display: "flex", alignItems: "center", gap: ".35rem" }}>
  🔔 Pesanan QR {qrOrders.length > 0 && <span style={{ background: C.red, color: "white", borderRadius: 99, padding: "1px 6px", fontSize: ".65rem" }}>{qrOrders.length}</span>}
</button>

          {lowStock.length > 0 && (
            <button className="btn" onClick={() => setTab("stok")}
              style={{ background: C.red, color: "white", borderRadius: 99, padding: ".28rem .65rem", fontSize: ".72rem", display: "flex", alignItems: "center", gap: ".3rem" }}>
              ⚠️ {lowStock.length} stok menipis
            </button>
          )}
          {!isMobile && (
            <div style={{ color: "#C4956A", fontSize: ".75rem" }}>
              {new Date().toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" })}
            </div>
          )}
        </div>
      </header>

      <nav className="no-print" style={{ background: C.primaryMid, padding: ".45rem 1rem", display: "flex", gap: ".4rem", overflowX: "auto", position: "sticky", top: 55, zIndex: 49, boxShadow: "0 2px 8px rgba(0,0,0,.15)" }}>
        {NAV_TABS.filter(n => n.roles.includes(authUser.role)).map((n) => (
          <button key={n.key} className="nav-tab" onClick={() => setTab(n.key)}
            style={{ background: tab === n.key ? C.accent : "transparent", color: tab === n.key ? "white" : "#C4956A", borderRadius: 8, padding: ".42rem .95rem", fontSize: ".83rem", display: "flex", alignItems: "center", gap: ".4rem", fontWeight: tab === n.key ? 600 : 400, transition: "all .18s" }}>
            {n.icon} {n.label}
            {n.key === "kasir" && cartQty > 0 && <span style={{ background: C.accentLight, color: C.primary, borderRadius: 99, fontSize: ".62rem", fontWeight: 700, padding: "1px 6px" }}>{cartQty}</span>}
            {n.key === "stok" && lowStock.length > 0 && <span style={{ background: C.red, color: "white", borderRadius: 99, fontSize: ".62rem", fontWeight: 700, padding: "1px 6px" }}>{lowStock.length}</span>}
          </button>
        ))}
      </nav>

      <main style={{ padding: "1rem", maxWidth: 1200, margin: "0 auto" }}>

        {/* TAB KASIR */}
        {tab === "kasir" && (
          <div className="no-print" style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 310px", gap: "1rem", alignItems: "start" }}>
            <div>
              {/* KOTAK LIVE ORDER MASUK DARI QR PELANGGAN */}
              {qrOrders.length > 0 && (
                <div className="card" style={{ padding: "1rem", marginBottom: "1rem", background: C.surfaceAlt, border: `2px solid ${C.accent}` }}>
                  <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", fontWeight: 700, color: C.primary, textAlign: "center", marginBottom: ".75rem" }}>
                    🔔 Ada {qrOrders.length} Pesanan Masuk dari Meja Pelanggan!
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: ".6rem" }}>
                    {qrOrders.map((qr) => (
                      <div key={qr.id} style={{ background: "white", borderRadius: 12, padding: ".85rem", border: `1px solid ${C.borderLight}`, display: "flex", alignItems: "center", justifyContent: "space-between", gap: ".75rem", flexWrap: "wrap" }}>
                        <div style={{ flex: 1, minWidth: 180 }}>
                          <div style={{ fontWeight: 700, fontSize: ".92rem", color: C.primary, marginBottom: ".25rem" }}>
                            {qr.orderType === "Dine-in" ? `Meja ${qr.tableNo}` : `Takeaway: ${qr.tableNo}`}
                            {qr.note && <span style={{ fontWeight: 400, color: C.textMid }}> — {qr.note}</span>}
                          </div>
                          <div style={{ fontSize: ".78rem", color: C.textLight, lineHeight: 1.4, marginBottom: ".35rem" }}>
                            {(qr.items || []).map((it) => `${it.name} (x${it.qty})`).join(", ")}
                          </div>
                          <div style={{ fontWeight: 700, fontSize: ".88rem", color: C.accent }}>
                            Total: {fmtRp(qr.total)}
                          </div>
                        </div>

                        <div style={{ display: "flex", gap: ".45rem", flexShrink: 0 }}>
                          <button className="btn" onClick={() => acceptAndPayQrOrder(qr)}
                            style={{ background: C.green, color: "white", borderRadius: 10, padding: ".65rem .85rem", fontSize: ".78rem", fontWeight: 700, display: "flex", flexDirection: "column", alignItems: "center", gap: ".2rem", minWidth: 78, lineHeight: 1.2 }}>
                            <span>✅</span>
                            <span>Terima &<br />Bayar</span>
                          </button>
                          <button className="btn" onClick={() => rejectQrOrder(qr)}
                            style={{ background: C.redBg, color: C.red, borderRadius: 10, padding: ".65rem .8rem", fontSize: ".78rem", fontWeight: 700, display: "flex", flexDirection: "column", alignItems: "center", gap: ".2rem", minWidth: 64, lineHeight: 1.2 }}>
                            <span>✕</span>
                            <span>Tolak</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap", marginBottom: ".75rem" }}>
                <input className="inp" placeholder="🔍 Cari menu…" value={search} onChange={(e) => setSearch(e.target.value)}
                  style={{ flex: 1, minWidth: 140, maxWidth: 240 }} />
                
                <button className="btn" onClick={() => setShowHistory(true)}
                  style={{ padding: ".4rem .8rem", background: "white", border: `1.5px solid ${C.border}`, borderRadius: 9, fontSize: ".78rem", color: C.primaryMid, fontWeight: 600, display: "flex", alignItems: "center", gap: ".4rem" }}>
                  🕒 Riwayat Transaksi
                </button>

                <div style={{ display: "flex", gap: ".35rem", flexWrap: "wrap" }}>
                  {categories.map((c) => (
                    <button key={c} className="pill" onClick={() => setCatFilter(c)}
                      style={{ padding: ".3rem .7rem", borderRadius: 99, fontSize: ".75rem", background: catFilter === c ? C.accent : "#E8D5B7", color: catFilter === c ? "white" : C.primaryMid, fontWeight: catFilter === c ? 600 : 400 }}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(130px,1fr))", gap: ".6rem" }}>
                {filteredMenu.map((item) => {
                  const inCart = cart.find((c) => c.id === item.id);
                  return (
                    <div key={item.id} className="menu-tile card" onClick={() => addToCart(item)}
                      style={{ padding: ".85rem .7rem", position: "relative", background: inCart ? "#FFF3DC" : C.surface, border: `1px solid ${inCart ? C.accent : C.borderLight}` }}>
                      {inCart && (
                        <span style={{ position: "absolute", top: 6, right: 6, background: C.accent, color: "white", borderRadius: 99, fontSize: ".62rem", fontWeight: 700, padding: "1px 6px" }}>{inCart.qty}</span>
                      )}
                      <div style={{ fontSize: "2rem", textAlign: "center", marginBottom: ".4rem" }}>{item.icon}</div>
                      <div style={{ fontSize: ".78rem", fontWeight: 600, color: C.text, lineHeight: 1.3, marginBottom: ".25rem", textAlign: "center" }}>{item.name}</div>
                      <div style={{ fontSize: ".72rem", color: C.accent, fontWeight: 700, textAlign: "center" }}>{fmtRp(item.price)}</div>
                      <div style={{ fontSize: ".62rem", color: C.textMuted, textAlign: "center" }}>{item.category}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {!isMobile && <CartPanel />}

            {isMobile && cartQty > 0 && (
              <button className="btn" onClick={() => setShowCart(true)}
                style={{ position: "fixed", bottom: "1.5rem", right: "1.5rem", background: C.accent, color: "white", borderRadius: 99, padding: ".65rem 1.2rem", fontFamily: "'Playfair Display',serif", fontSize: ".9rem", fontWeight: 700, zIndex: 90, boxShadow: "0 4px 20px rgba(200,134,10,.45)", display: "flex", alignItems: "center", gap: ".5rem" }}>
                🧾 Keranjang · {cartQty}
                <span style={{ fontWeight: 400, fontSize: ".78rem" }}>{fmtRp(cartSubtotal)}</span>
              </button>
            )}
          </div>
        )}

        {/* TAB MENU */}
        {tab === "menu" && authUser.role === "owner" && (
          <div className="no-print">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", flexWrap: "wrap", gap: ".5rem" }}>
              <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.1rem", color: C.primary }}>📋 Manajemen Menu & Resep Stok</div>
              <div style={{ display: "flex", gap: ".5rem" }}>
                <button className="btn" onClick={resetDatabase}
                  style={{ background: C.red, color: "white", borderRadius: 9, padding: ".48rem 1rem", fontSize: ".82rem", display: "flex", alignItems: "center", gap: ".4rem" }}>
                  🔄 Reset Menu Joglo
                </button>
                <button className="btn" onClick={() => openMenuEdit(null)}
                  style={{ background: C.accent, color: "white", borderRadius: 9, padding: ".48rem 1rem", fontSize: ".82rem", display: "flex", alignItems: "center", gap: ".4rem" }}>
                  + Tambah Menu
                </button>
              </div>
            </div>
            <div style={{ display: "grid", gap: ".55rem" }}>
              {menu.map((item) => {
                const linkedStocks = Array.isArray(item.ingredients)
                  ? item.ingredients
                      .map((ing) => {
                        const st = stock.find((s) => s.id === ing.stockId);
                        return st ? `${st.name} (${ing.qty} ${st.unit})` : null;
                      })
                      .filter(Boolean)
                  : [];

                return (
                  <div key={item.id} className="card" style={{ padding: ".8rem 1rem", display: "flex", alignItems: "center", gap: ".75rem" }}>
                    <span style={{ fontSize: "1.7rem" }}>{item.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: ".88rem", color: C.text }}>{item.name}</div>
                      <div style={{ display: "flex", gap: ".5rem", marginTop: ".2rem", flexWrap: "wrap", alignItems: "center" }}>
                        <span style={{ fontSize: ".7rem", background: "#F0E0C0", color: C.primaryMid, borderRadius: 99, padding: "1px 8px" }}>{item.category}</span>
                        <span style={{ fontSize: ".8rem", color: C.accent, fontWeight: 700 }}>{fmtRp(item.price)}</span>
                      </div>
                      {linkedStocks.length > 0 && (
                        <div style={{ fontSize: ".68rem", color: C.green, marginTop: ".25rem" }}>
                          🔗 Sync Stok: {linkedStocks.join(" · ")}
                        </div>
                      )}
                    </div>
                    <div style={{ display: "flex", gap: ".4rem" }}>
                      <button className="btn" onClick={() => openMenuEdit(item)}
                        style={{ padding: ".38rem .65rem", background: C.blueBg, color: C.blue, borderRadius: 7, fontSize: ".75rem" }}>✏️ Edit</button>
                      <button className="btn" onClick={() => setConfirmDel({ type: "menu", id: item.id, name: item.name })}
                        style={{ padding: ".38rem .65rem", background: C.redBg, color: C.red, borderRadius: 7, fontSize: ".75rem" }}>🗑️</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB LAPORAN DENGAN PERHITUNGAN PAJAK */}
        {tab === "laporan" && authUser.role === "owner" && (
          <div className="no-print" style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>

            <div className="card" style={{ padding: "1rem", background: C.surfaceAlt }}>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "1rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: ".75rem", flexWrap: "wrap" }}>
                  <span style={{ fontFamily: "'Playfair Display',serif", fontSize: ".9rem", color: C.primary, fontWeight: 600 }}>Filter Laporan:</span>
                  <input type="date" className="inp" style={{ width: "auto", padding: ".4rem .6rem" }} value={repStart} onChange={(e) => setRepStart(e.target.value)} />
                  <span style={{ fontSize: ".8rem", color: C.textLight }}>s.d</span>
                  <input type="date" className="inp" style={{ width: "auto", padding: ".4rem .6rem" }} value={repEnd} onChange={(e) => setRepEnd(e.target.value)} />
                  {(repStart || repEnd) && (
                    <button className="btn" onClick={() => { setRepStart(""); setRepEnd(""); }} style={{ fontSize: ".75rem", padding: ".4rem .6rem", background: C.redBg, color: C.red, borderRadius: 7 }}>✕ Clear</button>
                  )}
                </div>
                <div style={{ display: "flex", gap: ".5rem" }}>
                  <button className="btn" onClick={resetTransactions} disabled={isDeleting}
                    style={{ background: isDeleting ? "#ccc" : C.red, color: "white", padding: ".5rem 1rem", borderRadius: 8, fontSize: ".8rem", fontWeight: 700, display: "flex", gap: ".4rem", alignItems: "center", cursor: isDeleting ? "not-allowed" : "pointer" }}>
                    {isDeleting ? "⏳ Menghapus..." : `🗑️ Reset${(repStart || repEnd) ? " (Sesuai Filter)" : " Semua"}`}
                  </button>
                  <button className="btn" onClick={exportToCSV}
                    style={{ background: C.green, color: "white", padding: ".5rem 1rem", borderRadius: 8, fontSize: ".8rem", fontWeight: 700, display: "flex", gap: ".4rem", alignItems: "center" }}>
                    📥 Download CSV
                  </button>
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: ".75rem" }}>
              <div className="card" style={{ padding: "1.25rem" }}>
                <div style={{ fontSize: "1.5rem", marginBottom: ".4rem" }}>💰</div>
                <div style={{ fontSize: ".7rem", color: C.textLight, marginBottom: ".15rem" }}>Omzet Kotor (Gross)</div>
                <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.3rem", fontWeight: 700, color: C.primary }}>{fmtRp(totalFilteredRev)}</div>
                <div style={{ fontSize: ".7rem", color: C.textMuted, marginTop: ".2rem" }}>Dari {filteredTxns.length} transaksi</div>
              </div>

              <div className="card" style={{ padding: "1.25rem", background: C.blueBg, borderColor: "#D4E6F1" }}>
                <div style={{ fontSize: "1.5rem", marginBottom: ".4rem" }}>💎</div>
                <div style={{ fontSize: ".7rem", color: C.blue, marginBottom: ".15rem", fontWeight: 600 }}>Pendapatan Bersih (Netto)</div>
                <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.3rem", fontWeight: 700, color: C.blue }}>{fmtRp(netRevenue)}</div>
                <div style={{ fontSize: ".7rem", color: C.blue, marginTop: ".2rem", opacity: 0.8 }}>Uang asli milik resto</div>
              </div>

              <div className="card" style={{ padding: "1.25rem", background: C.redBg, borderColor: "#F5B7B1" }}>
                <div style={{ fontSize: "1.5rem", marginBottom: ".4rem" }}>🏛️</div>
                <div style={{ fontSize: ".7rem", color: C.red, marginBottom: ".15rem", fontWeight: 600 }}>Pajak PPN (11%) Disimpan</div>
                <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.3rem", fontWeight: 700, color: C.red }}>{fmtRp(totalFilteredTax)}</div>
                <div style={{ fontSize: ".7rem", color: C.red, marginTop: ".2rem", opacity: 0.8 }}>Siap disetor ke negara</div>
              </div>

              <div className="card" style={{ padding: "1.25rem" }}>
                <div style={{ fontSize: "1.5rem", marginBottom: ".4rem" }}>💸</div>
                <div style={{ fontSize: ".7rem", color: C.textLight, marginBottom: ".15rem" }}>Total Diskon Diberikan</div>
                <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.3rem", fontWeight: 700, color: C.accent }}>{fmtRp(totalFilteredDiscount)}</div>
                <div style={{ fontSize: ".7rem", color: C.textMuted, marginTop: ".2rem" }}>Biaya promosi/potongan</div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "2fr 1.2fr", gap: "1rem" }}>
              <div className="card" style={{ padding: "1.25rem" }}>
                <div style={{ fontFamily: "'Playfair Display',serif", fontSize: ".9rem", color: C.primary, marginBottom: "1rem" }}>📈 Grafik Omzet 7 Hari Terakhir</div>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: -10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                    <XAxis dataKey="hari" tick={{ fontSize: 10, fill: C.textLight, fontFamily: "'Source Serif 4',serif" }} />
                    <YAxis tick={{ fontSize: 9, fill: C.textLight }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                    <Tooltip formatter={(v) => [fmtRp(v), "Pendapatan"]} contentStyle={{ background: C.surface, borderRadius: 8, fontSize: ".78rem" }} />
                    <Bar dataKey="pendapatan" fill={C.accent} radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="card" style={{ padding: "1.25rem" }}>
                <div style={{ fontFamily: "'Playfair Display',serif", fontSize: ".9rem", color: C.primary, marginBottom: ".75rem" }}>🏆 Top 5 Menu Terlaris</div>
                {bestSellers.length === 0 ? (
                  <div style={{ color: C.textMuted, fontSize: ".8rem", textAlign: "center", padding: "1rem" }}>Belum ada data penjualan.</div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: ".6rem" }}>
                    {bestSellers.map((item, idx) => (
                      <div key={item.name} style={{ display: "flex", alignItems: "center", gap: ".6rem", paddingBottom: ".4rem", borderBottom: `1px dashed ${C.borderLight}` }}>
                        <span style={{ fontSize: "1.1rem", background: "#FFF3DC", width: 28, height: 28, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : item.icon}
                        </span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: ".8rem", fontWeight: 600, color: C.text }}>{item.name}</div>
                          <div style={{ fontSize: ".7rem", color: C.accent }}>{fmtRp(item.rev)}</div>
                        </div>
                        <div style={{ fontSize: ".85rem", fontWeight: 700, color: C.green }}>{item.qty} porsi</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="card" style={{ padding: "1.25rem" }}>
              <div style={{ fontFamily: "'Playfair Display',serif", fontSize: ".9rem", color: C.primary, marginBottom: ".75rem" }}>
                🧾 Riwayat Transaksi
                {(repStart || repEnd) && <span style={{ fontSize: ".7rem", color: C.textMuted, fontWeight: 400, marginLeft: ".5rem" }}>(Sesuai Filter)</span>}
              </div>
              {filteredTxns.length === 0 ? (
                <div style={{ textAlign: "center", color: C.textMuted, padding: "1.5rem", fontSize: ".85rem" }}>Belum ada transaksi di rentang tanggal ini.</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: ".45rem" }}>
                  {filteredTxns.slice(0, 30).map((tx) => {
                    const mCol = { Tunai: [C.greenBg, C.green], QRIS: [C.blueBg, C.blue], Kartu: [C.purpleBg, C.purple] }[tx.method] || [C.surfaceAlt, C.textLight];
                    return (
                      <div key={tx.id} style={{ display: "flex", alignItems: "center", gap: ".6rem", padding: ".55rem .7rem", background: C.surfaceAlt, borderRadius: 9 }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: ".4rem" }}>
                            <span style={{ fontWeight: 600, fontSize: ".8rem", color: C.text }}>{tx.no}</span>
                            <span style={{ fontSize: ".6rem", background: "#E8D5B7", color: C.primaryMid, padding: "1px 6px", borderRadius: 4 }}>{tx.orderType}</span>
                            {tx.discount > 0 && <span style={{ fontSize: ".6rem", background: C.redBg, color: C.red, padding: "1px 6px", borderRadius: 4 }}>% Diskon</span>}
                          </div>
                          <div style={{ fontSize: ".7rem", color: C.textLight, marginTop: ".1rem" }}>
                            {fmtDate(tx.date)} {tx.orderNote && `• ${tx.orderNote}`}
                          </div>
                          <div style={{ fontSize: ".68rem", color: C.textMuted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginTop: ".2rem" }}>
                            {Array.isArray(tx.items) ? tx.items.map((i) => i.name).join(", ") : "Pesanan tidak diketahui"}
                          </div>
                        </div>
                        <div style={{ textAlign: "right", marginRight: ".25rem" }}>
                          <div style={{ fontWeight: 700, fontSize: ".88rem", color: C.accent }}>{fmtRp(tx.total)}</div>
                          <div style={{ display: "flex", justifyContent: "flex-end", gap: ".3rem", marginTop: ".2rem", alignItems: "center" }}>
                            <span style={{ fontSize: ".62rem", background: mCol[0], color: mCol[1], borderRadius: 99, padding: "1px 7px" }}>{tx.method || "Tunai"}</span>
                            <span style={{ fontSize: ".62rem", color: C.primaryMid }}>Kasir: {tx.cashier || "-"}</span>
                          </div>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: ".3rem", flexShrink: 0 }}>
                          <button className="btn" onClick={() => setReceipt(tx)}
                            style={{ padding: ".28rem .55rem", background: C.greenBg, color: C.green, borderRadius: 7, fontSize: ".72rem", display: "flex", alignItems: "center", gap: ".25rem" }}>
                            🖨️ Cetak
                          </button>
                          <button className="btn" onClick={() => openTxnEdit(tx)}
                            style={{ padding: ".28rem .55rem", background: C.blueBg, color: C.blue, borderRadius: 7, fontSize: ".72rem", display: "flex", alignItems: "center", gap: ".25rem" }}>
                            ✏️ Edit
                          </button>
                          <button className="btn" onClick={() => confirmDeleteTxn(tx)}
                            style={{ padding: ".28rem .55rem", background: C.redBg, color: C.red, borderRadius: 7, fontSize: ".72rem", display: "flex", alignItems: "center", gap: ".25rem" }}>
                            🗑️ Hapus
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {filteredTxns.length > 30 && (
                    <div style={{ textAlign: "center", fontSize: ".75rem", color: C.textMuted, padding: ".5rem" }}>
                      Menampilkan 30 dari {filteredTxns.length} transaksi. Gunakan filter tanggal untuk mempersempit.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB STOK */}
        {tab === "stok" && (
          <div className="no-print">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.1rem", color: C.primary }}>📦 Informasi Stok Bahan</div>
              {authUser.role === "owner" && (
                <button className="btn" onClick={() => openStockEdit(null)}
                  style={{ background: C.accent, color: "white", borderRadius: 9, padding: ".48rem 1rem", fontSize: ".82rem" }}>
                  + Tambah Bahan
                </button>
              )}
            </div>

            {lowStock.length > 0 && (
              <div style={{ background: C.redBg, border: `1.5px solid #F1948A`, borderRadius: 10, padding: ".7rem .9rem", marginBottom: ".75rem", display: "flex", gap: ".6rem", alignItems: "flex-start" }}>
                <span style={{ fontSize: "1.1rem" }}>⚠️</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: ".83rem", color: C.red }}>Stok Menipis, segera restock!</div>
                  <div style={{ fontSize: ".78rem", color: C.red, marginTop: ".1rem" }}>{lowStock.map((s) => s.name).join(" · ")}</div>
                </div>
              </div>
            )}

            <div style={{ display: "grid", gap: ".55rem" }}>
              {stock.map((item) => {
                const isLow = (item.quantity || 0) <= (item.minQty || 0);
                const pct = Math.min(100, Math.round(((item.quantity || 0) / Math.max((item.minQty || 1) * 3, (item.quantity || 1))) * 100));
                return (
                  <div key={item.id} className="card" style={{ padding: ".85rem 1rem", border: `1px solid ${isLow ? "#F1948A" : C.borderLight}` }}>
                    <div style={{ display: "flex", alignItems: "center", gap: ".75rem" }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: ".5rem", flexWrap: "wrap" }}>
                          <span style={{ fontWeight: 600, fontSize: ".88rem", color: C.text }}>{item.name}</span>
                          {isLow && <span style={{ fontSize: ".62rem", background: C.redBg, color: C.red, borderRadius: 99, padding: "1px 7px" }}>⚠️ Menipis</span>}
                        </div>
                        <div style={{ display: "flex", gap: "1rem", marginTop: ".2rem", alignItems: "center" }}>
                          <span style={{ fontSize: ".85rem", fontWeight: 700, color: isLow ? C.red : C.green }}>{item.quantity || 0} {item.unit}</span>
                          <span style={{ fontSize: ".7rem", color: C.textLight }}>Min: {item.minQty || 0} {item.unit}</span>
                        </div>
                        <div style={{ marginTop: ".45rem", height: 5, background: "#E8D5B7", borderRadius: 99, overflow: "hidden" }}>
                          <div style={{ height: "100%", width: `${pct}%`, background: isLow ? C.red : C.green, borderRadius: 99, transition: "width .3s" }} />
                        </div>
                      </div>

                      {authUser.role === "owner" && (
                        <div style={{ display: "flex", gap: ".4rem" }}>
                          <button className="btn" onClick={() => openStockEdit(item)}
                            style={{ padding: ".38rem .65rem", background: C.blueBg, color: C.blue, borderRadius: 7, fontSize: ".75rem" }}>✏️ Edit</button>
                          <button className="btn" onClick={() => setConfirmDel({ type: "stock", id: item.id, name: item.name })}
                            style={{ padding: ".38rem .65rem", background: C.redBg, color: C.red, borderRadius: 7, fontSize: ".75rem" }}>🗑️</button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Mobile Cart */}
      {isMobile && showCart && (
        <div className="overlay" onClick={(e) => e.target === e.currentTarget && setShowCart(false)}>
          <div style={{ background: C.surface, borderRadius: 18, padding: "1.25rem", width: "100%", maxWidth: 400, maxHeight: "85vh", display: "flex", flexDirection: "column", overflow: "hidden" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: ".75rem" }}>
              <span style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: C.primary }}>🧾 Pesanan</span>
              <button className="btn" onClick={() => setShowCart(false)} style={{ background: "#F0E0C0", color: C.primaryMid, borderRadius: 99, width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem" }}>×</button>
            </div>
            <CartPanel asModal />
          </div>
        </div>
      )}

      {/* Modal Pembayaran */}
      {showPay && (
        <div className="overlay no-print" onClick={(e) => e.target === e.currentTarget && setShowPay(false)}>
          <div className="modal" style={{ maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.1rem", color: C.primary, marginBottom: "1rem" }}>💳 Pembayaran & Detail</div>

            <div style={{ marginBottom: "1rem" }}>
              <div style={{ fontSize: ".8rem", color: C.primaryMid, marginBottom: ".45rem", fontWeight: 600 }}>Tipe Pesanan</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: ".4rem", marginBottom: ".5rem" }}>
                {[["Dine-in", "🍽️"], ["Takeaway", "🛍️"], ["Online", "🛵"]].map(([type, icon]) => (
                  <button key={type} className="btn" onClick={() => { setOrderType(type); setOrderNote(""); }}
                    style={{ padding: ".55rem .2rem", border: `2px solid ${orderType === type ? C.accent : C.border}`, borderRadius: 9, background: orderType === type ? "#FFF3DC" : "white", color: orderType === type ? C.accent : C.primaryMid, fontSize: ".75rem", fontWeight: orderType === type ? 600 : 400, display: "flex", flexDirection: "column", alignItems: "center", gap: ".2rem" }}>
                    <span style={{ fontSize: "1.2rem" }}>{icon}</span> {type}
                  </button>
                ))}
              </div>
              
              <input className="inp" required
                placeholder={orderType === "Dine-in" ? "Nomor Meja (Contoh: 12)" : orderType === "Takeaway" ? "Nama Pelanggan (Contoh: Budi)" : "No. Pesanan / Nama Driver"} 
                value={orderNote} onChange={(e) => setOrderNote(e.target.value)} 
                style={{ border: (!orderNote && orderType !== "Dine-in") ? `1.5px solid ${C.red}` : `1.5px solid ${C.border}` }}
              />
              {orderType !== "Dine-in" && !orderNote && <div style={{ fontSize: ".65rem", color: C.red, marginTop: ".2rem" }}>*Keterangan ini wajib diisi</div>}
            </div>

            <div style={{ background: C.surfaceAlt, borderRadius: 10, padding: ".75rem", marginBottom: "1rem", fontSize: ".8rem" }}>
              {cart.map((c) => (
                <div key={c.id} style={{ display: "flex", justifyContent: "space-between", marginBottom: ".2rem", color: C.textMid }}>
                  <span>{c.icon} {c.name} ×{c.qty}</span>
                  <span style={{ fontWeight: 600 }}>{fmtRp(c.price * c.qty)}</span>
                </div>
              ))}
              <div style={{ borderTop: `1px dashed ${C.border}`, marginTop: ".5rem", paddingTop: ".5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: ".5rem" }}>
                  <span style={{ fontSize: ".8rem", color: C.primaryMid, fontWeight: 600 }}>Diskon (Rp)</span>
                  <input className="inp" type="number" placeholder="0" value={discount} onChange={(e) => setDiscount(e.target.value)} 
                    style={{ width: 100, padding: ".3rem .5rem", textAlign: "right" }} />
                </div>

                {discountAmt > 0 && (
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: ".78rem", color: C.red, marginBottom: ".2rem", fontWeight: 600 }}>
                    <span>Potongan Diskon</span><span>-{fmtRp(discountAmt)}</span>
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, marginTop: ".3rem" }}>
                  <span style={{ fontFamily: "'Playfair Display',serif" }}>Total Bayar</span>
                  <span style={{ color: C.accent, fontSize: "1rem" }}>{fmtRp(cartTotal)}</span>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <div style={{ fontSize: ".8rem", color: C.primaryMid, marginBottom: ".45rem", fontWeight: 600 }}>Metode Pembayaran</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: ".4rem" }}>
                {[["Tunai", "💵"], ["QRIS", "📱"], ["Kartu", "💳"]].map(([m, ic]) => (
                  <button key={m} className="btn" onClick={() => setPayMethod(m)}
                    style={{ padding: ".55rem", border: `2px solid ${payMethod === m ? C.accent : C.border}`, borderRadius: 9, background: payMethod === m ? "#FFF3DC" : "white", color: payMethod === m ? C.accent : C.primaryMid, fontSize: ".8rem", fontWeight: payMethod === m ? 600 : 400 }}>
                    {ic} {m}
                  </button>
                ))}
              </div>
            </div>

            {payMethod === "Tunai" && (
              <div style={{ marginBottom: "1rem" }}>
                <div style={{ fontSize: ".8rem", color: C.primaryMid, marginBottom: ".4rem", fontWeight: 600 }}>Uang Diterima</div>
                <input className="inp" type="number" placeholder="Masukkan jumlah uang" value={cashIn} onChange={(e) => setCashIn(e.target.value)} />
                {cashIn && Number(cashIn) >= cartTotal && (
                  <div style={{ marginTop: ".4rem", fontSize: ".85rem", color: C.green, fontWeight: 600 }}>
                    Kembalian: {fmtRp(Number(cashIn) - cartTotal)}
                  </div>
                )}
                <div style={{ display: "flex", gap: ".35rem", marginTop: ".5rem", flexWrap: "wrap" }}>
                  {[...new Set([cartTotal, 50000, 100000, 200000])].sort((a, b) => a - b).map((v) => (
                    <button key={v} className="btn" onClick={() => setCashIn(String(v))}
                      style={{ padding: ".28rem .55rem", background: "#F0E0C0", color: C.primaryMid, borderRadius: 7, fontSize: ".72rem" }}>
                      {v === cartTotal ? "Pas · " : ""}{fmtRp(v)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {payMethod !== "Tunai" && (
              <div style={{ background: C.blueBg, borderRadius: 9, padding: ".65rem", marginBottom: "1rem", fontSize: ".8rem", color: C.blue, textAlign: "center" }}>
                {payMethod === "QRIS" ? "📱 Tunjukkan QR Code kepada pelanggan" : "💳 Proses kartu di mesin EDC"}
              </div>
            )}

            <div style={{ display: "flex", gap: ".5rem" }}>
              <button className="btn" onClick={() => setShowPay(false)}
                style={{ flex: 1, padding: ".65rem", background: "#F0E0C0", color: C.primaryMid, borderRadius: 10 }}>Batal</button>
              <button className="btn" onClick={doPayment} disabled={!payOk}
                style={{ flex: 2, padding: ".65rem", background: payOk ? C.green : "#B0C4B0", color: "white", borderRadius: 10, fontFamily: "'Playfair Display',serif", fontSize: ".9rem", fontWeight: 700, cursor: payOk ? "pointer" : "not-allowed" }}>
                ✅ Proses Bayar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Modal + Print Area */}
      {receipt && (
        <>
          <div className="overlay no-print" onClick={(e) => e.target === e.currentTarget && setReceipt(null)}>
            <div className="modal" style={{ textAlign: "center" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: ".5rem" }}>🧾</div>
              <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.15rem", color: C.green, marginBottom: ".25rem" }}>Struk Transaksi</div>
              <div style={{ fontSize: ".75rem", color: C.textMuted, marginBottom: ".4rem" }}>{receipt.no} · {fmtDate(receipt.date)}</div>
              
              <div style={{ display: "inline-block", background: "#E8D5B7", color: C.primaryMid, padding: ".3rem .8rem", borderRadius: 99, fontSize: ".75rem", fontWeight: 600, marginBottom: "1rem" }}>
                {receipt.orderType === "Dine-in" ? "🍽️ Makan di Tempat" : receipt.orderType === "Takeaway" ? "🛍️ Bungkus" : "🛵 Online"} 
                {receipt.orderNote && ` • ${receipt.orderNote}`}
              </div>

              <div style={{ background: C.surfaceAlt, borderRadius: 10, padding: ".75rem", marginBottom: "1rem", textAlign: "left" }}>
                {receipt.items.map((c) => (
                  <div key={c.id} style={{ display: "flex", justifyContent: "space-between", fontSize: ".8rem", marginBottom: ".2rem", color: C.textMid }}>
                    <span>{c.icon} {c.name} ×{c.qty}</span>
                    <span>{fmtRp(c.price * c.qty)}</span>
                  </div>
                ))}
                <div style={{ borderTop: `1px dashed ${C.border}`, marginTop: ".5rem", paddingTop: ".5rem" }}>
                  {receipt.discount > 0 && (
                    <>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: ".78rem", color: C.textMid, marginBottom: ".2rem" }}>
                        <span>Subtotal</span><span>{fmtRp(receipt.subtotal)}</span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: ".78rem", color: C.red, marginBottom: ".2rem", fontWeight: 600 }}>
                        <span>Diskon</span><span>-{fmtRp(receipt.discount)}</span>
                      </div>
                    </>
                  )}

                  <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: ".88rem" }}>
                    <span>Total Bayar</span><span style={{ color: C.accent }}>{fmtRp(receipt.total)}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: ".78rem", color: C.textLight, marginTop: ".2rem" }}>
                    <span>Bayar ({receipt.method})</span><span>{fmtRp(receipt.cash)}</span>
                  </div>
                  {receipt.method === "Tunai" && (
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: ".82rem", color: C.green, fontWeight: 600 }}>
                      <span>Kembalian</span><span>{fmtRp(receipt.change)}</span>
                    </div>
                  )}
                </div>
              </div>

              <div style={{ fontSize: ".7rem", color: C.textMuted, marginBottom: "1rem", fontStyle: "italic", background: "#F0E0C0", padding: ".4rem", borderRadius: 8 }}>
                *Harga sudah termasuk Pajak Restoran (11%)
              </div>

              <div style={{ display: "flex", gap: ".5rem" }}>
                <button className="btn" onClick={() => setReceipt(null)}
                  style={{ flex: 1, padding: ".65rem", background: "#F0E0C0", color: C.primaryMid, borderRadius: 10, fontWeight: 600 }}>
                  Tutup
                </button>
                <button className="btn" onClick={handlePrintAndClose}
                  style={{ flex: 2, padding: ".65rem", background: C.accent, color: "white", borderRadius: 10, fontFamily: "'Playfair Display',serif", fontSize: ".9rem", fontWeight: 700 }}>
                  🖨️ Cetak
                </button>
              </div>
            </div>
          </div>

          <div className="print-only">
            <div style={{ textAlign: "center" }}>
              <h2 style={{ margin: 0, fontSize: "20px" }}>Joglo Kresna</h2>
              <p style={{ margin: 0, fontSize: "12px" }}>Jln. Kalisoro No. 7, Kab. Sleman</p>
            </div>
            <div className="garis-putus"></div>
            <p style={{ margin: 0 }}>
              Waktu: {fmtDate(receipt.date)}<br />
              No. Inv: {receipt.no}<br />
              Kasir: {authUser.username}<br/>
              <strong>Tipe: {receipt.orderType} {receipt.orderNote && `(${receipt.orderNote})`}</strong>
            </p>
            <div className="garis-putus"></div>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th style={{ textAlign: "left", paddingBottom: "5px" }}>Item</th>
                  <th style={{ textAlign: "right", paddingBottom: "5px" }}>Qty</th>
                  <th style={{ textAlign: "right", paddingBottom: "5px" }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {receipt.items.map((c) => (
                  <tr key={c.id}>
                    <td style={{ padding: "4px 0" }}>{c.name}</td>
                    <td style={{ textAlign: "right", padding: "4px 0" }}>{c.qty}</td>
                    <td style={{ textAlign: "right", padding: "4px 0" }}>{fmtRp(c.price * c.qty)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="garis-putus"></div>
            
            {receipt.discount > 0 && (
              <>
                <div className="print-flex" style={{ fontSize: "14px" }}>
                  <span>Subtotal:</span>
                  <span>{fmtRp(receipt.subtotal)}</span>
                </div>
                <div className="print-flex" style={{ fontSize: "14px" }}>
                  <span>Diskon:</span>
                  <span>-{fmtRp(receipt.discount)}</span>
                </div>
                <div className="garis-putus"></div>
              </>
            )}

            <div className="print-flex" style={{ fontWeight: "bold", fontSize: "16px" }}>
              <span>TOTAL BAYAR:</span>
              <span>{fmtRp(receipt.total)}</span>
            </div>
            <div className="garis-putus"></div>
            <div className="print-flex">
              <span>{receipt.method}:</span>
              <span>{fmtRp(receipt.cash)}</span>
            </div>
            {receipt.method === "Tunai" && (
              <div className="print-flex">
                <span>Kembalian:</span>
                <span>{fmtRp(receipt.change)}</span>
              </div>
            )}
            <p style={{ textAlign: "center", marginTop: "15px" }}>
              *Harga sudah termasuk Pajak (11%)<br />
              <strong>Wi-Fi: Joglo Kresna | Pass: JogloKresna052026</strong><br />
              Terima Kasih!
            </p>
          </div>
        </>
      )}

      {/* Modal Edit Transaksi */}
      {txnEditModal === "edit" && txnForm.id && (
        <div className="overlay no-print" onClick={(e) => e.target === e.currentTarget && setTxnEditModal(null)}>
          <div className="modal" style={{ maxWidth: 460, maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.05rem", color: C.primary, marginBottom: ".2rem" }}>✏️ Edit Transaksi</div>
            <div style={{ fontSize: ".72rem", color: C.textMuted, marginBottom: "1rem" }}>{txnForm.no} · {fmtDate(txnForm.date)} · Kasir: {txnForm.cashier}</div>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: ".5rem", marginBottom: "1rem" }}>
              <div>
                <label style={{ fontSize: ".72rem", color: C.primaryMid, fontWeight: 600 }}>Tipe Pesanan</label>
                <select className="inp" value={txnForm.orderType || "Dine-in"} onChange={(e) => setTxnForm(p => ({ ...p, orderType: e.target.value }))} style={{ padding: ".4rem" }}>
                  <option value="Dine-in">Dine-in</option>
                  <option value="Takeaway">Takeaway</option>
                  <option value="Online">Online</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: ".72rem", color: C.primaryMid, fontWeight: 600 }}>Keterangan / Meja</label>
                <input className="inp" value={txnForm.orderNote || ""} onChange={(e) => setTxnForm(p => ({ ...p, orderNote: e.target.value }))} style={{ padding: ".4rem" }} />
              </div>
            </div>

            <div style={{ fontSize: ".78rem", color: C.primaryMid, fontWeight: 600, marginBottom: ".4rem" }}>Rincian Item</div>
            <div style={{ background: C.surfaceAlt, borderRadius: 10, padding: ".6rem", marginBottom: "1rem", display: "flex", flexDirection: "column", gap: ".35rem" }}>
              {txnForm.items && txnForm.items.length > 0 ? txnForm.items.map((item, idx) => (
                <div key={idx} style={{ display: "flex", alignItems: "center", gap: ".5rem" }}>
                  <span style={{ fontSize: "1.1rem" }}>{item.icon || "🍽️"}</span>
                  <div style={{ flex: 1, fontSize: ".8rem", color: C.text }}>{item.name}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: ".3rem" }}>
                    <button className="btn" onClick={() => txnItemDec(idx)}
                      style={{ width: 22, height: 22, borderRadius: "50%", border: `1.5px solid ${C.red}`, background: "white", color: C.red, fontSize: "1rem", display: "flex", alignItems: "center", justifyContent: "center" }}>−</button>
                    <span style={{ fontSize: ".85rem", fontWeight: 700, minWidth: 18, textAlign: "center" }}>{item.qty}</span>
                    <button className="btn" onClick={() => txnItemInc(idx)}
                      style={{ width: 22, height: 22, borderRadius: "50%", background: C.accent, border: "none", color: "white", fontSize: "1rem", display: "flex", alignItems: "center", justifyContent: "center" }}>+</button>
                  </div>
                  <div style={{ fontSize: ".75rem", color: C.accent, fontWeight: 600, minWidth: 70, textAlign: "right" }}>{fmtRp(item.price * item.qty)}</div>
                </div>
              )) : (
                <div style={{ fontSize: ".8rem", color: C.textMuted, textAlign: "center", padding: ".5rem" }}>Semua item dihapus</div>
              )}
              
              <div style={{ borderTop: `1px dashed ${C.border}`, marginTop: ".25rem", paddingTop: ".4rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: ".4rem" }}>
                  <span style={{ fontSize: ".75rem", fontWeight: 600, color: C.primaryMid }}>Diskon Tambahan (Rp)</span>
                  <input className="inp" type="number" value={txnForm.discount || ""} onChange={(e) => setTxnForm(p => ({ ...p, discount: e.target.value }))} style={{ padding: ".3rem", width: 90, textAlign: "right" }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: ".85rem" }}>
                  <span>Total Baru</span>
                  <span style={{ color: C.accent }}>{fmtRp(txnFormTotal)}</span>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <div style={{ fontSize: ".78rem", color: C.primaryMid, fontWeight: 600, marginBottom: ".4rem" }}>Metode Pembayaran</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: ".4rem" }}>
                {[["Tunai", "💵"], ["QRIS", "📱"], ["Kartu", "💳"]].map(([m, ic]) => (
                  <button key={m} className="btn" onClick={() => setTxnForm(p => ({ ...p, method: m }))}
                    style={{ padding: ".5rem", border: `2px solid ${txnForm.method === m ? C.accent : C.border}`, borderRadius: 9, background: txnForm.method === m ? "#FFF3DC" : "white", color: txnForm.method === m ? C.accent : C.primaryMid, fontSize: ".78rem", fontWeight: txnForm.method === m ? 600 : 400 }}>
                    {ic} {m}
                  </button>
                ))}
              </div>
            </div>

            {txnForm.method === "Tunai" && (
              <div style={{ marginBottom: "1rem" }}>
                <div style={{ fontSize: ".78rem", color: C.primaryMid, fontWeight: 600, marginBottom: ".35rem" }}>Uang Diterima</div>
                <input className="inp" type="number" value={txnForm.cash || ""} onChange={(e) => setTxnForm(p => ({ ...p, cash: e.target.value }))} />
                {txnFormChange >= 0 && Number(txnForm.cash) > 0 && (
                  <div style={{ marginTop: ".35rem", fontSize: ".83rem", color: txnFormChange >= 0 ? C.green : C.red, fontWeight: 600 }}>
                    Kembalian: {fmtRp(txnFormChange)}
                  </div>
                )}
              </div>
            )}

            <div style={{ display: "flex", gap: ".5rem", marginTop: ".25rem" }}>
              <button className="btn" onClick={() => setTxnEditModal(null)} style={{ flex: 1, padding: ".6rem", background: "#F0E0C0", color: C.primaryMid, borderRadius: 10 }}>Batal</button>
              <button className="btn" onClick={saveTxnEdit} disabled={txnForm.items && txnForm.items.length === 0}
                style={{ flex: 2, padding: ".6rem", background: txnForm.items && txnForm.items.length > 0 ? C.accent : "#ccc", color: "white", borderRadius: 10, fontFamily: "'Playfair Display',serif", fontSize: ".88rem", fontWeight: 700, cursor: txnForm.items && txnForm.items.length > 0 ? "pointer" : "not-allowed" }}>
                ✅ Simpan Perubahan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Konfirmasi Hapus Transaksi Individual */}
      {confirmDelTxn && (
        <div className="overlay no-print" onClick={(e) => e.target === e.currentTarget && setConfirmDelTxn(null)}>
          <div className="modal" style={{ maxWidth: 360, textAlign: "center" }}>
            <div style={{ fontSize: "2rem", marginBottom: ".5rem" }}>🗑️</div>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: C.primary, marginBottom: ".5rem" }}>Hapus transaksi ini?</div>
            <div style={{ fontSize: ".85rem", color: C.textMid, marginBottom: "1.25rem" }}>
              <strong>{confirmDelTxn.no}</strong> akan dihapus permanen dan stok akan dikembalikan secara otomatis.
            </div>
            <div style={{ display: "flex", gap: ".5rem" }}>
              <button className="btn" onClick={() => setConfirmDelTxn(null)} style={{ flex: 1, padding: ".6rem", background: "#F0E0C0", color: C.primaryMid, borderRadius: 10 }}>Batal</button>
              <button className="btn" onClick={doDeleteTxn}
                style={{ flex: 1, padding: ".6rem", background: C.red, color: "white", borderRadius: 10, fontFamily: "'Playfair Display',serif", fontWeight: 700 }}>Hapus & Kembalikan Stok</button>
            </div>
          </div>
        </div>
      )}

      {/* Menu Edit Modal DENGAN AUTO-SYNC RESEP STOK */}
      {menuModal && authUser.role === "owner" && (
        <div className="overlay no-print" onClick={(e) => e.target === e.currentTarget && setMenuModal(null)}>
          <div className="modal" style={{ maxWidth: 460, maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.05rem", color: C.primary, marginBottom: "1rem" }}>
              {menuModal === "new" ? "+ Tambah Menu Baru" : "✏️ Edit Menu & Resep Stok"}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: ".65rem" }}>
              <div>
                <label style={{ fontSize: ".78rem", color: C.primaryMid, fontWeight: 600, display: "block", marginBottom: ".3rem" }}>Nama Menu *</label>
                <input className="inp" placeholder="Contoh: Kopi Susu Aren" value={menuForm.name || ""} onChange={(e) => setMenuForm((p) => ({ ...p, name: e.target.value }))} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: ".5rem" }}>
                <div>
                  <label style={{ fontSize: ".78rem", color: C.primaryMid, fontWeight: 600, display: "block", marginBottom: ".3rem" }}>Kategori</label>
                  <input className="inp" placeholder="Coffee / Non Coffee / Snack / Food" value={menuForm.category || ""} onChange={(e) => setMenuForm((p) => ({ ...p, category: e.target.value }))} />
                </div>
                <div>
                  <label style={{ fontSize: ".78rem", color: C.primaryMid, fontWeight: 600, display: "block", marginBottom: ".3rem" }}>Ikon Emoji</label>
                  <input className="inp" placeholder="🍽️" value={menuForm.icon || ""} onChange={(e) => setMenuForm((p) => ({ ...p, icon: e.target.value }))} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: ".78rem", color: C.primaryMid, fontWeight: 600, display: "block", marginBottom: ".3rem" }}>Harga (Rp) *</label>
                <input className="inp" type="number" placeholder="25000" value={menuForm.price || ""} onChange={(e) => setMenuForm((p) => ({ ...p, price: e.target.value }))} />
              </div>

              {/* SECTION AUTO-SYNC BAHAN STOK */}
              <div style={{ background: C.surfaceAlt, borderRadius: 10, padding: ".75rem", border: `1px solid ${C.borderLight}`, marginTop: ".25rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: ".5rem" }}>
                  <span style={{ fontSize: ".78rem", color: C.primaryMid, fontWeight: 600 }}>🔗 Potong Stok Otomatis (Per Porsi)</span>
                  <button type="button" className="btn" onClick={addMenuIngredient}
                    style={{ padding: ".25rem .6rem", background: C.greenBg, color: C.green, borderRadius: 6, fontSize: ".72rem", fontWeight: 700 }}>
                    + Bahan
                  </button>
                </div>

                {(!menuForm.ingredients || menuForm.ingredients.length === 0) ? (
                  <div style={{ fontSize: ".72rem", color: C.textMuted, fontStyle: "italic" }}>
                    Belum ada bahan stok terhubung. Klik "+ Bahan" agar stok berkurang otomatis saat menu ini terjual.
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: ".4rem" }}>
                    {menuForm.ingredients.map((ing, idx) => {
                      const selectedStock = stock.find((s) => s.id === ing.stockId);
                      return (
                        <div key={idx} style={{ display: "flex", gap: ".35rem", alignItems: "center" }}>
                          <select className="inp" value={ing.stockId} onChange={(e) => updateMenuIngredient(idx, "stockId", e.target.value)}
                            style={{ flex: 2, padding: ".38rem .5rem", fontSize: ".78rem" }}>
                            <option value="">-- Pilih Bahan --</option>
                            {stock.map((s) => (
                              <option key={s.id} value={s.id}>{s.name} ({s.unit})</option>
                            ))}
                          </select>
                          <input className="inp" type="number" step="any" placeholder="Takaran" value={ing.qty}
                            onChange={(e) => updateMenuIngredient(idx, "qty", e.target.value)}
                            style={{ width: 78, padding: ".38rem .45rem", fontSize: ".78rem", textAlign: "right" }} />
                          <span style={{ fontSize: ".7rem", color: C.textLight, minWidth: 32 }}>
                            {selectedStock ? selectedStock.unit : ""}
                          </span>
                          <button type="button" className="btn" onClick={() => removeMenuIngredient(idx)}
                            style={{ background: C.redBg, color: C.red, borderRadius: 6, width: 24, height: 24, fontSize: ".85rem", fontWeight: 700 }}>
                            ×
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: "flex", gap: ".5rem", marginTop: "1.25rem" }}>
              <button className="btn" onClick={() => setMenuModal(null)} style={{ flex: 1, padding: ".6rem", background: "#F0E0C0", color: C.primaryMid, borderRadius: 10 }}>Batal</button>
              <button className="btn" onClick={saveMenu} style={{ flex: 2, padding: ".6rem", background: C.accent, color: "white", borderRadius: 10, fontFamily: "'Playfair Display',serif", fontSize: ".88rem", fontWeight: 700 }}>
                {menuModal === "new" ? "+ Tambahkan" : "✅ Simpan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stock Edit Modal */}
      {stockModal && authUser.role === "owner" && (
        <div className="overlay no-print" onClick={(e) => e.target === e.currentTarget && setStockModal(null)}>
          <div className="modal">
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.05rem", color: C.primary, marginBottom: "1rem" }}>
              {stockModal === "new" ? "+ Tambah Bahan Baru" : "✏️ Edit Stok"}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: ".6rem" }}>
              <div>
                <label style={{ fontSize: ".78rem", color: C.primaryMid, fontWeight: 600, display: "block", marginBottom: ".3rem" }}>Nama Bahan *</label>
                <input className="inp" placeholder="Beras, Susu UHT, dll." value={stockForm.name || ""} onChange={(e) => setStockForm((p) => ({ ...p, name: e.target.value }))} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: ".5rem" }}>
                <div>
                  <label style={{ fontSize: ".78rem", color: C.primaryMid, fontWeight: 600, display: "block", marginBottom: ".3rem" }}>Satuan</label>
                  <input className="inp" placeholder="kg / liter / pcs" value={stockForm.unit || ""} onChange={(e) => setStockForm((p) => ({ ...p, unit: e.target.value }))} />
                </div>
                <div>
                  <label style={{ fontSize: ".78rem", color: C.primaryMid, fontWeight: 600, display: "block", marginBottom: ".3rem" }}>Jumlah Stok</label>
                  <input className="inp" type="number" step="any" placeholder="50" value={stockForm.quantity || ""} onChange={(e) => setStockForm((p) => ({ ...p, quantity: e.target.value }))} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: ".78rem", color: C.primaryMid, fontWeight: 600, display: "block", marginBottom: ".3rem" }}>Stok Minimum (batas alert)</label>
                <input className="inp" type="number" step="any" placeholder="10" value={stockForm.minQty || ""} onChange={(e) => setStockForm((p) => ({ ...p, minQty: e.target.value }))} />
              </div>
            </div>
            <div style={{ display: "flex", gap: ".5rem", marginTop: "1.25rem" }}>
              <button className="btn" onClick={() => setStockModal(null)} style={{ flex: 1, padding: ".6rem", background: "#F0E0C0", color: C.primaryMid, borderRadius: 10 }}>Batal</button>
              <button className="btn" onClick={saveStock} style={{ flex: 2, padding: ".6rem", background: C.accent, color: "white", borderRadius: 10, fontFamily: "'Playfair Display',serif", fontSize: ".88rem", fontWeight: 700 }}>
                {stockModal === "new" ? "+ Tambahkan" : "✅ Simpan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Menu/Stok */}
      {confirmDel && (
        <div className="overlay no-print" onClick={(e) => e.target === e.currentTarget && setConfirmDel(null)}>
          <div className="modal" style={{ maxWidth: 360, textAlign: "center" }}>
            <div style={{ fontSize: "2rem", marginBottom: ".5rem" }}>🗑️</div>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color: C.primary, marginBottom: ".5rem" }}>Hapus data ini?</div>
            <div style={{ fontSize: ".85rem", color: C.textMid, marginBottom: "1.25rem" }}>
              <strong>{confirmDel.name}</strong> akan dihapus permanen.
            </div>
            <div style={{ display: "flex", gap: ".5rem" }}>
              <button className="btn" onClick={() => setConfirmDel(null)} style={{ flex: 1, padding: ".6rem", background: "#F0E0C0", color: C.primaryMid, borderRadius: 10 }}>Batal</button>
              <button className="btn" onClick={() => handleDelete(confirmDel.type, confirmDel.id)}
                style={{ flex: 1, padding: ".6rem", background: C.red, color: "white", borderRadius: 10, fontFamily: "'Playfair Display',serif", fontWeight: 700 }}>Hapus</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL RIWAYAT KHUSUS KASIR */}
      {showHistory && (
        <div className="overlay no-print" onClick={(e) => e.target === e.currentTarget && setShowHistory(false)}>
          <div className="modal" style={{ maxWidth: 450, maxHeight: "85vh", display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <span style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.05rem", color: C.primary }}>🕒 Riwayat Transaksi Hari Ini</span>
              <button className="btn" onClick={() => setShowHistory(false)} style={{ background: "#F0E0C0", color: C.primaryMid, borderRadius: 99, width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem" }}>×</button>
            </div>
            <div style={{ overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: ".5rem", paddingRight: ".2rem" }}>
              {txns.slice(0, 20).map(tx => (
                <div key={tx.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: ".6rem .75rem", background: C.surfaceAlt, borderRadius: 9, border: `1px solid ${C.borderLight}` }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: ".4rem" }}>
                      <span style={{ fontWeight: 600, fontSize: ".85rem", color: C.text }}>{tx.no}</span>
                      <span style={{ fontSize: ".6rem", background: "#E8D5B7", color: C.primaryMid, padding: "1px 6px", borderRadius: 4 }}>{tx.orderType || "Dine-in"}</span>
                    </div>
                    <div style={{ fontSize: ".7rem", color: C.textLight, marginTop: ".1rem" }}>
                      {fmtDate(tx.date)} {tx.orderNote && `• ${tx.orderNote}`}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: ".75rem" }}>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontWeight: 700, fontSize: ".85rem", color: C.accent }}>{fmtRp(tx.total)}</div>
                      <div style={{ fontSize: ".65rem", color: C.primaryMid }}>Kasir: {tx.cashier}</div>
                    </div>
                    <button className="btn" onClick={() => setReceipt(tx)} style={{ padding: ".35rem .6rem", background: C.greenBg, color: C.green, borderRadius: 7, fontSize: ".75rem", fontWeight: 600 }}>
                      🖨️ Cetak
                    </button>
                  </div>
                </div>
              ))}
              {txns.length === 0 && <div style={{ textAlign: "center", color: C.textMuted, padding: "1rem", fontSize: ".85rem" }}>Belum ada transaksi.</div>}
            </div>
          </div>
        </div>
      )}

    </div>
  );
  {showQrModal && (
  <div className="overlay no-print" onClick={(e) => e.target === e.currentTarget && setShowQrModal(false)}>
    <div className="modal" style={{ maxWidth: 460, maxHeight: "85vh", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
        <span style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.05rem", color: C.primary }}>🔔 Antrean Pesanan QR ({qrOrders.length})</span>
        <button className="btn" onClick={() => setShowQrModal(false)} style={{ background: "#F0E0C0", color: C.primaryMid, borderRadius: 99, width: 28, height: 28, fontSize: "1rem" }}>×</button>
      </div>
      <div style={{ overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: ".65rem" }}>
        {qrOrders.length === 0 ? (
          <div style={{ textAlign: "center", color: C.textMuted, padding: "1.5rem", fontSize: ".85rem" }}>Belum ada pesanan masuk dari QR meja.</div>
        ) : qrOrders.map((qr) => (
          <div key={qr.id} style={{ background: C.surfaceAlt, borderRadius: 12, padding: ".85rem", border: `1.5px solid ${C.accent}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: ".4rem" }}>
              <span style={{ fontWeight: 700, fontSize: ".9rem", color: C.primary }}>
                {qr.orderType === "Dine-in" ? `🍽️ Meja ${qr.tableNo}` : `🛍️ ${qr.tableNo}`} · {qr.orderCode}
              </span>
              <span style={{ fontSize: ".7rem", color: C.textLight }}>{fmtDate(qr.createdAt)}</span>
            </div>
            {qr.note && (
              <div style={{ fontSize: ".75rem", color: C.red, fontWeight: 600, marginBottom: ".4rem" }}>Catatan: {qr.note}</div>
            )}
            <div style={{ fontSize: ".8rem", color: C.textMid, marginBottom: ".6rem" }}>
              {(qr.items || []).map((it, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>{it.name} ×{it.qty}</span>
                  <span>{fmtRp(it.price * it.qty)}</span>
                </div>
              ))}
              <div style={{ borderTop: `1px dashed ${C.border}`, marginTop: ".35rem", paddingTop: ".35rem", fontWeight: 700, display: "flex", justifyContent: "space-between", color: C.accent }}>
                <span>Total</span><span>{fmtRp(qr.total)}</span>
              </div>
            </div>
            <div style={{ display: "flex", gap: ".45rem" }}>
              <button className="btn" onClick={() => rejectQrOrder(qr)} style={{ flex: 1, padding: ".5rem", background: C.redBg, color: C.red, borderRadius: 8, fontSize: ".78rem", fontWeight: 600 }}>
                🗑️ Tolak
              </button>
              <button className="btn" onClick={() => loadQrOrderToCart(qr)} style={{ flex: 2, padding: ".5rem", background: C.green, color: "white", borderRadius: 8, fontSize: ".82rem", fontWeight: 700 }}>
                ✅ Muat ke Kasir
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
)}
}