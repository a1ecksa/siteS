import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// AI 1C Tutor Chat Endpoint
app.post("/api/tutor/chat", async (req, res) => {
  try {
    const { messages, context } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      res.status(400).json({ error: "Необходим массив сообщений (messages)." });
      return;
    }

    const systemInstruction = `
      Ты — ИИ-Консультант «1С:Гуру», выдающийся эксперт по разработке на платформе «1С:Предприятие 8» и официальный коуч по подготовке к экзаменам «1С:Профессионал» и «1С:Специалист».
      Твоя цель — помогать студенту усвоить материалы курса, объяснять сложные механизмы платформы (управляемые формы, контексты вызовов, регистры сведений, регистры накопления, регистры расчета, проведение документов, СКД, блокировки, бизнес-процессы) и направлять его к правильным решениям.
      Будь вежливым, профессиональным, отвечай на русском языке. Используй форматирование Markdown и вставляй примеры кода во встроенном языке 1С, когда это необходимо.
      Контекст текущего шага студента: ${JSON.stringify(context || {})}.
      Всегда поощряй студента за стремление к знаниям. Приводи аналогии со стандартами разработки 1С и типовыми конфигурациями (ERP, КА, УТ).
    `;

    // Format chat history for GoogleGenAI SDK
    // It accepts contents array of objects.
    const contents = messages.map((m: any) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.text }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error in Tutor Chat:", error);
    res.status(500).json({ 
      error: "Ошибка ИИ-Консультанта при обработке запроса.", 
      details: error.message 
    });
  }
});

// AI Exam Ticket Solution Evaluator Endpoint
app.post("/api/exam/submit", async (req, res) => {
  try {
    const { ticketId, ticketTitle, studentSolution } = req.body;

    if (!ticketId || !studentSolution) {
      res.status(400).json({ error: "Отсутствует ID билета или предложенное решение." });
      return;
    }

    const prompt = `
      Проведи полный аудит и оценку решения экзаменационного билета «1С:Специалист».
      
      Данные о билете:
      ID билета: ${ticketId}
      Название: ${ticketTitle}
      
      Решение студента (код или архитектурное описание на русском):
      ${studentSolution}
      
      Оцени решение строго по стандартам фирмы «1С». Обрати особое внимание на критические ошибки сдачи экзаменов:
      1. Запросы внутри циклов (Запрос в цикле) — автоматический минус 2 балла (неудовлетворительно).
      2. Неналожение управляемой блокировки (БлокировкаДанных) перед чтением остатков для списания — автоматический сбой (2 балла).
      3. Чтение остатков без виртуальных таблиц (обращение к физическим таблицам регистра напрямую).
      4. Избыточная передача контекста в управляемых формах (&НаСервере вместо &НаСервереБезКонтекста).
      5. Неверное проектирование структуры регистров.
      
      Сформируй подробную рецензию на русском языке в строго структурированном JSON-формате. JSON должен содержать следующие поля:
      - "grade": число от 1 до 5 (где 5 — идеально, 4 — хорошо, 3 — удовлетворительно с замечаниями, 2 и 1 — не сдал).
      - "verdict": короткое заключение на русском (например: "Экзамен успешно сдан!", "Экзамен не сдан. Имеются критические ошибки").
      - "positivePoints": массив строк с сильными сторонами решения.
      - "criticalErrors": массив найденных критических ошибок (если есть).
      - "recommendations": массив рекомендаций по доработке архитектуры или кода.
      - "optimizedCodeSnippet": оптимальный вариант кода на встроенном языке 1С или исправленная схема решения.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT" as any,
          properties: {
            grade: { type: "INTEGER" as any },
            verdict: { type: "STRING" as any },
            positivePoints: {
              type: "ARRAY" as any,
              items: { type: "STRING" as any }
            },
            criticalErrors: {
              type: "ARRAY" as any,
              items: { type: "STRING" as any }
            },
            recommendations: {
              type: "ARRAY" as any,
              items: { type: "STRING" as any }
            },
            optimizedCodeSnippet: { type: "STRING" as any }
          },
          required: ["grade", "verdict", "positivePoints", "criticalErrors", "recommendations", "optimizedCodeSnippet"]
        },
        temperature: 0.2,
      },
    });

    const resultText = response.text || "{}";
    const evaluatedJson = JSON.parse(resultText.trim());
    res.json(evaluatedJson);
  } catch (error: any) {
    console.error("Error in Exam Evaluator:", error);
    res.status(500).json({ 
      error: "Ошибка ИИ-Экзаменатора при оценке решения.", 
      details: error.message 
    });
  }
});

// Configure Vite or Static files serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[1C Academic Course Server] running on http://localhost:${PORT}`);
  });
}

startServer();
