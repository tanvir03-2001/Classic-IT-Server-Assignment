# Mini ERP — Backend API

Inventory & Sales Management System REST API built with **Node.js**, **Express**, **TypeScript**, **MongoDB**, and **Cloudinary**.

## Live URL

| Service | URL |
| ------- | --- |
| API     | `https://mini-erp-api-zeta.vercel.app` |
| Frontend | `https://mini-erp-client-ebon.vercel.app` |

---

## Project Setup & Installation Guide

### Project Overview

```
Tanvir Assaingment/
├── Server/                     # Backend API (Express + MongoDB + Cloudinary)
│   ├── api/
│   │   └── index.ts            # Vercel serverless entry
│   ├── src/
│   │   ├── app.ts              # Express app & routes
│   │   ├── server.ts           # Local dev server
│   │   ├── config/             # DB, env, Cloudinary, default users
│   │   ├── constants/          # Image upload rules
│   │   ├── features/           # user, product, sale, dashboard
│   │   ├── middleware/         # auth, RBAC, validation, upload
│   │   └── utils/              # ApiError, QueryBuilder, Cloudinary
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
└── Client/                     # Frontend app (React + Vite)
    ├── src/
    ├── .env.example
    ├── vercel.json
    └── package.json
```

### Tech Stack

| Layer        | Technology |
| ------------ | ---------- |
| Runtime      | Node.js 18+ |
| Framework    | Express 4 |
| Language     | TypeScript |
| Database     | MongoDB + Mongoose |
| Auth         | JWT + bcrypt |
| Validation   | Zod |
| File upload  | Multer (memory) → Cloudinary |
| Deployment   | Vercel Serverless |

### Prerequisites

| Tool       | Version   | Notes                                      |
| ---------- | --------- | ------------------------------------------ |
| Node.js    | v18+      | [nodejs.org](https://nodejs.org)           |
| npm        | v9+       | Included with Node.js                      |
| MongoDB    | v6+       | Local install or MongoDB Atlas connection  |
| Cloudinary | Free tier | [cloudinary.com](https://cloudinary.com) — required for product images |

**MongoDB (local):** Install MongoDB Community Server and ensure the service is running on `mongodb://localhost:27017`.

**MongoDB Atlas (cloud):** Create a free cluster, copy the connection string, and set it as `MONGODB_URI` in `.env`.

**Cloudinary:** Create a free account → Dashboard → **Settings → API Keys** → copy `Cloud name`, `API Key`, and `API Secret` into `.env`.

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
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
CLOUDINARY_FOLDER=mini-erp/products
```
I have attached the Cloudinary environment variables (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`) in the email. Just add these values to your `.env` file, and it will work. There is no need to create a new Cloudinary account or set up anything else.

| Variable         | Description                          | Default                              |
| ---------------- | ------------------------------------ | ------------------------------------ |
| `PORT`           | Server port                          | `5000`                               |
| `MONGODB_URI`    | MongoDB connection string            | `mongodb://localhost:27017/mini-erp` |
| `JWT_SECRET`     | Secret key for JWT signing           | *(must change in production)*        |
| `JWT_EXPIRES_IN` | Token expiry duration                | `7d`                                 |
| `CLIENT_URL`     | Frontend URL (for CORS)              | `http://localhost:5173`              |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name         | *(required for image upload)*        |
| `CLOUDINARY_API_KEY`    | Cloudinary API key            | *(required for image upload)*        |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret         | *(required for image upload)*        |
| `CLOUDINARY_FOLDER`     | Cloudinary upload folder      | `mini-erp/products`                  |

### 3. Start the development server

Default users are created automatically on the first database connection if they do not already exist (admin, manager, employee). This works in both local development and Vercel serverless.

```bash
npm run dev
```

On first run you may see:

```
MongoDB connected successfully
Default user created: admin@erp.com
Default user created: manager@erp.com
Default user created: employee@erp.com
Server running on port 5000
```

### 4. Verify the API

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

### 7. Deploy to Vercel

1. Push the `Server` folder to a GitHub repository
2. Import the project in [Vercel](https://vercel.com)
3. Set environment variables:

| Variable | Required |
| -------- | -------- |
| `MONGODB_URI` | Yes — MongoDB Atlas connection string |
| `JWT_SECRET` | Yes |
| `CLIENT_URL` | Yes — frontend URL(s), comma-separated |
| `CLOUDINARY_CLOUD_NAME` | Yes |
| `CLOUDINARY_API_KEY` | Yes |
| `CLOUDINARY_API_SECRET` | Yes |
| `CLOUDINARY_FOLDER` | Optional — default `mini-erp/products` |

4. Deploy — Vercel uses `api/index.ts` as the serverless entry point

> Default users are created on the first API request that connects to the database (not only on `server.ts` startup).

### Available Scripts

| Script          | Description                         |
| --------------- | ----------------------------------- |
| `npm run dev`   | Start dev server with hot reload    |
| `npm run build` | Compile TypeScript to `dist/`       |
| `npm start`     | Run compiled production build       |
| `npm run lint`  | Run ESLint                          |

### Troubleshooting

| Issue | Solution |
| ----- | -------- |
| `MongoDB connection error` | Ensure MongoDB is running and `MONGODB_URI` is correct |
| `EADDRINUSE` port 5000 | Stop the other process or change `PORT` in `.env` |
| CORS error from frontend | Set `CLIENT_URL=http://localhost:5173` in Server `.env` |
| Login fails / invalid credentials | Start the backend (`npm run dev`); default users are created on first startup |
| Product list is empty | Add products from the **Products** page in the app (admin or manager) |
| Product image upload fails | Verify Cloudinary credentials; use JPG, PNG, GIF, WebP, BMP, or TIFF under 5 MB |
| `Unsupported image format` | AVIF/HEIC and other formats are not supported — use JPG or PNG |
| `Failed to upload image to Cloudinary` | Check API key/secret and Cloudinary account status |

---

## Admin Login Credentials

When the server starts, it ensures these default accounts exist (created only if missing):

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
      "image": "https://res.cloudinary.com/your-cloud/image/upload/v123/mini-erp/products/mouse.jpg",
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

Create a new product with an image upload to **Cloudinary**.

**Auth:** Required (`products:create`)

**Content-Type:** `multipart/form-data`

> The image is uploaded to Cloudinary by the backend. The API stores the Cloudinary URL in `image`.

| Field           | Type   | Required | Rules                |
| --------------- | ------ | -------- | -------------------- |
| `name`          | string | Yes      | Non-empty            |
| `sku`           | string | Yes      | Non-empty; auto-generates unique SKU if duplicate (e.g. `TANVIR-2`) |
| `category`      | string | Yes      | Non-empty            |
| `purchasePrice` | number | Yes      | ≥ 0                  |
| `sellingPrice`  | number | Yes      | ≥ 0                  |
| `stockQuantity` | number | Yes      | Integer, ≥ 0         |
| `image`         | file   | Yes      | JPG, PNG, GIF, WebP, BMP, or TIFF — max 5 MB |

**Response `201`:** Created product in `data`.

---

#### `PUT /api/products/:id`

Update an existing product. All fields are optional; include `image` only when replacing the product image. Replacing or deleting a product removes the previous image from Cloudinary.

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

### Product Images (Cloudinary)

Product images are uploaded to **Cloudinary** by the backend. The API stores:

- `image` — full Cloudinary URL (returned to frontend)
- `imagePublicId` — used internally to delete images from Cloudinary

No images are stored on the server filesystem.

| Rule | Value |
| ---- | ----- |
| Allowed formats | JPG, PNG, GIF, WebP, BMP, TIFF |
| Max file size | 5 MB |
| Storage | Cloudinary folder (`CLOUDINARY_FOLDER`) |

**Lifecycle:**

- **Create** — image uploaded to Cloudinary, URL saved in database
- **Update (new image)** — new image uploaded, old image deleted from Cloudinary
- **Delete product** — product removed from database, image deleted from Cloudinary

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
| 409  | Duplicate value (e.g. email)                 |
| 500  | Internal server error                        |

---

## Related Docs

- [Client README](../Client/README.md) — Frontend setup guide
- [Project Overview](../PROJECT_OVERVIEW.md) — Full project architecture
- [Interview Questions](../INTERVIEW_QUESTIONS.md) — Interview Q&A
