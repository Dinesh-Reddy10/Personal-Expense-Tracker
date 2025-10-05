# Personal Expense Tracker - Expenso

## Overview
This is a pure HTML/CSS/Vanilla JavaScript Personal Expense Tracker. It uses Local Storage for persistence and provides:
- Add / Edit / Delete expenses
- Category management (pre-defined + add custom)
- Filters by category and date range
- Search and sorting
- Summary dashboard with pie and bar charts (SVG)
- Responsive, mobile-first UI with glass-morphism styling

## How to run
1. Download and unzip the project.
2. Open `index.html` in any modern browser (Chrome, Edge, Firefox, Safari).
No server required.

## Notes
- Date handling uses ISO internally (`YYYY-MM-DD`) and displays a friendly format.
- Currency formatting uses the browser `Intl.NumberFormat` (default locale, INR currency symbol shown).
- Charts are pure SVG generated on the client.

## Sample expense object
```
{
  id: "timestamp-randomid",
  amount: 45.75,
  date: "2024-01-15",
  note: "Dinner with friends",
  category: "Food",
  createdAt: "2024-01-15T10:30:00Z"
}
```

## Browser compatibility
Works on modern evergreen browsers. Tested with Chrome and Firefox.
