import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '4000', 10),
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  supabaseUrl: process.env.SUPABASE_URL || '',
  supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || '',
  // Pricing for Gemini 1.5 Flash (USD per 1M tokens)
  pricing: {
    inputPerMillionUSD: 0.075,
    outputPerMillionUSD: 0.30,
    usdToInrRate: 86.50 // 1 USD = 86.50 INR
  }
};
