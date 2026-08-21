import { sttProvider } from '../src/ai/providers/sttProvider.js';

describe('Voice & Intent Recognition (Hindi-English Code-Mixed)', () => {
  it('understandGoalFromText - should parse Hinglish goal into structured intent', async () => {
    const rawInput = 'Mujhe interview ke liye confident professional photo chahiye.';
    const result = await sttProvider.understandGoalFromText(rawInput);

    expect(result).toHaveProperty('transcript', rawInput);
    expect(result.language).toBe('hi-en');
    expect(result.confidence).toBeGreaterThanOrEqual(0.6);
    expect(result.goal.length).toBeGreaterThan(0);
    expect(result.scenario_suggestion).toBe('Interview');
  });

  it('understandGoalFromText - should handle English voice goal correctly', async () => {
    const rawInput = 'I want a confident executive headshot for my LinkedIn profile.';
    const result = await sttProvider.understandGoalFromText(rawInput);

    expect(result.transcript).toBe(rawInput);
    expect(result.confidence).toBeGreaterThanOrEqual(0.6);
    expect(result.scenario_suggestion).toBe('LinkedIn Photo');
  });
});
