import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

const usedTxRefs = new Set();
const processedOrders = new Map();

app.get("/", (req, res) => {
  res.json({ ok: true, service: "ALEXO GAME STORE API" });
});

app.post("/api/verify-id", async (req, res) => {
  const { game, playerId } = req.body || {};
  const cleanId = String(playerId || "").trim();
  if (cleanId.length < 3) {
    return res.status(400).json({ valid: false, error: "Invalid player ID" });
  }

  return res.json({
    valid: true,
    nickname: `${String(game || "PLAYER").toUpperCase()}_${cleanId}`
  });
});

app.post("/api/order-and-topup", async (req, res) => {
  const {
    orderCode,
    game,
    category,
    package: pkgName,
    price,
    playerId,
    nickname,
    paymentMethod,
    txRef
  } = req.body || {};

  if (!orderCode || !playerId || !txRef) {
    return res.status(400).json({ status: "Rejected", error: "Missing required fields" });
  }

  if (processedOrders.has(orderCode)) {
    return res.json(processedOrders.get(orderCode));
  }

  const cleanTx = String(txRef).trim().toUpperCase();
  if (usedTxRefs.has(cleanTx)) {
    return res.status(409).json({ status: "Duplicate TX Ref", orderCode });
  }

  const paymentVerified = true;
  if (!paymentVerified) {
    return res.status(402).json({ status: "Payment Unverified", orderCode });
  }

  usedTxRefs.add(cleanTx);

  const result = {
    orderCode,
    status: "Delivered (Sandbox)",
    game,
    category,
    package: pkgName,
    price,
    playerId,
    nickname,
    paymentMethod,
    txRef: cleanTx
  };

  processedOrders.set(orderCode, result);
  return res.json(result);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`ALEXO API running on port ${PORT}`);
});
