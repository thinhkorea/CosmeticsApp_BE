const express = require("express");
const router = express.Router();

router.post("/ship-fee", (req, res) => {
    const { distanceKm } = req.body;

    if (!distanceKm) {
        return res.status(400).json({ error: "distanceKm required" });
    }

    let shipFee = 0;

    if (distanceKm <= 3) shipFee = 15000;
    else if (distanceKm <= 5) shipFee = 20000;
    else shipFee = 20000 + Math.ceil(distanceKm - 5) * 5000;

    res.json({ shipFee });
});

module.exports = router;
