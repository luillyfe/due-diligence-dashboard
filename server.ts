import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { WebSocketServer } from "ws";
import http from "http";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;
  
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: "/live" });

  wss.on("connection", async (clientWs) => {
    let session = await ai.live.connect({
      model: "gemini-3.1-flash-live-preview",
      callbacks: {
        onmessage: async (message: any) => {
          if (message.serverContent?.modelTurn) {
            const audio = message.serverContent.modelTurn.parts?.[0]?.inlineData?.data;
            if (audio) clientWs.send(JSON.stringify({ audio }));
          }
          if (message.serverContent?.interrupted) {
            clientWs.send(JSON.stringify({ interrupted: true }));
          }
          if (message.toolCall) {
            // Function calling integration: Fetch real data for Due Diligence reports
            const calls = message.toolCall.functionCalls || [];
            const responses: any[] = [];
            
            for (const call of calls) {
              if (call.name === "fetchRiskReports") {
                const query = call.args?.query || "";
                try {
                  const url = new URL("https://due-diligence-agent-379914986958.us-central1.run.app");
                  if (query) {
                    url.searchParams.append("q", query);
                  }
                  
                  const res = await fetch(url.toString(), {
                    headers: { 'Accept': 'application/json' }
                  });
                  
                  let data = await res.json();
                  if (!Array.isArray(data)) data = [];
                  
                  // Notify the client separately so we can render the list on screen!
                  clientWs.send(JSON.stringify({ type: "tool_data", data }));
                  
                  responses.push({
                    id: call.id,
                    name: call.name,
                    response: { result: "Success. Found " + data.length + " assets. They are displayed on the user's screen." }
                  });
                } catch (e: any) {
                  console.error("fetchRiskReports error:", e);
                  responses.push({
                    id: call.id,
                    name: call.name,
                    response: { error: e.message }
                  });
                }
              }
            }
            
            if (responses.length > 0) {
              session.sendToolResponse({ functionResponses: responses });
            }
          }
        },
        onclose: () => {
          clientWs.close();
        },
        onerror: (err) => {
          console.error("Gemini connection error", err);
        }
      },
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
        },
        systemInstruction: "You are an AI assistant for real estate auditors. The user will ask you to perform a due diligence audit based on some criteria (e.g., 'query: prop_101'). You MUST call the fetchRiskReports tool with their requested constraints. After calling it, summarize the findings to the user and explain that the reports are now shown on screen. If errors occur, tell the user.",
        tools: [{
          functionDeclarations: [
            {
              name: "fetchRiskReports",
              description: "Fetch real estate risk reports based on a user's query or criteria. Always call this if the user asks to look up or audit a property.",
              parameters: {
                type: "OBJECT",
                properties: {
                  query: {
                    type: "STRING",
                    description: "The search criteria like 'prop_101' or 'Chicago 2024'"
                  }
                }
              }
            }
          ]
        }]
      },
    });

    clientWs.on("message", (data) => {
      try {
        const msg = JSON.parse(data.toString());
        if (msg.audio) {
          session.sendRealtimeInput({
            audio: { data: msg.audio, mimeType: "audio/pcm;rate=16000" },
          });
        }
      } catch (e) {
        console.error("Error parsing client message", e);
      }
    });

    clientWs.on("close", () => {
      // @ts-ignore
      session.close?.();
    });
  });

  // API routes FIRST
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
