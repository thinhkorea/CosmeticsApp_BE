const express = require("express");
const router = express.Router();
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

    // 1) Tính tiền
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const totalPrice = subtotal + shipFee;

    // 2) Tạo mã giao dịch VNPay (giống Spring Boot)
    const vnp_TxnRef = "INV" + Date.now();

    // 3) Tạo ORDER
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
      vnp_TxnRef,              // ⭐ Quan trọng
    });

    // 4) Tạo order_items
    for (const it of items) {
      await pb.collection("order_items").create({
        order: order.id,
        product: it.id,
        quantity: it.quantity,
        price: it.price,
        total: it.price * it.quantity,
      });
    }

    // 5) Nếu chọn VNPay → tạo Payment URL
    if (paymentMethod === "VNPAY") {
      const { createPaymentUrl } = require("../utils/vnpay_utils");

      const payUrl = createPaymentUrl({
        amount: totalPrice,
        orderId: vnp_TxnRef,     // ⭐ Gửi mã giao dịch thay vì order.id
      });

      return res.json({
        orderId: order.id,
        paymentUrl: payUrl,
      });
    }

    // 6) Nếu COD → trả về bình thường
    return res.json({
      orderId: order.id,
      message: "Order created (COD)",
    });

  } catch (err) {
    console.log("ERROR CREATE ORDER:", err);

    return res.status(500).json({
      success: false,
      message: err?.message || "Order failed",
    });
  }
});

module.exports = router;
