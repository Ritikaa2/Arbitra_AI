-- VocalPersona AI - Scenario Seed Data

INSERT INTO scenarios (id, name, description, icon, system_prompt, active) VALUES
(
    '11111111-1111-1111-1111-111111111101',
    'Interview',
    'Professional, poised, and approachable look tailored for job interviews and formal career evaluations.',
    'briefcase',
    'Focus on upright posture, level shoulders, direct confident eye contact, subtle professional smile, head tilt under 3 degrees, formal or business-casual attire, neutral background, and balanced key lighting.',
    true
),
(
    '11111111-1111-1111-1111-111111111102',
    'LinkedIn Photo',
    'High-impact executive headshot optimized for LinkedIn profiles, networking platforms, and professional portfolios.',
    'user-check',
    'Emphasize crisp head-and-shoulders framing, 10-15 degree slight body turn towards camera with direct eye contact, sharp jawline definition, confident warm expression, clean studio lighting with soft rim light, and modern uncluttered background.',
    true
),
(
    '11111111-1111-1111-1111-111111111103',
    'Client Meeting',
    'Authoritative yet trustworthy executive presence for client pitches, consultant presentations, and board meetings.',
    'users',
    'Prioritize confident open chest posture, relaxed yet symmetrical shoulders, steady engaging gaze, receptive friendly expression, high-contrast professional lighting, and clean office or modern architectural backdrop.',
    true
),
(
    '11111111-1111-1111-1111-111111111104',
    'College Presentation',
    'Enthusiastic, smart, and dynamic demeanor for academic defenses, conferences, and student project showcases.',
    'book-open',
    'Focus on engaging upright stance, energetic facial expression, clear eye-level framing, neat smart-casual attire, well-lit natural environment, and confident gesture positioning.',
    true
),
(
    '11111111-1111-1111-1111-111111111105',
    'Casual Outing',
    'Relaxed, authentic, and vibrant lifestyle photography for social media, dating profiles, and personal memories.',
    'sun',
    'Emphasize natural unforced posture, genuine relaxed smile, dynamic head tilt, aesthetic rule-of-thirds composition, flattering golden-hour or ambient natural light, and lifestyle outdoor or cafe background.',
    true
),
(
    '11111111-1111-1111-1111-111111111106',
    'Custom Goal',
    'Flexible AI-driven analysis customized dynamically to any specific voice goal provided by the user.',
    'sparkles',
    'Adapt analysis, landmark evaluation, and pose optimization dynamically based on the exact user-specified voice goal and context.',
    true
)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    icon = EXCLUDED.icon,
    system_prompt = EXCLUDED.system_prompt,
    active = EXCLUDED.active;
