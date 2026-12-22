import { describe, expect, it } from 'vitest';
import * as resume from './resume';

const skills = resume.skillGroups.flatMap((group) => group.skills);
const ids = new Set(skills.map((skill) => skill.id));

describe('resume data', () => {
  it('only refers to skills that exist', () => {
    const used = [...resume.work, ...resume.experience].flatMap((item) => item.skills);
    expect(used.filter((id) => !ids.has(id))).toEqual([]);
  });

  it('gives every skill its own id and symbol', () => {
    expect(ids.size).toBe(skills.length);
    expect(new Set(skills.map((skill) => skill.symbol)).size).toBe(skills.length);
  });

  it('finds the work behind a skill', () => {
    expect(resume.workForSkill('astro')).toHaveLength(2);
    expect(resume.workForSkill('medusa').map((item) => item.id)).toEqual(['storefront']);
    expect(resume.workForSkill('tailwind').map((item) => item.id)).toEqual(['cutilah', 'exchange']);
    expect(resume.workForSkill('pinia')).toEqual([]);
  });

  it('links a skill to a role when no project uses it', () => {
    expect(resume.usesOfSkill('strapi').map((use) => use.href)).toEqual(['#role-freelance']);
    expect(resume.usesOfSkill('laravel').map((use) => use.href)).toEqual(['#role-bixtech']);
  });

  it('lists roles from oldest to newest stage', () => {
    const stages = resume.experience.map((role) => role.stage);
    expect(stages).toEqual([...stages].sort((a, b) => a - b));
  });

  it('never publishes a phone number', () => {
    const text = JSON.stringify([
      resume.person,
      resume.work,
      resume.skillGroups,
      resume.experience,
    ]);
    // Malaysian mobile numbers: 01x followed by 7 or 8 digits, with or without separators.
    expect(text).not.toMatch(/(\+?6)?0?1\d[\s-]?\d{3,4}[\s-]?\d{4}/);
  });
});
