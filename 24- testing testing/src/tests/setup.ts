// Vitest runs this file before each test file starts.
// Set a test JWT secret so token signing works without a .env file.
process.env.JWT_SECRET = "test string";

// Point tests to a separate test database, not the development database.
process.env.DATABASE_URL =
  "postgresql://postgres:password@localhost:5432/ecommerce_orm_vitest";
