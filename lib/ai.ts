import OpenAI from 'openai';

const openai = process.env.OPENAI_API_KEY
    ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    : null;

export interface AIStructureResult {
    headings: string[];
    summary: string;
    suggestedCategory: string;
}

export async function structureNoteWithAI(content: string): Promise<AIStructureResult | null> {
    if (!openai) {
        console.warn('OpenAI API key not configured');
        return null;
    }

    try {
        const completion = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [
                {
                    role: "system",
                    content: "You are an AI assistant that helps structure notes. Extract main headings, create a summary, and suggest a category. Categories: Ideas, Meetings, Tasks, Research, Project Notes, Other. Respond in JSON format with fields: headings (array), summary (string), suggestedCategory (string)."
                },
                {
                    role: "user",
                    content: `Please structure this note:\n\n${content}`
                }
            ],
            temperature: 0.7,
            max_tokens: 500,
        });

        const response = completion.choices[0]?.message?.content;
        if (!response) return null;

        const result = JSON.parse(response);
        return result;
    } catch (error) {
        console.error('AI structuring error:', error);
        return null;
    }
}

export async function searchNotesWithAI(query: string, notes: any[]): Promise<any[]> {
    if (!openai || notes.length === 0) {
        return notes.filter(note =>
            note.title.toLowerCase().includes(query.toLowerCase()) ||
            note.content.toLowerCase().includes(query.toLowerCase())
        );
    }

    try {
        const noteTitles = notes.map((n, i) => `${i}: ${n.title}`).join('\n');

        const completion = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [
                {
                    role: "system",
                    content: "You are a search assistant. Given a query and a list of note titles with indices, return the indices of relevant notes as a JSON array of numbers."
                },
                {
                    role: "user",
                    content: `Query: ${query}\n\nNotes:\n${noteTitles}\n\nReturn relevant note indices as JSON array.`
                }
            ],
            temperature: 0.3,
            max_tokens: 200,
        });

        const response = completion.choices[0]?.message?.content;
        if (!response) return notes;

        const indices = JSON.parse(response);
        return indices.map((i: number) => notes[i]).filter(Boolean);
    } catch (error) {
        console.error('AI search error:', error);
        return notes.filter(note =>
            note.title.toLowerCase().includes(query.toLowerCase()) ||
            note.content.toLowerCase().includes(query.toLowerCase())
        );
    }
}
