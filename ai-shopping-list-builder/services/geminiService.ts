import { GoogleGenAI, Type } from "@google/genai";

export interface ShoppingListItem {
    item: string;
    quantity: string;
}

export const generateShoppingList = async (prompt: string): Promise<ShoppingListItem[]> => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        console.warn("API_KEY environment variable not set. Using mock response.");
        return new Promise(resolve => setTimeout(() => resolve([
            { item: 'Milk', quantity: '1 gallon' },
            { item: 'Bread', quantity: '1 loaf' },
            { item: 'Eggs', quantity: '1 dozen' },
            { item: 'Cheese', quantity: '200g' },
            { item: 'Tomatoes', quantity: '1 lb' },
        ]), 1000));
    }

    try {
        const ai = new GoogleGenAI({ apiKey });
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Generate a shopping list based on this request: "${prompt}"`,
            config: {
                systemInstruction: "You are an expert shopping list creator. Given a user's request, generate a JSON array of objects. Each object should represent a shopping list item and have two properties: 'item' (string) and 'quantity' (string, e.g., '1 loaf', '2 lbs', '1'). Do not include any other text, markdown, or explanations in your response. The entire response should be only the raw JSON array.",
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            item: {
                                type: Type.STRING,
                                description: "The name of the shopping item.",
                            },
                            quantity: {
                                type: Type.STRING,
                                description: "The amount or quantity of the item (e.g., '1 gallon', '2 lbs').",
                            },
                        },
                        required: ["item", "quantity"],
                    },
                },
            }
        });
        
        const jsonString = response.text.trim();
        try {
            const parsedList = JSON.parse(jsonString);
            if (Array.isArray(parsedList)) {
                return parsedList;
            }
            // This case should be rare with responseSchema, but it's a good safeguard.
            throw new Error("Parsed data is not an array.");
        } catch (e) {
             console.error("Failed to parse JSON response from AI:", jsonString, e);
             // Fallback: try to parse it as a simple list if JSON fails
             return jsonString.split('\n').map(line => ({ item: line.replace(/^-/, '').trim(), quantity: '1' }));
        }

    } catch (error) {
        console.error("Error generating shopping list:", error);
        if (error instanceof Error && error.message.includes('API key not valid')) {
             throw new Error("The configured API key is invalid. Please check your configuration.");
        }
        throw new Error("Failed to generate shopping list from AI. Please try again.");
    }
};