const express = require("express");
const router = express.Router();

// PocketBase CommonJS
const PocketBase = require("pocketbase/cjs");
const pb = new PocketBase("http://127.0.0.1:8090");

router.post("/orders", async (req, res) => {
  try {
    const {
      userId,
      customerName,
      phone,
      address,
      lat,
      lng,
      shipFee,
      paymentMethod,
      items,
    } = req.body;

    // 1. Tính tiền hàng
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    // 2. Tổng tiền phải trả
    const totalPrice = subtotal + shipFee;

    // 3. Tạo Order
    const order = await pb.collection("orders").create({
      user: userId,
      customerName,
      phone,
      address,
      lat,
      lng,
      shipFee,
      paymentMethod,
      paymentStatus: "unpaid",
      deliveryStatus: "pending",
      totalPrice,
      finalTotal: totalPrice,   
    });

    // 4. Tạo từng sản phẩm trong order_items
    for (const it of items) {
      await pb.collection("order_items").create({
        order: order.id,
        product: it.productId,
        quantity: it.quantity,
        price: it.price,
        total: it.price * it.quantity,
      });
    }

    // 5. Nếu VNPay → tạo payment URL
    if (paymentMethod === "VNPAY") {
      const { createPaymentUrl } = require("../utils/vnpay_utils");
      const payUrl = createPaymentUrl({
        amount: totalPrice,
        orderId: order.id,
      });

      return res.json({
        orderId: order.id,
        paymentUrl: payUrl,
      });
    }

    // 6. COD → trả kết quả
    return res.json({
      orderId: order.id,
      message: "Order created (COD)",
    });

} catch (err) {
  console.log("ERROR CREATE ORDER:", err?.response?.data);
  return res.status(500).json({ error: err?.response?.data || "Order failed" });
}

});

module.exports = router;
