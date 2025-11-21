import fs from "fs";
import PocketBase from "pocketbase";

// =====================
// CONFIG
// =====================
const PB_URL = "http://127.0.0.1:8090";
const EMAIL = "thinhkorea@gmail.com";
const PASSWORD = "12345678";

const PRODUCTS_JSON = "products.json";

// =====================
// INIT
// =====================
const pb = new PocketBase(PB_URL);

// Escape cho filter
function esc(str) {
    return str.replace(/"/g, '\\"');
}

// Tìm brand/category ID theo tên
async function findByName(collection, name, cache) {
    if (!name || name === "N/A") return null;
    if (cache[name]) return cache[name];

    try {
        const exist = await pb.collection(collection).getFirstListItem(`name="${esc(name)}"`);
        cache[name] = exist.id;
        return exist.id;
    } catch {
        console.log(`⚠️  Không tìm thấy ${collection}: ${name}`);
        return null;
    }
}

async function main() {
    // Đăng nhập
    await pb.admins.authWithPassword(EMAIL, PASSWORD);
    console.log("🔐 Đã đăng nhập PocketBase");

    // Load JSON products
    const products = JSON.parse(fs.readFileSync(PRODUCTS_JSON, "utf8"));
    console.log("📦 Tổng sản phẩm cần cập nhật:", products.length);

    const brandCache = {};
    const categoryCache = {};

    // Lấy tất cả products hiện có trong PocketBase
    const existingProducts = await pb.collection("products").getFullList();
    console.log("📋 Tổng products hiện có trong PocketBase:", existingProducts.length);

    let updated = 0;
    let skipped = 0;
    let errors = 0;

    for (const jsonProduct of products) {
        console.log(`\n🔄 Xử lý: ${jsonProduct.name}`);

        try {
            // Tìm product trong PocketBase theo tên
            const pbProduct = existingProducts.find((p) => p.name === jsonProduct.name);

            if (!pbProduct) {
                console.log("⏭️  Không tìm thấy product trong PocketBase, bỏ qua");
                skipped++;
                continue;
            }

            // Lấy brand_id và category_id
            const brandId = await findByName("brands", jsonProduct.brand, brandCache);
            const categoryId = await findByName("categories", jsonProduct.category, categoryCache);

            // Kiểm tra xem có cần cập nhật không
            const needUpdate =
                (brandId && pbProduct.brand !== brandId) || (categoryId && pbProduct.category !== categoryId);

            if (!needUpdate) {
                console.log("✅ Đã có brand/category đúng, bỏ qua");
                skipped++;
                continue;
            }

            // Tạo body cập nhật
            const updateBody = {};
            if (brandId) updateBody.brand = brandId;
            if (categoryId) updateBody.category = categoryId;

            // Cập nhật product
            await pb.collection("products").update(pbProduct.id, updateBody);

            console.log(
                `✅ Cập nhật thành công: ${brandId ? `brand=${jsonProduct.brand}` : ""} ${
                    categoryId ? `category=${jsonProduct.category}` : ""
                }`
            );
            updated++;
        } catch (err) {
            console.log("❌ ERROR khi cập nhật:", jsonProduct.name);
            console.error(err);
            errors++;
        }
    }

    console.log("\n🎉 HOÀN THÀNH!");
    console.log(`📊 Thống kê:`);
    console.log(`   ✅ Đã cập nhật: ${updated}`);
    console.log(`   ⏭️  Đã bỏ qua: ${skipped}`);
    console.log(`   ❌ Lỗi: ${errors}`);
}

main().catch((e) => {
    console.error("⚠ Script lỗi:", e);
});
