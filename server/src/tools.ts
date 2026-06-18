import { Type } from "@google/genai";

// put your tools here
export const tools = [
    {
        functionDeclarations: [
            {
                name: "read_file",
                description: "Read the content of a file.",
                parameters: {
                    type: Type.OBJECT,
                    properties: { path: { type: Type.STRING } },
                    required: ["path"],
                },
            },
            {
                name: "list_file",
                description: "List files in a directory.",
                parameters: {
                    type: Type.OBJECT,
                    properties: { path: { type: Type.STRING } },
                    required: ["path"],
                },
            },
            {
                name: "edit_file",
                description:
                    "Fix or change code by replacing an exact string in a file. old_str must appear exactly once in the file.",
                parameters: {
                    type: Type.OBJECT,
                    properties: {
                        path: { type: Type.STRING, description: "file to edit" },
                        old_str: { type: Type.STRING, description: "exact text to find" },
                        new_str: { type: Type.STRING, description: "replacement text" },
                    },
                    required: ["path", "old_str", "new_str"],
                },
            },
            {
                name: "write_file",
                description:
                    "Create a file or fully overwrite an existing one. Creates parent directories as needed.",
                parameters: {
                    type: Type.OBJECT,
                    properties: {
                        path: { type: Type.STRING },
                        content: { type: Type.STRING },
                    },
                    required: ["path", "content"],
                },
            },
        ],
    },
];