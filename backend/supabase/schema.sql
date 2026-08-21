-- VocalPersona AI - Complete Supabase PostgreSQL Schema
-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. USERS & PROFILES
-- ============================================================================

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id UUID UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    last_login_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_users_auth_user_id ON users(auth_user_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    preferred_language TEXT DEFAULT 'en',
    voice_enabled BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);

-- ============================================================================
-- 2. SCENARIOS
-- ============================================================================

CREATE TABLE IF NOT EXISTS scenarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    system_prompt TEXT,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scenarios_active ON scenarios(active);

-- ============================================================================
-- 3. COACHING SESSIONS
-- ============================================================================

CREATE TABLE IF NOT EXISTS coaching_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    scenario_id UUID REFERENCES scenarios(id) ON DELETE SET NULL,
    title TEXT,
    goal_text TEXT,
    goal_source TEXT,
    detected_language TEXT,
    status TEXT DEFAULT 'created' CHECK (status IN ('created', 'analyzing', 'recommendation_ready', 'generating', 'evaluating', 'completed', 'failed')),
    current_step TEXT,
    overall_score NUMERIC,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON coaching_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_scenario_id ON coaching_sessions(scenario_id);
CREATE INDEX IF NOT EXISTS idx_sessions_status ON coaching_sessions(status);
CREATE INDEX IF NOT EXISTS idx_sessions_created_at ON coaching_sessions(created_at DESC);

-- ============================================================================
-- 4. VOICE INPUTS
-- ============================================================================

CREATE TABLE IF NOT EXISTS voice_inputs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES coaching_sessions(id) ON DELETE CASCADE,
    audio_url TEXT,
    transcript TEXT,
    language TEXT,
    confidence NUMERIC,
    duration_ms INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_voice_inputs_session_id ON voice_inputs(session_id);

-- ============================================================================
-- 5. PHOTO ASSETS
-- ============================================================================

CREATE TABLE IF NOT EXISTS photo_assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_id UUID NOT NULL REFERENCES coaching_sessions(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('original', 'generated', 'edited', 'thumbnail')),
    storage_path TEXT NOT NULL,
    public_url TEXT,
    width INTEGER,
    height INTEGER,
    mime_type TEXT,
    file_size INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_photo_assets_user_id ON photo_assets(user_id);
CREATE INDEX IF NOT EXISTS idx_photo_assets_session_id ON photo_assets(session_id);
CREATE INDEX IF NOT EXISTS idx_photo_assets_type ON photo_assets(type);

-- ============================================================================
-- 6. POSE ANALYSES
-- ============================================================================

CREATE TABLE IF NOT EXISTS pose_analyses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    photo_id UUID NOT NULL REFERENCES photo_assets(id) ON DELETE CASCADE,
    session_id UUID NOT NULL REFERENCES coaching_sessions(id) ON DELETE CASCADE,
    overall_pose_score NUMERIC,
    posture_score NUMERIC,
    head_angle_score NUMERIC,
    shoulder_alignment_score NUMERIC,
    eye_contact_score NUMERIC,
    expression_score NUMERIC,
    framing_score NUMERIC,
    lighting_score NUMERIC,
    background_score NUMERIC,
    outfit_score NUMERIC,
    confidence NUMERIC,
    landmarks JSONB DEFAULT '{}'::jsonb,
    detected_issues JSONB DEFAULT '[]'::jsonb,
    strengths JSONB DEFAULT '[]'::jsonb,
    raw_model_response JSONB DEFAULT '{}'::jsonb,
    model_name TEXT,
    model_version TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pose_analyses_photo_id ON pose_analyses(photo_id);
CREATE INDEX IF NOT EXISTS idx_pose_analyses_session_id ON pose_analyses(session_id);

-- ============================================================================
-- 7. POSE RECOMMENDATIONS
-- ============================================================================

CREATE TABLE IF NOT EXISTS pose_recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES coaching_sessions(id) ON DELETE CASCADE,
    pose_analysis_id UUID NOT NULL REFERENCES pose_analyses(id) ON DELETE CASCADE,
    priority TEXT,
    category TEXT,
    title TEXT NOT NULL,
    instruction TEXT NOT NULL,
    detailed_instruction TEXT,
    reason TEXT,
    confidence NUMERIC,
    target_landmarks JSONB DEFAULT '{}'::jsonb,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pose_recommendations_session_id ON pose_recommendations(session_id);
CREATE INDEX IF NOT EXISTS idx_pose_recommendations_pose_analysis_id ON pose_recommendations(pose_analysis_id);

-- ============================================================================
-- 8. GENERATED IMAGES
-- ============================================================================

CREATE TABLE IF NOT EXISTS generated_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES coaching_sessions(id) ON DELETE CASCADE,
    source_photo_id UUID REFERENCES photo_assets(id) ON DELETE SET NULL,
    recommendation_id UUID REFERENCES pose_recommendations(id) ON DELETE SET NULL,
    storage_path TEXT,
    image_url TEXT,
    thumbnail_url TEXT,
    generation_prompt TEXT,
    generation_model TEXT,
    generation_model_version TEXT,
    generation_status TEXT DEFAULT 'queued' CHECK (generation_status IN ('queued', 'processing', 'completed', 'failed')),
    generation_time_ms INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_generated_images_session_id ON generated_images(session_id);
CREATE INDEX IF NOT EXISTS idx_generated_images_status ON generated_images(generation_status);

-- ============================================================================
-- 9. GENERATED IMAGE EVALUATION
-- ============================================================================

CREATE TABLE IF NOT EXISTS generated_image_evaluations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    generated_image_id UUID NOT NULL REFERENCES generated_images(id) ON DELETE CASCADE,
    overall_score NUMERIC,
    pose_score NUMERIC,
    posture_score NUMERIC,
    framing_score NUMERIC,
    lighting_score NUMERIC,
    background_score NUMERIC,
    outfit_score NUMERIC,
    expression_score NUMERIC,
    identity_preservation_score NUMERIC,
    confidence NUMERIC,
    improvements JSONB DEFAULT '[]'::jsonb,
    problems JSONB DEFAULT '[]'::jsonb,
    raw_response JSONB DEFAULT '{}'::jsonb,
    model_name TEXT,
    model_version TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_evaluations_generated_image_id ON generated_image_evaluations(generated_image_id);

-- ============================================================================
-- 10. BEST RECOMMENDED VARIANTS
-- ============================================================================

CREATE TABLE IF NOT EXISTS recommended_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES coaching_sessions(id) ON DELETE CASCADE,
    generated_image_id UUID NOT NULL REFERENCES generated_images(id) ON DELETE CASCADE,
    rank INTEGER NOT NULL,
    score NUMERIC NOT NULL,
    reason TEXT,
    selected BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_recommended_variants_session_id ON recommended_variants(session_id);
CREATE INDEX IF NOT EXISTS idx_recommended_variants_generated_image_id ON recommended_variants(generated_image_id);

-- ============================================================================
-- 11. BEFORE / AFTER COMPARISON
-- ============================================================================

CREATE TABLE IF NOT EXISTS comparison_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES coaching_sessions(id) ON DELETE CASCADE,
    original_photo_id UUID REFERENCES photo_assets(id) ON DELETE SET NULL,
    generated_photo_id UUID REFERENCES generated_images(id) ON DELETE SET NULL,
    original_score NUMERIC,
    generated_score NUMERIC,
    improvement_score NUMERIC,
    improvement_summary JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_comparison_results_session_id ON comparison_results(session_id);

-- ============================================================================
-- 12. SESSION ATTEMPTS
-- ============================================================================

CREATE TABLE IF NOT EXISTS session_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES coaching_sessions(id) ON DELETE CASCADE,
    attempt_number INTEGER NOT NULL,
    photo_id UUID REFERENCES photo_assets(id) ON DELETE SET NULL,
    overall_score NUMERIC,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_session_attempts_session_id ON session_attempts(session_id);

-- ============================================================================
-- 13. COACHING FEEDBACK
-- ============================================================================

CREATE TABLE IF NOT EXISTS coaching_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES coaching_sessions(id) ON DELETE CASCADE,
    recommendation_id UUID REFERENCES pose_recommendations(id) ON DELETE SET NULL,
    feedback_text TEXT NOT NULL,
    voice_feedback_url TEXT,
    priority TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_coaching_feedback_session_id ON coaching_feedback(session_id);

-- ============================================================================
-- 14. AI MODEL RUNS TRACKING
-- ============================================================================

CREATE TABLE IF NOT EXISTS model_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID,
    operation TEXT NOT NULL,
    model_name TEXT,
    model_version TEXT,
    prompt_version TEXT,
    input_tokens INTEGER,
    output_tokens INTEGER,
    estimated_cost NUMERIC,
    latency_ms INTEGER,
    success BOOLEAN DEFAULT true,
    error_message TEXT,
    confidence NUMERIC,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_model_runs_session_id ON model_runs(session_id);
CREATE INDEX IF NOT EXISTS idx_model_runs_operation ON model_runs(operation);
CREATE INDEX IF NOT EXISTS idx_model_runs_created_at ON model_runs(created_at DESC);

-- ============================================================================
-- 15. AUTOMATIC TIMESTAMP UPDATE TRIGGER
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE OR REPLACE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE OR REPLACE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE OR REPLACE TRIGGER update_coaching_sessions_updated_at BEFORE UPDATE ON coaching_sessions FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- ============================================================================
-- 16. STORAGE BUCKETS SETUP (Execute in Supabase SQL editor if buckets not created)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
    ('original-photos', 'original-photos', false, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp']),
    ('generated-photos', 'generated-photos', false, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp']),
    ('voice-recordings', 'voice-recordings', false, 15728640, ARRAY['audio/wav', 'audio/mpeg', 'audio/webm', 'audio/ogg', 'audio/mp4']),
    ('thumbnails', 'thumbnails', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;
