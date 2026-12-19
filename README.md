# Mini-ERP CRM

A sales and inventory application built with React, TypeScript, Express, Prisma and PostgreSQL. Teams can track customers, create delivery notes (challans), confirm stock movements and export PDFs.

[Case study](https://anushkadev.vercel.app/mini-erp-crm) · [Local setup](#local-development) · [Database schema](backend/prisma/schema.prisma) · [Confirmation logic](backend/src/modules/challans/challan.service.ts)

## Run in GitHub Codespaces

[Open Mini-ERP CRM in Codespaces](https://codespaces.new/anuushka-dev/mini-erp-crm). Choose `main` and select **Automatic demo** under **Dev container configuration**. Click **Create codespace**. Keep ports private.

Open `.devcontainer/demo/startup.log` and look for `Ready at http://127.0.0.1:5173/api/health`. The API applies database migrations and loads sample data before the web client starts. The launcher checks the API directly and through the web client. If startup stops before the ready message, run `docker compose ps` and `docker compose logs --tail=40 backend` in the terminal.

For manual startup, use the default configuration and run this in **Terminal → New Terminal** from the repository root.

```sh
bash .devcontainer/run.sh
```

When the server is ready, open **Ports → 5173 → Open in Browser**. Open `/api/health` on the same forwarded address to check the connection, then return to the sign-in page. Use the sample account from [the seed script](backend/prisma/seed.ts) with test data only. The launcher generates local secrets in an ignored `.env` on first run and preserves any existing file. Use `docker compose down` after stopping to remove the containers and retain the data volume.

For manual runs, press **Ctrl+C** to stop the server. For either mode, save your changes and [stop the codespace](https://github.com/codespaces) to end compute usage. The automatic demo starts again when you resume the codespace.

## What happens when two orders compete for stock?

Imagine two salespeople trying to ship the last unit of the same product. The backend locks the affected product rows and checks every quantity inside a serializable PostgreSQL transaction. If a line has insufficient stock, the transaction rolls back. A successful confirmation updates inventory, records the outgoing movements and marks the challan as confirmed together.

## Roles

| Role | Responsibilities |
|---|---|
| ADMIN | Full access |
| SALES | Customers, products, inventory, and challans within sales workflows |
| WAREHOUSE | Products, inventory, stock movements, and challan visibility |
| ACCOUNTS | Read-only access across business data |

Role restrictions are enforced by the backend. Frontend visibility reflects those permissions but is not the authorization boundary.

## Architecture

The React client sends requests through Axios. The Express API verifies JWTs, checks role permissions and validates payloads with Zod. Prisma handles the PostgreSQL transactions. PDFKit generates delivery notes from saved item details, so a later price change does not alter a confirmed order.

| Workflow | Records |
| --- | --- |
| Customer management | Customers and follow-ups |
| Stock control | Products, inventory movements and low-stock indicators |
| Sales | Draft and confirmed challans, item snapshots and PDF exports |

## Local development

Use Docker Compose v2 on a trusted development machine. The [Compose file](docker-compose.yml) runs PostgreSQL, the API and a static React build. It publishes ports on the host and loads sample users. Keep the demo off public networks.

1. Copy [.env.example](.env.example) to `.env` in the project root.
2. Set `POSTGRES_PASSWORD` and `JWT_SECRET` to separate random hexadecimal values. For example, run `openssl rand -hex 32` twice. Compose builds the internal database URL using the service name `postgres`.
3. Run the following from the project root.

```sh
docker compose config --quiet
docker compose up --build
```

The backend applies migrations and runs the [seed script](backend/prisma/seed.ts) on startup. Wait for the [health endpoint](http://localhost:5000/api/health) to return success, then open [the web client](http://localhost:5173). Nginx forwards `/api/` to the backend inside Compose. The standalone Vite client defaults to `http://localhost:5000/api`.

To try the workflow, sign in with a local seed account, select a customer, create a draft challan and confirm it. Compare the stock history with the quantities on the exported PDF. Run `docker compose down` to stop the stack and retain the database volume.

## Verification

[GitHub Actions](.github/workflows/ci.yml) installs dependencies, generates the Prisma client and builds both applications. The build checks do not exercise concurrent orders. A useful integration test would submit two challans against the last unit of stock and verify that only one order can be confirmed.
