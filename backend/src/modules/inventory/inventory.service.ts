import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";

import type {
  CreateStockMovementInput,
  InventoryQueryInput,
} from "./inventory.schema";

export class InventoryService {
  async createStockMovement(
    input: CreateStockMovementInput,
    createdById: string,
  ) {
    return prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({
        where: {
          id: input.productId,
        },
        select: {
          id: true,
          name: true,
          sku: true,
          currentStock: true,
        },
      });

      if (!product) {
        throw new AppError(404, "Product not found");
      }

      let newStock = product.currentStock;

      if (input.movementType === "IN") {
        newStock += input.quantity;
      } else {
        if (input.quantity > product.currentStock) {
          throw new AppError(
            409,
            `Insufficient stock for product ${product.sku}`,
          );
        }

        newStock -= input.quantity;
      }

      const updatedProduct = await tx.product.update({
        where: {
          id: product.id,
        },
        data: {
          currentStock: newStock,
        },
      });

      const movement = await tx.stockMovement.create({
        data: {
          productId: product.id,
          quantity: input.quantity,
          movementType: input.movementType,
          reason: input.reason,
          createdById,
        },
      });

      return {
        movement,
        product: updatedProduct,
      };
    });
  }

  async getInventory(query: InventoryQueryInput) {
    const {
      search,
      warehouseId,
      lowStock,
      page,
      limit,
    } = query;

    const filters = {
      ...(warehouseId && {
        warehouseId,
      }),

      ...(search && {
        OR: [
          {
            name: {
              contains: search,
              mode: "insensitive" as const,
            },
          },
          {
            sku: {
              contains: search,
              mode: "insensitive" as const,
            },
          },
        ],
      }),
    };

    const skip = (page - 1) * limit;

    const products = await prisma.product.findMany({
      where: filters,
      include: {
        warehouse: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const filteredProducts =
      lowStock === true
        ? products.filter(
            (product) =>
              product.currentStock <= product.minimumStock,
          )
        : products;

    const total = filteredProducts.length;

    return {
      products: filteredProducts.slice(skip, skip + limit),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getProductMovements(productId: string) {
    const product = await prisma.product.findUnique({
      where: {
        id: productId,
      },
      select: {
        id: true,
        name: true,
        sku: true,
      },
    });

    if (!product) {
      throw new AppError(404, "Product not found");
    }

    return prisma.stockMovement.findMany({
      where: {
        productId,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            role: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }
}

export const inventoryService = new InventoryService();