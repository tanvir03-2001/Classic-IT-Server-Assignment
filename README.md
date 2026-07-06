# Mini ERP — Backend API

Inventory & Sales Management System REST API built with **Node.js**, **Express**, **TypeScript**, and **MongoDB**.

---

## Project Setup & Installation Guide

### Project Overview

```
Tanvir Assaingment/
├── Server/          # Backend API (Express + MongoDB)
│   ├── src/
│   ├── uploads/     # Product images (auto-created)
│   ├── .env.example
│   └── package.json
└── Client/          # Frontend app (React + Vite)
    ├── src/
    ├── .env.example
    └── package.json
```

### Prerequisites

| Tool       | Version   | Notes                                      |
| ---------- | --------- | ------------------------------------------ |
| Node.js    | v18+      | [nodejs.org](https://nodejs.org)           |
| npm        | v9+       | Included with Node.js                      |
| MongoDB    | v6+       | Local install or MongoDB Atlas connection  |

**MongoDB (local):** Install MongoDB Community Server and ensure the service is running on `mongodb://localhost:27017`.

**MongoDB Atlas (cloud):** Create a free cluster, copy the connection string, and set it as `MONGODB_URI` in `.env`.

### 1. Install dependencies

```bash
cd Server
npm install
```

### 2. Configure environment variables

Copy the example env file:

```bash
# Linux / macOS
cp .env.example .env

# Windows (PowerShell)
Copy-Item .env.example .env
```

Edit `.env` with your values:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/mini-erp
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

| Variable         | Description                          | Default                              |
| ---------------- | ------------------------------------ | ------------------------------------ |
| `PORT`           | Server port                          | `5000`                               |
| `MONGODB_URI`    | MongoDB connection string            | `mongodb://localhost:27017/mini-erp` |
| `JWT_SECRET`     | Secret key for JWT signing           | *(must change in production)*        |
| `JWT_EXPIRES_IN` | Token expiry duration                | `7d`                                 |
| `CLIENT_URL`     | Frontend URL (for CORS)              | `http://localhost:5173`              |

### 3. Seed the database

Run the seed script to create default users and 4 sample products:

```bash
npm run seed
```

> **Warning:** This deletes all existing **users** and **products** before inserting seed data.

Expected output:

```
Seed completed successfully!

--- Login Credentials ---
Admin:    admin@erp.com / admin123
Manager:  manager@erp.com / manager123
Employee: employee@erp.com / employee123

Created 3 users and 4 sample products.
```

### 4. Start the development server

```bash
npm run dev
```

The API will be available at `http://localhost:5000`.

Verify the server is running:

```bash
# Browser or curl
curl http://localhost:5000/api/health
```

Expected response:

```json
{ "success": true, "message": "API is running" }
```

### 5. Start the frontend (separate terminal)

```bash
cd ../Client
npm install
cp .env.example .env    # or Copy-Item on Windows
npm run dev
```

Open `http://localhost:5173` and log in with admin credentials.

### 6. Production build (optional)

```bash
cd Server
npm run build
npm start
```

### Available Scripts

| Script          | Description                         |
| --------------- | ----------------------------------- |
| `npm run dev`   | Start dev server with hot reload    |
| `npm run build` | Compile TypeScript to `dist/`       |
| `npm start`     | Run compiled production build       |
| `npm run seed`  | Seed database with sample data      |
| `npm run lint`  | Run ESLint                          |

### Troubleshooting

| Issue | Solution |
| ----- | -------- |
| `MongoDB connection error` | Ensure MongoDB is running and `MONGODB_URI` is correct |
| `EADDRINUSE` port 5000 | Stop the other process or change `PORT` in `.env` |
| CORS error from frontend | Set `CLIENT_URL=http://localhost:5173` in Server `.env` |
| `Email already registered` on seed | Run `npm run seed` again (it clears users first) |
| Product image upload fails | `uploads/` folder is created automatically on first upload |

---

## Admin Login Credentials

After running `npm run seed`, the following accounts are available:

| Role     | Email               | Password      |
| -------- | ------------------- | ------------- |
| Admin    | `admin@erp.com`     | `admin123`    |
| Manager  | `manager@erp.com`   | `manager123`  |
| Employee | `employee@erp.com`  | `employee123` |

### Role Permissions

| Permission        | Admin | Manager | Employee |
| ----------------- | :---: | :-----: | :------: |
| `users:read`      | ✅    | ❌      | ❌       |
| `users:create`    | ✅    | ❌      | ❌       |
| `users:update`    | ✅    | ❌      | ❌       |
| `users:delete`    | ✅    | ❌      | ❌       |
| `products:read`   | ✅    | ✅      | ✅       |
| `products:create` | ✅    | ✅      | ❌       |
| `products:update` | ✅    | ✅      | ❌       |
| `products:delete` | ✅    | ✅      | ❌       |
| `sales:read`      | ✅    | ✅      | ✅       |
| `sales:create`    | ✅    | ✅      | ✅       |
| `dashboard:read`  | ✅    | ✅      | ✅       |

> Admin has full access (`*`). User password can only be set at creation — not editable via update.

---

## API Documentation

**Base URL:** `http://localhost:5000`

### Response Format

All successful responses follow this structure:

```json
{
  "success": true,
  "message": "Description of the result",
  "data": {},
  "meta": {}
}
```

Error responses:

```json
{
  "success": false,
  "message": "Error description",
  "errors": []
}
```

### Authentication

Protected routes require a JWT token in the `Authorization` header:

```
Authorization: Bearer <token>
```

Obtain a token via `POST /api/auth/login`.

---

### Health Check

#### `GET /`

Returns API info and available endpoint groups.

**Auth:** None

**Response `200`:**

```json
{
  "success": true,
  "message": "Mini ERP API is running",
  "data": {
    "name": "Mini ERP - Inventory & Sales Management System",
    "version": "1.0.0",
    "health": "/api/health",
    "endpoints": {
      "auth": "/api/auth",
      "products": "/api/products",
      "sales": "/api/sales",
      "dashboard": "/api/dashboard"
    }
  }
}
```

#### `GET /api/health`

**Auth:** None

**Response `200`:**

```json
{
  "success": true,
  "message": "API is running"
}
```

---

### Auth — `/api/auth`

#### `POST /api/auth/login`

Authenticate a user and receive a JWT token.

**Auth:** None

**Request Body:**

```json
{
  "email": "admin@erp.com",
  "password": "admin123"
}
```

| Field      | Type   | Required | Rules              |
| ---------- | ------ | -------- | ------------------ |
| `email`    | string | Yes      | Valid email format |
| `password` | string | Yes      | Min 6 characters   |

**Response `200`:**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "...",
      "name": "Admin User",
      "email": "admin@erp.com",
      "role": "admin",
      "createdAt": "...",
      "updatedAt": "..."
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

---

#### `GET /api/auth/me`

Get the currently authenticated user's profile.

**Auth:** Required

**Response `200`:**

```json
{
  "success": true,
  "message": "Profile fetched successfully",
  "data": {
    "_id": "...",
    "name": "Admin User",
    "email": "admin@erp.com",
    "role": "admin"
  }
}
```

---

#### `GET /api/auth/users`

List all users with search and pagination. Only **admin** can access.

**Auth:** Required (`users:read`)

**Query Parameters:**

| Parameter | Type   | Default | Description                          |
| --------- | ------ | ------- | ------------------------------------ |
| `search`  | string | —       | Search by name or email              |
| `role`    | string | —       | Filter: `admin` \| `manager` \| `employee` |
| `page`    | number | `1`     | Page number                          |
| `limit`   | number | `10`    | Items per page (max 100)             |
| `sort`    | string | —       | Sort field (prefix `-` for descending) |

**Response `200`:**

```json
{
  "success": true,
  "message": "Users fetched successfully",
  "data": [
    {
      "_id": "...",
      "name": "Admin User",
      "email": "admin@erp.com",
      "role": "admin",
      "createdAt": "...",
      "updatedAt": "..."
    }
  ],
  "meta": {
    "total": 3,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

---

#### `POST /api/auth/users`

Create a new user. Only **admin** can access.

**Auth:** Required (`users:create`)

**Request Body:**

```json
{
  "name": "New User",
  "email": "newuser@erp.com",
  "password": "password123",
  "role": "employee"
}
```

| Field      | Type   | Required | Rules                                      |
| ---------- | ------ | -------- | ------------------------------------------ |
| `name`     | string | Yes      | Min 2 characters                           |
| `email`    | string | Yes      | Valid email format                         |
| `password` | string | Yes      | Min 6 characters                           |
| `role`     | string | No       | `admin` \| `manager` \| `employee` (default: `employee`) |

**Response `201`:** Created user in `data` (password excluded).

---

#### `PUT /api/auth/users/:id`

Update a user (name, email, role). Password **cannot** be changed via this endpoint.

**Auth:** Required (`users:update`)

**Request Body:**

```json
{
  "name": "Updated Name",
  "email": "updated@erp.com",
  "role": "manager"
}
```

| Field   | Type   | Required | Rules                                      |
| ------- | ------ | -------- | ------------------------------------------ |
| `name`  | string | No       | Min 2 characters                           |
| `email` | string | No       | Valid email format                         |
| `role`  | string | No       | `admin` \| `manager` \| `employee`         |

**Restrictions:**
- Cannot change your own role
- Cannot update password

**Response `200`:** Updated user in `data`.

---

#### `DELETE /api/auth/users/:id`

Delete a user by ID. Only **admin** can access.

**Auth:** Required (`users:delete`)

**Restrictions:**
- Cannot delete your own account
- Cannot delete the last admin account

**Response `200`:**

```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

---

#### `POST /api/auth/register` (legacy alias)

Same as `POST /api/auth/users`. Kept for backward compatibility.

---

### Products — `/api/products`

All product routes require authentication.

#### `GET /api/products`

List products with search, filter, pagination, and sorting.

**Auth:** Required (`products:read`)

**Query Parameters:**

| Parameter  | Type   | Default | Description                          |
| ---------- | ------ | ------- | ------------------------------------ |
| `search`   | string | —       | Search by name or SKU                |
| `category` | string | —       | Filter by category                   |
| `page`     | number | `1`     | Page number                          |
| `limit`    | number | `10`    | Items per page (max 100)             |
| `sort`     | string | —       | Sort field (prefix `-` for descending) |

**Response `200`:**

```json
{
  "success": true,
  "message": "Products fetched successfully",
  "data": [
    {
      "_id": "...",
      "name": "Wireless Mouse",
      "sku": "WM-001",
      "category": "Electronics",
      "purchasePrice": 15,
      "sellingPrice": 25,
      "stockQuantity": 50,
      "image": "/uploads/sample-mouse.jpg",
      "createdAt": "...",
      "updatedAt": "..."
    }
  ],
  "meta": {
    "total": 4,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

---

#### `GET /api/products/:id`

Get a single product by ID.

**Auth:** Required (`products:read`)

**Response `200`:** Single product object in `data`.

---

#### `POST /api/products`

Create a new product with an image upload.

**Auth:** Required (`products:create`)

**Content-Type:** `multipart/form-data`

| Field           | Type   | Required | Rules                |
| --------------- | ------ | -------- | -------------------- |
| `name`          | string | Yes      | Non-empty            |
| `sku`           | string | Yes      | Non-empty, unique    |
| `category`      | string | Yes      | Non-empty            |
| `purchasePrice` | number | Yes      | ≥ 0                  |
| `sellingPrice`  | number | Yes      | ≥ 0                  |
| `stockQuantity` | number | Yes      | Integer, ≥ 0         |
| `image`         | file   | Yes      | Image file, max 5 MB |

**Response `201`:** Created product in `data`.

---

#### `PUT /api/products/:id`

Update an existing product. All fields are optional; include `image` only when replacing the product image.

**Auth:** Required (`products:update`)

**Content-Type:** `multipart/form-data`

**Response `200`:** Updated product in `data`.

---

#### `DELETE /api/products/:id`

Delete a product by ID.

**Auth:** Required (`products:delete`)

**Response `200`:**

```json
{
  "success": true,
  "message": "Product deleted successfully"
}
```

---

### Sales — `/api/sales`

All sale routes require authentication.

#### `GET /api/sales`

List sales with pagination and sorting.

**Auth:** Required (`sales:read`)

**Query Parameters:**

| Parameter | Type   | Default | Description                          |
| --------- | ------ | ------- | ------------------------------------ |
| `page`    | number | `1`     | Page number                          |
| `limit`   | number | `10`    | Items per page (max 100)             |
| `sort`    | string | —       | Sort field (prefix `-` for descending) |

**Response `200`:**

```json
{
  "success": true,
  "message": "Sales fetched successfully",
  "data": [
    {
      "_id": "...",
      "items": [
        {
          "product": "...",
          "productName": "Wireless Mouse",
          "quantity": 2,
          "unitPrice": 25,
          "subtotal": 50
        }
      ],
      "grandTotal": 50,
      "createdBy": {
        "_id": "...",
        "name": "Admin User",
        "email": "admin@erp.com",
        "role": "admin"
      },
      "createdAt": "...",
      "updatedAt": "..."
    }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

---

#### `GET /api/sales/:id`

Get a single sale by ID.

**Auth:** Required (`sales:read`)

**Response `200`:** Single sale object in `data`.

---

#### `POST /api/sales`

Create a new sale. Stock is deducted automatically; fails if stock is insufficient.

**Auth:** Required (`sales:create`)

**Request Body:**

```json
{
  "items": [
    {
      "product": "674a1b2c3d4e5f6789012345",
      "quantity": 2
    }
  ]
}
```

| Field              | Type   | Required | Rules                    |
| ------------------ | ------ | -------- | ------------------------ |
| `items`            | array  | Yes      | At least one item        |
| `items[].product`  | string | Yes      | Valid product MongoDB ID |
| `items[].quantity` | number | Yes      | Integer, min 1           |

**Response `201`:** Created sale in `data`.

---

### Dashboard — `/api/dashboard`

#### `GET /api/dashboard`

Get dashboard statistics and low-stock products.

**Auth:** Required (`dashboard:read`)

**Query Parameters:**

| Parameter | Type   | Default | Description              |
| --------- | ------ | ------- | ------------------------ |
| `page`    | number | `1`     | Page for low-stock list  |
| `limit`   | number | `10`    | Items per page (max 100) |

**Response `200`:**

```json
{
  "success": true,
  "message": "Dashboard stats fetched successfully",
  "data": {
    "totalProducts": 4,
    "totalSales": 10,
    "totalRevenue": 1250,
    "lowStockProducts": [],
    "lowStockCount": 2,
    "lowStockMeta": {
      "total": 2,
      "page": 1,
      "limit": 10,
      "totalPages": 1
    }
  }
}
```

> Low-stock threshold: products with `stockQuantity` ≤ 5.

---

### Static Files

Product images are served at:

```
GET /uploads/<filename>
```

---

### HTTP Status Codes

| Code | Meaning                                      |
| ---- | -------------------------------------------- |
| 200  | Success                                      |
| 201  | Created                                      |
| 400  | Validation error or bad request                |
| 401  | Authentication required or invalid token     |
| 403  | Insufficient permissions                     |
| 404  | Resource not found                           |
| 409  | Duplicate value (e.g. SKU or email)          |
| 500  | Internal server error                        |
