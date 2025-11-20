const express = require("express");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

app.use("/api", require("./routes/ship_fee"));
app.use("/api", require("./routes/orders"));
app.use("/api", require("./routes/vnpay"));

const PORT = 3000;
app.listen(PORT, () => console.log("🚀 Node server chạy tại port " + PORT));
