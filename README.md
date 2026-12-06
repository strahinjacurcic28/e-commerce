# NOVA — Full-Stack E-Commerce Platform

NOVA is a full-stack e-commerce application for a fictional premium fashion brand, built to demonstrate modern frontend and backend development practices.

The platform provides a complete online shopping experience, including product browsing, filtering, product details, shopping cart management, user authentication, and checkout. It also includes backend infrastructure for managing application data and business logic.

## Features

### Customer Experience
- Responsive, modern storefront.
- Product catalogue with search, filtering, and sorting.
- Individual product detail pages.
- Product variants and selection.
- Shopping cart with quantity management.
- User registration and authentication.
- Checkout and order management.
- User account functionality.
- Wishlist functionality (if implemented).

### Administration
- Admin dashboard.
- Product management (CRUD).
- Category management.
- Order management.
- Inventory management.
- Role-based access control.

*Only retain features that are actually implemented and working.*

## Tech Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- React Router

### Backend
- Node.js
- Express
- TypeScript
- MySQL
- JWT Authentication
- bcrypt
- Zod

### Development Tools
- Git and GitHub
- npm
- Vitest / Supertest (if implemented)
- Stripe (if implemented)

## Project Structure

```text
NOVA/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── services/
│   │   ├── types/
│   │   └── data/
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── middleware/
│   │   ├── config/
│   │   └── types/
│   └── package.json
│
├── database/
│   └── schema.sql
│
└── README.md
```

*Adjust this structure to match the actual repository.*

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MySQL
- Git

### 1. Clone the repository

```bash
git clone https://github.com/strahinjacurcic28/e-commerce.git
cd e-commerce
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_NAME=nova

JWT_SECRET=your_secure_random_secret
```

Use the actual environment variable names expected by your backend configuration.

### 3. Set up the database

Create the MySQL database and execute the provided SQL schema:

```sql
CREATE DATABASE nova;
```

Then import the database schema:

```bash
mysql -u your_mysql_user -p nova < ../database/schema.sql
```

Adjust the schema path if your SQL file is stored elsewhere.

### 4. Start the backend

```bash
npm run dev
```

### 5. Configure and start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at the local Vite development URL displayed in your terminal.

## Environment Variables

Never commit real credentials or `.env` files to GitHub.

Provide a `.env.example` containing the required variable names and placeholder values so other developers can configure the application.

## Architecture

NOVA uses a separated frontend and backend architecture.

The frontend handles the user interface, navigation, application state, and communication with the backend through HTTP requests.

The backend follows a layered structure:

- **Routes:** Define API endpoints.
- **Controllers:** Handle incoming requests and responses.
- **Services:** Contain business logic.
- **Repositories:** Handle database operations.
- **Middleware:** Handle authentication, authorization, validation, and errors.

MySQL is used for persistent relational data storage.

## Screenshots

Add screenshots of the main application pages here:

- Homepage
- Shop / Product Catalogue
- Product Details
- Shopping Cart
- Checkout
- Login / Register
- Admin Dashboard

## Future Improvements

Potential areas for further development include:

- Expanded automated test coverage.
- Performance optimization.
- Additional payment integrations.
- Enhanced analytics and reporting.
- Further accessibility improvements.

## Author

Developed by **[Your Name]** as a portfolio project to demonstrate full-stack web development skills.

GitHub: https://github.com/strahinjacurcic28
