import { useState, useEffect } from "react";

// ─── CONFIGURATION ───────────────────────────────────────────────
const CONFIG = {
  CONCIERGE_WHATSAPP: "905303705105",
  CONCIERGE_EMAIL: "concierge@perapalace.com",
  EMAILJS_SERVICE_ID: "YOUR_SERVICE_ID",
  EMAILJS_TEMPLATE_ID: "YOUR_TEMPLATE_ID",
  EMAILJS_PUBLIC_KEY: "YOUR_PUBLIC_KEY",
  HOTEL_URL: "https://stay.perapalace.com",
};

const GOLD = "#C9A84C";
const CREAM = "#F5EDD6";
const DARK = "#1A1410";
const MUTED = "#8B7D6B";

const OFFERINGS = [
  { id: 1, type: "Tour", icon: "🏛", title: "Golden Horn Heritage Walk", description: "A guided stroll through Balat, Fener, and the shores of the Golden Horn with Pera Palace's historian.", time: "09:00", duration: "3 hrs", capacity: 8, price: "€75 / guest", tag: "Culture" },
  { id: 2, type: "Dining", icon: "🍽", title: "Agatha's Table – Ottoman Tasting Menu", description: "Seven-course dinner inspired by the hotel's most famous guest, Agatha Christie. Paired wines included.", time: "19:30", duration: "2.5 hrs", capacity: 20, price: "€180 / guest", tag: "Fine Dining" },
  { id: 3, type: "Activity", icon: "♟", title: "Orient Express Chess Evening", description: "A themed chess night in the Orient Bar, with vintage sets and period cocktails from the 1920s menu.", time: "21:00", duration: "2 hrs", capacity: 12, price: "Complimentary", tag: "Evening" },
  { id: 4, type: "Wellness", icon: "✦", title: "Hammam & Rose Oil Ritual", description: "Traditional Ottoman hammam ceremony followed by a rose and amber body oil treatment at Pera Spa.", time: "11:00", duration: "90 min", capacity: 4, price: "€120 / guest", tag: "Spa" },
  { id: 5, type: "Tour", icon: "🕌", title: "Bosphorus Sunrise Cruise", description: "Private yacht from Karaköy pier at dawn — watch the minarets glow gold as the city wakes.", time: "06:30", duration: "2 hrs", capacity: 10, price: "€95 / guest", tag: "Exclusive" },
  { id: 6, type: "Dining", icon: "☕", title: "Pera Palace High Tea", description: "Afternoon tea in the grand salon with Ottoman pastries, finger sandwiches and estate Darjeeling.", time: "15:00", duration: "1.5 hrs", capacity: 30, price: "€45 / guest", tag: "Afternoon" },
  { id: 7, type: "Activity", icon: "🎭", title: "Dervish Ceremony Viewing", description: "Exclusive access to a private Sema ceremony in a restored tekke near Galata Tower.", time: "20:00", duration: "1 hr", capacity: 15, price: "€60 / guest", tag: "Spiritual" },
  { id: 8, type: "Tour", icon: "🎨", title: "Grand Bazaar Private Access", description: "Guided entry before opening hours with a master craftsman — copperware, ceramics, and calligraphy.", time: "08:00", duration: "2 hrs", capacity: 6, price: "€85 / guest", tag: "Shopping" },
  { id: 9, type: "Wellness", icon: "🌙", title: "Moonlight Rooftop Meditation", description: "Guided breathwork and stillness practice on the rooftop terrace overlooking the Bosphorus.", time: "22:00", duration: "45 min", capacity: 8, price: "Complimentary", tag: "Evening" },
];

const TYPE_COLORS = {
  Tour: { accent: GOLD, label: "TOUR" },
  Dining: { accent: "#C97B8C", label: "DINING" },
  Activity: { accent: "#7BBCC9", label: "ACTIVITY" },
  Wellness: { accent: "#8BC98B", label: "WELLNESS" },
};

function generateDays(checkIn, nights) {
  const days = [];
  const base = new Date(checkIn);
  for (let i = 0; i < nights; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    days.push(d);
  }
  return days;
}

function formatFull(d) {
  return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

function buildWhatsAppMessage(guestName, checkIn, nights, bookedItems) {
  const lines = [
    `🏨 *PERA PALACE — NEW RESERVATION REQUEST*`,
    ``,
    `👤 Guest: *${guestName}*`,
    `📅 Check-in: *${new Date(checkIn).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}*`,
    `🌙 Stay: *${nights} nights*`,
    ``,
    `*Requested Experiences:*`,
    ...bookedItems.map(b => `• ${b.icon} ${b.title} — ${b.time} (${b.price})`),
    ``,
    `Please confirm availability and contact the guest. ✦`,
  ];
  return encodeURIComponent(lines.join("\n"));
}

function QRCode({ value, size = 160 }) {
  const url = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(value)}&bgcolor=1A1410&color=C9A84C&margin=2`;
  return <img src={url} alt="QR Code" width={size} height={size} style={{ border: `1px solid rgba(201,168,76,0.3)`, display: "block" }} />;
}

// ─── SETUP SCREEN (2 steps) ──────────────────────────────────────
function SetupScreen({ onComplete }) {
  const today = new Date();
  const [checkIn, setCheckIn] = useState(today.toISOString().split("T")[0]);
  const [nights, setNights] = useState(4);
  const [guestName, setGuestName] = useState("");
  const [roomNumber, setRoomNumber] = useState("");
  const [guestCount, setGuestCount] = useState(2);
  const [step, setStep] = useState("form");
  const [copied, setCopied] = useState(false);
  const [waSent, setWaSent] = useState(false);

  const guest = { guestName: guestName.trim(), roomNumber: roomNumber.trim(), guestCount, checkIn, nights };
  const shareUrl = `${CONFIG.HOTEL_URL}?guest=${encodeURIComponent(guest.guestName)}&checkin=${guest.checkIn}&nights=${guest.nights}&room=${guest.roomNumber}`;

  const waText = encodeURIComponent(
    `Merhaba ${guest.guestName} 👋\n\nPera Palace Hotel'e hoş geldiniz! 🏨✨\n\nKonaklamanız boyunca sunduğumuz özel deneyimleri, turları ve yemek seçeneklerini keşfetmek için kişisel misafir takviminize göz atabilirsiniz:\n\n${shareUrl}\n\nHerhangi bir sorunuz için lütfen bize ulaşmaktan çekinmeyin.\n\nPera Palace Concierge Ekibi 🌟`
  );

  const handleGenerate = () => {
    if (!guestName.trim()) return alert("Please enter the guest name.");
    setStep("send");
  };

  const copyLink = () => {
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const openWhatsApp = () => {
    window.open(`https://wa.me/${CONFIG.CONCIERGE_WHATSAPP}?text=${waText}`, "_blank");
    setWaSent(true);
  };

  const STYLES = `
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Cormorant+Garamond:wght@300;400;500;600&display=swap');
    * { box-sizing: border-box; }
    input[type=date]::-webkit-calendar-picker-indicator { filter: invert(0.6); }
    .si { background: rgba(201,168,76,0.06); border: 1px solid rgba(201,168,76,0.25); color: ${CREAM}; padding: 0.75rem 1rem; width: 100%; font-family: 'Cormorant Garamond', serif; font-size: 1.05rem; outline: none; transition: border-color 0.3s; }
    .si:focus { border-color: ${GOLD}; }
    @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
  `;

  return (
    <div style={{ minHeight: "100vh", background: DARK, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <style>{STYLES}</style>

      {/* ── STEP 1: FILL FORM ── */}
      {step === "form" && (
        <div style={{ maxWidth: 500, width: "100%", animation: "fadeUp 0.7s ease" }}>
          <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
            <div style={{ color: GOLD, fontSize: "0.65rem", letterSpacing: "0.5em", marginBottom: "1rem", fontFamily: "'Cormorant Garamond', serif" }}>PERA PALACE HOTEL</div>
            <div style={{ color: CREAM, fontFamily: "'Playfair Display', serif", fontSize: "2.2rem", lineHeight: 1.2, marginBottom: "0.5rem" }}>
              Guest Stay<br /><em style={{ fontWeight: 400 }}>Calendar</em>
            </div>
            <div style={{ color: MUTED, fontFamily: "'Cormorant Garamond', serif", fontSize: "1rem" }}>Concierge Setup · Fill in guest details to begin</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem", fontFamily: "'Cormorant Garamond', serif" }}>
            <div>
              <label style={{ color: GOLD, fontSize: "0.6rem", letterSpacing: "0.3em", display: "block", marginBottom: "0.4rem" }}>GUEST NAME</label>
              <input className="si" value={guestName} onChange={e => setGuestName(e.target.value)} placeholder="e.g. Ms. Yıldız Karahan" />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div>
                <label style={{ color: GOLD, fontSize: "0.6rem", letterSpacing: "0.3em", display: "block", marginBottom: "0.4rem" }}>ROOM NUMBER</label>
                <input className="si" value={roomNumber} onChange={e => setRoomNumber(e.target.value)} placeholder="e.g. 411" />
              </div>
              <div>
                <label style={{ color: GOLD, fontSize: "0.6rem", letterSpacing: "0.3em", display: "block", marginBottom: "0.4rem" }}>NO. OF GUESTS</label>
                <input className="si" type="number" min="1" max="10" value={guestCount} onChange={e => setGuestCount(Number(e.target.value))} />
              </div>
            </div>
            <div>
              <label style={{ color: GOLD, fontSize: "0.6rem", letterSpacing: "0.3em", display: "block", marginBottom: "0.4rem" }}>CHECK-IN DATE</label>
              <input className="si" type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)} />
            </div>
            <div>
              <label style={{ color: GOLD, fontSize: "0.6rem", letterSpacing: "0.3em", display: "block", marginBottom: "0.4rem" }}>LENGTH OF STAY</label>
              <div style={{ display: "flex", gap: "0.4rem" }}>
                {[2, 3, 4, 5, 6, 7].map(n => (
                  <button key={n} onClick={() => setNights(n)} style={{
                    flex: 1, padding: "0.65rem 0",
                    background: nights === n ? GOLD : "rgba(201,168,76,0.06)",
                    border: `1px solid ${nights === n ? GOLD : "rgba(201,168,76,0.2)"}`,
                    color: nights === n ? DARK : CREAM, cursor: "pointer",
                    fontFamily: "'Cormorant Garamond', serif", fontSize: "0.95rem", transition: "all 0.2s",
                  }}>{n}N</button>
                ))}
              </div>
            </div>
            <button onClick={handleGenerate} style={{
              marginTop: "0.5rem", padding: "1rem", background: GOLD, border: "none",
              color: DARK, fontFamily: "'Playfair Display', serif", fontSize: "1rem",
              letterSpacing: "0.15em", cursor: "pointer",
            }}>
              GENERATE GUEST CALENDAR →
            </button>
          </div>

          <div style={{ marginTop: "2rem", borderTop: `1px solid rgba(201,168,76,0.15)`, paddingTop: "1.5rem", textAlign: "center", color: MUTED, fontSize: "0.78rem", fontFamily: "'Cormorant Garamond', serif" }}>
            Est. 1895 · Meşrutiyet Cad. No.98/100, Beyoğlu, İstanbul
          </div>
        </div>
      )}

      {/* ── STEP 2: SHARE WITH GUEST ── */}
      {step === "send" && (
        <div style={{ maxWidth: 540, width: "100%", animation: "fadeUp 0.5s ease", fontFamily: "'Cormorant Garamond', serif" }}>
          <div style={{ textAlign: "center", marginBottom: "2rem" }}>
            <div style={{ color: GOLD, fontSize: "0.65rem", letterSpacing: "0.5em", marginBottom: "0.75rem" }}>PERA PALACE HOTEL</div>
            <div style={{ color: CREAM, fontFamily: "'Playfair Display', serif", fontSize: "1.9rem", lineHeight: 1.2, marginBottom: "0.4rem" }}>
              Calendar Ready <span style={{ color: GOLD }}>✦</span>
            </div>
            <div style={{ color: MUTED, fontSize: "1rem" }}>Share with your guest — they can browse and reserve instantly</div>
          </div>

          {/* Guest summary */}
          <div style={{ border: `1px solid rgba(201,168,76,0.25)`, background: "rgba(201,168,76,0.05)", padding: "1rem 1.25rem", marginBottom: "1.5rem", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
            {[["GUEST", guest.guestName], ["ROOM", guest.roomNumber || "—"], ["CHECK-IN", new Date(guest.checkIn).toLocaleDateString("en-GB", { day: "numeric", month: "short" })], ["STAY", `${guest.nights} nights`]].map(([k, v]) => (
              <div key={k} style={{ textAlign: "center" }}>
                <div style={{ color: GOLD, fontSize: "0.55rem", letterSpacing: "0.25em", marginBottom: "0.15rem" }}>{k}</div>
                <div style={{ fontFamily: k === "GUEST" ? "'Playfair Display', serif" : "'Cormorant Garamond', serif", fontSize: k === "GUEST" ? "1.05rem" : "0.95rem", color: CREAM }}>{v}</div>
              </div>
            ))}
          </div>

          {/* QR + link */}
          <div style={{ border: `1px solid rgba(201,168,76,0.2)`, background: "#1E1610", padding: "1.4rem", marginBottom: "0.9rem", display: "flex", gap: "1.5rem", alignItems: "center", flexWrap: "wrap" }}>
            <QRCode value={shareUrl} size={128} />
            <div style={{ flex: 1, minWidth: 190 }}>
              <div style={{ color: GOLD, fontSize: "0.58rem", letterSpacing: "0.25em", marginBottom: "0.4rem" }}>GUEST CALENDAR LINK</div>
              <div style={{ color: MUTED, fontSize: "0.85rem", lineHeight: 1.6, marginBottom: "0.75rem" }}>
                Guest scans QR or opens the link — their personal calendar loads instantly. No login required.
              </div>
              <div style={{ background: "rgba(201,168,76,0.06)", border: `1px solid rgba(201,168,76,0.15)`, padding: "0.4rem 0.65rem", fontSize: "0.67rem", color: MUTED, wordBreak: "break-all", marginBottom: "0.65rem" }}>{shareUrl}</div>
              <button onClick={copyLink} style={{
                padding: "0.38rem 1rem", background: copied ? GOLD : "transparent",
                border: `1px solid ${GOLD}`, color: copied ? DARK : GOLD,
                fontFamily: "'Cormorant Garamond', serif", fontSize: "0.8rem", letterSpacing: "0.12em", cursor: "pointer", transition: "all 0.2s"
              }}>
                {copied ? "✓ COPIED" : "COPY LINK"}
              </button>
            </div>
          </div>

          {/* WhatsApp */}
          <button onClick={openWhatsApp} style={{
            width: "100%", padding: "0.9rem 1.5rem", marginBottom: "0.75rem",
            background: waSent ? "rgba(37,211,102,0.12)" : "rgba(37,211,102,0.07)",
            border: `1px solid ${waSent ? "#25D166" : "rgba(37,211,102,0.35)"}`,
            color: waSent ? "#25D166" : "#7DE8A8",
            fontFamily: "'Cormorant Garamond', serif", fontSize: "1rem", letterSpacing: "0.1em",
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.75rem", transition: "all 0.2s"
          }}>
            <span style={{ fontSize: "1.2rem" }}>💬</span>
            {waSent ? "✓ WhatsApp Opened — Message Ready to Send" : "Send Calendar Link via WhatsApp"}
          </button>

          {/* Bottom actions */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
            <button onClick={() => { setStep("form"); setWaSent(false); setCopied(false); }} style={{
              padding: "0.75rem", background: "transparent", border: `1px solid rgba(201,168,76,0.25)`,
              color: MUTED, fontFamily: "'Cormorant Garamond', serif", fontSize: "0.9rem", letterSpacing: "0.1em", cursor: "pointer"
            }}>← Edit Details</button>
            <button onClick={() => onComplete(guest)} style={{
              padding: "0.75rem", background: GOLD, border: "none",
              color: DARK, fontFamily: "'Playfair Display', serif", fontSize: "0.9rem", letterSpacing: "0.12em", cursor: "pointer"
            }}>Open Calendar →</button>
          </div>

          <div style={{ marginTop: "1.75rem", borderTop: `1px solid rgba(201,168,76,0.12)`, paddingTop: "1.25rem", textAlign: "center", color: MUTED, fontSize: "0.75rem" }}>
            Est. 1895 · Meşrutiyet Cad. No.98/100, Beyoğlu, İstanbul
          </div>
        </div>
      )}
    </div>
  );
}

// ─── SEND RESERVATION MODAL ──────────────────────────────────────
function SendModal({ guest, bookedItems, onClose }) {
  const [emailStatus, setEmailStatus] = useState("idle");
  const [waClicked, setWaClicked] = useState(false);

  const bookedList = bookedItems.map(b => `• ${b.icon} ${b.title} — ${b.time} (${b.price})`).join("\n");

  const sendEmail = async () => {
    setEmailStatus("sending");
    try {
      if (!window.emailjs) {
        await new Promise((resolve, reject) => {
          const s = document.createElement("script");
          s.src = "https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js";
          s.onload = resolve; s.onerror = reject;
          document.head.appendChild(s);
        });
        window.emailjs.init(CONFIG.EMAILJS_PUBLIC_KEY);
      }
      await window.emailjs.send(CONFIG.EMAILJS_SERVICE_ID, CONFIG.EMAILJS_TEMPLATE_ID, {
        to_email: CONFIG.CONCIERGE_EMAIL,
        guest_name: guest.guestName,
        room_number: guest.roomNumber || "Not specified",
        guest_count: guest.guestCount,
        check_in: new Date(guest.checkIn).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
        nights: guest.nights,
        bookings: bookedList,
        reply_to: CONFIG.CONCIERGE_EMAIL,
      });
      setEmailStatus("sent");
    } catch (err) {
      setEmailStatus("error");
    }
  };

  const openWhatsApp = () => {
    const msg = buildWhatsAppMessage(guest.guestName, guest.checkIn, guest.nights, bookedItems);
    window.open(`https://wa.me/${CONFIG.CONCIERGE_WHATSAPP}?text=${msg}`, "_blank");
    setWaClicked(true);
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, padding: "1rem" }} onClick={onClose}>
      <div style={{ background: "#1E1610", border: `1px solid rgba(201,168,76,0.3)`, maxWidth: 480, width: "100%", padding: "2rem", position: "relative", fontFamily: "'Cormorant Garamond', serif" }} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} style={{ position: "absolute", top: "1rem", right: "1.25rem", background: "none", border: "none", color: MUTED, fontSize: "1.1rem", cursor: "pointer" }}>✕</button>
        <div style={{ color: GOLD, fontSize: "0.6rem", letterSpacing: "0.35em", marginBottom: "0.5rem" }}>NOTIFY CONCIERGE TEAM</div>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.3rem", color: CREAM, marginBottom: "0.5rem" }}>Send Reservations</div>
        <div style={{ color: MUTED, fontSize: "0.9rem", marginBottom: "1.5rem" }}>
          {bookedItems.length} experience{bookedItems.length > 1 ? "s" : ""} selected for <strong style={{ color: CREAM }}>{guest.guestName}</strong>
        </div>
        <div style={{ background: "rgba(201,168,76,0.05)", border: `1px solid rgba(201,168,76,0.15)`, padding: "1rem", marginBottom: "1.5rem", maxHeight: 160, overflowY: "auto" }}>
          {bookedItems.map(b => (
            <div key={b.id} style={{ display: "flex", gap: "0.5rem", alignItems: "baseline", marginBottom: "0.5rem", fontSize: "0.9rem" }}>
              <span>{b.icon}</span>
              <span style={{ color: CREAM }}>{b.title}</span>
              <span style={{ color: MUTED, marginLeft: "auto", fontSize: "0.8rem" }}>{b.time}</span>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <button onClick={openWhatsApp} style={{
            padding: "0.85rem 1.5rem", background: waClicked ? "rgba(37,211,102,0.15)" : "rgba(37,211,102,0.08)",
            border: `1px solid ${waClicked ? "#25D166" : "rgba(37,211,102,0.4)"}`,
            color: waClicked ? "#25D166" : "#7DE8A8",
            fontFamily: "'Cormorant Garamond', serif", fontSize: "1rem", letterSpacing: "0.1em", cursor: "pointer",
            display: "flex", alignItems: "center", gap: "0.75rem", transition: "all 0.2s",
          }}>
            <span style={{ fontSize: "1.2rem" }}>💬</span>
            {waClicked ? "✓ WhatsApp Opened" : "Send via WhatsApp"}
            <span style={{ marginLeft: "auto", fontSize: "0.75rem", opacity: 0.7 }}>Opens WhatsApp</span>
          </button>
          <button onClick={emailStatus === "idle" ? sendEmail : undefined} style={{
            padding: "0.85rem 1.5rem",
            background: emailStatus === "sent" ? "rgba(201,168,76,0.15)" : emailStatus === "error" ? "rgba(180,60,60,0.1)" : "rgba(201,168,76,0.08)",
            border: `1px solid ${emailStatus === "sent" ? GOLD : emailStatus === "error" ? "#C05050" : "rgba(201,168,76,0.35)"}`,
            color: emailStatus === "sent" ? GOLD : emailStatus === "error" ? "#E07070" : CREAM,
            fontFamily: "'Cormorant Garamond', serif", fontSize: "1rem", letterSpacing: "0.1em",
            cursor: emailStatus === "idle" ? "pointer" : "default",
            display: "flex", alignItems: "center", gap: "0.75rem", transition: "all 0.2s",
          }}>
            <span style={{ fontSize: "1.2rem" }}>✉️</span>
            {emailStatus === "idle" && "Send Email to Concierge Desk"}
            {emailStatus === "sending" && "Sending…"}
            {emailStatus === "sent" && "✓ Email Sent"}
            {emailStatus === "error" && "⚠ Setup EmailJS to activate"}
            <span style={{ marginLeft: "auto", fontSize: "0.75rem", opacity: 0.7 }}>{CONFIG.CONCIERGE_EMAIL}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN CALENDAR ───────────────────────────────────────────────
export default function PeraPalaceCalendar() {
  const [guest, setGuest] = useState(null);
  const [selectedDay, setSelectedDay] = useState(0);
  const [filter, setFilter] = useState("All");
  const [bookings, setBookings] = useState({});
  const [modal, setModal] = useState(null);
  const [showSend, setShowSend] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("guest")) {
      setGuest({ guestName: p.get("guest"), roomNumber: p.get("room") || "", guestCount: 2, checkIn: p.get("checkin"), nights: Number(p.get("nights")) });
    }
  }, []);

  if (!guest) return <SetupScreen onComplete={setGuest} />;

  const days = generateDays(guest.checkIn, guest.nights);
  const distributed = days.map((_, i) => OFFERINGS.filter((_, j) => j % guest.nights === i % guest.nights));
  const types = ["All", "Tour", "Dining", "Activity", "Wellness"];
  const currentOfferings = distributed[selectedDay] || [];
  const filtered = filter === "All" ? currentOfferings : currentOfferings.filter(o => o.type === filter);
  const bookedItems = OFFERINGS.filter(o => bookings[o.id]);
  const totalBooked = bookedItems.length;
  const toggleBook = (id) => setBookings(prev => ({ ...prev, [id]: !prev[id] }));

  return (
    <div style={{ minHeight: "100vh", background: DARK, fontFamily: "'Cormorant Garamond', serif", color: CREAM }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Cormorant+Garamond:wght@300;400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: ${DARK}; }
        ::-webkit-scrollbar-thumb { background: ${GOLD}; }
        .day-tab { cursor: pointer; padding: 0.75rem 1.1rem; border-bottom: 2px solid transparent; transition: all 0.25s; white-space: nowrap; text-align: center; }
        .day-tab:hover { color: ${GOLD}; }
        .day-tab.active { border-bottom-color: ${GOLD}; color: ${GOLD}; }
        .filter-btn { padding: 0.3rem 0.9rem; border: 1px solid rgba(201,168,76,0.3); background: transparent; color: ${MUTED}; cursor: pointer; font-family: 'Cormorant Garamond', serif; font-size: 0.82rem; letter-spacing: 0.1em; transition: all 0.2s; }
        .filter-btn:hover { border-color: ${GOLD}; color: ${CREAM}; }
        .filter-btn.active { background: ${GOLD}; border-color: ${GOLD}; color: ${DARK}; }
        .card { background: #231C16; border: 1px solid rgba(201,168,76,0.12); transition: all 0.3s; cursor: pointer; }
        .card:hover { border-color: rgba(201,168,76,0.4); transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.4); }
        .book-btn { padding: 0.45rem 1.1rem; border: 1px solid ${GOLD}; background: transparent; color: ${GOLD}; font-family: 'Cormorant Garamond', serif; font-size: 0.82rem; letter-spacing: 0.15em; cursor: pointer; transition: all 0.2s; }
        .book-btn:hover { background: ${GOLD}; color: ${DARK}; }
        .book-btn.booked { background: ${GOLD}; color: ${DARK}; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        .card-anim { animation: fadeUp 0.4s ease both; }
        .modal-bg { position: fixed; inset: 0; background: rgba(0,0,0,0.72); display: flex; align-items: center; justify-content: center; z-index: 100; padding: 1rem; }
        .modal-box { background: #1E1610; border: 1px solid rgba(201,168,76,0.3); max-width: 480px; width: 100%; padding: 2.25rem; position: relative; animation: fadeUp 0.3s ease; }
        .action-btn { padding: 0.6rem 1.25rem; border: 1px solid rgba(201,168,76,0.4); background: rgba(201,168,76,0.07); color: ${GOLD}; font-family: 'Cormorant Garamond', serif; font-size: 0.82rem; letter-spacing: 0.15em; cursor: pointer; transition: all 0.2s; white-space: nowrap; }
        .action-btn:hover { background: rgba(201,168,76,0.15); border-color: ${GOLD}; }
        .action-btn.primary { background: ${GOLD}; color: ${DARK}; border-color: ${GOLD}; }
        .action-btn.primary:hover { opacity: 0.85; }
      `}</style>

      {/* Header */}
      <div style={{ borderBottom: `1px solid rgba(201,168,76,0.2)`, padding: "1rem 1.5rem", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
        <div>
          <div style={{ color: GOLD, fontSize: "0.58rem", letterSpacing: "0.45em", marginBottom: "0.15rem" }}>PERA PALACE HOTEL</div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.2rem" }}>Concierge Calendar</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
          <div style={{ border: `1px solid rgba(201,168,76,0.2)`, padding: "0.4rem 0.9rem", fontSize: "0.85rem" }}>
            <span style={{ color: MUTED }}>Room {guest.roomNumber || "—"} · </span>
            <span style={{ fontFamily: "'Playfair Display', serif", fontStyle: "italic" }}>{guest.guestName}</span>
            <span style={{ color: MUTED }}> · {guest.nights}N</span>
          </div>
          {totalBooked > 0 && (
            <button className="action-btn primary" onClick={() => setShowSend(true)}>
              ✉ Send {totalBooked} Reservation{totalBooked > 1 ? "s" : ""}
            </button>
          )}
          <button className="action-btn" style={{ color: MUTED }} onClick={() => setGuest(null)}>← New Guest</button>
        </div>
      </div>

      {/* Day tabs */}
      <div style={{ borderBottom: `1px solid rgba(201,168,76,0.15)`, overflowX: "auto", display: "flex", paddingLeft: "1.5rem" }}>
        {days.map((d, i) => (
          <div key={i} className={`day-tab ${selectedDay === i ? "active" : ""}`} onClick={() => setSelectedDay(i)}
            style={{ color: selectedDay === i ? GOLD : MUTED, fontSize: "0.8rem" }}>
            <div style={{ fontSize: "0.6rem", letterSpacing: "0.2em", opacity: 0.7 }}>{d.toLocaleDateString("en-GB", { weekday: "short" }).toUpperCase()}</div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.05rem" }}>{d.getDate()}</div>
            <div style={{ fontSize: "0.6rem", opacity: 0.6 }}>{d.toLocaleDateString("en-GB", { month: "short" })}</div>
            {distributed[i].some(o => bookings[o.id]) && (
              <div style={{ width: 5, height: 5, borderRadius: "50%", background: GOLD, margin: "3px auto 0" }} />
            )}
          </div>
        ))}
      </div>

      {/* Body */}
      <div style={{ padding: "1.75rem 1.5rem", maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ marginBottom: "1.5rem", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <div style={{ color: GOLD, fontSize: "0.58rem", letterSpacing: "0.4em", marginBottom: "0.2rem" }}>DAY {selectedDay + 1} OF {guest.nights}</div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.6rem" }}>{formatFull(days[selectedDay])}</div>
          </div>
          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
            {types.map(t => <button key={t} className={`filter-btn ${filter === t ? "active" : ""}`} onClick={() => setFilter(t)}>{t}</button>)}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.75rem" }}>
          <div style={{ flex: 1, height: 1, background: `linear-gradient(to right, rgba(201,168,76,0.4), transparent)` }} />
          <span style={{ color: GOLD, opacity: 0.5 }}>✦</span>
          <div style={{ flex: 1, height: 1, background: `linear-gradient(to left, rgba(201,168,76,0.4), transparent)` }} />
        </div>

        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3rem 2rem", color: MUTED }}>
            <div style={{ fontSize: "1.5rem", marginBottom: "0.75rem" }}>✦</div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.2rem" }}>No offerings match this filter</div>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: "1.1rem" }}>
            {filtered.map((item, idx) => {
              const tc = TYPE_COLORS[item.type];
              const isBooked = bookings[item.id];
              return (
                <div key={item.id} className="card card-anim" style={{ animationDelay: `${idx * 0.06}s` }} onClick={() => setModal(item)}>
                  <div style={{ padding: "1.4rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.9rem" }}>
                      <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                        <span style={{ fontSize: "1.4rem" }}>{item.icon}</span>
                        <span style={{ fontSize: "0.58rem", letterSpacing: "0.2em", color: tc.accent, border: `1px solid ${tc.accent}`, padding: "0.12rem 0.45rem" }}>{tc.label}</span>
                      </div>
                      {isBooked && <span style={{ fontSize: "0.62rem", color: GOLD, letterSpacing: "0.12em" }}>✓ RESERVED</span>}
                    </div>
                    <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", marginBottom: "0.45rem", lineHeight: 1.35 }}>{item.title}</div>
                    <div style={{ color: MUTED, fontSize: "0.9rem", lineHeight: 1.55, marginBottom: "1.1rem" }}>{item.description}</div>
                    <div style={{ display: "flex", gap: "1.25rem", marginBottom: "1.1rem" }}>
                      {[["TIME", item.time], ["DURATION", item.duration], ["PRICE", item.price]].map(([k, v]) => (
                        <div key={k}>
                          <div style={{ color: GOLD, fontSize: "0.55rem", letterSpacing: "0.2em" }}>{k}</div>
                          <div style={{ fontSize: "0.88rem" }}>{v}</div>
                        </div>
                      ))}
                    </div>
                    <button className={`book-btn ${isBooked ? "booked" : ""}`}
                      onClick={e => { e.stopPropagation(); toggleBook(item.id); }}>
                      {isBooked ? "✓ RESERVED" : "RESERVE"}
                    </button>
                  </div>
                  <div style={{ height: 2, background: `linear-gradient(to right, ${tc.accent}66, transparent)` }} />
                </div>
              );
            })}
          </div>
        )}

        {totalBooked > 0 && (
          <div style={{ marginTop: "2.5rem", border: `1px solid rgba(201,168,76,0.25)`, padding: "1.25rem 1.5rem", background: "rgba(201,168,76,0.04)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
            <div>
              <div style={{ color: GOLD, fontSize: "0.58rem", letterSpacing: "0.3em", marginBottom: "0.2rem" }}>RESERVATION SUMMARY</div>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.05rem" }}>
                {totalBooked} experience{totalBooked > 1 ? "s" : ""} selected for {guest.guestName}
              </div>
            </div>
            <button className="action-btn primary" onClick={() => setShowSend(true)}>✉ Notify Concierge Team →</button>
          </div>
        )}

        <div style={{ marginTop: "2.5rem", paddingTop: "1.25rem", borderTop: `1px solid rgba(201,168,76,0.1)`, textAlign: "center", color: MUTED, fontSize: "0.75rem" }}>
          <span style={{ color: GOLD, opacity: 0.4 }}>✦ </span>
          Meşrutiyet Cad. No.98/100, Beyoğlu · Dial 0 for personal assistance
          <span style={{ color: GOLD, opacity: 0.4 }}> ✦</span>
        </div>
      </div>

      {/* Item detail modal */}
      {modal && (
        <div className="modal-bg" onClick={() => setModal(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <button onClick={() => setModal(null)} style={{ position: "absolute", top: "1rem", right: "1.25rem", background: "none", border: "none", color: MUTED, fontSize: "1.1rem", cursor: "pointer" }}>✕</button>
            <div style={{ color: GOLD, fontSize: "0.58rem", letterSpacing: "0.3em", marginBottom: "0.6rem" }}>{modal.type.toUpperCase()} · {modal.tag.toUpperCase()}</div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.45rem", marginBottom: "0.2rem" }}>{modal.icon} {modal.title}</div>
            <div style={{ height: 1, background: `rgba(201,168,76,0.2)`, margin: "1rem 0" }} />
            <div style={{ color: MUTED, fontSize: "0.95rem", lineHeight: 1.7, marginBottom: "1.4rem" }}>{modal.description}</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "1.5rem" }}>
              {[["TIME", modal.time], ["DURATION", modal.duration], ["MAX GUESTS", modal.capacity], ["PRICE", modal.price]].map(([k, v]) => (
                <div key={k} style={{ background: "rgba(201,168,76,0.06)", padding: "0.65rem 0.9rem" }}>
                  <div style={{ color: GOLD, fontSize: "0.58rem", letterSpacing: "0.2em", marginBottom: "0.2rem" }}>{k}</div>
                  <div style={{ fontSize: "0.92rem" }}>{v}</div>
                </div>
              ))}
            </div>
            <button className={`book-btn ${bookings[modal.id] ? "booked" : ""}`} style={{ width: "100%", padding: "0.7rem" }}
              onClick={() => { toggleBook(modal.id); setModal(null); }}>
              {bookings[modal.id] ? "✓ RESERVED — TAP TO CANCEL" : "RESERVE THIS EXPERIENCE"}
            </button>
          </div>
        </div>
      )}

      {showSend && <SendModal guest={guest} bookedItems={bookedItems} onClose={() => setShowSend(false)} />}
    </div>
  );
}
