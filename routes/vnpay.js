const express = require("express");
const router = express.Router();

const PocketBase = require("pocketbase/cjs");
const pb = new PocketBase("http://127.0.0.1:8090");

const { verifyVnpReturn } = require("../utils/vnpay_utils");

/**
 * VNPay Return (WebView callback)
 * Trả về URL success / failed để Flutter detect.
 */
router.get("/vnpay-return", async (req, res) => {
  const params = req.query;
  // console.log("[VNPay Return] Params:", params);

  const isValid = verifyVnpReturn(params);
  const ref = params.vnp_TxnRef;
  const transNo = params.vnp_TransactionNo;
  const responseCode = params.vnp_ResponseCode;

  try {
    // Tìm order
    const order = await pb.collection("orders")
      .getFirstListItem(`vnp_TxnRef="${ref}"`);

    if (!order) {
      // console.log("Không tìm thấy order với ref:", ref);
      return res.redirect("https://app.local/vnpay?status=failed");
    }

    /** THẤT BẠI */
    if (!isValid || responseCode !== "00") {
      // console.log("Thanh toán thất bại");

      await pb.collection("orders").update(order.id, {
        paymentStatus: "unpaid",
      });

      // ⭐ Flutter detect URL chứa status=failed
      return res.redirect("https://app.local/vnpay?status=failed");
    }

    /** ✔ THÀNH CÔNG */
    // console.log("✔ Thanh toán thành công:", order.id);

    await pb.collection("orders").update(order.id, {
      paymentStatus: "paid",
      vnp_TransactionNo: transNo,
    });

    // ⭐ Flutter detect URL chứa status=success
    return res.redirect("https://app.local/vnpay?status=success");

  } catch (err) {
    // console.log("❌ [VNPay Return Error]:", err);
    return res.redirect("https://app.local/vnpay?status=failed");
  }
});

module.exports = router;
