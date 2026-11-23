import { createApp } from "./app.ts";

const app = createApp();
const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  console.log(`Flashcards server running at http://localhost:${PORT}`);
});
