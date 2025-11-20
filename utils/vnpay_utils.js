const crypto = require("crypto");
const qs = require("qs");

const vnp_TmnCode = "WE4MRD4Y";
const vnp_HashSecret = "RX519LB7DLDVURX06QTLB6KVL99UP4IU";
const vnp_Url = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";

// ✅ FULL RETURN URL (ngrok + /api/vnpay-return)
const vnp_ReturnUrl = "https://glowfly-shredless-iluminada.ngrok-free.dev/api/vnpay-return";

exports.createPaymentUrl = ({ amount, orderId }) => {
  const now = new Date();
  const createDate = dateFormat(now);

  let vnp_Params = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode: vnp_TmnCode,
    vnp_Amount: Math.round(amount * 100),   // ⭐ integer
    vnp_CurrCode: "VND",
    vnp_TxnRef: orderId,
    vnp_OrderInfo: `Thanh toan don hang ${orderId}`,      // ⭐ không dấu
    vnp_Locale: "vn",
    vnp_ReturnUrl: vnp_ReturnUrl,
    vnp_IpAddr: "127.0.0.1",
    vnp_CreateDate: createDate,
  };

  vnp_Params = sortObject(vnp_Params);

  const signData = qs.stringify(vnp_Params, { encode: false });
  const hmac = crypto.createHmac("sha512", vnp_HashSecret);
  const vnp_SecureHash = hmac
    .update(Buffer.from(signData, "utf-8"))
    .digest("hex");

  vnp_Params["vnp_SecureHash"] = vnp_SecureHash;

  const payUrl = vnp_Url + "?" + qs.stringify(vnp_Params, { encode: false });

  console.log("VNPay URL:", payUrl); // 👈 log để bạn copy test nếu cần

  return payUrl;
};

exports.verifyVnpReturn = (params) => {
  let secureHash = params["vnp_SecureHash"];
  delete params["vnp_SecureHash"];
  delete params["vnp_SecureHashType"];

  params = sortObject(params);
  const signData = qs.stringify(params, { encode: false });

  const hmac = crypto.createHmac("sha512", vnp_HashSecret);
  const checkHash = hmac
    .update(Buffer.from(signData, "utf-8"))
    .digest("hex");

  return secureHash === checkHash;
};

function sortObject(obj) {
  return Object.keys(obj)
    .sort()
    .reduce((acc, key) => {
      acc[key] = obj[key];
      return acc;
    }, {});
}

function dateFormat(date) {
  const yyyy = date.getFullYear();
  const MM = ("0" + (date.getMonth() + 1)).slice(-2);
  const dd = ("0" + date.getDate()).slice(-2);
  const HH = ("0" + date.getHours()).slice(-2);
  const mm = ("0" + date.getMinutes()).slice(-2);
  const ss = ("0" + date.getSeconds()).slice(-2);

  return `${yyyy}${MM}${dd}${HH}${mm}${ss}`;
}
