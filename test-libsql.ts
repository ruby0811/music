import { createClient } from "@libsql/client";

try {
  createClient({ url: "file:./dev.db" });
  console.log("file:./dev.db SUCCESS");
} catch (e: any) {
  console.error("file:./dev.db FAILED:", e.message);
}

try {
  createClient({ url: "file:dev.db" });
  console.log("file:dev.db SUCCESS");
} catch (e: any) {
  console.error("file:dev.db FAILED:", e.message);
}

try {
  createClient({ url: "undefined" });
  console.log("undefined string SUCCESS");
} catch (e: any) {
  console.error("undefined string FAILED:", e.message);
}
