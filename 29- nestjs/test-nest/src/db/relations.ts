import { defineRelations } from 'drizzle-orm';
import { authors, books, customers, order_items, orders } from './schema.js';

export const relations = defineRelations(
  { authors, books, orders, order_items, customers },
  (r) => {
    return {
      books: {
        authors: r.one.authors({
          from: r.books.author_id,
          to: r.authors.id,
        }),
        order_items: r.many.order_items(),
      },
      authors: {
        books: r.many.books(),
      },
      orders: {
        customers: r.one.customers({
          from: r.orders.customer_id,
          to: r.customers.id,
        }),
        books: r.many.books({
          from: r.orders.id.through(r.order_items.order_id),
          to: r.books.id.through(r.order_items.book_id),
        }),
        order_items: r.many.order_items(),
      },
      customers: {
        orders: r.many.orders(),
      },
      order_items: {
        order: r.one.orders({
          from: r.order_items.order_id,
          to: r.orders.id,
        }),
        books: r.one.books({
          from: r.order_items.book_id,
          to: r.books.id,
        }),
      },
    };
  },
);
