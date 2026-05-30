# Pera Palace — Guest Concierge Calendar

A luxury digital calendar for Pera Palace Hotel guests, built with React + Vite.

## Setup

Before deploying, open `src/App.jsx` and fill in the `CONFIG` block at the top:

```js
const CONFIG = {
  CONCIERGE_WHATSAPP: "905303705105",        // ✓ already set
  CONCIERGE_EMAIL: "concierge@perapalace.com", // ✓ already set
  EMAILJS_SERVICE_ID: "YOUR_SERVICE_ID",     // from emailjs.com
  EMAILJS_TEMPLATE_ID: "YOUR_TEMPLATE_ID",  // from emailjs.com
  EMAILJS_PUBLIC_KEY: "YOUR_PUBLIC_KEY",     // from emailjs.com
  HOTEL_URL: "https://your-vercel-url.vercel.app", // update after first deploy
};
```

## Deploy to Vercel

1. Push this folder to a GitHub repository
2. Go to vercel.com → New Project → Import your repo
3. Vercel auto-detects Vite — click Deploy
4. Done ✦

## Local Development

```bash
npm install
npm run dev
```

## EmailJS Template Variables

When creating your template on emailjs.com, use these variables:

- `{{guest_name}}` — Guest's full name
- `{{room_number}}` — Room number
- `{{guest_count}}` — Number of guests
- `{{check_in}}` — Check-in date
- `{{nights}}` — Length of stay
- `{{bookings}}` — List of reserved experiences
