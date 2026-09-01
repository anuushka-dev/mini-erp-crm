import { randomInt } from "node:crypto";

import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";

import type {
  ChallanQueryInput,
  CreateChallanInput,
  UpdateChallanInput,
} from "./challan.schema";

export class ChallanService {
  private async generateChallanNumber() {
    const now = new Date();

    const datePart = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("");

    const timePart = [
      String(now.getHours()).padStart(2, "0"),
      String(now.getMinutes()).padStart(2, "0"),
      String(now.getSeconds()).padStart(2, "0"),
    ].join("");

    const randomPart = String(randomInt(1000, 10000));

    return `CH-${datePart}-${timePart}-${randomPart}`;
  }

  private validateUniqueProducts(items: CreateChallanInput["items"]) {
    const productIds = items.map((item) => item.productId);
    const uniqueProductIds = new Set(productIds);

    if (productIds.length !== uniqueProductIds.size) {
      throw new AppError(
        400,
        "The same product cannot appear more than once in a challan",
      );
    }
  }

  async createChallan(
    input: CreateChallanInput,
    createdById: string,
  ) {
    this.validateUniqueProducts(input.items);

    const customer = await prisma.customer.findUnique({
      where: {
        id: input.customerId,
      },
      select: {
        id: true,
      },
    });

    if (!customer) {
      throw new AppError(404, "Customer not found");
    }

    const productIds = input.items.map((item) => item.productId);

    const products = await prisma.product.findMany({
      where: {
        id: {
          in: productIds,
        },
      },
      select: {
        id: true,
        name: true,
        sku: true,
        unitPrice: true,
      },
    });

    if (products.length !== productIds.length) {
      throw new AppError(404, "One or more products were not found");
    }

    const productMap = new Map(
      products.map((product) => [product.id, product]),
    );

    const totalQuantity = input.items.reduce(
      (total, item) => total + item.quantity,
      0,
    );

    const challanNumber = await this.generateChallanNumber();

    return prisma.challan.create({
      data: {
        challanNumber,
        customerId: input.customerId,
        createdById,
        status: "DRAFT",
        totalQuantity,
        items: {
          create: input.items.map((item) => {
            const product = productMap.get(item.productId);

            if (!product) {
              throw new AppError(404, "Product not found");
            }

            return {
              productId: product.id,
              productNameSnapshot: product.name,
              skuSnapshot: product.sku,
              unitPriceSnapshot: product.unitPrice,
              quantity: item.quantity,
            };
          }),
        },
      },
      include: {
        customer: true,
        createdBy: {
          select: {
            id: true,
            name: true,
            role: true,
          },
        },
        items: true,
      },
    });
  }

  async getChallans(query: ChallanQueryInput) {
    const { status, customerId, page, limit } = query;

    const where = {
      ...(status && {
        status,
      }),

      ...(customerId && {
        customerId,
      }),
    };

    const skip = (page - 1) * limit;

    const [challans, total] = await prisma.$transaction([
      prisma.challan.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc",
        },
        include: {
          customer: {
            select: {
              id: true,
              customerName: true,
              businessName: true,
            },
          },
          createdBy: {
            select: {
              id: true,
              name: true,
              role: true,
            },
          },
        },
      }),

      prisma.challan.count({
        where,
      }),
    ]);

    return {
      challans,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getChallanById(id: string) {
    const challan = await prisma.challan.findUnique({
      where: {
        id,
      },
      include: {
        customer: true,
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        items: {
          orderBy: {
            id: "asc",
          },
        },
      },
    });

    if (!challan) {
      throw new AppError(404, "Challan not found");
    }

    return challan;
  }

  async updateChallan(
    id: string,
    input: UpdateChallanInput,
  ) {
    const existingChallan = await prisma.challan.findUnique({
      where: {
        id,
      },
      include: {
        items: true,
      },
    });

    if (!existingChallan) {
      throw new AppError(404, "Challan not found");
    }

    if (existingChallan.status !== "DRAFT") {
      throw new AppError(
        409,
        "Only draft challans can be updated",
      );
    }

    const customerId = input.customerId ?? existingChallan.customerId;
    const items = input.items ?? existingChallan.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    }));

    if (items.length === 0) {
      throw new AppError(
        400,
        "A challan must contain at least one product",
      );
    }

    this.validateUniqueProducts(items);

    const customer = await prisma.customer.findUnique({
      where: {
        id: customerId,
      },
      select: {
        id: true,
      },
    });

    if (!customer) {
      throw new AppError(404, "Customer not found");
    }

    const productIds = items.map((item) => item.productId);

    const products = await prisma.product.findMany({
      where: {
        id: {
          in: productIds,
        },
      },
      select: {
        id: true,
        name: true,
        sku: true,
        unitPrice: true,
      },
    });

    if (products.length !== productIds.length) {
      throw new AppError(404, "One or more products were not found");
    }

    const productMap = new Map(
      products.map((product) => [product.id, product]),
    );

    const totalQuantity = items.reduce(
      (total, item) => total + item.quantity,
      0,
    );

    return prisma.$transaction(async (tx) => {
      await tx.challanItem.deleteMany({
        where: {
          challanId: id,
        },
      });

      return tx.challan.update({
        where: {
          id,
        },
        data: {
          customerId,
          totalQuantity,
          items: {
            create: items.map((item) => {
              const product = productMap.get(item.productId);

              if (!product) {
                throw new AppError(404, "Product not found");
              }

              return {
                productId: product.id,
                productNameSnapshot: product.name,
                skuSnapshot: product.sku,
                unitPriceSnapshot: product.unitPrice,
                quantity: item.quantity,
              };
            }),
          },
        },
        include: {
          customer: true,
          createdBy: {
            select: {
              id: true,
              name: true,
              role: true,
            },
          },
          items: true,
        },
      });
    });
  }

  async confirmChallan(id: string) {
    return prisma.$transaction(
      async (tx) => {
        const challan = await tx.challan.findUnique({
          where: {
            id,
          },
          include: {
            items: {
              orderBy: {
                productId: "asc",
              },
            },
          },
        });

        if (!challan) {
          throw new AppError(404, "Challan not found");
        }

        if (challan.status !== "DRAFT") {
          throw new AppError(
            409,
            "Only draft challans can be confirmed",
          );
        }

        if (challan.items.length === 0) {
          throw new AppError(
            400,
            "A challan must contain at least one product",
          );
        }

        const lockedProducts = new Map<
          string,
          {
            id: string;
            currentStock: number;
          }
        >();

        /*
         * Lock every affected product row in deterministic order.
         * This prevents two concurrent confirmations from both
         * reading the same stock value and overselling inventory.
         */
        for (const item of challan.items) {
          const rows = await tx.$queryRaw<
            Array<{
              id: string;
              current_stock: number;
            }>
          >`
            SELECT id, current_stock
            FROM products
            WHERE id = ${item.productId}
            FOR UPDATE
          `;

          const product = rows[0];

          if (!product) {
            throw new AppError(
              404,
              `Product ${item.skuSnapshot} no longer exists`,
            );
          }

          lockedProducts.set(product.id, {
            id: product.id,
            currentStock: product.current_stock,
          });
        }

        /*
         * Validate ALL stock before changing ANY stock.
         * If even one item is insufficient, throwing an error
         * rolls back the entire transaction.
         */
        for (const item of challan.items) {
          const product = lockedProducts.get(item.productId);

          if (!product) {
            throw new AppError(
              404,
              `Product ${item.skuSnapshot} not found`,
            );
          }

          if (item.quantity > product.currentStock) {
            throw new AppError(
              409,
              `Insufficient stock for product ${item.skuSnapshot}`,
            );
          }
        }

        /*
         * All products have sufficient stock.
         * Now perform every stock deduction and create
         * the corresponding OUT movement in the same transaction.
         */
        for (const item of challan.items) {
          const product = lockedProducts.get(item.productId);

          if (!product) {
            throw new AppError(
              404,
              `Product ${item.skuSnapshot} not found`,
            );
          }

          await tx.product.update({
            where: {
              id: product.id,
            },
            data: {
              currentStock: {
                decrement: item.quantity,
              },
            },
          });

          await tx.stockMovement.create({
            data: {
              productId: product.id,
              quantity: item.quantity,
              movementType: "OUT",
              reason: `Sales challan ${challan.challanNumber}`,
              createdById: challan.createdById,
            },
          });
        }

        return tx.challan.update({
          where: {
            id: challan.id,
          },
          data: {
            status: "CONFIRMED",
          },
          include: {
            customer: true,
            createdBy: {
              select: {
                id: true,
                name: true,
                role: true,
              },
            },
            items: true,
          },
        });
      },
      {
        isolationLevel: "Serializable",
      },
    );
  }

  async cancelChallan(id: string) {
    const challan = await prisma.challan.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        status: true,
      },
    });

    if (!challan) {
      throw new AppError(404, "Challan not found");
    }

    if (challan.status !== "DRAFT") {
      throw new AppError(
        409,
        "Only draft challans can be cancelled",
      );
    }

    return prisma.challan.update({
      where: {
        id,
      },
      data: {
        status: "CANCELLED",
      },
      include: {
        customer: true,
        items: true,
      },
    });
  }
}

export const challanService = new ChallanService();