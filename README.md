# Mini-ERP CRM

A full-stack business application for customer management, inventory, sales challans, role-based access control, and PDF export.

## Why This Project Exists

Mini-ERP demonstrates conventional software engineering outside an ML workflow: authentication, authorization, relational data modeling, transactional state changes, document generation, frontend/backend separation, containerization, and CI.

## Core Features

- JWT authentication
- Backend-enforced role-based access control
- Customer CRM and follow-ups
- Product master management
- Inventory and stock movements
- Low-stock monitoring
- Sales challan lifecycle
- Atomic stock deduction during challan confirmation
- Historical product snapshots on challan items
- Challan PDF export
- Dockerized frontend, backend, and PostgreSQL
- GitHub Actions CI

## Roles

| Role | Responsibilities |
|---|---|
| ADMIN | Full access |
| SALES | Customers, products, inventory, and challans within sales workflows |
| WAREHOUSE | Products, inventory, stock movements, and challan visibility |
| ACCOUNTS | Read-only access across business data |

Role restrictions are enforced by the backend. Frontend visibility reflects those permissions but is not the authorization boundary.

## Architecture

```text
React + TypeScript
        │
        ▼
     Axios
        │
        ▼
Express + TypeScript
        │
 ┌──────┼───────────────┐
 ▼      ▼               ▼
JWT   Zod Validation   Services
 │                         │
 └──────────┬──────────────┘
            ▼
        Prisma ORM
            │
            ▼
        PostgreSQL

PDF generation happens in the backend.
The complete application runs through Docker Compose.
GitHub Actions builds the frontend and backend.
```

## Tech Stack

**Frontend**

React · TypeScript · Vite · React Router · Axios

**Backend**

Node.js · Express · TypeScript · JWT · bcryptjs · Zod · PDFKit

**Database**

PostgreSQL · Prisma

**Infrastructure**

Docker · Docker Compose · Nginx · GitHub Actions

## Data Model

The Prisma schema models core business entities including:

```text
User
Customer
FollowUp
Warehouse
Product
StockMovement
Challan
ChallanItem
```

The schema uses foreign keys, indexes, unique constraints, and explicit relationships. Challan items also preserve product name, SKU, and unit-price snapshots so historical documents do not silently change when product master data changes.

## Business Integrity

A key workflow is challan confirmation:

```text
Create Challan
     ↓
Validate Items
     ↓
Confirm Challan
     ↓
Atomic Stock Deduction
     ↓
Persist Confirmed State
     ↓
Generate / Export PDF
```

This is intentionally modeled as business state management rather than a collection of CRUD screens.

## CI

GitHub Actions currently verifies dependency installation, Prisma generation, and production builds for both backend and frontend.

The current CI pipeline is primarily a build/integration gate. Behavioral test and lint coverage can be expanded further.

## Local Development

The application is designed to run as a Docker Compose stack containing:

```text
Frontend
Backend
PostgreSQL
```

Use the repository's environment configuration and Compose files to start the stack.

## Project Structure

```text
frontend/
├── src/
│   ├── context/
│   ├── layouts/
│   ├── pages/
│   └── services/
└── nginx.conf

backend/
├── src/
│   ├── config/
│   ├── middleware/
│   ├── modules/
│   ├── services/
│   └── utils/
└── prisma/

.github/
└── workflows/
    └── ci.yml

docker-compose.yml
README.md
```

## Engineering Boundaries

This project is intentionally a modular full-stack application rather than a microservice architecture. The focus is correctness, clear domain boundaries, and deployable application structure.

Known areas for future hardening include broader automated behavior tests, lint gates in CI, API documentation, and production security review.
