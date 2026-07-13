# Ledger — Expense Tracker Dashboard

A real-time expense tracker built with vanilla HTML/CSS/JS and `localStorage`. Employees submit expenses; managers search, filter, approve/reject, and see live charts — all client-side, no backend.

## Features

- **Employee side:** submit / edit / delete expenses, view own submissions by name
- **Manager side:** view all expenses, approve/reject, search by employee, filter by category/status/date range, sort, paginate
- **Dashboard stats:** total submitted, approved total, pending count, rejected count
- **Charts (Chart.js):** spend by category (doughnut), spend by month (bar) — both reactive to active filters
- **Extras:** dark mode, CSV export, JSON import, toast notifications, delete confirmation modal, inline form validation, responsive layout

## Data model

```js
{
  id,          
  employeeName,
  category,      
  amount,
  date,         
  description,
  status,      
  createdAt      
}
```

Business rules: approved expenses are locked (no edit/delete); rejected → approved and approved → rejected transitions are blocked once approved; amounts must be positive numbers under 10,000,000; dates can't be in the future; names are trimmed and capped at 50 chars; descriptions capped at 200 chars.

## Run locally

No build step. Just open `index.html` in a browser, or serve it:

```bash
npx serve .
# or
python3 -m http.server 5500
```

## Deploy to Vercel

```bash
npm i -g vercel
vercel
```

Or connect the GitHub repo in the Vercel dashboard and deploy — it's a static site, so no framework preset or build command is needed (Output Directory: `.`).

## Push to GitHub

```bash
git init
git add .
git commit -m "Ledger: expense tracker dashboard"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```

## Folder structure

```
expense-tracker/
├── index.html
├── css/style.css
├── js/
│   ├── storage.js      # localStorage read/write + corrupted-data handling
│   ├── validation.js    # field + form validation rules
│   ├── filters.js       # search / filter / sort
│   ├── charts.js        # Chart.js category + month charts
│   ├── ui.js             # DOM rendering (cards, stats, toasts, modal)
│   └── app.js            # state + event wiring
└── README.md
```
