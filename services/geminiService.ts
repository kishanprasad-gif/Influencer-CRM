
import { GoogleGenAI, Type } from "@google/genai";
import { Collaboration } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getCampaignInsights = async (collaborations: Collaboration[]) => {
  const dataSummary = collaborations.map(c => ({
    name: c.influencerName,
    discountCode: c.discountCode,
    cost: c.costs.voucher + c.costs.additionalPayment,
    revenue: c.revenueResults.revenue,
    status: c.status
  }));

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze this influencer marketing campaign data (Revenue vs Cost per Discount Code) and provide 3 key insights. Data: ${JSON.stringify(dataSummary)}`,
  });

  return response.text;
};

export const parseBiReport = async (reportText: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Extract Discount Codes and their associated Revenue and Redemption counts from this raw BI report text. Return a list of objects. Text: "${reportText}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            discountCode: { type: Type.STRING },
            revenue: { type: Type.NUMBER },
            redemptions: { type: Type.NUMBER }
          },
          required: ["discountCode", "revenue"]
        }
      }
    }
  });

  return JSON.parse(response.text);
};

export const generateOutreachEmail = async (influencerName: string, niche: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Write a professional, warm outreach email to an influencer named ${influencerName} who is in the ${niche} niche.`,
  });

  return response.text;
};

export const analyzeSocialPost = async (postContent: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Extract the following numbers from this post description or text as JSON: likes, comments, views. Text: "${postContent}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          likes: { type: Type.NUMBER },
          comments: { type: Type.NUMBER },
          views: { type: Type.NUMBER }
        }
      }
    }
  });

  return JSON.parse(response.text);
};
