import { UnprocessableError } from "../lib/errors.ts";
import type {
  CreatedOrderResult,
  IOrderRepository,
} from "../repositories/order.repository.ts";

export type GroupedOrderDTO = {
  id: number;
  userId: number;
  products: {
    id: number;
    name: string;
    description: string | null;
    price: number;
    image: string | null;
    quantity: number | null;
  }[];
  total: number;
  status: string | null;
  createdAt: Date | null;
};

export interface IOrderService {
  getUserOrders(userId: number): Promise<GroupedOrderDTO[]>;
  checkout(userId: number): Promise<CreatedOrderResult>;
}

export class OrderService implements IOrderService {
  constructor(private orderRepository: IOrderRepository) {}

  async getUserOrders(userId: number): Promise<GroupedOrderDTO[]> {
    const rows = await this.orderRepository.findOrdersByUserId(userId);

    return rows.reduce<GroupedOrderDTO[]>((grouped, row) => {
      let order = grouped.find((o) => o.id === row.orderId);

      if (!order) {
        order = {
          id: row.orderId,
          userId: row.userId,
          products: [],
          total: 0,
          status: row.status,
          createdAt: row.createdAt,
        };
        grouped.push(order);
      }

      order.products.push({
        id: row.productId,
        name: row.name,
        description: row.description,
        price: row.price,
        image: row.image,
        quantity: row.quantity,
      });
      order.total = Number((order.total + row.lineTotal).toFixed(2));

      return grouped;
    }, []);
  }

  async checkout(userId: number): Promise<CreatedOrderResult> {
    const order = await this.orderRepository.createOrderFromCart(userId);
    if (!order) {
      throw new UnprocessableError("cart is empty");
    }
    return order;
  }
}
