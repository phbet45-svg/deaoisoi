var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var app = (0, import_express.default)();
var PORT = 3e3;
app.use(import_express.default.json());
function getOpenRouterApiKey() {
  return process.env.OPENROUTER_API_KEY;
}
app.post("/api/ai", async (req, res) => {
  const OPENROUTER_API_KEY = getOpenRouterApiKey();
  if (!OPENROUTER_API_KEY) {
    console.error("ERRO: OPENROUTER_API_KEY n\xE3o configurada no servidor.");
    return res.status(500).json({ error: "Erro de configura\xE7\xE3o: Chave de API n\xE3o definida no servidor." });
  }
  try {
    const { prompt, systemPrompt, toolId, model } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "O prompt \xE9 obrigat\xF3rio." });
    }
    const selectedModel = model || "google/gemini-2.5-flash";
    const messages = [];
    if (systemPrompt) {
      messages.push({ role: "system", content: systemPrompt });
    }
    messages.push({ role: "user", content: prompt });
    const modelsToTry = [
      selectedModel,
      "google/gemini-2.5-flash",
      "google/gemini-2.5-flash:free",
      "openai/gpt-4o-mini",
      "meta-llama/llama-3-8b-instruct:free"
    ];
    let lastError = null;
    let data = null;
    for (const currentModel of modelsToTry) {
      try {
        console.log(`[BackHat AI] Requesting OpenRouter with model: ${currentModel}`);
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "https://ai.studio",
            "X-Title": "BackHat AI"
          },
          body: JSON.stringify({
            model: currentModel,
            messages,
            temperature: 0.7,
            max_tokens: 1500
          })
        });
        if (response.ok) {
          data = await response.json();
          console.log(`[BackHat AI] OpenRouter success with model: ${currentModel}`);
          break;
        } else {
          const errText = await response.text();
          console.error(`[BackHat AI] OpenRouter Error with model ${currentModel}:`, errText);
          lastError = new Error(errText);
        }
      } catch (err) {
        console.error(`[BackHat AI] Exception with model ${currentModel}:`, err);
        lastError = err;
      }
    }
    if (data) {
      return res.json(data);
    } else {
      return res.status(502).json({
        error: "Erro em todos os modelos da API de IA do OpenRouter.",
        details: lastError?.message || lastError || "Falha de conex\xE3o"
      });
    }
  } catch (error) {
    console.error("Server API Exception:", error);
    return res.status(500).json({ error: "Erro interno do servidor ao processar IA", message: error.message });
  }
});
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[BackHat AI] Server running on http://localhost:${PORT} under ${process.env.NODE_ENV || "development"} mode`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
