import { useState, useEffect } from "react";
import { collection, onSnapshot, addDoc, doc } from "firebase/firestore";
import { db } from "./firebase";

const fmtRp = (n) => `Rp ${new Intl.NumberFormat("id-ID").format(Math.round(n || 0))}`;

const MENU_DETAILS = {
  "Americano": { desc: "Espresso pekat berpadu air, bersih dan tegas. Hot/ice.", img: "/menu/americano.jpg" },
  "Manual Brew": { desc: "Diseduh manual, menonjolkan karakter asli kopi. Hot/ice.", img: "/menu/manual-brew.jpg" },
  "Mont Blanc": { desc: "Kopi dengan krim lembut di atasnya, manis dan creamy.", fav: true, img: "/menu/mont-blanc.jpg" },
  "Kopi Susu Aren": { desc: "Manis gula aren yang legit dan wangi karamel alami.", img: "/menu/kopi-susu-aren.jpg" },
  "Kopi Susu Butterscotch": { desc: "Manis gurih butterscotch beraroma mentega karamel.", fav: true, img: "/menu/kopi-susu-butterscotch.jpg" },
  "Kopi Susu Salted Caramel": { desc: "Kopi, susu, dan karamel asin: manis di depan, gurih di akhir.", img: "/menu/kopi-susu-salted-caramel.jpg" },
  "Kopi Susu Rhum": { desc: "Rasa rhum yang hangat dan khas. Tanpa alkohol.", fav: true, img: "/menu/kopi-susu-rhum.jpg" },
  "Kopi Susu Coconut": { desc: "Sentuhan kelapa yang gurih dan tropis.", img: "/menu/kopi-susu-coconut.jpg" },
  "Kopi Susu Almond": { desc: "Aroma almond yang lembut dan nutty.", img: "/menu/kopi-susu-almond.jpg" },
  "Kopi Susu Tiramisu": { desc: "Cita rasa dessert tiramisu: manis, creamy, sedikit pahit kopi.", img: "/menu/kopi-susu-tiramisu.jpg" },
  "Kopi Susu Avocado": { desc: "Rasa alpukat yang creamy, seperti dessert dalam segelas kopi.", img: "/menu/kopi-susu-avocado.jpg" },
  "Kopi Susu Irish Cream": { desc: "Rasa irish cream yang lembut dan mewah. Tanpa alkohol.", img: "/menu/kopi-susu-irish-cream.jpg" },
  "Kopi Susu Pisang": { desc: "Manis pisang yang harum, perpaduan tak terduga.", img: "/menu/kopi-susu-pisang.jpg" },
  "Matcha": { desc: "Matcha lembut, creamy, sedikit earthy. Hot/ice.", fav: true, img: "/menu/matcha.jpg" },
  "Tea (Iced/Hot)": { desc: "Teh seduh harum yang menyegarkan. Hot/ice.", img: "/menu/tea.jpg" },
  "Roti Panggang Kresna": { desc: "Roti dengan balutan telur bercitarasa asin dan gurih.", img: "/menu/roti-panggang.jpg" },
  "Kresna Garlic Toast": { desc: "Roti panggang bawang putih yang harum, dengan kentang goreng.", fav: true, img: "/menu/garlic-toast.jpg" },
  "Pisang Goreng Kresna": { desc: "Renyah di luar, lembut manis di dalam. Pilih keju, cokelat, atau keju cokelat.", fav: true, img: "/menu/pisang-goreng.jpg" },
  "Mix Platter": { desc: "Kentang goreng, sosis, dan nugget renyah.", fav: true, img: "/menu/mix-platter.jpg" },
  "Singkong Goreng": { desc: "Empuk di dalam, garing di luar.", img: "/menu/singkong-goreng.jpg" },
  "Bakwan Goreng": { desc: "Gorengan sayur renyah dan gurih. Isi 3.", img: "/menu/bakwan-goreng.jpg" },
  "Tempe Mendoan": { desc: "Tempe tipis berbumbu, lembut dan gurih. Isi 3.", img: "/menu/tempe-mendoan.jpg" },
  "Nasi Goreng Kresna": { desc: "Nasi goreng berbumbu spesial dengan telur dan sayuran.", img: "/menu/nasi-goreng.jpg" },
  "Magelangan Kresna": { desc: "Nasi dan mie digoreng bersama bumbu spesial, telur, dan sayuran.", img: "/menu/magelangan.jpg" },
  "Mie Nyemek Kresna": { desc: "Mie nyemek berbumbu spesial dengan telur dan sayuran.", fav: true, img: "/menu/mie-nyemek.jpg" },
  "Mie Goreng Kresna": { desc: "Mie goreng berbumbu spesial dengan telur dan sayuran.", img: "/menu/mie-goreng.jpg" },
  "Lontong Sayur Kresna": { desc: "Lontong kuah sayur spesial dengan telur dan sayuran.", fav: true, img: "/menu/lontong-sayur-kresna.jpg" },
  "Lontong Sayur": { desc: "Lontong kuah sayur spesial dengan sayuran, tanpa telur.", img: "/menu/lontong-sayur.jpg" },
  "Lontong Sayur Rendang": { desc: "Lontong kuah sayur spesial dengan sayuran dan rendang sapi.", img: "/menu/lontong-sayur-rendang.jpg" }
};

const MENU_VARIANTS = {
  "Americano": ["Ice", "Hot"],
  "Manual Brew": ["Ice", "Hot"],
  "Matcha": ["Ice", "Hot"],
  "Tea (Iced/Hot)": ["Ice", "Hot"],
  "Pisang Goreng Kresna": ["Keju Cokelat", "Keju", "Cokelat"]
};

const C = {
  bg: "#F7EDD8",
  surface: "#FFFDF5",
  surfaceAlt: "#FFF8EC",
  border: "#E0C89A",
  borderLight: "#EDD9AC",
  primary: "#4A2000",
  primaryMid: "#5C2E00",
  accent: "#C8860A",
  accentLight: "#FFD98A",
  text: "#2C1810",
  textMid: "#5C3A1E",
  textLight: "#8A6542",
  green: "#2E6F40",
  greenBg: "#EAF5EE",
  red: "#C0392B",
  redBg: "#FDEDEC"
};

function MenuThumb({ item, meta }) {
  const [imgErr, setImgErr] = useState(false);
  if (meta.img && !imgErr) {
    return (
      <img
        src={meta.img}
        alt={item.name}
        onError={() => setImgErr(true)}
        style={{ width: 64, height: 64, borderRadius: 12, objectFit: "cover", flexShrink: 0, border: `1px solid ${C.borderLight}` }}
      />
    );
  }
  return (
    <div style={{ fontSize: "2.1rem", width: 58, height: 58, borderRadius: 12, background: C.surfaceAlt, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, border: `1px solid ${C.borderLight}` }}>
      {item.icon || "🍽️"}
    </div>
  );
}

export default function CustomerMenu() {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [catFilter, setCatFilter] = useState("Semua");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [showOrderCard, setShowOrderCard] = useState(false);

  const [variantModal, setVariantModal] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState("");

  const [tableNo, setTableNo] = useState("");
  const [orderType, setOrderType] = useState("Dine-in");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [activeOrderId, setActiveOrderId] = useState(() => localStorage.getItem("jg_qr_order_id") || "");
  const [liveOrder, setLiveOrder] = useState(null);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "menu"), (snapshot) => {
      const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      data.sort((a, b) => (a.id || "").localeCompare(b.id || ""));
      setMenu(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!activeOrderId) {
      setLiveOrder(null);
      return;
    }
    const unsubOrder = onSnapshot(doc(db, "qr_orders", activeOrderId), (snap) => {
      if (!snap.exists()) {
        localStorage.removeItem("jg_qr_order_id");
        setActiveOrderId("");
        setLiveOrder(null);
        return;
      }

      const data = snap.data();
      const refTime = new Date(data.paidAt || data.createdAt || 0).getTime();
      const ageMinutes = (Date.now() - refTime) / 60000;
      const isDifferentDay = new Date(refTime).toDateString() !== new Date().toDateString();

      const isExpired =
        isDifferentDay ||
        ((data.status === "paid" || data.status === "cancelled") && ageMinutes > 20) ||
        (data.status === "pending" && ageMinutes > 120);

      if (isExpired) {
        localStorage.removeItem("jg_qr_order_id");
        setActiveOrderId("");
        setLiveOrder(null);
      } else {
        setLiveOrder({ id: snap.id, ...data });
      }
    });
    return () => unsubOrder();
  }, [activeOrderId]);

  const handleSelectMenu = (item) => {
    const variants = MENU_VARIANTS[item.name];
    if (variants && variants.length > 0) {
      setVariantModal(item);
      setSelectedVariant(variants[0]);
      return;
    }
    addToCart(item, "");
  };

  const addToCart = (item, variant = "") => {
    if (liveOrder && (liveOrder.status === "paid" || liveOrder.status === "cancelled")) {
      startNewOrder();
    }
    const cartKey = variant ? `${item.id}__${variant}` : item.id;
    const displayName = variant ? `${item.name} (${variant})` : item.name;
    setCart((prev) => {
      const found = prev.find((c) => c.cartKey === cartKey);
      return found
        ? prev.map((c) => (c.cartKey === cartKey ? { ...c, qty: c.qty + 1 } : c))
        : [...prev, { cartKey, id: item.id, name: displayName, price: item.price, icon: item.icon || "🍽️", qty: 1 }];
    });
  };

  const incCartKey = (cartKey) => {
    setCart((prev) => prev.map((c) => (c.cartKey === cartKey ? { ...c, qty: c.qty + 1 } : c)));
  };

  const decCartKey = (cartKey) => {
    setCart((prev) => {
      const found = prev.find((c) => c.cartKey === cartKey);
      return found?.qty === 1
        ? prev.filter((c) => c.cartKey !== cartKey)
        : prev.map((c) => (c.cartKey === cartKey ? { ...c, qty: c.qty - 1 } : c));
    });
  };

  const submitLiveOrder = async () => {
    if (!cart.length || !tableNo.trim() || submitting) return;
    setSubmitting(true);
    try {
      const orderCode = `QR-${Math.floor(100 + Math.random() * 900)}`;
      const payload = {
        orderCode,
        orderType,
        tableNo: tableNo.trim(),
        note: note.trim(),
        items: cart,
        total: totalEst,
        status: "pending",
        createdAt: new Date().toISOString()
      };
      const docRef = await addDoc(collection(db, "qr_orders"), payload);
      localStorage.setItem("jg_qr_order_id", docRef.id);
      setActiveOrderId(docRef.id);
      setCart([]);
      setNote("");
      setShowOrderCard(false);
    } catch (e) {
      console.error(e);
      alert("Gagal mengirim pesanan ke kasir. Pastikan koneksi internet aktif.");
    } finally {
      setSubmitting(false);
    }
  };

  const startNewOrder = () => {
    localStorage.removeItem("jg_qr_order_id");
    setActiveOrderId("");
    setLiveOrder(null);
  };

  const categories = ["Semua", "Coffee", "Non Coffee", "Snack", "Food"];
  const extraCats = [...new Set(menu.map((m) => m.category).filter((c) => c && !categories.includes(c)))];
  const allCategories = [...categories, ...extraCats];

  const filteredMenu = menu.filter((m) => {
    const matchCat = catFilter === "Semua" || m.category === catFilter;
    const matchSearch = (m.name || "").toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const totalQty = cart.reduce((s, c) => s + c.qty, 0);
  const totalEst = cart.reduce((s, c) => s + c.price * c.qty, 0);

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "'Source Serif 4', Georgia, serif", color: C.text, paddingBottom: totalQty > 0 ? 96 : 32 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Source+Serif+4:wght@400;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .no-scroll::-webkit-scrollbar { display: none; }
        .no-scroll { -ms-overflow-style: none; scrollbar-width: none; }
        input { color: #2C1810 !important; }
        input::placeholder { color: #9E7B56; opacity: 1; }
      `}</style>

      {/* Header */}
      <header style={{ background: C.primary, color: C.surface, padding: "1.2rem 1rem 1rem", textAlign: "center", borderBottom: `3px solid ${C.accent}` }}>
        <div style={{ fontSize: "1.75rem", marginBottom: ".15rem" }}>🏛️</div>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.45rem", color: C.accentLight, letterSpacing: ".03em" }}>
          Joglo Kresna
        </h1>
        <p style={{ fontSize: ".75rem", color: "#D9B99B", marginTop: ".15rem" }}>
          Jln. Kalisoro No. 7, Sleman • Self-Order Menu
        </p>
      </header>

      {/* Banner Status Live Order jika pelanggan baru saja kirim pesanan */}
      {liveOrder && (
        <div style={{ maxWidth: 520, margin: ".85rem auto 0", padding: "0 1rem" }}>
          <div style={{
            background: liveOrder.status === "paid" ? C.greenBg : liveOrder.status === "cancelled" ? C.redBg : "#FFF5D6",
            border: `2px solid ${liveOrder.status === "paid" ? C.green : liveOrder.status === "cancelled" ? C.red : C.accent}`,
            borderRadius: 14,
            padding: "1rem",
            boxShadow: "0 4px 14px rgba(74,32,0,.1)"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: ".4rem" }}>
              <span style={{ fontWeight: 700, fontSize: ".9rem", color: C.primary }}>
                Kode Antrean: {liveOrder.orderCode}
              </span>
              <span style={{
                fontSize: ".7rem",
                fontWeight: 700,
                padding: ".2rem .6rem",
                borderRadius: 99,
                background: liveOrder.status === "paid" ? C.green : liveOrder.status === "cancelled" ? C.red : C.accent,
                color: "white"
              }}>
                {liveOrder.status === "paid" ? "SUDAH DIBAYAR" : liveOrder.status === "cancelled" ? "DIBATALKAN" : "MENUNGGU KASIR"}
              </span>
            </div>

            <div style={{ fontSize: ".82rem", color: C.text, lineHeight: 1.4, marginBottom: ".65rem" }}>
              {liveOrder.status === "paid" ? (
                <>✅ <strong>Pembayaran diterima!</strong> Pesanan untuk <strong>{liveOrder.orderType === "Dine-in" ? `Meja ${liveOrder.tableNo}` : liveOrder.tableNo}</strong> sedang disiapkan.</>
              ) : liveOrder.status === "cancelled" ? (
                <>❌ Pesanan dibatalkan oleh kasir. Silakan buat pesanan baru atau hubungi kasir.</>
              ) : (
                <>⏳ <strong>Pesanan terkirim ke layar kasir!</strong> Silakan menuju meja kasir dan sebutkan <strong>{liveOrder.orderType === "Dine-in" ? `Meja ${liveOrder.tableNo}` : `Nama ${liveOrder.tableNo}`}</strong> untuk pembayaran.</>
              )}
            </div>

            <div style={{ background: "rgba(255,255,255,0.75)", borderRadius: 9, padding: ".55rem .7rem", fontSize: ".78rem", marginBottom: ".65rem" }}>
              {(liveOrder.items || []).map((it, idx) => (
                <div key={idx} style={{ display: "flex", justifyContent: "space-between", marginBottom: ".2rem" }}>
                  <span>{it.name} ×{it.qty}</span>
                  <span style={{ fontWeight: 600 }}>{fmtRp(it.price * it.qty)}</span>
                </div>
              ))}
              <div style={{ borderTop: `1px dashed ${C.border}`, paddingTop: ".35rem", marginTop: ".35rem", display: "flex", justifyContent: "space-between", fontWeight: 700, color: C.primary }}>
                <span>Total</span>
                <span>{fmtRp(liveOrder.total)}</span>
              </div>
            </div>

            <button
              onClick={startNewOrder}
              style={{ width: "100%", padding: ".5rem", borderRadius: 9, border: `1px solid ${C.border}`, background: "white", color: C.primaryMid, fontWeight: 700, fontSize: ".78rem", fontFamily: "inherit", cursor: "pointer" }}
            >
              {liveOrder.status === "pending" ? "+ Buat Pesanan Tambahan" : "✓ Tutup Notifikasi"}
            </button>
          </div>
        </div>
      )}

      {/* Search & Filter */}
      <div style={{ position: "sticky", top: 0, zIndex: 30, background: C.bg, padding: ".75rem 1rem .6rem", borderBottom: `1px solid ${C.borderLight}`, boxShadow: "0 2px 10px rgba(74,32,0,.06)" }}>
        <div style={{ maxWidth: 520, margin: "0 auto" }}>
          <input
            type="text"
            placeholder="🔍 Cari kopi, snack, atau makanan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: "100%", padding: ".55rem .85rem", borderRadius: 10, border: `1.5px solid ${C.border}`, background: C.surface, fontSize: ".88rem", color: C.text, outline: "none", marginBottom: ".6rem", fontFamily: "inherit" }}
          />
          <div className="no-scroll" style={{ display: "flex", gap: ".4rem", overflowX: "auto", paddingBottom: ".15rem" }}>
            {allCategories.map((cat) => {
              const active = catFilter === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setCatFilter(cat)}
                  style={{
                    padding: ".38rem .85rem",
                    borderRadius: 99,
                    border: "none",
                    whiteSpace: "nowrap",
                    fontSize: ".78rem",
                    fontWeight: active ? 700 : 500,
                    fontFamily: "inherit",
                    cursor: "pointer",
                    background: active ? C.primary : "#E8D5B7",
                    color: active ? C.accentLight : C.primaryMid
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Daftar Menu */}
      <main style={{ maxWidth: 520, margin: "0 auto", padding: ".85rem 1rem" }}>
        {loading ? (
          <div style={{ textAlign: "center", padding: "3rem 1rem", color: C.textLight }}>
            Memuat daftar menu Joglo Kresna...
          </div>
        ) : filteredMenu.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3rem 1rem", color: C.textLight }}>
            Menu tidak ditemukan.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: ".65rem" }}>
            {filteredMenu.map((item) => {
              const meta = MENU_DETAILS[item.name] || {};
              const matchingCart = cart.filter((c) => c.id === item.id);
              const totalItemQty = matchingCart.reduce((s, c) => s + c.qty, 0);
              const hasVariants = Boolean(MENU_VARIANTS[item.name]);

              return (
                <div
                  key={item.id}
                  style={{
                    background: totalItemQty > 0 ? "#FFF4DF" : C.surface,
                    borderRadius: 14,
                    padding: ".8rem",
                    border: `1.5px solid ${totalItemQty > 0 ? C.accent : C.borderLight}`,
                    display: "flex",
                    alignItems: "center",
                    gap: ".75rem",
                    boxShadow: "0 2px 8px rgba(74,32,0,.05)"
                  }}
                >
                  <MenuThumb item={item} meta={meta} />

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: ".35rem", flexWrap: "wrap" }}>
                      <span style={{ fontWeight: 700, fontSize: ".92rem", color: C.primary }}>{item.name}</span>
                      {(item.recommended || meta.fav) && (
                        <span style={{ fontSize: ".6rem", background: "#FDEBD0", color: "#B9770E", border: "1px solid #F5CBA7", borderRadius: 99, padding: "1px 6px", fontWeight: 700 }}>
                          👍 Favorit
                        </span>
                      )}
                    </div>

                    {(item.description || meta.desc) && (
                      <p style={{ fontSize: ".74rem", color: C.textLight, lineHeight: 1.35, marginTop: ".2rem" }}>
                        {item.description || meta.desc}
                      </p>
                    )}

                    <div style={{ display: "flex", alignItems: "center", gap: ".5rem", marginTop: ".35rem" }}>
                      <span style={{ fontWeight: 700, fontSize: ".88rem", color: C.accent }}>{fmtRp(item.price)}</span>
                      {totalItemQty > 0 && hasVariants && (
                        <span style={{ fontSize: ".68rem", color: C.green, fontWeight: 700 }}>
                          ({totalItemQty} dipilih)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Kontrol Tambah / Kurang */}
                  <div style={{ flexShrink: 0 }}>
                    {hasVariants || totalItemQty === 0 ? (
                      <button
                        onClick={() => handleSelectMenu(item)}
                        style={{
                          background: C.accent,
                          color: "white",
                          border: "none",
                          borderRadius: 9,
                          padding: ".45rem .8rem",
                          fontSize: ".78rem",
                          fontWeight: 700,
                          fontFamily: "inherit",
                          cursor: "pointer"
                        }}
                      >
                        + Pilih
                      </button>
                    ) : (
                      <div style={{ display: "flex", alignItems: "center", gap: ".35rem", background: "white", border: `1.5px solid ${C.accent}`, borderRadius: 9, padding: ".2rem .35rem" }}>
                        <button
                          onClick={() => decCartKey(item.id)}
                          style={{ width: 24, height: 24, borderRadius: 6, border: "none", background: "#F0E0C0", color: C.primary, fontWeight: 700, fontSize: "1rem", cursor: "pointer" }}
                        >
                          −
                        </button>
                        <span style={{ fontWeight: 700, fontSize: ".85rem", minWidth: 18, textAlign: "center" }}>{totalItemQty}</span>
                        <button
                          onClick={() => incCartKey(item.id)}
                          style={{ width: 24, height: 24, borderRadius: 6, border: "none", background: C.accent, color: "white", fontWeight: 700, fontSize: "1rem", cursor: "pointer" }}
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div style={{ textAlign: "center", fontSize: ".7rem", color: C.textLight, marginTop: "1.5rem" }}>
          *Harga sudah termasuk Pajak Restoran 11%
        </div>
      </main>

      {/* Bar Melayang Bawah */}
      {totalQty > 0 && (
        <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 40, padding: ".75rem 1rem", background: "linear-gradient(to top, rgba(247,237,216,1) 75%, rgba(247,237,216,0))" }}>
          <button
            onClick={() => setShowOrderCard(true)}
            style={{
              maxWidth: 520,
              width: "100%",
              margin: "0 auto",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: C.primary,
              color: "white",
              border: `2px solid ${C.accent}`,
              borderRadius: 14,
              padding: ".85rem 1.1rem",
              cursor: "pointer",
              boxShadow: "0 8px 24px rgba(44,24,16,.3)",
              fontFamily: "inherit"
            }}
          >
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: ".72rem", color: C.accentLight }}>Keranjang Meja ({totalQty} item)</div>
              <div style={{ fontWeight: 700, fontSize: "1rem" }}>{fmtRp(totalEst)}</div>
            </div>
            <div style={{ background: C.accent, color: "white", padding: ".45rem .85rem", borderRadius: 9, fontWeight: 700, fontSize: ".82rem" }}>
              Review & Kirim →
            </div>
          </button>
        </div>
      )}

      {/* Modal Pilih Varian */}
      {variantModal && (
        <div
          onClick={(e) => e.target === e.currentTarget && setVariantModal(null)}
          style={{ position: "fixed", inset: 0, background: "rgba(44,24,16,.65)", zIndex: 110, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem", backdropFilter: "blur(3px)" }}
        >
          <div style={{ background: C.surface, borderRadius: 16, padding: "1.25rem", width: "100%", maxWidth: 360, border: `2px solid ${C.accent}` }}>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", color: C.primary, marginBottom: ".25rem" }}>
              {variantModal.name}
            </div>
            <div style={{ fontSize: ".8rem", color: C.textLight, marginBottom: ".9rem" }}>
              Pilih varian penyajian:
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: ".45rem", marginBottom: "1.1rem" }}>
              {(MENU_VARIANTS[variantModal.name] || []).map((v) => (
                <button
                  key={v}
                  onClick={() => setSelectedVariant(v)}
                  style={{
                    padding: ".65rem .85rem",
                    borderRadius: 10,
                    border: `2px solid ${selectedVariant === v ? C.accent : C.border}`,
                    background: selectedVariant === v ? "#FFF3DC" : "white",
                    color: selectedVariant === v ? C.primary : C.textMid,
                    fontWeight: 700,
                    fontSize: ".88rem",
                    textAlign: "left",
                    fontFamily: "inherit",
                    cursor: "pointer",
                    display: "flex",
                    justifyContent: "space-between"
                  }}
                >
                  <span>{v}</span>
                  <span>{selectedVariant === v ? "●" : "○"}</span>
                </button>
              ))}
            </div>

            <div style={{ display: "flex", gap: ".5rem" }}>
              <button
                onClick={() => setVariantModal(null)}
                style={{ flex: 1, padding: ".6rem", borderRadius: 10, border: "none", background: "#F0E0C0", color: C.primaryMid, fontWeight: 600, fontFamily: "inherit", cursor: "pointer" }}
              >
                Batal
              </button>
              <button
                onClick={() => {
                  addToCart(variantModal, selectedVariant);
                  setVariantModal(null);
                }}
                style={{ flex: 2, padding: ".6rem", borderRadius: 10, border: "none", background: C.accent, color: "white", fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}
              >
                + Tambah ({selectedVariant})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Review & Kirim Pesanan Live ke Kasir */}
      {showOrderCard && (
        <div
          onClick={(e) => e.target === e.currentTarget && setShowOrderCard(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(44,24,16,.65)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem", backdropFilter: "blur(3px)" }}
        >
          <div style={{ background: C.surface, borderRadius: 18, padding: "1.25rem", width: "100%", maxWidth: 420, maxHeight: "90vh", overflowY: "auto", border: `2px solid ${C.accent}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: ".75rem" }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.15rem", color: C.primary }}>
                🧾 Kirim Pesanan ke Kasir
              </h2>
              <button
                onClick={() => setShowOrderCard(false)}
                style={{ width: 28, height: 28, borderRadius: 99, border: "none", background: "#F0E0C0", color: C.primary, fontSize: "1.1rem", cursor: "pointer" }}
              >
                ×
              </button>
            </div>

            {/* Pilih Dine-in / Takeaway */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: ".45rem", marginBottom: ".65rem" }}>
              {["Dine-in", "Takeaway"].map((t) => (
                <button
                  key={t}
                  onClick={() => { setOrderType(t); setTableNo(""); }}
                  style={{
                    padding: ".5rem",
                    borderRadius: 9,
                    border: `1.5px solid ${orderType === t ? C.accent : C.border}`,
                    background: orderType === t ? "#FFF3DC" : "white",
                    color: orderType === t ? C.accent : C.primaryMid,
                    fontWeight: 700,
                    fontSize: ".8rem",
                    fontFamily: "inherit",
                    cursor: "pointer"
                  }}
                >
                  {t === "Dine-in" ? "🍽️ Makan di Tempat" : "🛍️ Bungkus"}
                </button>
              ))}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: ".45rem", marginBottom: ".85rem" }}>
              <div>
                <label style={{ fontSize: ".75rem", fontWeight: 700, color: C.primaryMid, display: "block", marginBottom: ".25rem" }}>
                  {orderType === "Dine-in" ? "Nomor Meja *" : "Nama Pemesan *"}
                </label>
                <input
                  type="text"
                  placeholder={orderType === "Dine-in" ? "Ketik nomor meja (contoh: 11)" : "Ketik nama Anda"}
                  value={tableNo}
                  onChange={(e) => setTableNo(e.target.value)}
                  style={{
                    width: "100%",
                    padding: ".55rem .75rem",
                    borderRadius: 9,
                    border: `1.5px solid ${!tableNo.trim() ? C.red : C.border}`,
                    fontSize: ".88rem",
                    fontFamily: "inherit",
                    background: "#FFFBF3",
                    color: C.text
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: ".75rem", fontWeight: 700, color: C.primaryMid, display: "block", marginBottom: ".25rem" }}>
                  Catatan Tambahan (Opsional)
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Es sedikit, sambal dipisah"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  style={{
                    width: "100%",
                    padding: ".55rem .75rem",
                    borderRadius: 9,
                    border: `1.5px solid ${C.border}`,
                    fontSize: ".85rem",
                    fontFamily: "inherit",
                    background: "#FFFBF3",
                    color: C.text
                  }}
                />
              </div>
            </div>

            {/* Rincian Item */}
            <div style={{ background: C.surfaceAlt, borderRadius: 12, padding: ".75rem", border: `1px dashed ${C.border}`, marginBottom: ".85rem" }}>
              {cart.map((c) => (
                <div key={c.cartKey} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: ".82rem", marginBottom: ".45rem", gap: ".5rem" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, color: C.text }}>{c.name}</div>
                    <div style={{ fontSize: ".72rem", color: C.accent }}>{fmtRp(c.price * c.qty)}</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: ".3rem" }}>
                    <button onClick={() => decCartKey(c.cartKey)} style={{ width: 22, height: 22, borderRadius: 6, border: "none", background: "#F0E0C0", color: C.primary, fontWeight: 700, cursor: "pointer" }}>−</button>
                    <span style={{ fontWeight: 700, minWidth: 16, textAlign: "center" }}>{c.qty}</span>
                    <button onClick={() => incCartKey(c.cartKey)} style={{ width: 22, height: 22, borderRadius: 6, border: "none", background: C.accent, color: "white", fontWeight: 700, cursor: "pointer" }}>+</button>
                  </div>
                </div>
              ))}

              <div style={{ borderTop: `1.5px dashed ${C.border}`, marginTop: ".5rem", paddingTop: ".5rem", display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: ".98rem", color: C.primary }}>
                <span>Total Bayar di Kasir</span>
                <span style={{ color: C.accent }}>{fmtRp(totalEst)}</span>
              </div>
            </div>

            <button
              onClick={submitLiveOrder}
              disabled={!tableNo.trim() || submitting}
              style={{
                width: "100%",
                padding: ".75rem",
                borderRadius: 11,
                border: "none",
                background: tableNo.trim() ? C.green : "#B5C4B8",
                color: "white",
                fontSize: ".92rem",
                fontWeight: 700,
                fontFamily: "'Playfair Display', serif",
                cursor: tableNo.trim() ? "pointer" : "not-allowed"
              }}
            >
              {submitting ? "⏳ Mengirim ke Kasir..." : "🚀 Kirim Pesanan ke Kasir"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}