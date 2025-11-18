import PocketBase from "pocketbase";
import fs from "fs";

// =======================
// CONFIG
// =======================
const PB_URL = "http://127.0.0.1:8090";
const ADMIN_EMAIL = "truongthyminh@gmail.com";
const ADMIN_PASS = "Minhtruong@30032004";

const JSON_FILE = "./products.json";

// =======================
// START
// =======================
const pb = new PocketBase(PB_URL);

// Escape filter
function esc(str) {
  return str.replace(/"/g, '\\"');
}

// Tạo mới / hoặc lấy record đã tồn tại
async function getOrCreate(collection, name) {
  if (!name || name.trim() === "") return null;

  try {
    const exist = await pb.collection(collection).getFirstListItem(`name="${esc(name)}"`);
    console.log(`✔ Đã tồn tại trong ${collection}:`, name);
    return exist.id;
  } catch {
    const created = await pb.collection(collection).create({ name });
    console.log(`➕ Tạo mới trong ${collection}:`, name);
    return created.id;
  }
}

async function main() {
  console.log("🔐 Đăng nhập admin...");
  await pb.admins.authWithPassword(ADMIN_EMAIL, ADMIN_PASS);

  console.log("📖 Đọc file JSON...");
  const products = JSON.parse(fs.readFileSync(JSON_FILE, "utf8"));

  const brandSet = new Set();
  const categorySet = new Set();

  // Gom dữ liệu unique
  for (const p of products) {
    if (p.brand) brandSet.add(p.brand.trim());
    if (p.category) categorySet.add(p.category.trim());
  }

  console.log("\n========== IMPORT BRANDS ==========");
  for (const brand of brandSet) {
    await getOrCreate("brands", brand);
  }

  console.log("\n========== IMPORT CATEGORIES ==========");
  for (const c of categorySet) {
    await getOrCreate("categories", c);
  }

  console.log("\n🎉 HOÀN TẤT IMPORT BRANDS + CATEGORIES!");
}

main().catch(err => {
  console.error("❌ LỖI:", err);
});
