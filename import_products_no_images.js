import fs from "fs";
import PocketBase from "pocketbase";

// =====================
// CONFIG
// =====================
const PB_URL = "http://127.0.0.1:8090";
const EMAIL = "truongthyminh@gmail.com";
const PASSWORD = "Minhtruong@30032004";

const PRODUCTS_JSON = "products.json";

// =====================
// INIT
// =====================
const pb = new PocketBase(PB_URL);

// Escape cho filter
function esc(str) {
  return str.replace(/"/g, '\\"');
}

// Lấy hoặc tạo brand/category
async function getOrCreate(collection, name, cache) {
  if (!name) return null;
  if (cache[name]) return cache[name];

  try {
    const exist = await pb
      .collection(collection)
      .getFirstListItem(`name="${esc(name)}"`);
    cache[name] = exist.id;
    return exist.id;
  } catch {
    const created = await pb.collection(collection).create({ name });
    cache[name] = created.id;
    return created.id;
  }
}

async function main() {
  // Đăng nhập
  await pb.admins.authWithPassword(EMAIL, PASSWORD);
  console.log("🔐 Đã đăng nhập PocketBase");

  // Load JSON
  const products = JSON.parse(fs.readFileSync(PRODUCTS_JSON, "utf8"));
  console.log("📦 Tổng sản phẩm:", products.length);

  const brandCache = {};
  const categoryCache = {};

  for (const p of products) {
    console.log("\n📥 Import:", p.name);

    try {
      const brandId = await getOrCreate("brands", p.brand, brandCache);
      const categoryId = await getOrCreate(
        "categories",
        p.category,
        categoryCache
      );

      // Tạo body JSON thuần (KHÔNG file)
      const body = {
        name: p.name ?? "",
        nameSub: p.name_sub ?? "",
        description: p.description ?? "",
        benefits: p.benefits ?? "",
        volume: p.volume ?? "",

        // number fields
        stock: p.stock ?? 0,
        price: p.price ?? 0,
        originalPrice: p.original_price ?? 0,
        group: p.group ?? 0,
      };

      if (brandId) body.brand = brandId;
      if (categoryId) body.category = categoryId;

      // Gửi lên PB
      const created = await pb.collection("products").create(body);
      console.log("✅ OK:", created.id);

    } catch (err) {
      console.log("❌ ERROR khi import:", p.name);
      console.dir(err, { depth: 10 });   // in full error
      console.log("➡ Body gửi lên:", {
        name: p.name ?? "",
        brand: p.brand,
        category: p.category,
      });
      process.exit(1);
    }
  }

  console.log("\n🎉 DONE – Import xong PRODUCTS (không ảnh)!");
}

main().catch((e) => {
  console.error("⚠ Script lỗi:", e);
});
