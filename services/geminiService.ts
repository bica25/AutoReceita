import { GoogleGenAI } from "@google/genai";

export const getFinancialTip = async (income: number, expenses: number): Promise<string> => {
  if (!process.env.API_KEY) {
    return "API Key não encontrada. Por favor, configure a sua chave de API para receber dicas.";
  }
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `Com base em uma renda mensal de R$${income.toFixed(2)} e despesas mensais de R$${expenses.toFixed(2)}, me dê uma dica financeira curta, útil e acionável em português do Brasil.`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Erro ao buscar dica financeira:", error);
    return "Desculpe, não foi possível obter uma dica financeira no momento. Tente novamente mais tarde.";
  }
};
