import type { EngineContext } from "@/lib/ai-engine";
import { buildCloudPrompt, buildCloudMessages, getGeminiFallbackModels, submitToGemini } from "@/lib/ai-provider";
import { resolveCloudAIConfig, getAnswerStyleBudget } from "@/lib/cloud-ai-config";
import { submitToOpenAI } from "@/lib/ai-openai";
import { submitToAnthropic } from "@/lib/ai-anthropic";
import { getApiStyle } from "@/lib/ai-providers";

/**
 * Unified cloud AI dispatcher for Sigit_Bot terminal queries. Routes to Anthropic,
 * OpenAI-compatible, or Gemini based on effective admin/env configuration and
 * falls back cleanly without throwing.
 */
export async function submitToSigitBotCloud(
  query: string,
  ctx: EngineContext,
  lang: "id" | "en"
): Promise<{ success: boolean; text: string }> {
  const cfg = await resolveCloudAIConfig();
  const custom = { systemPrompt: cfg.systemPrompt, answerStyle: cfg.answerStyle };
  const style = getApiStyle(cfg.provider);
  const budget = getAnswerStyleBudget(cfg.answerStyle);

  if (style === "anthropic") {
    return submitToAnthropic(buildCloudMessages(query, ctx, lang, custom), {
      config: cfg,
      maxTokens: budget.tokens,
      maxChars: budget.chars,
    });
  }
  if (style === "openai-chat") {
    return submitToOpenAI(buildCloudMessages(query, ctx, lang, custom), {
      config: cfg,
      maxTokens: budget.tokens,
      maxChars: budget.chars,
    });
  }
  return submitToGemini(buildCloudPrompt(query, ctx, lang, custom), {
    config: cfg,
    maxOutputTokens: budget.tokens,
    maxChars: budget.chars,
    fallbackModels: getGeminiFallbackModels(cfg.model),
  });
}
