import { config } from "dotenv";
import path from "node:path";

// Load the persistent local file first; real environment variables always win.
// The base file only fills values that are not already configured.
config({ path: path.join(process.cwd(), ".env.local"), quiet: true });
config({ path: path.join(process.cwd(), ".env"), quiet: true });
