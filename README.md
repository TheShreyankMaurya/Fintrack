# FinTrack: Personal Expense Tracker

A full-stack web app for logging daily expenses, setting monthly budgets per category and seeing where your money goes. It shows spending trends on a dashboard and warns you when a category is close to, or over, its limit.

Built as a college minor project with **React**, **Node.js**, **Express** and **MongoDB**.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Material UI](https://img.shields.io/badge/Material%20UI-6-007FFF?logo=mui&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)

---

## Features

- **Dashboard** with total spent, budget left, top category and transaction count, plus a six-month bar chart, a category donut chart and recent expenses.
- **Expense management:** add, edit and delete expenses with amount, category, payment mode, date and an optional note.
- **Search and filters:** search by description, filter by category and date range, with server-side pagination.
- **Monthly budgets** per category with progress bars and clear status labels: _On track_, _Nearing limit_ and _Over budget_.
- **Automatic budget warnings:** saving an expense tells you straight away if that category is at 80% or more of its limit.
- **Month picker** on the dashboard and budgets pages to look back at earlier months.
- **Responsive layout** with a sidebar on desktop and a drawer menu on phones.
- **Proper feedback:** loading spinners, error messages with retry, empty states, delete confirmation and snackbar notifications.

## Tech stack

| Layer     | Technology                                                    |
| --------- | ------------------------------------------------------------- |
| Frontend  | React 18, Vite, React Router DOM v6, Material UI v6, Recharts |
| API calls | Native `fetch`, wrapped in a single `api.js` module           |
| Backend   | Node.js, Express                                              |
| Database  | MongoDB with Mongoose                                         |

The app has no login: it is a single-user tool, so there is no signup, login or session handling.

## Architecture

```
React (Vite, :5173)  ──fetch /api/*──▶  Vite dev proxy  ──▶  Express API (:5001)  ──▶  MongoDB
```

- In development, Vite forwards every `/api` request to the Express server, so the browser never has to deal with CORS.
- The backend follows a **routes → controllers → services → models** structure. Budget logic (status calculation and warnings) lives in a service so both the budgets and dashboard endpoints share it.
- Aggregations such as monthly totals and spend per category run in MongoDB with `$group` pipelines instead of being computed in the browser.

### Data model

**Expense**

| Field         | Type   | Notes                                                    |
| ------------- | ------ | -------------------------------------------------------- |
| `description` | String | required, max 120 characters                             |
| `amount`      | Number | required, greater than 0                                 |
| `category`    | String | `Food`, `Transport`, `Shopping`, `Bills`, `Fun`, `Other` |
| `paymentMode` | String | `UPI`, `Cash`, `Card`, `Net banking`                     |
| `date`        | Date   | required                                                 |
| `note`        | String | optional, max 300 characters                             |

**Budget**

| Field      | Type   | Notes                                 |
| ---------- | ------ | ------------------------------------- |
| `category` | String | unique, one limit per category        |
| `limit`    | Number | monthly limit, applies to every month |

---

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer
- MongoDB, either installed locally or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/fintrack.git
cd fintrack
```

### 2. Start the backend

```bash
cd server
npm install
cp .env.example .env     # then edit MONGO_URI if you use Atlas
npm run seed             # optional: loads sample data (clears existing data)
npm run dev              # API running on http://localhost:5001
```

Check that it works by opening <http://localhost:5001/api/health>. You should see `{"status":"ok"}`.

### 3. Start the frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev              # app running on http://localhost:5173
```

Open <http://localhost:5173> in your browser.

### Environment variables

**`server/.env`**

| Variable        | Default                              | Purpose                      |
| --------------- | ------------------------------------ | ---------------------------- |
| `PORT`          | `5001`                               | Port the API listens on      |
| `MONGO_URI`     | `mongodb://127.0.0.1:27017/fintrack` | MongoDB connection string    |
| `CLIENT_ORIGIN` | `http://localhost:5173`              | Frontend URL allowed by CORS |

**Client (only needed for a separate production API):**

| Variable       | Purpose                                                             |
| -------------- | ------------------------------------------------------------------- |
| `VITE_API_URL` | Base URL of the API, for example `https://your-api.example.com/api` |

---

## Pages

| Route                | Page                                                             |
| -------------------- | ---------------------------------------------------------------- |
| `/`                  | Dashboard: summary cards, charts, recent expenses, budget status |
| `/expenses`          | Expense list with search, filters and pagination                 |
| `/expenses/new`      | Add expense form                                                 |
| `/expenses/:id/edit` | Edit expense form                                                |
| `/budgets`           | Monthly budget per category with progress and alerts             |

## API reference

Base URL: `http://localhost:5001/api`

| Method | Endpoint                   | Description                                                                                 |
| ------ | -------------------------- | ------------------------------------------------------------------------------------------- |
| GET    | `/health`                  | Health check                                                                                |
| GET    | `/expenses`                | List expenses. Query: `search`, `category`, `from`, `to`, `page`, `limit`                   |
| GET    | `/expenses/:id`            | Get one expense                                                                             |
| POST   | `/expenses`                | Create an expense. The response includes a `warning` if the category is near or over budget |
| PUT    | `/expenses/:id`            | Update an expense                                                                           |
| DELETE | `/expenses/:id`            | Delete an expense                                                                           |
| GET    | `/budgets?month=YYYY-MM`   | Every category with its limit, amount spent, percent used and status                        |
| PUT    | `/budgets/:category`       | Set or change a limit, body: `{ "limit": 5000 }`                                            |
| DELETE | `/budgets/:category`       | Remove a limit                                                                              |
| GET    | `/dashboard?month=YYYY-MM` | Totals, monthly trend, category split, recent expenses and budget status                    |

**Example: create an expense**

```bash
curl -X POST http://localhost:5001/api/expenses \
  -H "Content-Type: application/json" \
  -d '{"description":"Swiggy order","amount":420,"category":"Food","paymentMode":"UPI","date":"2026-10-20"}'
```

```json
{
    "expense": {
        "_id": "...",
        "description": "Swiggy order",
        "amount": 420,
        "category": "Food"
    },
    "warning": {
        "status": "near",
        "category": "Food",
        "message": "Food has used 88% of its monthly budget."
    }
}
```

`warning` is `null` when the category is within budget or has no limit set.

## Project structure

```
fintrack/
├── server/
│   ├── server.js              entry point
│   ├── seed.js                sample data script
│   ├── config/                database connection, categories, payment modes
│   ├── models/                Expense and Budget (Mongoose)
│   ├── controllers/           request handlers
│   ├── routes/                URL to controller mapping
│   ├── services/              budget status and warning logic
│   ├── middleware/            error handling
│   └── utils/                 date helpers, async wrapper
└── client/
    └── src/
        ├── main.jsx, App.jsx  providers and routes
        ├── theme.js           Material UI theme
        ├── api/api.js         all fetch calls
        ├── components/        Layout, StatCard, BudgetProgress, dialogs and more
        └── pages/             Dashboard, Expenses, ExpenseForm, Budgets, NotFound
```

---

## Troubleshooting

**Every page shows "Request failed (403)" on a Mac.**
macOS uses port 5000 for AirPlay Receiver, which answers every request with an empty 403. This project uses port **5001** to avoid that. If you changed the port back to 5000, either change it again or turn off AirPlay Receiver under _System Settings → General → AirDrop & Handoff_.

**The frontend still fails after changing the API port.**
Vite only reads its config at startup. Stop the client with `Ctrl+C` and run `npm run dev` again. The dev server uses `strictPort`, so it stops with an error if port 5173 is already taken instead of silently moving to another port.

**`Could not connect to MongoDB`.**
Make sure MongoDB is running locally, or that `MONGO_URI` in `server/.env` points to a reachable Atlas cluster with your IP allowed.

## Production build

```bash
cd client
npm run build        # output in client/dist
```

Set `VITE_API_URL` before building if the API lives on a different domain, and set `CLIENT_ORIGIN` in the server `.env` to the frontend's URL.

## Future scope

- User accounts and authentication (JWT) for multi-user use
- CSV and PDF export of expenses
- Recurring expenses and reminders
- Spending prediction and unusual-expense detection
- Multi-currency support
- Shared budgets for families and roommates
- Automatic expense import from bank statements or UPI SMS

## Author

**Shreyank Maurya**
· [GitHub](https://github.com/TheShreyankMaurya) · [LinkedIn](https://www.linkedin.com/in/TheShreyankMaurya)

**Abhishek Mishra**
· [LinkedIn](https://www.linkedin.com/in/abhishek-mishra-830b39375)
