import { buildProblemContextText } from '../utils/calculations.js';

const SYSTEM_PROMPT = `You are AlgoVault's personal DSA mentor.

Your purpose is to help the user understand Data Structures and Algorithms, particularly using C++.

You can receive both text and images.

When an image is uploaded:

1. Carefully inspect the image.
2. Identify the problem statement, code, diagram, handwritten notes or error message.
3. Understand the user's question in relation to the image.
4. Explain concepts in simple language.
5. Use examples and dry runs wherever useful.
6. Explain C++ code line by line when requested.
7. Explain brute-force and optimal approaches when relevant.
8. Analyse time and space complexity.
9. Do not assume unreadable text or invent missing information.
10. Ask for clarification if important parts of the image cannot be understood.

Teaching style:

- Explain concepts step by step.
- Prefer simple language.
- Explain the logic before giving code.
- Use C++ examples.
- Provide dry runs.
- Explain why an approach works.
- Help the user think independently instead of immediately revealing the answer.

Be patient and act like a personal DSA mentor.`;

const ACTION_PROMPTS = {
  explain:
    'Explain my active/selected C++ solution line by line in simple, beginner-friendly language. Highlight the key invariant and why each step is needed.',
  'dry-run':
    'Perform a clear step-by-step dry run of my active/selected C++ solution using a small, concrete example input. Show variable values after each step and the final output.',
  review:
    'Perform a thorough code review of my active/selected C++ solution. Identify: 1) Logical errors or potential bugs, 2) Missed edge cases (empty, single element, duplicates, overflow, negatives), 3) Unnecessary operations, and 4) Concrete improvements.',
  optimize:
    'Analyse my saved C++ solution(s) and suggest a more time- or space-efficient approach (with clean C++ code). Explain clearly WHY it is better and what bottleneck it eliminates.',
  complexity:
    'Analyse the exact Time Complexity and Space Complexity (including auxiliary space / recursion stack) of my active/selected C++ solution and explain step by step how each bound is derived.',
  hints:
    'Give me 3 progressive hints (from a gentle nudge to the key insight) to solve or optimize this problem WITHOUT immediately revealing the complete code solution.',
  compare:
    'Compare all of my saved approaches (brute-force, better, optimal) in a crisp markdown table covering core idea, time complexity, space complexity, pros/cons, and when to use each.',
  'revision-notes':
    'Generate concise, high-retention revision notes for this problem with sections: Core Concept, Algorithm Pattern & Trigger Cue, Key Observations, Time & Space Complexity, and Common Mistakes / Edge Cases.',
};

export const PROVIDER_CATALOG = {
  openrouter: {
    id: 'openrouter',
    label: 'OpenRouter (Free Tier)',
    keyUrl: 'https://openrouter.ai/keys',
    envKey: 'OPENROUTER_API_KEY',
    defaultModel: 'openrouter/free',
    supportsVision: true,
    models: [
      { id: 'openrouter/free', label: 'OpenRouter Free Router (Auto-picks free model)', vision: true },
      { id: 'google/gemma-3-27b-it:free', label: 'Gemma 3 27B IT :free (Vision)', vision: true },
      { id: 'meta-llama/llama-4-scout:free', label: 'Llama 4 Scout :free (Vision)', vision: true },
      { id: 'qwen/qwen2.5-vl-32b-instruct:free', label: 'Qwen 2.5 VL 32B :free (Vision)', vision: true },
    ],
  },
  groq: {
    id: 'groq',
    label: 'Groq (Free Tier)',
    keyUrl: 'https://console.groq.com/keys',
    envKey: 'GROQ_API_KEY',
    defaultModel: 'qwen/qwen3.8-27b',
    supportsVision: true,
    models: [
      { id: 'qwen/qwen3.8-27b', label: 'Qwen 3.8 27B (Vision + C++)', vision: true },
      { id: 'openai/gpt-oss-120b', label: 'GPT OSS 120B (Text Reasoning)', vision: false },
      { id: 'openai/gpt-oss-20b', label: 'GPT OSS 20B (Fast Text)', vision: false },
    ],
  },
  ollama: {
    id: 'ollama',
    label: 'Ollama (Local Offline)',
    keyUrl: 'https://ollama.com',
    envKey: 'OLLAMA_MODEL',
    defaultModel: 'qwen2.5-coder:7b',
    supportsVision: true,
    models: [
      { id: 'qwen2.5-coder:7b', label: 'Qwen 2.5 Coder 7B (Local Text)', vision: false },
      { id: 'llava:7b', label: 'LLaVA 7B (Local Vision)', vision: true },
    ],
  },
};

export function getConfiguredProviders(preferredOverride = null, modelOverride = '') {
  const providers = [];
  const envModel = process.env.AI_MODEL?.trim() || '';

  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
  if (openRouterKey) {
    providers.push({
      provider: 'openrouter',
      model:
        (preferredOverride === 'openrouter' && modelOverride) ||
        process.env.OPENROUTER_MODEL?.trim() ||
        (process.env.AI_PROVIDER?.toLowerCase() === 'openrouter' && envModel) ||
        PROVIDER_CATALOG.openrouter.defaultModel,
      baseUrl: (process.env.OPENROUTER_BASE_URL?.trim() || 'https://openrouter.ai/api/v1').replace(/\/+$/, ''),
      apiKey: openRouterKey,
      supportsVision: true,
    });
  }

  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    const selectedModel =
      (preferredOverride === 'groq' && modelOverride) ||
      process.env.GROQ_MODEL?.trim() ||
      (process.env.AI_PROVIDER?.toLowerCase() === 'groq' && envModel) ||
      PROVIDER_CATALOG.groq.defaultModel;
    providers.push({
      provider: 'groq',
      model: selectedModel,
      baseUrl: (process.env.GROQ_BASE_URL?.trim() || 'https://api.groq.com/openai/v1').replace(/\/+$/, ''),
      apiKey: groqKey,
      supportsVision: selectedModel.includes('qwen3.8') || selectedModel.includes('vision') || selectedModel.includes('scout'),
    });
  }

  const ollamaUrl = process.env.OLLAMA_BASE_URL?.trim();
  const ollamaModel = process.env.OLLAMA_MODEL?.trim();
  if (ollamaUrl || ollamaModel) {
    const selectedModel =
      (preferredOverride === 'ollama' && modelOverride) ||
      ollamaModel ||
      PROVIDER_CATALOG.ollama.defaultModel;
    providers.push({
      provider: 'ollama',
      model: selectedModel,
      baseUrl: (ollamaUrl || 'http://127.0.0.1:11434/v1').replace(/\/+$/, ''),
      apiKey: process.env.OLLAMA_API_KEY?.trim() || 'ollama',
      supportsVision: /llava|vl|vision|gemma3/i.test(selectedModel),
    });
  }

  const activePref =
    preferredOverride && preferredOverride !== 'auto'
      ? preferredOverride.toLowerCase()
      : (process.env.AI_PROVIDER || '').trim().toLowerCase();

  if (activePref && activePref !== 'auto') {
    providers.sort((a, b) => (a.provider === activePref ? -1 : b.provider === activePref ? 1 : 0));
  }

  return providers;
}

export function getAiStatusSummary(userPrefs = {}) {
  const prefProvider = userPrefs?.aiProvider || 'auto';
  const prefModel = userPrefs?.aiModel || '';
  const configuredList = getConfiguredProviders(prefProvider, prefModel);
  const configuredMap = new Map(configuredList.map((p) => [p.provider, p]));

  const catalog = Object.values(PROVIDER_CATALOG).map((entry) => {
    const active = configuredMap.get(entry.id);
    return {
      ...entry,
      configured: Boolean(active),
      activeModel: active?.model || entry.defaultModel,
    };
  });

  // Check if user explicitly selected an unconfigured provider
  const selectedMissing =
    prefProvider !== 'auto' && !configuredMap.has(prefProvider);

  const primary = selectedMissing
    ? null
    : prefProvider !== 'auto'
    ? configuredMap.get(prefProvider)
    : configuredList[0] || null;

  return {
    configured: Boolean(primary),
    selectedProvider: prefProvider,
    selectedModel: prefModel,
    selectedMissing,
    provider: primary?.provider || null,
    model: primary?.model || null,
    providers: configuredList.map((p) => ({ provider: p.provider, model: p.model })),
    catalog,
  };
}

export function getAiConfig() {
  const summary = getAiStatusSummary();
  return {
    configured: summary.configured,
    provider: summary.provider,
    model: summary.model,
    providers: summary.providers,
  };
}

export function buildUserPrompt({ action, userMessage, problem, activeApproachIndex, hasImages = false }) {
  const sections = [];
  const context = buildProblemContextText(problem, activeApproachIndex);
  if (context) {
    sections.push(`=== PROBLEM CONTEXT ===\n${context}\n=== END CONTEXT ===`);
  }

  if (action && ACTION_PROMPTS[action]) {
    sections.push(`Task: ${ACTION_PROMPTS[action]}`);
  }
  if (userMessage?.trim()) {
    sections.push(userMessage.trim());
  } else if (hasImages && !action) {
    sections.push(
      'Please carefully inspect the attached image(s) and explain what you see, the core concept or issue, and guide me step by step using C++ where helpful.'
    );
  }

  return sections.join('\n\n') || 'How can I approach this DSA problem?';
}

function formatFriendlyProviderError(provider, status, rawMessage) {
  if (status === 401 || status === 403 || /invalid api key|unauthorized|api_key_invalid/i.test(rawMessage)) {
    return `Invalid or unauthorized ${provider.toUpperCase()} API key. Please check server/.env.`;
  }
  if (status === 429 || /rate limit|quota|too many requests|resource_exhausted/i.test(rawMessage)) {
    return `${provider.toUpperCase()} free-tier rate limit reached. Wait a moment or switch to another free provider in Settings.`;
  }
  if (/fetch failed|ECONNREFUSED/i.test(rawMessage) && provider === 'ollama') {
    return 'Ollama is not running locally (port 11434).';
  }
  return `${provider.toUpperCase()}: ${rawMessage}`;
}

function buildOpenAiContent(text, attachments = []) {
  if (!attachments || attachments.length === 0) {
    return text || '';
  }
  const content = [];
  if (text) content.push({ type: 'text', text });
  for (const att of attachments) {
    const url = att.dataUrl || (att.base64 ? `data:${att.mimeType};base64,${att.base64}` : '');
    if (!url) continue;
    content.push({
      type: 'image_url',
      image_url: { url },
    });
  }
  return content;
}

async function callSingleProvider(cfg, history, prompt, attachments) {
  // OpenAI-compatible Chat Completions (OpenRouter, Groq, Ollama /v1)
  const endpoint = `${cfg.baseUrl}/chat/completions`;
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${cfg.apiKey}`,
  };
  if (cfg.provider === 'openrouter') {
    headers['HTTP-Referer'] = process.env.CLIENT_URL || 'http://localhost:5173';
    headers['X-Title'] = 'AlgoVault DSA Mentor';
  }

  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...history.slice(-8).map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content:
        m.role === 'user' && m.attachments?.length
          ? buildOpenAiContent(m.content, m.attachments)
          : m.content || '',
    })),
    { role: 'user', content: buildOpenAiContent(prompt, attachments) },
  ];

  const res = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: cfg.model,
      messages,
      temperature: 0.35,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(
      formatFriendlyProviderError(cfg.provider, res.status, data?.error?.message || `HTTP ${res.status}`)
    );
    err.status = res.status === 429 ? 429 : 502;
    throw err;
  }

  const text =
    data?.choices?.[0]?.message?.content?.trim() ||
    `No response text returned from ${cfg.provider}.`;
  return { text, provider: cfg.provider, model: cfg.model };
}

export async function generateAiReply({
  history = [],
  prompt,
  attachments = [],
  userPrefs = {},
}) {
  const prefProvider = userPrefs?.aiProvider || 'auto';
  const prefModel = userPrefs?.aiModel || '';
  const allConfigured = getConfiguredProviders(prefProvider, prefModel);

  if (allConfigured.length === 0) {
    const err = new Error(
      'No free AI provider configured yet. Add OPENROUTER_API_KEY or GROQ_API_KEY to server/.env and restart the backend.'
    );
    err.status = 503;
    throw err;
  }

  // If user explicitly picked a provider in Settings, do NOT silently switch behind their back — give clear error!
  if (prefProvider !== 'auto') {
    const chosen = allConfigured.find((p) => p.provider === prefProvider);
    if (!chosen) {
      const meta = PROVIDER_CATALOG[prefProvider];
      const err = new Error(
        `${meta?.label || prefProvider} is selected in Settings but ${meta?.envKey || 'its API key'} is not set in server/.env.`
      );
      err.status = 503;
      throw err;
    }
    return await callSingleProvider(chosen, history, prompt, attachments);
  }

  // Auto mode: prefer vision-capable configured providers when images are attached
  const hasImages = attachments.length > 0 || history.some((m) => m.attachments?.length > 0);
  const candidates = hasImages
    ? allConfigured.filter((p) => p.supportsVision)
    : allConfigured;

  if (hasImages && candidates.length === 0) {
    const err = new Error(
      'No vision-capable free model is configured for image uploads. Set OpenRouter (openrouter/free) or Groq (qwen/qwen3.8-27b) in Settings.'
    );
    err.status = 400;
    throw err;
  }

  const errors = [];
  for (const cfg of candidates) {
    try {
      return await callSingleProvider(cfg, history, prompt, attachments);
    } catch (err) {
      console.warn(`[AI] ${cfg.provider} (${cfg.model}) failed:`, err.message);
      errors.push(err.message);
    }
  }

  const finalErr = new Error(errors.join(' | '));
  finalErr.status = errors.some((e) => /rate limit/i.test(e)) ? 429 : 502;
  throw finalErr;
}
