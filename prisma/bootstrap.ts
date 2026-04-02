import "dotenv/config";
import { bootstrapDatabase } from "./bootstrap-core";

async function main() {
  await bootstrapDatabase();
  console.log("Bootstrap completed successfully.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
