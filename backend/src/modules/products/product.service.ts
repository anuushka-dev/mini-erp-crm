import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";

import type {
  CreateProductInput,
  ProductQueryInput,
  UpdateProductInput,
} from "./product.schema";

export class ProductService {
  async createProduct(input: CreateProductInput) {
    const existingSku = await prisma.product.findUnique({
      where: {
        sku: input.sku,
      },
      select: {
        id: true,
      },
    });

    if (existingSku) {
      throw new AppError(409, "SKU already exists");
    }

    const warehouse = await prisma.warehouse.findUnique({
      where: {
        id: input.warehouseId,
      },
      select: {
        id: true,
      },
    });

    if (!warehouse) {
      throw new AppError(404, "Warehouse not found");
    }

    return prisma.product.create({
      data: {
        name: input.name,
        sku: input.sku,
        category: input.category,
        unitPrice: input.unitPrice,
        currentStock: input.currentStock,
        minimumStock: input.minimumStock,
        warehouseId: input.warehouseId,
      },
      include: {
        warehouse: true,
      },
    });
  }

  async getProducts(query: ProductQueryInput) {
    const {
      search,
      category,
      warehouseId,
      lowStock,
      page,
      limit,
    } = query;

    const where = {
      ...(category && {
        category,
      }),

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

      ...(lowStock === true && {
        currentStock: {
          lte: undefined,
        },
      }),
    };

    const skip = (page - 1) * limit;

    let products;

    if (lowStock === true) {
      products = await prisma.product.findMany({
        where: {
          ...(category && { category }),
          ...(warehouseId && { warehouseId }),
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
        },
        include: {
          warehouse: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      products = products.filter(
        (product) => product.currentStock <= product.minimumStock,
      );

      const total = products.length;

      return {
        products: products.slice(skip, skip + limit),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    }

    const [productRows, total] = await prisma.$transaction([
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        include: {
          warehouse: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.product.count({
        where,
      }),
    ]);

    return {
      products: productRows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getProductById(id: string) {
    const product = await prisma.product.findUnique({
      where: {
        id,
      },
      include: {
        warehouse: true,
      },
    });

    if (!product) {
      throw new AppError(404, "Product not found");
    }

    return product;
  }

  async updateProduct(id: string, input: UpdateProductInput) {
    const existingProduct = await prisma.product.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        sku: true,
      },
    });

    if (!existingProduct) {
      throw new AppError(404, "Product not found");
    }

    if (input.sku && input.sku !== existingProduct.sku) {
      const duplicateSku = await prisma.product.findUnique({
        where: {
          sku: input.sku,
        },
        select: {
          id: true,
        },
      });

      if (duplicateSku) {
        throw new AppError(409, "SKU already exists");
      }
    }

    if (input.warehouseId) {
      const warehouse = await prisma.warehouse.findUnique({
        where: {
          id: input.warehouseId,
        },
        select: {
          id: true,
        },
      });

      if (!warehouse) {
        throw new AppError(404, "Warehouse not found");
      }
    }

    return prisma.product.update({
      where: {
        id,
      },
      data: input,
      include: {
        warehouse: true,
      },
    });
  }
}

export const productService = new ProductService();