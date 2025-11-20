const express = require("express");
const router = express.Router();

const PocketBase = require("pocketbase/cjs");
const pb = new PocketBase("http://127.0.0.1:8090");

const { verifyVnpReturn } = require("../utils/vnpay_utils");

/**
 * VNPay Return (WebView callback)
 */
router.get("/vnpay-return", async (req, res) => {
  const params = req.query;

  console.log("🏷 VNPay Return Params:", params);

  const isValid = verifyVnpReturn(params);
  const ref = params.vnp_TxnRef;
  const transNo = params.vnp_TransactionNo;

  try {
    // Tìm đơn hàng theo vnp_TxnRef
    const order = await pb.collection("orders")
      .getFirstListItem(`vnp_TxnRef="${ref}"`);

    if (!order) {
      console.log("Không tìm thấy order với ref:", ref);
      return res.send("Lỗi xử lý hóa đơn.");
    }

    // Nếu checksum thất bại
    if (!isValid) {
      await pb.collection("orders").update(order.id, {
        paymentStatus: "unpaid",
      });
      return res.send("Thanh toán thất bại!");
    }

    // Thành công → cập nhật order
    await pb.collection("orders").update(order.id, {
      paymentStatus: "paid",
    //   deliveryStatus: "delivering",  // ⭐ FIXED — dùng đúng enum PocketBase
      vnp_TransactionNo: transNo,
    });

    console.log("Cập nhật order thành công:", order.id);
    return res.send("Thanh toán thành công! Bạn có thể đóng trang này.");

  } catch (err) {
    console.log("VNPay Return Error:", err);
    return res.send("Lỗi xử lý hóa đơn.");
  }
});

module.exports = router;
