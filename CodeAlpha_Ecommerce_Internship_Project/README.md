# ShopEasy — CodeAlpha Full Stack Internship Task 1

A simple full-stack e-commerce website built with HTML, CSS, JavaScript, Node.js, Express.js and MongoDB.

## Features
- Product listing, search and category filter
- User registration and login
- Password hashing with bcrypt
- JWT-protected order placement
- Shopping cart with quantity controls
- Order processing and database storage
- Stock validation and stock reduction

## Requirements
- Node.js (LTS)
- MongoDB Community Server running locally, or a MongoDB Atlas connection
- VS Code (recommended)

## Setup
1. Extract the ZIP and open this folder in VS Code.
2. Open a terminal in this folder and run:
   ```bash
   npm install
   ```
3. Copy `.env.example` to a new file named `.env`.
4. Set `MONGODB_URI` and a long random `JWT_SECRET` in `.env`.
5. Start MongoDB if using a local database.
6. Add sample products:
   ```bash
   npm run seed
   ```
7. Start the application:
   ```bash
   npm run dev
   ```
   or `npm start`.
8. Open `http://localhost:5000`.

## Project structure
```text
codealpha-ecommerce/
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── src/
│   ├── middleware/auth.js
│   ├── models/User.js
│   ├── models/Product.js
│   ├── models/Order.js
│   └── routes/
│       ├── auth.js
│       ├── products.js
│       └── orders.js
├── .env.example
├── .gitignore
├── package.json
├── seed.js
└── server.js
```

## API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login and receive JWT |
| GET | `/api/products` | List/search/filter products |
| GET | `/api/products/:id` | Get one product |
| POST | `/api/orders` | Place an order (login required) |
| GET | `/api/orders/my-orders` | View logged-in user's orders |
| GET | `/api/health` | Check API status |

## Database collections
- **users**: name, email, hashed password
- **products**: name, description, price, image, category, stock
- **orders**: user, items, total, delivery address, status

## Suggested testing checklist
- Register a new user and try logging in.
- Search for a product and filter by category.
- Add products to cart and change quantities.
- Try checkout while logged out (should be blocked).
- Log in, enter a delivery address and place an order.
- Confirm that the order is saved and product stock decreases.

## Important notes
- This is an internship/demo project. Do not use real payment details.
- For production, add input validation, rate limiting, secure cookie-based sessions, CSRF protection, transactional stock updates, admin product management, and a proper payment provider.
- The demo cart is stored in the browser; products, users and orders are stored in MongoDB.
