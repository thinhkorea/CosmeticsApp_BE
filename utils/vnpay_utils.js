// utils/vnpay_utils.js
const crypto = require("crypto");

const vnp_TmnCode = "WE4MRD4Y";
const vnp_HashSecret = "RX519LB7DLDVURX06QTLB6KVL99UP4IU";
const vnp_Url = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
const vnp_ReturnUrl = "https://glowfly-shredless-iluminada.ngrok-free.dev/api/vnpay-return";

// Encode giống URLEncoder của Java
function encodeVNPay(str) {
  return encodeURIComponent(str)
    .replace(/%20/g, "+")
    .replace(/%21/g, "!")
    .replace(/%27/g, "'")
    .replace(/%28/g, "(")
    .replace(/%29/g, ")")
    .replace(/%2A/g, "*");
}

exports.createPaymentUrl = ({ amount, orderId }) => {
  const date = new Date();

  const pad = (n) => (n < 10 ? "0" + n : n);

  const createDate = 
    date.getFullYear().toString() +
    pad(date.getMonth() + 1) +
    pad(date.getDate()) +
    pad(date.getHours()) +
    pad(date.getMinutes()) +
    pad(date.getSeconds());

  const expire = new Date(date.getTime() + 15 * 60000);
  const expireDate =
    expire.getFullYear().toString() +
    pad(expire.getMonth() + 1) +
    pad(expire.getDate()) +
    pad(expire.getHours()) +
    pad(expire.getMinutes()) +
    pad(expire.getSeconds());

  let params = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode: vnp_TmnCode,
    vnp_Amount: Math.round(amount * 100),
    vnp_CurrCode: "VND",
    vnp_TxnRef: orderId,
    vnp_OrderInfo: `Thanh toan don hang ${orderId}`,
    vnp_OrderType: "billpayment",
    vnp_Locale: "vn",
    vnp_ReturnUrl: vnp_ReturnUrl,
    vnp_IpAddr: "127.0.0.1",
    vnp_CreateDate: createDate,
    vnp_ExpireDate: expireDate,
    vnp_BankCode: "NCB",
  };

  params = Object.keys(params)
    .sort()
    .reduce((acc, key) => {
      acc[key] = params[key];
      return acc;
    }, {});

  let hashData = "";
  let query = "";

  const keys = Object.keys(params);

  keys.forEach((key, idx) => {
    const value = params[key];
    const encodedValue = encodeVNPay(value.toString());
    const encodedKey = encodeVNPay(key);

    hashData += `${key}=${encodedValue}`;
    query += `${encodedKey}=${encodedValue}`;

    if (idx < keys.length - 1) {
      hashData += "&";
      query += "&";
    }
  });

  const hmac = crypto.createHmac("sha512", vnp_HashSecret);
  const secureHash = hmac.update(hashData).digest("hex");

  return `${vnp_Url}?${query}&vnp_SecureHash=${secureHash}`;
};

exports.verifyVnpReturn = (params) => {
  const secureHash = params["vnp_SecureHash"];
  delete params["vnp_SecureHashType"];
  delete params["vnp_SecureHash"];

  const sorted = Object.keys(params)
    .sort()
    .reduce((acc, key) => {
      acc[key] = params[key];
      return acc;
    }, {});

  const query = Object.keys(sorted)
    .map((key) => `${key}=${encodeVNPay(sorted[key])}`)
    .join("&");

  const hmac = crypto.createHmac("sha512", vnp_HashSecret);
  const signed = hmac.update(query).digest("hex");

  return secureHash === signed;
};
