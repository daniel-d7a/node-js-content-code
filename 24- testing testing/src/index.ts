
import { createApp } from "./app.ts";
import "./lib/env.ts"

process.loadEnvFile();

const server = createApp()

server.listen(3000, () => {
  console.log("listening on port 3000");
});
