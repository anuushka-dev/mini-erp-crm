# Mini-ERP CRM

A full-stack Mini-ERP application for customer management, product management,
inventory control, sales challans, role-based access control, and challan PDF export.

## Features

- JWT-based authentication
- Role-based access control
- Customer CRM
- Customer follow-ups
- Product master management
- Inventory and stock movements
- Low-stock monitoring
- Sales challan creation
- Challan confirmation and cancellation
- Atomic stock deduction during challan confirmation
- Historical product snapshots on challan items
- Challan PDF export
- Dockerized frontend, backend, and PostgreSQL
- GitHub Actions CI

## User Roles

### ADMIN

Full access to customers, products, inventory, and challans.

### SALES

- Manage customers
- View products
- View inventory
- Create, update, confirm, and cancel challans

### WAREHOUSE

- View customers
- Manage products
- Manage inventory and stock movements
- View challans

### ACCOUNTS

- Read-only access to customers
- Read-only access to products
- Read-only access to inventory
- Read-only access to challans

Role restrictions are enforced on the backend. Frontend visibility only reflects
those permissions.

## Tech Stack

### Frontend

- React
- TypeScript
- Vite
- React Router
- Axios

### Backend

- Node.js
- Express
- TypeScript
- JWT
- bcryptjs
- Zod
- PDFKit

### Database

- PostgreSQL
- Prisma

### Infrastructure

- Docker
- Docker Compose
- Nginx
- GitHub Actions

## Project Structure

```text
Mini-ERP/
├── frontend/
│   ├── src/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   └── services/
│   ├── Dockerfile
│   └── nginx.conf
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── modules/
│   │   ├── services/
│   │   └── utils/
│   ├── prisma/
│   └── Dockerfile
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── docker-compose.yml
├── .env
└── README.md