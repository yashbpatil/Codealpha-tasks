# ShopEasy - E-commerce Store

A simple full-stack e-commerce website built for a 3rd-year Computer Science portfolio / internship submission.

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript (Vanilla)
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Auth:** JWT + bcrypt

## Features

### Authentication
- Register / Login / Logout
- JWT-based protected routes
- Role-based access (user / admin)

### Products
- Product listing with search & category filter
- Product details page
- Responsive product cards

### Shopping Cart
- Add / Remove / Update quantity
- Cart stored in localStorage
- Total price calculation

### Checkout & Orders
- Shipping address form
- Place order (reduces stock)
- Order history & order details
- Order confirmation

### Admin Panel
- Add / Edit / Delete products
- View all orders
- Update order status

## Project Structure

```
ecommerce-store/
├── frontend/
│   ├── css/style.css
│   ├── js/
│   │   ├── main.js      # Shared utilities, cart, auth helpers
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── cart.js
│   │   ├── orders.js
│   │   └── admin.js
│   ├── pages/
│   │   ├── login.html
│   │   ├── register.html
│   │   ├── product-details.html
│   │   ├── cart.html
│   │   ├── checkout.html
│   │   ├── orders.html
│   │   ├── order-details.html
│   │   └── admin.html
│   └── index.html
├── backend/
│   ├── config/db.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   └── Order.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   └── orders.js
│   ├── middleware/auth.js
│   ├── seed.js
│   └── server.js
├── uploads/
├── .env.example
├── .env
├── package.json
└── README.md
```

## Prerequisites

- Node.js (v16+)
- MongoDB running locally (or MongoDB Atlas URI)

## Setup Instructions

1. **Clone / navigate to project**
   ```bash
   cd ecommerce-store
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   - Copy `.env.example` to `.env` (already done)
   - Update `MONGODB_URI` if needed (default: `mongodb://127.0.0.1:27017/ecommerce_store`)
   - Change `JWT_SECRET` for production

4. **Start MongoDB** (if local)
   ```bash
   # macOS with Homebrew
   brew services start mongodb-community

   # Linux
   sudo systemctl start mongod

   # Or use MongoDB Atlas cloud connection string
   ```

5. **Seed sample data**
   ```bash
   npm run seed
   ```

6. **Start the server**
   ```bash
   npm start
   ```

7. **Open in browser**
   ```
   http://localhost:5000
   ```

## Test Credentials

| Role  | Email             | Password  |
|-------|-------------------|-----------|
| Admin | admin@store.com   | admin123  |
| User  | user@store.com    | user123   |

## API Endpoints

### Auth
- `POST /api/auth/register` – Register
- `POST /api/auth/login` – Login
- `GET  /api/auth/me` – Current user (protected)

### Products
- `GET    /api/products` – List (supports `?search=&category=`)
- `GET    /api/products/:id` – Details
- `POST   /api/products` – Create (admin)
- `PUT    /api/products/:id` – Update (admin)
- `DELETE /api/products/:id` – Delete (admin)

### Orders
- `POST /api/orders` – Place order (protected)
- `GET  /api/orders/my` – My orders (protected)
- `GET  /api/orders/:id` – Order details (protected)
- `GET  /api/orders` – All orders (admin)
- `PUT  /api/orders/:id/status` – Update status (admin)

## Notes

- Cart is stored in browser localStorage (cleared after successful order)
- Images use Unsplash URLs (or placeholder)
- Prices are in INR (₹)
- Designed to be simple and clean for college/internship evaluation
- No payment gateway (order is placed directly)

## License

MIT – Free to use for academic purposes.
