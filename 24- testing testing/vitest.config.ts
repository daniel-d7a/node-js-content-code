import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Run setup.ts before each test file to set test environment variables.
    setupFiles: ["./src/tests/setup.ts"],
    // Run global-setup.ts once before all tests to create and migrate the test database.
    globalSetup: ["./src/tests/global-setup.ts"],
    // Run test files one by one so they do not overwrite the same test database.
    fileParallelism: false,
    // Limit Vitest to 1 worker to keep database tests sequential.
    maxWorkers: 1,
  },
});
