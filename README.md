# Personal Finance Manager (MERN Stack)

A clean, modern, and professional Personal Finance Manager web application built with the MERN stack (React, Node.js, Express, MongoDB), styled using Tailwind CSS v3, and visualized using Chart.js.

## Features

- **User Authentication**: Secure Sign Up and Login using JWT and password hashing (bcrypt).
- **Dashboard Summary**: Real-time totals for Balance, Income, Expenses, and Savings.
- **Budget Tracker**: Monthly budget setting and tracking with dynamic progress bar visualizers.
- **Visual Analytics**:
  - Interactive **Pie Chart** breaking down expenses by category (Food, Travel, Bills, Shopping, Health, Others).
  - Interactive **Line Chart** depicting monthly spending trends.
- **Transaction Manager**: Full CRUD operations (Add, Edit, Delete) for Income and Expenses.
- **Advanced Filtering**: Live search, category filtering, and transaction type sorting.
- **User Profile**: Modify monthly budget limits and view account details.
- **Responsive Sidebar Layout**: Beautiful sidebar-based design optimized for both mobile and desktop viewports.
- **Dark & Light Themes**: Sleek dark/light mode toggle with state saved in storage.

---

## Directory Structure

```text
personal-finance-manager/
├── package.json              # Root package (npm install & start concurrently)
├── README.md                 # Setup & running instructions
├── backend/
│   ├── package.json          # Express dependencies
│   ├── server.js             # Express app entry point
│   ├── config/db.js          # MongoDB connection
│   ├── controllers/          # Business logic (Auth & Transactions)
│   ├── middleware/           # Auth verification middleware
│   ├── models/               # MongoDB Mongoose Schemas (User & Transaction)
│   └── routes/               # API route definitions
└── frontend/
    ├── package.json          # React, Tailwind, Chart.js dependencies
    ├── vite.config.js        # Vite config
    ├── tailwind.config.js    # Tailwind v3 config (dark mode enabled)
    ├── postcss.config.js     # PostCSS config
    ├── index.html            # Main HTML wrapper
    └── src/
        ├── main.jsx          # Entry point
        ├── index.css         # Global styles & Tailwind imports
        ├── App.jsx           # Views router/layout controller
        ├── context/          # State management (AuthContext)
        ├── utils/            # API Axios configuration
        └── components/       # Interface screens (Dashboard, Transactions, etc.)
```

---

## Prerequisites

- **Node.js** (v16+ recommended)
- **MongoDB** (running locally or a MongoDB Atlas URI)

---

## Setup & Running Instructions

### 1. Configure the Backend Environment
Create a `.env` file inside the `backend` folder:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/personal_finance_manager
JWT_SECRET=your_jwt_secret_key_here
```
*(Replace `your_jwt_secret_key_here` with a secure random key of your choice).*

### 2. Install Dependencies
From the **root folder** of the project, run the helper command to install dependencies for root, backend, and frontend folders:
```bash
npm run install-all
```

### 3. Run the Application
To run both the backend Express server and Vite React frontend in development mode simultaneously:
```bash
npm start
```

Alternatively, you can run them individually:
- **Run Backend only**: `npm run backend` (starts on [http://localhost:5000](http://localhost:5000))
- **Run Frontend only**: `npm run frontend` (starts on [http://localhost:5173](http://localhost:5173))
