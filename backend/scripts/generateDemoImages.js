import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const dirs = [
  path.resolve('public/uploads'),
  path.resolve('../client/public/uploads'),
];

dirs.forEach((d) => {
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
});

async function createDemo(filename, title, subtitle, bgGrad1, bgGrad2, badgeText, score) {
  const cleanTitle = title.replace(/&/g, '&amp;');
  const cleanSubtitle = subtitle.replace(/&/g, '&amp;');
  const cleanBadge = badgeText.replace(/&/g, '&amp;');

  const svg = `
    <svg width="600" height="800" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg_${filename.replace('.', '_')}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${bgGrad1}"/>
          <stop offset="100%" stop-color="${bgGrad2}"/>
        </linearGradient>
        <radialGradient id="rim_${filename.replace('.', '_')}" cx="50%" cy="30%" r="60%">
          <stop offset="0%" stop-color="rgba(255,255,255,0.15)"/>
          <stop offset="100%" stop-color="rgba(0,0,0,0.5)"/>
        </radialGradient>
      </defs>
      <rect width="600" height="800" fill="url(#bg_${filename.replace('.', '_')})"/>
      <rect width="600" height="800" fill="url(#rim_${filename.replace('.', '_')})"/>
      
      <!-- Studio Background Bokeh Grid -->
      <circle cx="150" cy="180" r="80" fill="rgba(99,102,241,0.15)"/>
      <circle cx="480" cy="220" r="100" fill="rgba(168,85,247,0.12)"/>
      
      <!-- Portrait Silhouette Head and Torso -->
      <circle cx="300" cy="290" r="115" fill="#E2E8F0"/>
      <path d="M 120 720 C 120 490, 480 490, 480 720 Z" fill="#1E293B"/>
      
      <!-- Crisp Shirt Collar and Tie -->
      <polygon points="300 485, 230 720, 370 720" fill="#FFFFFF"/>
      <polygon points="260 485, 190 720, 290 720" fill="#0F172A"/>
      <polygon points="340 485, 410 720, 310 720" fill="#0F172A"/>
      <polygon points="292 485, 308 485, 315 620, 300 650, 285 620" fill="#3B82F6"/>

      <!-- Badge Top -->
      <rect x="40" y="40" width="160" height="36" rx="18" fill="rgba(99,102,241,0.95)"/>
      <text x="120" y="63" fill="#FFFFFF" font-size="14" font-family="sans-serif" font-weight="bold" text-anchor="middle">${cleanBadge}</text>

      <!-- Score Dial Top Right -->
      <circle cx="530" cy="65" r="32" fill="rgba(15,23,42,0.85)" stroke="rgba(99,102,241,0.5)" stroke-width="2"/>
      <text x="530" y="72" fill="#38BDF8" font-size="20" font-family="sans-serif" font-weight="bold" text-anchor="middle">${score}</text>

      <!-- Footer Info Box -->
      <rect x="35" y="690" width="530" height="75" rx="18" fill="rgba(15,23,42,0.9)" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
      <text x="60" y="724" fill="#FFFFFF" font-size="20" font-family="sans-serif" font-weight="bold">${cleanTitle}</text>
      <text x="60" y="748" fill="#94A3B8" font-size="13" font-family="sans-serif">${cleanSubtitle}</text>
    </svg>
  `;

  const buf = await sharp(Buffer.from(svg)).jpeg({ quality: 95 }).toBuffer();
  for (const d of dirs) {
    fs.writeFileSync(path.join(d, filename), buf);
  }
}

async function run() {
  await createDemo('sample_demo_1.jpg', 'Attempt 1: Raw Baseline', 'Score: 64/100 • Shoulders forward, needs elevation', '#1E293B', '#0F172A', 'BASELINE', 64);
  await createDemo('sample_demo_2.jpg', 'Attempt 2: Executive Pose', 'Score: 88/100 • Tailored Navy Suit and Studio Lighting', '#1E1B4B', '#312E81', 'TRANSFORMED', 88);
  await createDemo('sample_demo_3.jpg', 'LinkedIn 15° Dynamic Stance', 'Score: 84/100 • Jawline definition and Rim Lighting', '#0F172A', '#1E293B', 'LINKEDIN', 84);
  await createDemo('sample_demo_4.jpg', 'Client Meeting Pitch', 'Score: 82/100 • Broad Open Gestures and Presence', '#172554', '#1E3A8A', 'MEETING', 82);
  console.log('Successfully created demo assets.');
}

run();
