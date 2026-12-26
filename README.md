# CodeAlpha E-commerce Store
Author: Anayat Ali Khan. CodeAlpha Internship, Task 1 (Full Stack Development).

**Objective:** a working online store with secure accounts, cart, checkout and administration.

## Features
Product search, category filter and sorting; product details; cart; Cash on Delivery checkout; order history; profile; admin dashboard (statistics, products, stock, order status, customers).

**Stack:** HTML, CSS, vanilla JavaScript, Node.js, Express 5, MongoDB, Mongoose, JWT, bcryptjs.

## Structure
`frontend/` (one page, hash-routed views, in `css/` and `js/`) and `backend/` (`config`, `models`, `middleware`, `routes`, `utils`, `server.js`, `test.js`).

## Screenshots
Add your own after running the app.

## Setup
Needs Node.js 18+ and MongoDB (local or Atlas).
```
cd backend
npm install
cp .env.example .env
npm run seed
npm start
```
Open http://localhost:5000. The backend serves the frontend.

| Variable | Meaning |
|---|---|
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Random text, 32+ characters |
| PORT | Default 5000 |
| CLIENT_URL | Frontend origin, only if hosted separately |
| ADMIN_EMAIL, ADMIN_PASSWORD | Used by `npm run seed` to create the admin (10+ character password). Use an email not already registered. |

## API (under /api)
| Endpoint | Access |
|---|---|
| POST /auth/register, /auth/login | Public |
| GET /auth/me | Logged in |
| GET /products?q=&category=&sort=low,high,name ; GET /products/:id | Public |
| POST /products ; PUT, DELETE /products/:id | Admin |
| POST /orders ; GET /orders, /orders/:id | Own orders only |
| GET /admin/stats, /admin/orders, /admin/users ; PATCH /admin/orders/:id | Admin |

## Testing
With the server running on a test database: `npm test`.

## Deployment
1. Create a MongoDB Atlas cluster and copy its connection string.
2. On Render, set root directory `backend`, build `npm install`, start `npm start`, and add the variables. The whole repository must be present so `frontend/` is served.
3. Run `npm run seed` once with the Atlas URI.
4. Optional separate frontend (Netlify or Vercel): publish `frontend/`, set `API` in `js/api.js` to the backend URL ending in `/api`, and set CLIENT_URL.

## GitHub
```
git init && git add . && git commit -m "CodeAlpha Task 1"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/CodeAlpha_EcommerceStore.git
git push -u origin main
```

## Security
Hashed passwords, server-side roles and prices, rate limits, input validation, escaped output. Never commit `.env`.

## Known limitations
No online payment or image upload (image URLs only). No pagination. Token is kept in localStorage. Stock uses atomic updates with rollback, not transactions, so a server crash mid-order or mid-cancel can leave stock wrong. Categories are managed through products.
