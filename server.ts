import express, { Request, Response } from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '25mb' }));

// Lazy Google GenAI initialization
let geminiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI {
  if (!geminiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn('GEMINI_API_KEY not found in environment');
    }
    geminiClient = new GoogleGenAI({
      apiKey: key || '',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return geminiClient;
}

// OpenRouter caller helper if configured, or fallback to Gemini
async function callAI({
  systemPrompt,
  userPrompt,
  imageBase64,
  mimeType = 'image/jpeg',
  jsonMode = false
}: {
  systemPrompt: string;
  userPrompt: string;
  imageBase64?: string;
  mimeType?: string;
  jsonMode?: boolean;
}): Promise<string> {
  let rawOpenRouterKey = (process.env.OPENROUTER_API_KEY || '').trim();
  let rawOpenRouterModel = (process.env.OPENROUTER_MODEL || '').trim();

  // If the user accidentally set OPENROUTER_MODEL to their API key (starts with sk-or- or sk-),
  // recover automatically by using it as the API key!
  if (rawOpenRouterModel.startsWith('sk-or-') || rawOpenRouterModel.startsWith('sk-')) {
    if (!rawOpenRouterKey) {
      rawOpenRouterKey = rawOpenRouterModel;
    }
    rawOpenRouterModel = 'meta-llama/llama-3.3-70b-instruct';
  }

  // Ensure model is a valid model ID (must contain / or be a known alias, not an API key or discontinued ID)
  const isInvalidOrDiscontinued = 
    !rawOpenRouterModel || 
    !rawOpenRouterModel.includes('/') || 
    rawOpenRouterModel.startsWith('sk-') ||
    rawOpenRouterModel === 'google/gemini-2.0-flash-001' ||
    rawOpenRouterModel === 'google/gemini-2.5-flash';

  const validOpenRouterModel = isInvalidOrDiscontinued 
    ? 'meta-llama/llama-3.3-70b-instruct' 
    : rawOpenRouterModel;

  // 1. Try OpenRouter if API key is provided
  if (rawOpenRouterKey && rawOpenRouterKey.startsWith('sk-')) {
    const candidateModels = [
      validOpenRouterModel,
      'meta-llama/llama-3.3-70b-instruct',
      'openai/gpt-4o-mini',
      'deepseek/deepseek-chat',
      'google/gemini-flash-1.5'
    ].filter((m, idx, arr) => arr.indexOf(m) === idx);

    for (const modelId of candidateModels) {
      try {
        const messages: any[] = [{ role: 'system', content: systemPrompt }];

        if (imageBase64) {
          const fullImageUrl = imageBase64.startsWith('data:') 
            ? imageBase64 
            : `data:${mimeType};base64,${imageBase64}`;

          messages.push({
            role: 'user',
            content: [
              { type: 'text', text: userPrompt },
              {
                type: 'image_url',
                image_url: {
                  url: fullImageUrl
                }
              }
            ]
          });
        } else {
          messages.push({ role: 'user', content: userPrompt });
        }

        console.log(`[AI Routing] Dispatching request to OpenRouter API (Model: ${modelId})...`);

        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${rawOpenRouterKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': process.env.APP_URL || 'https://mathguru.ai',
            'X-Title': 'MathGuru AI - Socratic Math Teacher'
          },
          body: JSON.stringify({
            model: modelId,
            messages,
            response_format: jsonMode ? { type: 'json_object' } : undefined,
            temperature: 0.3
          })
        });

        if (response.ok) {
          const data = await response.json();
          const content = data.choices?.[0]?.message?.content;
          if (content) {
            console.log(`[AI Routing] Successfully received response from OpenRouter (${modelId})`);
            return content;
          }
        } else {
          const errText = await response.text();
          console.warn(`[AI Routing] OpenRouter (${modelId}) HTTP ${response.status}: ${errText}`);
        }
      } catch (openRouterErr) {
        console.warn(`[AI Routing] OpenRouter (${modelId}) error:`, openRouterErr);
      }
    }
  }

  // 2. Use Gemini SDK as fallback engine in AI Studio container
  const geminiModels = ['gemini-3.7-flash', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];
  for (const geminiModel of geminiModels) {
    try {
      console.log(`[AI Routing] Dispatching request to Google Gemini engine (${geminiModel})...`);
      const ai = getGemini();
      const contents: any[] = [];

      if (imageBase64) {
        const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
        contents.push({
          inlineData: {
            mimeType,
            data: cleanBase64
          }
        });
      }

      contents.push({
        text: `${systemPrompt}\n\nUser Request: ${userPrompt}`
      });

      const response = await ai.models.generateContent({
        model: geminiModel,
        contents,
        config: {
          temperature: 0.3,
          responseMimeType: jsonMode ? 'application/json' : 'text/plain'
        }
      });

      if (response.text) {
        return response.text;
      }
    } catch (err: any) {
      console.warn(`[AI Routing] Gemini model ${geminiModel} failed (${err?.message || err}). Trying next candidate...`);
      // If last model, rethrow
      if (geminiModel === geminiModels[geminiModels.length - 1]) {
        throw new Error(`AI Tutor generation failed: ${err.message || 'Unknown error'}`);
      }
    }
  }

  throw new Error('AI Tutor generation failed: All AI model endpoints exhausted');
}

// -------------------------------------------------------------
// API Endpoints
// -------------------------------------------------------------

// Health & Engine Status check
app.get('/api/health', (_req: Request, res: Response) => {
  const isOpenRouterConfigured = Boolean(process.env.OPENROUTER_API_KEY && process.env.OPENROUTER_API_KEY.trim() !== '');
  res.json({
    status: 'ok',
    primaryEngine: isOpenRouterConfigured ? 'OpenRouter' : 'Google Gemini',
    openRouterConfigured: isOpenRouterConfigured,
    openRouterModel: process.env.OPENROUTER_MODEL || 'meta-llama/llama-3.3-70b-instruct',
    geminiModel: 'gemini-3.7-flash',
    timestamp: new Date().toISOString()
  });
});

// 1. /api/math/ask (Conversational AI Math Teacher)
app.post('/api/math/ask', async (req: Request, res: Response) => {
  try {
    const { message, history, grade = 'High School', level = 'Intermediate', topic } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const systemPrompt = `You are MathGuru AI, a world-class, enthusiastic, incredibly patient personal mathematics teacher.
Student Grade: ${grade}
Student Level: ${level}
${topic ? `Current Topic: ${topic}` : ''}

TEACHING PRINCIPLES:
1. NEVER just dump an answer. Break down the concept step-by-step with rich explanations.
2. Teach the underlying intuition ("why" we perform an operation, e.g. "We subtract 5 from both sides to keep the equation balanced and isolate the term with x").
3. Always format mathematical formulas cleanly in LaTeX:
   - Use inline $...$ for equations like $2x + 5 = 15$ or fractions $\\frac{1}{2}$.
   - Use display $$...$$ for standalone multi-line steps.
4. Conclude your response with a friendly, Socratic check-in question (e.g., "Would you like me to explain why we subtract 5 first?" or "Do you see why the sign flipped when we divided by -2?").
5. Be warm, supportive, and encouraging. Never make the student feel intimidated.

Conversation context:
${(history || []).slice(-6).map((h: any) => `${h.sender === 'user' ? 'Student' : 'MathGuru'}: ${h.content}`).join('\n')}
`;

    const reply = await callAI({
      systemPrompt,
      userPrompt: message
    });

    res.json({
      reply,
      suggestedFollowUps: [
        'Can you show a similar practice problem?',
        'Why did we use that specific formula?',
        'How would I solve this with different numbers?'
      ]
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to process teacher question' });
  }
});

// 2. /api/math/solve (Detailed step-by-step problem solver + Vision photo analysis)
app.post('/api/math/solve', async (req: Request, res: Response) => {
  try {
    const { question, imageBase64, grade = 'High School', topic } = req.body;

    if (!question && !imageBase64) {
      return res.status(400).json({ error: 'Math problem text or image is required' });
    }

    const systemPrompt = `You are an expert mathematics tutor problem solver.
You must solve the student's mathematical problem with rigorous pedagogy.
Grade Level: ${grade}
${topic ? `Topic Focus: ${topic}` : ''}

You MUST return a valid JSON object matching this exact structure:
{
  "recognizedProblem": "Exact problem statement in LaTeX / clean text",
  "topic": "Algebra / Geometry / Calculus / Basic Math / etc.",
  "difficulty": "Easy / Medium / Hard / Expert",
  "understandProblem": "Clear 2-sentence explanation of what is given and what goal we are trying to achieve",
  "steps": [
    {
      "stepNumber": 1,
      "title": "Action title (e.g., Isolate Variable Term)",
      "explanation": "Detailed pedagogical explanation of this step",
      "expression": "$$LaTeX representation of the transformation$$"
    }
  ],
  "finalAnswer": "$$x = 5$$ (Exact final boxed answer with LaTeX formatting)",
  "whyThisWorks": "Deep intuitive explanation of the core concept or mathematical theorem behind this solution",
  "similarProblem": {
    "question": "A related practice problem with different numbers for the student to solve",
    "answer": "The concise answer to the practice problem"
  }
}
`;

    const rawResponse = await callAI({
      systemPrompt,
      userPrompt: question || 'Please read the mathematical problem from this uploaded photo and solve it step-by-step.',
      imageBase64,
      jsonMode: true
    });

    let parsed;
    try {
      parsed = JSON.parse(rawResponse);
    } catch {
      // Clean possible markdown JSON wrappers
      const cleaned = rawResponse.replace(/```json/g, '').replace(/```/g, '').trim();
      parsed = JSON.parse(cleaned);
    }

    res.json(parsed);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to solve problem' });
  }
});

// 3. /api/math/hint (Progressive Hints Mode)
app.post('/api/math/hint', async (req: Request, res: Response) => {
  try {
    const { problem, currentHintLevel = 1, studentWork } = req.body;

    const systemPrompt = `You are a Socratic Math Tutor.
The student is working on the problem: "${problem}".
${studentWork ? `The student's current work/attempt is: "${studentWork}"` : ''}
Requested Hint Level: ${currentHintLevel} (1 = Gentle nudge / guiding question, 2 = Specific strategy or formula, 3 = Next concrete calculation step).

CRITICAL: DO NOT give away the final answer. Provide ONLY the hint corresponding to level ${currentHintLevel}.
Return a JSON object:
{
  "hintLevel": ${currentHintLevel},
  "hint": "The hint text with clean LaTeX ($...$)",
  "guidingQuestion": "A question to stimulate the student's thinking"
}
`;

    const raw = await callAI({
      systemPrompt,
      userPrompt: `Generate hint level ${currentHintLevel} for: ${problem}`,
      jsonMode: true
    });

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      const cleaned = raw.replace(/```json/g, '').replace(/```/g, '').trim();
      parsed = JSON.parse(cleaned);
    }

    res.json(parsed);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to generate hint' });
  }
});

// 4. /api/math/practice (Dynamic Practice Questions)
app.post('/api/math/practice', async (req: Request, res: Response) => {
  try {
    const { topic = 'Linear Equations', difficulty = 'Medium', count = 1 } = req.body;

    const systemPrompt = `Generate ${count} engaging mathematics practice problem(s).
Topic: ${topic}
Difficulty: ${difficulty}

Return a valid JSON array of question objects:
[
  {
    "id": "q1",
    "question": "Problem statement with LaTeX ($...$)",
    "topic": "${topic}",
    "difficulty": "${difficulty}",
    "options": ["Option A ($...$)", "Option B ($...$)", "Option C ($...$)", "Option D ($...$)"],
    "correctIndex": 0,
    "explanation": "Step-by-step solution and why Option A is correct",
    "hints": [
      "Hint 1: First identify...",
      "Hint 2: Try applying..."
    ]
  }
]
`;

    const raw = await callAI({
      systemPrompt,
      userPrompt: `Create ${count} practice problem(s) on ${topic} at ${difficulty} level.`,
      jsonMode: true
    });

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      const cleaned = raw.replace(/```json/g, '').replace(/```/g, '').trim();
      parsed = JSON.parse(cleaned);
    }

    res.json(Array.isArray(parsed) ? parsed : [parsed]);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to generate practice questions' });
  }
});

// 5. /api/math/quiz (AI Quiz Generator)
app.post('/api/math/quiz', async (req: Request, res: Response) => {
  try {
    const { topic = 'Algebra', difficulty = 'Medium', questionCount = 5 } = req.body;

    const systemPrompt = `You are creating a formal Mathematics Quiz.
Topic: ${topic}
Difficulty: ${difficulty}
Total Questions: ${questionCount}

Return a valid JSON object:
{
  "quizTitle": "${topic} Mastery Quiz",
  "topic": "${topic}",
  "difficulty": "${difficulty}",
  "questions": [
    {
      "id": "q1",
      "question": "Question text in LaTeX ($...$)",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Clear explanation of the correct step",
      "subTopic": "Specific subconcept tested"
    }
  ]
}
`;

    const raw = await callAI({
      systemPrompt,
      userPrompt: `Generate a complete ${questionCount}-question quiz for ${topic} at ${difficulty} level.`,
      jsonMode: true
    });

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      const cleaned = raw.replace(/```json/g, '').replace(/```/g, '').trim();
      parsed = JSON.parse(cleaned);
    }

    res.json(parsed);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to generate quiz' });
  }
});

// 6. /api/math/learning-path (Personalized Adaptive Learning Path)
app.post('/api/math/learning-path', async (req: Request, res: Response) => {
  try {
    const { grade = 'High School', level = 'Intermediate', goals = 'Algebra & Calculus', weakTopics = [] } = req.body;

    const systemPrompt = `You are an academic curriculum designer.
Student Grade: ${grade}
Mathematics Level: ${level}
Learning Goals: ${goals}
${weakTopics.length ? `Weak Topics requiring reinforcement: ${weakTopics.join(', ')}` : ''}

Generate a 4-week structured personalized learning path.
Return a valid JSON object:
{
  "pathTitle": "Personalized Math Mastery Roadmap",
  "overview": "Summary of learning trajectory",
  "weeks": [
    {
      "week": 1,
      "title": "Week 1 Title",
      "topic": "Topic Name",
      "category": "Basic Mathematics / Algebra / Geometry / Trigonometry / Calculus / Statistics & Probability",
      "description": "Weekly milestone objectives",
      "keyConcepts": ["Concept 1", "Concept 2", "Concept 3"],
      "status": "in-progress",
      "progressPercentage": 25
    }
  ]
}
`;

    const raw = await callAI({
      systemPrompt,
      userPrompt: 'Generate a personalized 4-week mathematics learning roadmap.',
      jsonMode: true
    });

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      const cleaned = raw.replace(/```json/g, '').replace(/```/g, '').trim();
      parsed = JSON.parse(cleaned);
    }

    res.json(parsed);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to generate learning path' });
  }
});

// -------------------------------------------------------------
// Vite Middleware / Static Asset Setup
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MathGuru AI Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
