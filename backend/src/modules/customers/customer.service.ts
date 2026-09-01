import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";

import type {
  CreateCustomerInput,
  CreateFollowUpInput,
  CustomerQueryInput,
  UpdateCustomerInput,
} from "./customer.schema";

export class CustomerService {
  async createCustomer(input: CreateCustomerInput) {
    return prisma.customer.create({
      data: {
        customerName: input.customerName,
        mobile: input.mobile,
        email: input.email,
        businessName: input.businessName,
        gstNumber: input.gstNumber,
        customerType: input.customerType,
        address: input.address,
        status: input.status,
        followUpDate: input.followUpDate,
        notes: input.notes,
      },
    });
  }

  async getCustomers(query: CustomerQueryInput) {
    const { search, status, customerType, page, limit } = query;

    const where = {
      ...(status && {
        status,
      }),

      ...(customerType && {
        customerType,
      }),

      ...(search && {
        OR: [
          {
            customerName: {
              contains: search,
              mode: "insensitive" as const,
            },
          },
          {
            mobile: {
              contains: search,
              mode: "insensitive" as const,
            },
          },
          {
            businessName: {
              contains: search,
              mode: "insensitive" as const,
            },
          },
          {
            email: {
              contains: search,
              mode: "insensitive" as const,
            },
          },
        ],
      }),
    };

    const skip = (page - 1) * limit;

    const [customers, total] = await prisma.$transaction([
      prisma.customer.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc",
        },
      }),

      prisma.customer.count({
        where,
      }),
    ]);

    return {
      customers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getCustomerById(id: string) {
    const customer = await prisma.customer.findUnique({
      where: {
        id,
      },
      include: {
        followUps: {
          orderBy: {
            followUpDate: "desc",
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
        },
      },
    });

    if (!customer) {
      throw new AppError(404, "Customer not found");
    }

    return customer;
  }

  async updateCustomer(id: string, input: UpdateCustomerInput) {
    const existingCustomer = await prisma.customer.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
      },
    });

    if (!existingCustomer) {
      throw new AppError(404, "Customer not found");
    }

    return prisma.customer.update({
      where: {
        id,
      },
      data: input,
    });
  }

  async addFollowUp(
    customerId: string,
    createdById: string,
    input: CreateFollowUpInput,
  ) {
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

    return prisma.followUp.create({
      data: {
        customerId,
        createdById,
        followUpDate: input.followUpDate,
        note: input.note,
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
    });
  }

  async getFollowUps(customerId: string) {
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

    return prisma.followUp.findMany({
      where: {
        customerId,
      },
      orderBy: {
        followUpDate: "desc",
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
    });
  }
}

export const customerService = new CustomerService();