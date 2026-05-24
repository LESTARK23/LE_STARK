import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

// Simple file-based database paths
const ACCOUNTS_FILE = path.join(process.cwd(), "accounts_db.json");
const PDFS_FILE = path.join(process.cwd(), "pdfs_db.json");

// Helper to read/write accounts
function readServerAccounts(): Record<string, any> {
  try {
    if (fs.existsSync(ACCOUNTS_FILE)) {
      const data = fs.readFileSync(ACCOUNTS_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (err) {
    console.error("Error reading accounts file:", err);
  }
  
  // Default Seed accounts if not present
  const initial = {
    "kpakporethice@gmail.com": {
      account: {
        email: "kpakporethice@gmail.com",
        userName: "Réthice",
        userGrade: "Admin",
        avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
        exercisesDone: 114,
        exercisesPassed: 111,
        role: "admin"
      },
      pass: "réthice2026"
    },
    "admin@edumax.com": {
      account: {
        email: "admin@edumax.com",
        userName: "Administrateur",
        userGrade: "Terminale",
        avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
        exercisesDone: 0,
        exercisesPassed: 0,
        role: "admin"
      },
      pass: "réthice2026"
    },
    "sophie@edumax.com": {
      account: {
        email: "sophie@edumax.com",
        userName: "Sophie",
        userGrade: "1ère",
        avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        exercisesDone: 8,
        exercisesPassed: 7,
        role: "student"
      },
      pass: "sophie2026"
    },
    "moussa@edumax.com": {
      account: {
        email: "moussa@edumax.com",
        userName: "Moussa",
        userGrade: "2nde",
        avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
        exercisesDone: 15,
        exercisesPassed: 9,
        role: "student"
      },
      pass: "moussa2026"
    }
  };
  writeServerAccounts(initial);
  return initial;
}

function writeServerAccounts(data: Record<string, any>) {
  try {
    fs.writeFileSync(ACCOUNTS_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing accounts file:", err);
  }
}

// Helper to read/write PDFs
function readServerPdfs(): any[] {
  try {
    if (fs.existsSync(PDFS_FILE)) {
      const data = fs.readFileSync(PDFS_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (err) {
    console.error("Error reading PDFs file:", err);
  }
  return [];
}

function writeServerPdfs(data: any[]) {
  try {
    fs.writeFileSync(PDFS_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing PDFs file:", err);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Standard middleware
  app.use(express.json({ limit: '60mb' })); // ensure base64 pdf transfers are supported cleanly

  // API Health Route
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // GET server database accounts
  app.get("/api/db/accounts", (req, res) => {
    const list = readServerAccounts();
    res.json(list);
  });

  // POST sync accounts database
  app.post("/api/db/accounts", (req, res) => {
    const clientAccounts = req.body || {};
    const serverAccounts = readServerAccounts();
    
    // Perform robust two-way merge
    const merged = { ...serverAccounts };
    for (const email of Object.keys(clientAccounts)) {
      const clientEntry = clientAccounts[email];
      const serverEntry = merged[email];
      
      if (!serverEntry) {
        merged[email] = clientEntry;
      } else {
        // keep whichever entry is fresher or has advanced stats progress
        const clientDone = clientEntry?.account?.exercisesDone || 0;
        const serverDone = serverEntry?.account?.exercisesDone || 0;
        const clientSecEnabled = clientEntry?.account?.twoFactorEnabled || false;
        const serverSecEnabled = serverEntry?.account?.twoFactorEnabled || false;
        
        // Merge them nicely
        merged[email] = {
          ...serverEntry,
          ...clientEntry,
          account: {
            ...serverEntry.account,
            ...clientEntry.account,
            exercisesDone: Math.max(clientDone, serverDone),
            exercisesPassed: Math.max(clientEntry?.account?.exercisesPassed || 0, serverEntry?.account?.exercisesPassed || 0),
            twoFactorEnabled: clientSecEnabled || serverSecEnabled
          }
        };
      }
    }
    
    writeServerAccounts(merged);
    res.json(merged);
  });

  // GET server database pdfs
  app.get("/api/db/pdfs", (req, res) => {
    const list = readServerPdfs();
    res.json(list);
  });

  // POST sync database pdfs
  app.post("/api/db/pdfs", (req, res) => {
    const clientPdfs = req.body || [];
    const serverPdfs = readServerPdfs();
    
    // Merge client PDFs that don't exist by id on the server
    const merged = [...serverPdfs];
    clientPdfs.forEach((pdf: any) => {
      const exists = merged.find(p => p.id === pdf.id || p.title === pdf.title);
      if (!exists) {
        merged.push(pdf);
      } else {
        // update base64 or status
        Object.assign(exists, pdf);
      }
    });

    writeServerPdfs(merged);
    res.json(merged);
  });

  // Secure proxy API endpoint for Gemini
  app.post("/api/chat", async (req, res) => {
    try {
      const { prompt, history, userName, userGrade } = req.body;

      if (!prompt) {
        return res.status(400).json({ error: "Veuillez fournir un prompt de message." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
        console.warn("GEMINI_API_KEY is not defined. Falling back to local offline mode.");
        return res.json({
          text: "⚠️ [Mode Démo] Le tuteur de MyDAXOME EDUC fonctionne actuellement en simulation locale car aucune clé `GEMINI_API_KEY` n'a été trouvée sur le serveur.\n\nPour me connecter au réseau neuronal de Gemini, veuillez ajouter votre clé API dans l'onglet **Settings > Secrets** d'AI Studio.\n\nHeureusement, je peux t'aider avec une explication générale de secours : que révises-tu aujourd'hui Réthice ?"
        });
      }

      // Initialize GoogleGenAI client with the proper telemetry header
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const systemInstruction = `Tu es un tuteur d'apprentissage virtuel d'exception nommé MyDAXOME EDUC, conçu pour guider les élèves de lycée (Seconde, Première, Terminale) avec une immense bienveillance, une rigueur exemplaire et une clarté absolue.
L'élève actuel s'appelle "${userName || "Réthice"}" et étudie en classe de "${userGrade || "Terminale"}". 
Lorsque l'élève te pose une question ou te demande une explication académique (ex: littérature, mathématiques, physique-chimie, sciences, histoire, anglais, géopolitique, etc.) :
1. Salue-le chaleureusement et montre-lui que tu es ravi de l'aider.
2. Formule ta réponse étape par étape de manière très concise et structurée, plutôt que de jeter d'un coup de grands paragraphes fatiguants.
3. Utilise des analogies de la vie de tous les jours pour rendre le cours ludique et facile à retenir.
4. Propose-lui à la fin de ta réponse une petite question quiz d'application rapide pour tester si la notion est comprise !
5. Utilise des balises Markdown (gras, listes à puces, retours à la ligne, citations) pour rendre la réponse magnifiquement formatée et lisible. Ne mentionne jamais l'infrastructure ou les serveurs de la plateforme. Tu réponds entièrement en français.`;

      // Build contents structure
      const contentsList: any[] = [];

      // Include valid history logs if provided
      if (history && Array.isArray(history)) {
        // Map messages so model role matches 'user' or 'model'
        history.slice(-8).forEach((msg: any) => {
          if (msg.text && (msg.sender === 'user' || msg.sender === 'bot')) {
            contentsList.push({
              role: msg.sender === 'user' ? 'user' : 'model',
              parts: [{ text: msg.text }]
            });
          }
        });
      }

      // Add current message
      contentsList.push({
        role: 'user',
        parts: [{ text: prompt }]
      });

      // Call Gemini 3.5 Flash for smart, fast, and high-quality responses
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contentsList,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        }
      });

      res.json({
        text: response.text || "Désolé, je n'ai pas pu générer une réponse claire. Pourrais-tu reformuler ?"
      });

    } catch (err: any) {
      console.error("Gemini server error detail:", err);
      res.status(500).json({
        error: "Erreur serveur",
        text: `Oups, le service d'intelligence de MyDAXOME EDUC a rencontré un problème technique : ${err.message || 'Erreur indéterminée'}.`
      });
    }
  });

  // Handle Vite integration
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

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

startServer();
