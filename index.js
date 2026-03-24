const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Fake database
const logsDB = {
  "fan1": {
    views: 12,
    wishlistAdds: 3,
    purchases: 1,
    shares: 2,
    repeatVisits: 4,
    lastActive: "2026-03-20"
  }
};

function getDaysSince(date) {
  const diff = new Date() - new Date(date);
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

function calculateEngagement(logs) {
  let score = 0;

  score += logs.views * 1;
  score += logs.wishlistAdds * 5;
  score += logs.purchases * 20;
  score += logs.shares * 8;
  score += logs.repeatVisits * 3;

  const daysInactive = getDaysSince(logs.lastActive);
  const decay = Math.exp(-daysInactive / 30);

  const finalScore = Math.min(100, score * decay);

  let segment = "casual";
  if (finalScore > 70) segment = "superfan";
  else if (finalScore > 30) segment = "interested";

  return {
    score: Math.round(finalScore),
    segment
  };
}

// ROUTES
app.get("/", (req, res) => {
  res.send("EngageX API is running 🚀");
});

app.get("/fans/:fanId/engagement-score", (req, res) => {
  const logs = logsDB[req.params.fanId];

  if (!logs) {
    return res.status(404).json({ error: "Fan not found" });
  }

  const result = calculateEngagement(logs);

  res.json({
    fanId: req.params.fanId,
    ...result
  });
});

app.get("/events/:eventId/engagement", (req, res) => {
  res.json({
    eventId: req.params.eventId,
    avgScore: 65,
    totalFans: 1200
  });
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
