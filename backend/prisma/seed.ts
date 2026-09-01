import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import {
  UserRole,
  CustomerType,
  CustomerStatus,
  StockMovementType,
} from "../src/generated/prisma/client";
import { Pool } from "pg";
import bcrypt from "bcryptjs";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined");
}

const pool = new Pool({
  connectionString,
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  console.log("🌱 Starting Mini-ERP database seed...\n");

  // --------------------------------------------------
  // 1. USERS
  // --------------------------------------------------

  const passwordHash = await bcrypt.hash("Password123!", 12);

  const admin = await prisma.user.upsert({
    where: {
      email: "admin@mini-erp.local",
    },
    update: {
      name: "System Administrator",
      passwordHash,
      role: UserRole.ADMIN,
      isActive: true,
    },
    create: {
      name: "System Administrator",
      email: "admin@mini-erp.local",
      passwordHash,
      role: UserRole.ADMIN,
    },
  });

  const sales = await prisma.user.upsert({
    where: {
      email: "sales@mini-erp.local",
    },
    update: {
      name: "Sales Executive",
      passwordHash,
      role: UserRole.SALES,
      isActive: true,
    },
    create: {
      name: "Sales Executive",
      email: "sales@mini-erp.local",
      passwordHash,
      role: UserRole.SALES,
    },
  });

  const warehouseUser = await prisma.user.upsert({
    where: {
      email: "warehouse@mini-erp.local",
    },
    update: {
      name: "Warehouse Manager",
      passwordHash,
      role: UserRole.WAREHOUSE,
      isActive: true,
    },
    create: {
      name: "Warehouse Manager",
      email: "warehouse@mini-erp.local",
      passwordHash,
      role: UserRole.WAREHOUSE,
    },
  });

  const accounts = await prisma.user.upsert({
    where: {
      email: "accounts@mini-erp.local",
    },
    update: {
      name: "Accounts Executive",
      passwordHash,
      role: UserRole.ACCOUNTS,
      isActive: true,
    },
    create: {
      name: "Accounts Executive",
      email: "accounts@mini-erp.local",
      passwordHash,
      role: UserRole.ACCOUNTS,
    },
  });

  console.log("✓ Users seeded");

  // --------------------------------------------------
  // 2. WAREHOUSES
  // --------------------------------------------------

  const kanpurWarehouse = await prisma.warehouse.upsert({
    where: {
      code: "WH-KAN",
    },
    update: {},
    create: {
      name: "Kanpur Central Warehouse",
      code: "WH-KAN",
      address: "Industrial Area, Kanpur, Uttar Pradesh",
    },
  });

  const puneWarehouse = await prisma.warehouse.upsert({
    where: {
      code: "WH-PUN",
    },
    update: {},
    create: {
      name: "Pune Distribution Warehouse",
      code: "WH-PUN",
      address: "Bhosari Industrial Area, Pune, Maharashtra",
    },
  });

  console.log("✓ Warehouses seeded");

  // --------------------------------------------------
  // 3. CUSTOMERS
  // --------------------------------------------------

  const retailCustomer = await prisma.customer.upsert({
    where: {
      id: "seed-customer-retail",
    },
    update: {},
    create: {
      id: "seed-customer-retail",
      customerName: "Aarav Retail Store",
      mobile: "9876543210",
      email: "contact@aaravretail.local",
      businessName: "Aarav Retail Store",
      customerType: CustomerType.RETAIL,
      address: "Mall Road, Kanpur, Uttar Pradesh",
      status: CustomerStatus.ACTIVE,
      followUpDate: new Date("2026-09-05T10:00:00.000Z"),
      notes: "Regular retail customer.",
    },
  });

  const wholesaleCustomer = await prisma.customer.upsert({
    where: {
      id: "seed-customer-wholesale",
    },
    update: {},
    create: {
      id: "seed-customer-wholesale",
      customerName: "Sharma Wholesale",
      mobile: "9876543211",
      email: "procurement@sharmawholesale.local",
      businessName: "Sharma Wholesale Traders",
      gstNumber: "09ABCDE1234F1Z5",
      customerType: CustomerType.WHOLESALE,
      address: "GT Road, Kanpur, Uttar Pradesh",
      status: CustomerStatus.ACTIVE,
      followUpDate: new Date("2026-09-07T10:00:00.000Z"),
      notes: "High-volume wholesale account.",
    },
  });

  const distributorCustomer = await prisma.customer.upsert({
    where: {
      id: "seed-customer-distributor",
    },
    update: {},
    create: {
      id: "seed-customer-distributor",
      customerName: "North Distribution Co.",
      mobile: "9876543212",
      email: "ops@northdistribution.local",
      businessName: "North Distribution Company",
      gstNumber: "07ABCDE5678G1Z2",
      customerType: CustomerType.DISTRIBUTOR,
      address: "Sector 18, Noida, Uttar Pradesh",
      status: CustomerStatus.LEAD,
      followUpDate: null,
      notes: null,
    },
  });

  console.log("✓ Customers seeded");

  // --------------------------------------------------
  // 4. PRODUCTS
  // --------------------------------------------------

  const productData = [
    {
      name: "Industrial Cleaning Powder 5kg",
      sku: "CLN-5001",
      category: "Cleaning",
      unitPrice: 425,
      currentStock: 100,
      minimumStock: 20,
      warehouseId: kanpurWarehouse.id,
    },
    {
      name: "Floor Cleaner 5L",
      sku: "FLC-5002",
      category: "Cleaning",
      unitPrice: 590,
      currentStock: 60,
      minimumStock: 15,
      warehouseId: kanpurWarehouse.id,
    },
    {
      name: "Dishwash Liquid 5L",
      sku: "DSH-5003",
      category: "Cleaning",
      unitPrice: 450,
      currentStock: 45,
      minimumStock: 10,
      warehouseId: kanpurWarehouse.id,
    },
    {
      name: "Laundry Detergent 10kg",
      sku: "LND-1004",
      category: "Laundry",
      unitPrice: 780,
      currentStock: 8,
      minimumStock: 10,
      warehouseId: puneWarehouse.id,
    },
    {
      name: "Surface Disinfectant 1L",
      sku: "SDI-1005",
      category: "Disinfection",
      unitPrice: 210,
      currentStock: 150,
      minimumStock: 30,
      warehouseId: puneWarehouse.id,
    },
    {
      name: "Handwash 500ml",
      sku: "HWS-0506",
      category: "Personal Care",
      unitPrice: 95,
      currentStock: 4,
      minimumStock: 10,
      warehouseId: puneWarehouse.id,
    },
  ];

  const products = [];

  for (const data of productData) {
    const product = await prisma.product.upsert({
      where: {
        sku: data.sku,
      },
      update: {
        name: data.name,
        category: data.category,
        unitPrice: data.unitPrice,
        minimumStock: data.minimumStock,
        warehouseId: data.warehouseId,
      },
      create: data,
    });

    products.push(product);
  }

  console.log("✓ Products seeded");

  // --------------------------------------------------
  // 5. INITIAL STOCK MOVEMENTS
  // --------------------------------------------------

  for (const product of products) {
    const existingMovement = await prisma.stockMovement.findFirst({
      where: {
        productId: product.id,
        movementType: StockMovementType.IN,
        reason: "Initial stock",
      },
    });

    if (!existingMovement) {
      await prisma.stockMovement.create({
        data: {
          productId: product.id,
          quantity: product.currentStock,
          movementType: StockMovementType.IN,
          reason: "Initial stock",
          createdById: warehouseUser.id,
        },
      });
    }
  }

  console.log("✓ Initial stock movements seeded");

  console.log("\n🌱 Seed completed successfully.");
  console.log("\nTest credentials:");
  console.log("Admin     : admin@mini-erp.local");
  console.log("Sales     : sales@mini-erp.local");
  console.log("Warehouse : warehouse@mini-erp.local");
  console.log("Accounts  : accounts@mini-erp.local");
  console.log("Password  : Password123!");
}

main()
  .catch((error) => {
    console.error("\n❌ Seed failed:");
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });