const express = require("express");
const router = express.Router();
const { verifyVnpReturn } = require("../utils/vnpay_utils");

// ⭐ Import PocketBase đúng cho CommonJS
const PocketBase = require("pocketbase/cjs");
const pb = new PocketBase("http://127.0.0.1:8090");

/** VNPay Return (Flutter mở WebView → trả về) */
router.get("/vnpay-return", async (req, res) => {
  const vnpParams = req.query;

  const check = verifyVnpReturn(vnpParams);

  const orderId = vnpParams.vnp_TxnRef;

  if (!check) {
      await pb.collection("orders").update(orderId, {
          paymentStatus: "failed"
      });

      return res.send("Thanh toán thất bại!");
  }

  // Thanh toán thành công
  await pb.collection("orders").update(orderId, {
      paymentStatus: "paid",
      deliveryStatus: "shipping",
      deliveryAt: new Date().toISOString()
  });

  return res.send("Thanh toán thành công! Bạn có thể đóng trang này.");
});

module.exports = router;
