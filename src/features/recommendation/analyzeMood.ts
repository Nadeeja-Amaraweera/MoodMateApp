import { gemini, GEMINI_MODEL } from "@/services/ai/geminiService";
import { AnalyzeMoodInput, AnalyzeMoodResult, MoodAnalysis } from "./recommendationTypes";

const SYSTEM_PROMPT = `You are a movie mood analyst. Given a user's selected moods and a free-text description of their feelings, infer the emotional context and choose 2 to 4 movie genres that would best match what they need right now.

Rules:
- Choose genres from this exact list only: Action, Adventure, Animation, Comedy, Drama, Horror, Romance, Fantasy, Thriller, Mystery, Documentary, Family, Science Fiction.
- The user is describing how they FEEL, not necessarily what they want to watch literally. If they are sad and lonely, they may benefit from Comedy or Romance to lift them up, not Sad dramas.
- "emotionalTone" should be one or two words describing the viewing experience (e.g., "Comforting", "Uplifting", "Cathartic", "Escapist").
- "reason" is a single sentence explaining your genre choice in user-friendly language.`;

export async function analyzeMood(
  input: AnalyzeMoodInput
): Promise<AnalyzeMoodResult> {
  const userPrompt = `Selected moods: ${input.moods.join(", ")}
Feelings: "${input.feelings.trim()}"

Return the genre analysis.`;

  try {
    const response = await gemini.models.generateContent({
      model: GEMINI_MODEL,
      contents: userPrompt,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            genres: {
              type: "ARRAY",
              items: { type: "STRING" },
              description: "2-4 movie genres from the allowed list",
            },
            emotionalTone: {
              type: "STRING",
              description: "One or two words describing the desired viewing experience",
            },
            reason: {
              type: "STRING",
              description: "One sentence explaining the genre choice",
            },
          },
          required: ["genres", "emotionalTone", "reason"],
        },
      },
    });

    const raw = response.text;
    if (!raw) {
      return { ok: false, data: { kind: "invalid-response", raw: "" } };
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return { ok: false, data: { kind: "invalid-response", raw } };
    }

    if (!isMoodAnalysis(parsed)) {
      return { ok: false, data: { kind: "invalid-response", raw } };
    }

    return { ok: true, data: parsed };
  } catch (err: any) {
    const message: string = err?.message ?? String(err);
    const status: number | undefined = err?.status ?? err?.code;

    if (status === 429 || /RESOURCE_EXHAUSTED|rate/i.test(message)) {
      return { ok: false, data: { kind: "rate-limit" } };
    }
    if (/network|fetch|timeout/i.test(message)) {
      return { ok: false, data: { kind: "network" } };
    }
    return { ok: false, data: { kind: "unknown", message } };
  }
}

function isMoodAnalysis(value: unknown): value is MoodAnalysis {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    Array.isArray(v.genres) &&
    v.genres.length >= 2 &&
    v.genres.length <= 4 &&
    v.genres.every((g) => typeof g === "string") &&
    typeof v.emotionalTone === "string" &&
    typeof v.reason === "string"
  );
}