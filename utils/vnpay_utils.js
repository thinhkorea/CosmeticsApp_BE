const crypto = require("crypto");
const querystring = require("qs");

const vnp_TmnCode = "WE4MRD4Y";
const vnp_HashSecret = "RX519LB7DLDVURX06QTLB6KVL99UP4IU";
const vnp_Url = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
const vnp_ReturnUrl= 'http://192.168.1.22:3000/api/vnpay-return' //đổi theo ip thật

exports.createPaymentUrl = ({ amount, orderId }) => {
  const date = new Date();
  const createDate = dateFormat(date);

  const vnp_Params = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode,
    vnp_Amount: amount * 100,
    vnp_CurrCode: "VND",
    vnp_TxnRef: orderId,
    vnp_OrderInfo: `Thanh toan don hang ${orderId}`,
    vnp_Locale: "vn",
    vnp_ReturnUrl: vnp_ReturnUrl,
    vnp_IpAddr: "127.0.0.1",
    vnp_CreateDate: createDate,
  };

  const sorted = sortObject(vnp_Params);
  const signData = querystring.stringify(sorted, { encode: false });
  const hmac = crypto.createHmac("sha512", vnp_HashSecret);
  const signature = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");

  sorted["vnp_SecureHash"] = signature;

  return vnp_Url + "?" + querystring.stringify(sorted, { encode: false });
};

exports.verifyVnpReturn = (params) => {
  let secureHash = params["vnp_SecureHash"];
  delete params["vnp_SecureHash"];
  delete params["vnp_SecureHashType"];

  const sorted = sortObject(params);
  const signData = querystring.stringify(sorted, { encode: false });

  const hmac = crypto.createHmac("sha512", vnp_HashSecret);
  const checkHash = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");

  return secureHash === checkHash;
};

function sortObject(obj) {
  return Object.keys(obj)
    .sort()
    .reduce((acc, key) => ((acc[key] = obj[key]), acc), {});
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
