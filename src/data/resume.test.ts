import { describe, expect, it } from 'vitest';
import { findPhoneNumbers } from '../../scripts/check-phone.mjs';
import * as resume from './resume';

const skills = resume.skillGroups.flatMap((group) => group.skills);
const ids = new Set(skills.map((skill) => skill.id));

describe('resume data', () => {
  it('only refers to skills that exist', () => {
    const used = [...resume.work, ...resume.experience].flatMap((item) => item.skills);
    expect(used.filter((id) => !ids.has(id))).toEqual([]);
  });

  it('gives every skill its own id', () => {
    expect(ids.size).toBe(skills.length);
  });

  it('adds the note to a skill without saying its name twice', () => {
    const label = (id: string) => resume.skillLabel(skills.find((skill) => skill.id === id)!);
    expect(label('vue')).toBe('Vue 3');
    expect(label('cicd')).toBe('CI/CD and automation');
    expect(label('claude-code')).toBe('Claude Code (AI-assisted development)');
  });

  it('finds the work behind a skill', () => {
    expect(resume.workForSkill('astro')).toHaveLength(2);
    expect(resume.workForSkill('medusa').map((item) => item.id)).toEqual(['storefront']);
    expect(resume.workForSkill('tailwind').map((item) => item.id)).toEqual([
      'exchange',
      'last-rep-standing',
      'cutilah',
    ]);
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

  it('lists every role from newest to oldest for the home page', () => {
    expect(resume.newestFirst().map((role) => role.id)).toEqual([
      'exchange',
      'freelance',
      'bixtech',
      'k-youth',
      'top-glove',
      'utp',
    ]);
  });

  it('lists jobs for /resume from newest to oldest, without education', () => {
    expect(resume.jobsForResume().map((role) => role.id)).toEqual([
      'exchange',
      'freelance',
      'bixtech',
      'top-glove',
    ]);
  });

  it('puts the leading job first among jobs held at the same time', () => {
    const [job] = resume.experience.filter((role) => role.points.length > 0);
    const roles = [
      { ...job, id: 'main', stage: 9, leads: true },
      { ...job, id: 'side', stage: 9, leads: false },
      { ...job, id: 'next', stage: 10, leads: false },
    ];
    expect(resume.jobsForResume(roles).map((role) => role.id)).toEqual(['next', 'main', 'side']);
  });

  it('never publishes a phone number', () => {
    const text = JSON.stringify([
      resume.person,
      resume.work,
      resume.skillGroups,
      resume.experience,
    ]);
    expect(findPhoneNumbers(text)).toEqual([]);
  });
});
