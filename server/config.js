import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '4000', 10),
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  supabaseUrl: process.env.SUPABASE_URL || '',
  supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || '',
  auth: {
    jwtSecret: process.env.AUTH_JWT_SECRET || 'dev-only-change-me',
    googleClientId: process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '',
    emailJsServiceId: process.env.EMAILJS_SERVICE_ID || '',
    emailJsTemplateId: process.env.EMAILJS_TEMPLATE_ID || '',
    emailJsPublicKey: process.env.EMAILJS_PUBLIC_KEY || '',
    appUrl: process.env.APP_URL || 'http://localhost:3000'
  },
  // Pricing for Gemini 1.5 Flash (USD per 1M tokens)
  pricing: {
    inputPerMillionUSD: 0.075,
    outputPerMillionUSD: 0.30,
    usdToInrRate: 86.50 // 1 USD = 86.50 INR
  }
};
