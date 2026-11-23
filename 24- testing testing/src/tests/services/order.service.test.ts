// Unit tests for OrderService.
// These tests verify order grouping, total calculation, and empty-cart error handling.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { UnprocessableError } from "../../lib/errors.ts";
import type { IOrderRepository } from "../../repositories/order.repository.ts";
import { OrderService } from "../../services/order.service.ts";

describe("OrderService", () => {
  let mockOrderRepo: IOrderRepository;
  let orderService: OrderService;

  beforeEach(() => {
    mockOrderRepo = {
      findOrdersByUserId: vi.fn(),
      createOrderFromCart: vi.fn(),
    };
    orderService = new OrderService(mockOrderRepo);
  });

  it("groups order rows by orderId and computes rounded totals", async () => {
    // Arrange: repository returns two flat rows that belong to order 1.
    const createdAt = new Date("2026-01-01T00:00:00Z");
    vi.mocked(mockOrderRepo.findOrdersByUserId).mockResolvedValue([
      {
        orderId: 1,
        userId: 5,
        status: "pending",
        createdAt,
        productId: 10,
        name: "Item A",
        description: "Desc A",
        image: "a.png",
        price: 10.1,
        quantity: 2,
        lineTotal: 20.2,
      },
      {
        orderId: 1,
        userId: 5,
        status: "pending",
        createdAt,
        productId: 11,
        name: "Item B",
        description: "Desc B",
        image: "b.png",
        price: 5.55,
        quantity: 1,
        lineTotal: 5.55,
      },
    ]);

    // Act: ask the service for user 5 orders.
    const result = await orderService.getUserOrders(5);

    // Assert: service groups both rows into 1 order with total 25.75.
    expect(result).toHaveLength(1);
    expect(result[0]?.total).toBe(25.75);
    expect(result[0]?.products).toHaveLength(2);
  });

  it("places order on checkout when cart has items", async () => {
    const createdOrder = {
      id: 1,
      userId: 5,
      status: "pending",
      createdAt: new Date(),
      total: 50,
      products: [
        {
          id: 10,
          name: "Mouse",
          description: "Gaming mouse",
          price: 50,
          image: "img.png",
          quantity: 1,
        },
      ],
    };
    vi.mocked(mockOrderRepo.createOrderFromCart).mockResolvedValue(
      createdOrder,
    );

    const result = await orderService.checkout(5);

    expect(result).toEqual(createdOrder);
  });

  it("throws UnprocessableError on checkout when cart is empty", async () => {
    // Arrange: repository returns null when the cart has no items.
    vi.mocked(mockOrderRepo.createOrderFromCart).mockResolvedValue(null);

    // Act & Assert: checkout must throw UnprocessableError (HTTP 422).
    await expect(orderService.checkout(5)).rejects.toThrow(UnprocessableError);
  });
});
