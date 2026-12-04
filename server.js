
const http = require("http");

const PORT = process.env.PORT || 3000;
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/") {
    res.writeHead(200);
    return res.end("Kawsar Telegram AI is running!");
  }

  if (req.method === "POST" && req.url === "/telegram-webhook") {
    let body = "";

    req.on("data", chunk => body += chunk);

    req.on("end", async () => {
      res.writeHead(200);
      res.end("OK");

      try {
        const update = JSON.parse(body);
        const message = update.message;
        if (!message || !message.text) return;

        const chatId = message.chat.id;
        const question = message.text;

        if (!GEMINI_API_KEY) {
          await sendMessage(chatId, "AI is not configured yet.");
          return;
        }

        const response = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + GEMINI_API_KEY,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: question }] }]
            })
          }
        );

        const data = await response.json();
        const answer = data.candidates?.[0]?.content?.parts?.[0]?.text
          || "Sorry, I could not generate a reply.";

        await sendMessage(chatId, answer);
      } catch (error) {
        console.error("Bot error:", error.message);
      }
    });

    return;
  }

  res.writeHead(404);
  res.end("Not Found");
});

async function sendMessage(chatId, text) {
  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: text.slice(0, 4000)
    })
  });
}

server.listen(PORT, "0.0.0.0", () => {
  console.log("Kawsar Telegram AI started on port " + PORT);
});
