/**
 * Groq AI Service
 * Handles all AI-powered features: tag generation, summarization, smart search ranking
 */

const Groq = require('groq-sdk');

// Initialize Groq client
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const MODEL = process.env.GROQ_MODEL || 'llama3-70b-8192';
const FAST_MODEL = 'llama3-8b-8192'; // Use faster model for lightweight tasks

/**
 * Helper: Call Groq API with error handling and retry logic
 */
const callGroq = async (messages, options = {}) => {
  const {
    model = MODEL,
    temperature = 0.3,
    maxTokens = 500,
    retries = 2,
  } = options;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const completion = await groq.chat.completions.create({
        messages,
        model,
        temperature,
        max_tokens: maxTokens,
        stream: false,
      });

      return completion.choices[0]?.message?.content?.trim() || '';
    } catch (error) {
      if (attempt === retries) {
        console.error(`Groq API error after ${retries + 1} attempts:`, error.message);
        throw error;
      }
      // Exponential backoff
      await new Promise((r) => setTimeout(r, Math.pow(2, attempt) * 500));
    }
  }
};

/**
 * Safely parse JSON from AI response
 * Handles cases where model wraps JSON in markdown code blocks
 */
const safeParseJSON = (text) => {
  try {
    // Strip markdown code fences if present
    const cleaned = text
      .replace(/```json\s*/gi, '')
      .replace(/```\s*/g, '')
      .trim();
    return JSON.parse(cleaned);
  } catch {
    // Try to extract JSON array/object with regex
    const arrayMatch = text.match(/\[[\s\S]*\]/);
    if (arrayMatch) {
      try {
        return JSON.parse(arrayMatch[0]);
      } catch {
        return null;
      }
    }
    return null;
  }
};

// ─── 1. Auto Tag Generation ────────────────────────────────────────────────────

/**
 * Generate 5 relevant tags for a note using AI
 * @param {object} note - Note object with title and content
 * @returns {string[]} Array of up to 5 tag strings
 */
const generateTags = async (note) => {
  const { title, content, category } = note;

  const truncatedContent = content.substring(0, 2000); // Limit context

  const messages = [
    {
      role: 'system',
      content: `You are a note tagging assistant. Your job is to generate concise, relevant tags for notes.
Always respond with ONLY a valid JSON array of strings. No explanations, no markdown, no extra text.
Tags should be: lowercase, 1-3 words each, specific and meaningful, not redundant.`,
    },
    {
      role: 'user',
      content: `Generate exactly 5 relevant tags for this note.

Title: ${title}
Category: ${category || 'General'}
Content: ${truncatedContent}

Return ONLY a JSON array like: ["tag1", "tag2", "tag3", "tag4", "tag5"]`,
    },
  ];

  try {
    const response = await callGroq(messages, {
      model: FAST_MODEL, // Tags don't need the big model
      temperature: 0.4,
      maxTokens: 100,
    });

    const tags = safeParseJSON(response);

    if (Array.isArray(tags) && tags.length > 0) {
      // Sanitize: lowercase, trim, max 30 chars each, remove duplicates
      return [...new Set(
        tags
          .filter((t) => typeof t === 'string' && t.trim())
          .map((t) => t.toLowerCase().trim().substring(0, 30))
          .slice(0, 5)
      )];
    }

    return [];
  } catch (error) {
    console.error('generateTags error:', error.message);
    return []; // Graceful fallback - don't break note creation
  }
};

// ─── 2. Note Summarization ─────────────────────────────────────────────────────

/**
 * Generate a concise 2-3 bullet summary of a note
 * @param {object} note - Note object with title and content
 * @returns {string} Bullet-point summary string
 */
const summarizeNote = async (note) => {
  const { title, content } = note;

  const truncatedContent = content.substring(0, 4000);

  const messages = [
    {
      role: 'system',
      content: `You are a note summarization assistant. Generate concise bullet-point summaries.
Format: exactly 2-3 bullet points using "• " prefix.
Be specific, extract key insights, avoid filler words.
Return ONLY the bullet points, nothing else.`,
    },
    {
      role: 'user',
      content: `Summarize this note in 2-3 bullet points:

Title: ${title}
Content: ${truncatedContent}`,
    },
  ];

  try {
    const response = await callGroq(messages, {
      model: MODEL,
      temperature: 0.2,
      maxTokens: 300,
    });

    // Normalize bullet points (handle -, *, • formats)
    const normalized = response
      .split('\n')
      .filter((line) => line.trim())
      .map((line) => {
        const cleaned = line.replace(/^[\s\-\*\•]+/, '').trim();
        return cleaned ? `• ${cleaned}` : null;
      })
      .filter(Boolean)
      .slice(0, 3)
      .join('\n');

    return normalized || response;
  } catch (error) {
    console.error('summarizeNote error:', error.message);
    return null; // Graceful fallback
  }
};

// ─── 3. Auto Title Generation ──────────────────────────────────────────────────

/**
 * Generate a smart title from note content
 * @param {string} content - Note content
 * @returns {string} Generated title
 */
const generateTitle = async (content) => {
  const truncatedContent = content.substring(0, 1000);

  const messages = [
    {
      role: 'system',
      content: `You are a title generation assistant. Generate concise, descriptive titles.
Return ONLY the title text, max 60 characters, no quotes, no explanation.`,
    },
    {
      role: 'user',
      content: `Generate a short, descriptive title for this note content:\n\n${truncatedContent}`,
    },
  ];

  try {
    const response = await callGroq(messages, {
      model: FAST_MODEL,
      temperature: 0.5,
      maxTokens: 50,
    });

    return response.replace(/^["']|["']$/g, '').trim().substring(0, 100) || 'Untitled Note';
  } catch (error) {
    console.error('generateTitle error:', error.message);
    return 'Untitled Note';
  }
};

// ─── 4. Smart Search - AI Ranking ─────────────────────────────────────────────

/**
 * Rank notes by relevance to a query using AI
 * Used as fallback when embedding-based search is unavailable
 * @param {string} query - User's search query
 * @param {object[]} notes - Array of note objects to rank
 * @returns {object[]} Notes sorted by AI-determined relevance
 */
const rankNotes = async (query, notes) => {
  if (!notes || notes.length === 0) return [];
  if (notes.length === 1) return notes;

  // Create a compact representation of notes for the prompt
  const notesForPrompt = notes.slice(0, 20).map((note, idx) => ({
    index: idx,
    title: note.title,
    tags: note.tags?.join(', ') || '',
    summary: note.summary || note.content?.substring(0, 200) || '',
  }));

  const messages = [
    {
      role: 'system',
      content: `You are a search relevance engine. Given a search query and a list of notes, rank them by relevance.
Return ONLY a JSON array of indices (0-based) sorted from most to least relevant.
Example: [2, 0, 4, 1, 3]
Return ALL indices provided. No explanations.`,
    },
    {
      role: 'user',
      content: `Search query: "${query}"

Notes to rank:
${JSON.stringify(notesForPrompt, null, 2)}

Return a JSON array of all ${notesForPrompt.length} indices sorted by relevance to the query.`,
    },
  ];

  try {
    const response = await callGroq(messages, {
      model: FAST_MODEL,
      temperature: 0.1,
      maxTokens: 200,
    });

    const rankedIndices = safeParseJSON(response);

    if (Array.isArray(rankedIndices)) {
      // Validate indices and reorder notes
      const validIndices = rankedIndices.filter(
        (i) => Number.isInteger(i) && i >= 0 && i < notes.length
      );

      // Any notes not in the ranked list get appended at the end
      const missing = notes
        .map((_, i) => i)
        .filter((i) => !validIndices.includes(i));

      return [...validIndices, ...missing].map((i) => notes[i]);
    }

    return notes; // Fallback: return as-is
  } catch (error) {
    console.error('rankNotes error:', error.message);
    return notes; // Graceful fallback
  }
};

// ─── 5. Answer Question About a Note ──────────────────────────────────────────

/**
 * Answer a question about a specific note's content
 * @param {string} question - User's question
 * @param {object} note - Note to query against
 * @returns {string} AI answer
 */
const answerAboutNote = async (question, note) => {
  const messages = [
    {
      role: 'system',
      content: 'You are a helpful assistant that answers questions about note content. Be concise and accurate.',
    },
    {
      role: 'user',
      content: `Note Title: ${note.title}\n\nNote Content:\n${note.content}\n\nQuestion: ${question}`,
    },
  ];

  try {
    return await callGroq(messages, {
      model: MODEL,
      temperature: 0.3,
      maxTokens: 400,
    });
  } catch (error) {
    console.error('answerAboutNote error:', error.message);
    return 'Unable to answer at this time.';
  }
};

module.exports = {
  generateTags,
  summarizeNote,
  generateTitle,
  rankNotes,
  answerAboutNote,
};
