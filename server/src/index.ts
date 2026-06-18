import "dotenv/config";
import cors from "cors";
import express from "express";
import { listProjectFiles } from "./projectFiles.js";
import type { Message, ProjectSnapshot, ProjectFile } from "./types.js";
import { readProjectFile, writeProjectFile } from "./projectFiles.js";
import { generateWithGemini } from "./gemini.js";
import { create } from "domain";

const app = express();
const port = Number(process.env.PORT ?? 8787);
const previewUrl = process.env.PROJECT_PREVIEW_URL ?? "http://localhost:5174";
const messageHistory: Message[] = [];

// update this prompt to be more efficient
const systemPrompt =
  `You are helping update the React project in the project folder 
  DO NOT  Return JSON file and markdown"
   Do not use code fences Do not explain changes"
  Response format{"summary": "short summary","
  writes": [
    {
      "path": "src/App.tsx",
      "content": "FULL FILE CONTENT"
    }
  ]
}";`

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_request, response) => {
  response.json({ ok: true });
});

let lastSummary = "project initialized"

function createSnapshot(
  files: ProjectFile[]
): ProjectSnapshot {
  return {
    summary: lastSummary,
    messageHistory,
    files,
    updatedAt: new Date().toISOString(),
    previewUrl
  };
}

app.get("/api/project", async (_request, response) => {
  // you'll use this endpoint to show preview of your running react project , messages  , files , only one project for now is supported.
  // make sure the above state is synced with fe, even some changes are applied
  // return ProjectSnapshot type here
  const files = await listProjectFiles();
  response.json(createSnapshot(files))
});

app.post("/api/messages", async (request, response) => {
  // read user message here and make changes to files present in projects folder in root dir
  // writeProjectFile(path, content). After writes, return a fresh project snapshot.
  console.log(request.body.message)
  const content = request.body?.message;
  if (!content) {
    return response.status(400).json({
      error: "Message content required",
    });
  }
  const userMessage: Message = {
    role: "user",
    content,
    createdAt: new Date().toISOString()
  }
  messageHistory.push(userMessage);
  const files = await listProjectFiles();

  const fileContext = await Promise.all(
    files.map(async (file) => ({
      path: file.path,
      content: await readProjectFile(file.path),
    }))
  );

  const promt = `${systemPrompt} Conversation History:
${JSON.stringify(messageHistory, null, 2)}
Project Files:
${JSON.stringify(fileContext, null, 2)} `

  const geminiRespones = await generateWithGemini(promt);

  let result: {
    summary?: string;
    writes?: {
      path: string;
      content: string;
    }[];
  };

  console.log(geminiRespones)
  try {
    result = JSON.parse(
      geminiRespones
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim(),
    );
  } catch {
    return response.status(500).json({
      error: "Gemini returned invalid JSON",
      raw: geminiRespones,
    });
  }
  if (result.writes?.length) {
    for (const file of result.writes) {
      await writeProjectFile(
        file.path,
        file.content,
      );
    }
  }

  lastSummary =
    "Project updated.";

  const assistantMessage: Message = {
    role: "assistant",
    content: lastSummary,
    createdAt: new Date().toISOString(),
  };

  messageHistory.push(assistantMessage);
  console.log("geminiRespones", geminiRespones)

  const updatedFiles = await listProjectFiles()
  response.json(createSnapshot(updatedFiles))

});

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});


