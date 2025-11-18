import fs from "fs";
import path from "path";
import PocketBase from "pocketbase";
import mime from "mime";

const PB_URL = "http://127.0.0.1:8090";
const EMAIL = "truongthyminh@gmail.com";
const PASSWORD = "Minhtruong@30032004";

const products = JSON.parse(fs.readFileSync("products.json", "utf8"));

const pb = new PocketBase(PB_URL);

// Escape filter
function esc(s) {
    return s.replace(/"/g, '\\"');
}

// Load file dạng Blob chuẩn NodeJS API
function loadFile(fp) {
    if (!fp) return null;

    const full = path.resolve(fp);
    if (!fs.existsSync(full)) {
        console.log("⚠ Không tìm thấy file:", full);
        return null;
    }

    const buffer = fs.readFileSync(full);
    const type = mime.getType(full) || "application/octet-stream";

    return new Blob([buffer], { type });
}

async function main() {
    await pb.admins.authWithPassword(EMAIL, PASSWORD);
    console.log("🔐 Đăng nhập thành công");

    let count = 0;

    for (const p of products) {
        console.log("\n==============================");
        console.log("📌 Xử lý ảnh:", p.name);

        try {
            // tìm product theo name
            const product = await pb.collection("products")
                .getFirstListItem(`name="${esc(p.name)}"`);

            console.log("🔎 Tìm thấy ID:", product.id);

            const imgMain = loadFile(p.images);
            const imgDesc = loadFile(p.description_img);

            if (!imgMain && !imgDesc) {
                console.log("⚠ Không có ảnh nào → bỏ qua");
                continue;
            }

            const form = new FormData();

            if (imgMain) {
                console.log("📤 Ảnh chính:", p.images);
                form.append("images", imgMain, path.basename(p.images));
            }

            if (imgDesc) {
                console.log("📤 Ảnh mô tả:", p.description_img);
                form.append("descriptionImg", imgDesc, path.basename(p.description_img));
            }

            // Dùng pb.send thay vì .update → xử lý chuẩn multipart
            const result = await pb.send(`/api/collections/products/records/${product.id}`, {
                method: "PATCH",
                body: form
            });

            console.log("✅ OK:", product.id);
            count++;

        } catch (err) {
            console.log("❌ Lỗi ở sản phẩm:", p.name);

            console.log("🔍 FULL ERROR:");
            console.dir(err, { depth: 10 });

            process.exit(1);
        }
    }

    console.log(`\n🎉 XONG — ${count} sản phẩm đã gắn ảnh thành công.`);
}

main();
