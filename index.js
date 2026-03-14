import TelegramBot from "node-telegram-bot-api";
import axios from "axios";

// ===== CONFIG =====
const BOT_TOKEN = "8220673664:AAErq5D6e3hXV93kTLaBGVbJbeiiu3M-PWI";
const CHANNEL = "@BtcPricesBinance";
const INTERVAL = 30_000; // 30 giây
const STRONG_MOVE = 100; // ngưỡng mạnh
const STRONG_MOVE_AU = 2; // 
const STRONG_MOVE_ETH = 2; // 
// ==================


const bot = new TelegramBot(BOT_TOKEN, { polling: false });

let lastSpotPrice = null;
let lastSpotPriceAu = null;
let lastSpotPriceEth = null;


// ===== API =====

async function getEthSpotPrice() {
  const res = await axios.get(
    "https://api.binance.com/api/v3/ticker/price?symbol=ETHUSDT",
    { timeout: 5000 }
  );
  return Math.round(Number(res.data.price));
}

async function getEthFuturePrice() {
  const res = await axios.get(
    "https://fapi.binance.com/fapi/v1/ticker/price?symbol=ETHUSDT",
    { timeout: 5000 }
  );
  return Math.round(Number(res.data.price));
}

async function getSpotPrice() {
  const res = await axios.get(
    "https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT",
    { timeout: 5000 }
  );
  return Math.round(Number(res.data.price));
}

async function getFuturePrice() {
  const res = await axios.get(
    "https://fapi.binance.com/fapi/v1/ticker/price?symbol=BTCUSDT",
    { timeout: 5000 }
  );
  return Math.round(Number(res.data.price));
}
async function getPaxgFuturePrice() {
  const res = await axios.get(
    "https://fapi.binance.com/fapi/v1/ticker/price?symbol=PAXGUSDT",
    { timeout: 5000 }
  );
  return Math.round(Number(res.data.price));
}

// format 1,234,567
function formatPrice(num) {
  return num.toLocaleString("en-US");
}

async function postPrice() {
  try {
    const [spot, future, paxg, ethSpot,
      ethFuture] = await Promise.all([
      getSpotPrice(),
      getFuturePrice(),
      getPaxgFuturePrice(),
      getEthSpotPrice(),
      getEthFuturePrice()
    ]);

    let icon = "⚪";

    if (lastSpotPrice !== null) {
      const diff = spot - lastSpotPrice;

      if (diff > 0) {
        icon = diff >= STRONG_MOVE ? "🟢🚀" : "🟢";
      } else if (diff < 0) {
        icon = diff <= -STRONG_MOVE ? "🔴💥" : "🔴";
      }
    }

      let iconAu = "⚪";

    if (lastSpotPriceAu !== null) {
      const diffAu = paxg - lastSpotPriceAu;

      if (diffAu > 0) {
        iconAu = diffAu >= STRONG_MOVE_AU ? "🟢🚀" : "🟢";
      } else if (diffAu < 0) {
        iconAu = diffAu <= -STRONG_MOVE_AU ? "🔴💥" : "🔴";
      }
    }

     let iconEth = "⚪";

    if (lastSpotPriceEth !== null) {
      const diffEth = ethSpot - lastSpotPriceEth;

      if (diffEth > 0) {
        iconEth = diffEth >= STRONG_MOVE_ETH ? "🟢🚀" : "🟢";
      } else if (diffEth < 0) {
        iconEth = diffEth <= -STRONG_MOVE_ETH ? "🔴💥" : "🔴";
      }
    }

    await bot.sendMessage(
      CHANNEL,
      `${icon} ${formatPrice(spot)}$ - ${formatPrice(future)}$ - ETH ${iconEth} ${formatPrice(ethSpot)}$ - ${formatPrice(ethFuture)}$ - AU ${iconAu} ${formatPrice(paxg)}$`,
      { disable_notification: true }
    );

    lastSpotPrice = spot;
    lastSpotPriceAu = paxg;
    lastSpotPriceEth = ethSpot;
  } catch (err) {
    console.error("Error:", err.message);
  }
}

// chạy ngay
postPrice();

// lặp mỗi 30s
setInterval(postPrice, INTERVAL);
