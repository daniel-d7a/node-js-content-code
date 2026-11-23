import bcrypt from "bcrypt";
import { pathToFileURL } from "node:url";
import { db as defaultDb, type AppDatabase } from "./db/index.ts";
import { products, users } from "./db/schema.ts";

// Use a fixed password so both manual testing and automated tests know the login password.
export const SEED_PASSWORD = "Password1!";

// Define fixed demo accounts: one merchant and one customer.
export const SEED_USERS = [
  {
    username: "merchant",
    email: "merchant@demo.com",
    role: "merchant" as const,
  },
  {
    username: "customer",
    email: "customer@demo.com",
    role: "customer" as const,
  },
];

// Define fixed products with predictable names and prices so tests can assert exact values.
export const SEED_PRODUCTS = [
  {
    name: "Wireless Headphones",
    image: "https://picsum.photos/seed/product0/600/400",
    description: "Over-ear Bluetooth headphones with active noise cancellation.",
    price: 129.99,
  },
  {
    name: "Mechanical Keyboard",
    image: "https://picsum.photos/seed/product1/600/400",
    description: "Tactile RGB mechanical keyboard with hot-swappable switches.",
    price: 89.5,
  },
  {
    name: "Gaming Mouse",
    image: "https://picsum.photos/seed/product2/600/400",
    description: "Lightweight wireless gaming mouse with 26K DPI sensor.",
    price: 59.99,
  },
  {
    name: "27-inch Monitor",
    image: "https://picsum.photos/seed/product3/600/400",
    description: "QHD 144Hz IPS display for work and gaming.",
    price: 299.0,
  },
  {
    name: "USB-C Hub",
    image: "https://picsum.photos/seed/product4/600/400",
    description: "7-in-1 USB-C adapter with HDMI, SD card, and 100W PD.",
    price: 39.95,
  },
  {
    name: "Webcam HD",
    image: "https://picsum.photos/seed/product5/600/400",
    description: "1080p 60fps webcam with dual noise-reducing microphones.",
    price: 49.99,
  },
  {
    name: "Laptop Stand",
    image: "https://picsum.photos/seed/product6/600/400",
    description: "Adjustable aluminum ergonomic laptop stand.",
    price: 34.0,
  },
  {
    name: "Noise-Cancelling Earbuds",
    image: "https://picsum.photos/seed/product7/600/400",
    description: "True wireless earbuds with transparency mode.",
    price: 149.0,
  },
  {
    name: "Smart Desk Lamp",
    image: "https://picsum.photos/seed/product8/600/400",
    description: "Dimmable LED desk lamp with USB charging port.",
    price: 42.5,
  },
  {
    name: "Portable SSD",
    image: "https://picsum.photos/seed/product9/600/400",
    description: "1TB NVMe external SSD with USB 3.2 Gen 2.",
    price: 109.99,
  },
  {
    name: "Ergonomic Chair",
    image: "https://picsum.photos/seed/product10/600/400",
    description: "Mesh office chair with adjustable lumbar support.",
    price: 349.0,
  },
  {
    name: "Bluetooth Speaker",
    image: "https://picsum.photos/seed/product11/600/400",
    description: "Waterproof portable speaker with 20-hour battery life.",
    price: 69.99,
  },
];

// Insert demo users and products into the given database (development or test).
export async function seedDatabase(database: AppDatabase) {
  const passwordHash = await bcrypt.hash(SEED_PASSWORD, 10);

  // Upsert each user so running the seed script twice does not fail on duplicate emails.
  const seededUsers = [];
  for (const user of SEED_USERS) {
    const [upserted] = await database
      .insert(users)
      .values({ ...user, password_hash: passwordHash })
      .onConflictDoUpdate({
        target: users.email,
        set: {
          username: user.username,
          role: user.role,
          password_hash: passwordHash,
        },
      })
      .returning();

    if (upserted) {
      seededUsers.push(upserted);
    }
  }

  // Insert products only if the products table is empty.
  const existingProducts = await database.select().from(products);
  const seededProducts =
    existingProducts.length > 0
      ? existingProducts
      : await database.insert(products).values(SEED_PRODUCTS).returning();

  return {
    users: seededUsers,
    products: seededProducts,
  };
}

async function main() {
  await seedDatabase(defaultDb);
  console.log("seed complete");
  console.log("users: merchant@demo.com / customer@demo.com (Password1!)");
  process.exit(0);
}

// Run main() only when you execute this file directly (`npm run seed`), not when tests import it.
if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  main();
}
