# Lumora Market

Lumora Market is a full-stack e-commerce website built with Node.js, Express, MongoDB, Mongoose, EJS, Bootstrap 5, CSS, and vanilla JavaScript.

**Slogan:** Shop smarter. Live brighter.

## Features

- User registration, login, logout, session authentication
- Product listing, search, filters, sorting, and product details
- Session-based shopping cart with quantity updates and remove actions
- Checkout, order creation, order success, dashboard, and order history
- Admin dashboard, product CRUD, product image upload support, and order view
- Language selector UI and currency selector UI
- Responsive Bootstrap 5 layout with custom Lumora styling
- Seed script with 12 sample products and a default admin account

## Tech Stack

- Node.js
- Express.js
- MongoDB with Mongoose
- EJS
- Bootstrap 5
- CSS and vanilla JavaScript
- bcryptjs, express-session, connect-mongo, method-override, multer, slugify

## Folder Structure

```text
.vscode/
config/
middleware/
models/
public/
  css/
  js/
  uploads/
routes/
views/
  admin/
  partials/
index.js
seed.js
package.json
README.md
```

## Setup

Install dependencies:

```bash
npm install
```

Configure environment variables in `.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/lumora_market
SESSION_SECRET=lumora_market_secret
```

Seed products and the default admin account:

```bash
npm run seed
```

Run the app:

```bash
npm run dev
```

Open:

```text
http://localhost:5000
```

## Default Admin

After running `npm run seed`, you can log in with:

```text
Email: admin@lumoramarket.com
Password: Admin12345!
```

## Notes

- CSS lives in `public/css/style.css`.
- Browser JavaScript lives in `public/js/main.js` and `public/js/cart.js`.
- Views live in `views/`.
- Express routes live in `routes/`.
- Mongoose models live in `models/`.
- Uploaded files are stored in `public/uploads/`.
