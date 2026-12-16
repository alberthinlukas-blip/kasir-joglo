import { useState, useEffect } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";

const fmtRp = (n) => `Rp ${new Intl.NumberFormat("id-ID").format(Math.round(n || 0))}`;

const MENU_DETAILS = {
  "Americano": { desc: "Espresso pekat berpadu air, bersih dan tegas. Hot/ice." },
  "Manual Brew": { desc: "Diseduh manual, menonjolkan karakter asli kopi. Hot/ice." },
  "Mont Blanc": { desc: "Kopi dengan krim lembut di atasnya, manis dan creamy.", fav: true },
  "Kopi Susu Aren": { desc: "Manis gula aren yang legit dan wangi karamel alami." },
  "Kopi Susu Butterscotch": { desc: "Manis gurih butterscotch beraroma mentega karamel.", fav: true },
  "Kopi Susu Salted Caramel": { desc: "Kopi, susu, dan karamel asin: manis di depan, gurih di akhir." },
  "Kopi Susu Rhum": { desc: "Rasa rhum yang hangat dan khas. Tanpa alkohol.", fav: true },
  "Kopi Susu Coconut": { desc: "Sentuhan kelapa yang gurih dan tropis." },
  "Kopi Susu Almond": { desc: "Aroma almond yang lembut dan nutty." },
  "Kopi Susu Tiramisu": { desc: "Cita rasa dessert tiramisu: manis, creamy, sedikit pahit kopi." },
  "Kopi Susu Avocado": { desc: "Rasa alpukat yang creamy, seperti dessert dalam segelas kopi." },
  "Kopi Susu Irish Cream": { desc: "Rasa irish cream yang lembut dan mewah. Tanpa alkohol." },
  "Kopi Susu Pisang": { desc: "Manis pisang yang harum, perpaduan tak terduga." },
  "Matcha": { desc: "Matcha lembut, creamy, sedikit earthy. Hot/ice.", fav: true },
  "Tea (Iced/Hot)": { desc: "Teh seduh harum yang menyegarkan. Hot/ice." },
  "Roti Panggang Kresna": { desc: "Roti dengan balutan telur bercitarasa asin dan gurih." },
  "Kresna Garlic Toast": { desc: "Roti panggang bawang putih yang harum, dengan kentang goreng.", fav: true },
  "Pisang Goreng Kresna": { desc: "Renyah di luar, lembut manis di dalam. Pilih keju, cokelat, atau keju cokelat.", fav: true },
  "Mix Platter": { desc: "Kentang goreng, sosis, dan nugget renyah.", fav: true },
  "Singkong Goreng": { desc: "Empuk di dalam, garing di luar." },
  "Bakwan Goreng": { desc: "Gorengan sayur renyah dan gurih. Isi 3." },
  "Tempe Mendoan": { desc: "Tempe tipis berbumbu, lembut dan gurih. Isi 3." },
  "Nasi Goreng Kresna": { desc: "Nasi goreng berbumbu spesial dengan telur dan sayuran." },
  "Magelangan Kresna": { desc: "Nasi dan mie digoreng bersama bumbu spesial, telur, dan sayuran." },
  "Mie Nyemek Kresna": { desc: "Mie nyemek berbumbu spesial dengan telur dan sayuran.", fav: true },
  "Mie Goreng Kresna": { desc: "Mie goreng berbumbu spesial dengan telur dan sayuran." },
  "Lontong Sayur Kresna": { desc: "Lontong kuah sayur spesial dengan telur dan sayuran.", fav: true },
  "Lontong Sayur": { desc: "Lontong kuah sayur spesial dengan sayuran, tanpa telur." },
  "Lontong Sayur Rendang": { desc: "Lontong kuah sayur spesial dengan sayuran dan rendang sapi." }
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
  green: "#3E6B4C",
  greenBg: "#EAF5EE"
};

export default function CustomerMenu() {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [catFilter, setCatFilter] = useState("Semua");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [showOrderCard, setShowOrderCard] = useState(false);
  const [tableNo, setTableNo] = useState("");
  const [orderType, setOrderType] = useState("Dine-in");
  const [note, setNote] = useState("");

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "menu"), (snapshot) => {
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      data.sort((a, b) => (a.id || "").localeCompare(b.id || ""));
      setMenu(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const addItem = (item) => {
    setCart((prev) => {
      const found = prev.find((c) => c.id === item.id);
      return found
        ? prev.map((c) => (c.id === item.id ? { ...c, qty: c.qty + 1 } : c))
        : [...prev, { ...item, qty: 1 }];
    });
  };

  const decItem = (id) => {
    setCart((prev) => {
      const found = prev.find((c) => c.id === id);
      return found?.qty === 1
        ? prev.filter((c) => c.id !== id)
        : prev.map((c) => (c.id === id ? { ...c, qty: c.qty - 1 } : c));
    });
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
      `}</style>

      {/* Header Joglo Kresna */}
      <header style={{ background: C.primary, color: C.surface, padding: "1.25rem 1rem 1.1rem", textAlign: "center", borderBottom: `3px solid ${C.accent}` }}>
        <div style={{ fontSize: "1.8rem", marginBottom: ".2rem" }}>🏛️</div>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.45rem", color: C.accentLight, letterSpacing: ".03em" }}>
          Joglo Kresna
        </h1>
        <p style={{ fontSize: ".75rem", color: "#D9B99B", marginTop: ".2rem" }}>
          Jln. Kalisoro No. 7, Sleman • Buku Menu Digital
        </p>
        <div style={{ marginTop: ".65rem", display: "inline-block", background: "rgba(255,217,138,0.14)", border: "1px solid rgba(255,217,138,0.3)", borderRadius: 99, padding: ".25rem .75rem", fontSize: ".7rem", color: C.accentLight }}>
          💡 Pilih menu di sini, lalu bayar langsung di kasir
        </div>
      </header>

      {/* Search & Filter Sticky */}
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
            Menu tidak ditemukan. Coba kata kunci lain.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: ".65rem" }}>
            {filteredMenu.map((item) => {
              const meta = MENU_DETAILS[item.name] || {};
              const inCart = cart.find((c) => c.id === item.id);
              return (
                <div
                  key={item.id}
                  style={{
                    background: inCart ? "#FFF4DF" : C.surface,
                    borderRadius: 14,
                    padding: ".85rem",
                    border: `1.5px solid ${inCart ? C.accent : C.borderLight}`,
                    display: "flex",
                    alignItems: "center",
                    gap: ".75rem",
                    boxShadow: "0 2px 8px rgba(74,32,0,.05)"
                  }}
                >
                  <div style={{ fontSize: "2.1rem", width: 46, height: 46, borderRadius: 12, background: C.surfaceAlt, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    {item.icon || "🍽️"}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: ".4rem", flexWrap: "wrap" }}>
                      <span style={{ fontWeight: 700, fontSize: ".92rem", color: C.primary }}>{item.name}</span>
                      {(item.recommended || meta.fav) && (
                        <span style={{ fontSize: ".62rem", background: "#FDEBD0", color: "#B9770E", border: "1px solid #F5CBA7", borderRadius: 99, padding: "1px 6px", fontWeight: 700 }}>
                          👍 Favorit
                        </span>
                      )}
                    </div>

                    {(item.description || meta.desc) && (
                      <p style={{ fontSize: ".75rem", color: C.textLight, lineHeight: 1.35, marginTop: ".2rem" }}>
                        {item.description || meta.desc}
                      </p>
                    )}

                    <div style={{ fontWeight: 700, fontSize: ".88rem", color: C.accent, marginTop: ".35rem" }}>
                      {fmtRp(item.price)}
                    </div>
                  </div>

                  {/* Tombol Tambah / Kurang */}
                  <div style={{ flexShrink: 0 }}>
                    {!inCart ? (
                      <button
                        onClick={() => addItem(item)}
                        style={{
                          background: C.accent,
                          color: "white",
                          border: "none",
                          borderRadius: 9,
                          padding: ".42rem .75rem",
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
                          onClick={() => decItem(item.id)}
                          style={{ width: 24, height: 24, borderRadius: 6, border: "none", background: "#F0E0C0", color: C.primary, fontWeight: 700, fontSize: "1rem", cursor: "pointer" }}
                        >
                          −
                        </button>
                        <span style={{ fontWeight: 700, fontSize: ".85rem", minWidth: 18, textAlign: "center" }}>{inCart.qty}</span>
                        <button
                          onClick={() => addItem(item)}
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
              <div style={{ fontSize: ".72rem", color: C.accentLight }}>Catatan Pesanan ({totalQty} item)</div>
              <div style={{ fontWeight: 700, fontSize: "1rem" }}>{fmtRp(totalEst)}</div>
            </div>
            <div style={{ background: C.accent, color: "white", padding: ".45rem .85rem", borderRadius: 9, fontWeight: 700, fontSize: ".82rem" }}>
              Tunjukkan ke Kasir →
            </div>
          </button>
        </div>
      )}

      {/* Modal Kartu Ringkasan Pesanan untuk Kasir */}
      {showOrderCard && (
        <div
          onClick={(e) => e.target === e.currentTarget && setShowOrderCard(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(44,24,16,.65)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem", backdropFilter: "blur(3px)" }}
        >
          <div style={{ background: C.surface, borderRadius: 18, padding: "1.25rem", width: "100%", maxWidth: 420, maxHeight: "90vh", overflowY: "auto", border: `2px solid ${C.accent}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: ".75rem" }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.15rem", color: C.primary }}>
                🧾 Kartu Pesanan Meja
              </h2>
              <button
                onClick={() => setShowOrderCard(false)}
                style={{ width: 28, height: 28, borderRadius: 99, border: "none", background: "#F0E0C0", color: C.primary, fontSize: "1.1rem", cursor: "pointer" }}
              >
                ×
              </button>
            </div>

            <div style={{ background: C.greenBg, color: C.green, padding: ".55rem .75rem", borderRadius: 9, fontSize: ".75rem", fontWeight: 600, marginBottom: ".85rem" }}>
              Silakan bawa layar ini ke meja kasir untuk pembayaran & pemrosesan pesanan.
            </div>

            {/* Pilih Dine-in / Takeaway & Nomor Meja */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: ".45rem", marginBottom: ".65rem" }}>
              {["Dine-in", "Takeaway"].map((t) => (
                <button
                  key={t}
                  onClick={() => setOrderType(t)}
                  style={{
                    padding: ".45rem",
                    borderRadius: 8,
                    border: `1.5px solid ${orderType === t ? C.accent : C.border}`,
                    background: orderType === t ? "#FFF3DC" : "white",
                    color: orderType === t ? C.accent : C.primaryMid,
                    fontWeight: 700,
                    fontSize: ".78rem",
                    fontFamily: "inherit",
                    cursor: "pointer"
                  }}
                >
                  {t === "Dine-in" ? "🍽️ Makan di Tempat" : "🛍️ Bungkus"}
                </button>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: ".45rem", marginBottom: ".85rem" }}>
              <input
                type="text"
                placeholder={orderType === "Dine-in" ? "No. Meja (cth: 5)" : "Nama Anda"}
                value={tableNo}
                onChange={(e) => setTableNo(e.target.value)}
                style={{ padding: ".5rem .65rem", borderRadius: 8, border: `1.5px solid ${C.border}`, fontSize: ".8rem", fontFamily: "inherit", background: "#FFFBF3" }}
              />
              <input
                type="text"
                placeholder="Catatan (cth: Ice, Keju Cokelat)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                style={{ padding: ".5rem .65rem", borderRadius: 8, border: `1.5px solid ${C.border}`, fontSize: ".8rem", fontFamily: "inherit", background: "#FFFBF3" }}
              />
            </div>

            {/* Rincian Item */}
            <div style={{ background: C.surfaceAlt, borderRadius: 12, padding: ".75rem", border: `1px dashed ${C.border}`, marginBottom: ".85rem" }}>
              {(tableNo || note) && (
                <div style={{ paddingBottom: ".5rem", marginBottom: ".5rem", borderBottom: `1px dashed ${C.border}`, fontSize: ".8rem", fontWeight: 700, color: C.primary }}>
                  {orderType} {tableNo && `• ${orderType === "Dine-in" ? `Meja ${tableNo}` : tableNo}`}
                  {note && <div style={{ fontWeight: 400, fontSize: ".74rem", color: C.textMid }}>Catatan: {note}</div>}
                </div>
              )}

              {cart.map((c) => (
                <div key={c.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: ".82rem", marginBottom: ".4rem" }}>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontWeight: 600 }}>{c.name}</span>{" "}
                    <span style={{ color: C.accent, fontWeight: 700 }}>×{c.qty}</span>
                  </div>
                  <div style={{ fontWeight: 600 }}>{fmtRp(c.price * c.qty)}</div>
                </div>
              ))}

              <div style={{ borderTop: `1.5px dashed ${C.border}`, marginTop: ".5rem", paddingTop: ".5rem", display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: ".98rem", color: C.primary }}>
                <span>Estimasi Total</span>
                <span style={{ color: C.accent }}>{fmtRp(totalEst)}</span>
              </div>
            </div>

            <div style={{ display: "flex", gap: ".5rem" }}>
              <button
                onClick={() => { setCart([]); setShowOrderCard(false); }}
                style={{ flex: 1, padding: ".6rem", borderRadius: 10, border: "none", background: "#F0E0C0", color: C.primaryMid, fontSize: ".8rem", fontWeight: 600, fontFamily: "inherit", cursor: "pointer" }}
              >
                Reset
              </button>
              <button
                onClick={() => setShowOrderCard(false)}
                style={{ flex: 2, padding: ".6rem", borderRadius: 10, border: "none", background: C.accent, color: "white", fontSize: ".85rem", fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}
              >
                + Tambah Menu Lain
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}