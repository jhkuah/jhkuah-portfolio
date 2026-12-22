import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { findPhoneNumbers } from './check-phone.mjs';

describe('findPhoneNumbers', () => {
  it.each([
    '0123456789',
    '012-345 6789',
    '011-1234 5678',
    '+60 12-345 6789',
    '+60123456789',
    '(012) 345 6789',
    '012.345.6789',
  ])('finds %s', (number) => {
    expect(findPhoneNumbers(`<p>Call ${number} today</p>`)).toHaveLength(1);
  });

  it.each(['2016 – 2020', 'May 2021 – Apr 2023', 'CGPA 3.13 out of 4.0', 'M0 412C260 360 520 448 780 404'])(
    'leaves %s alone',
    (text) => {
      expect(findPhoneNumbers(text)).toEqual([]);
    },
  );
});

describe('checking a built site', () => {
  /** @type {string} */
  let site;
  const check = () =>
    spawnSync(process.execPath, [fileURLToPath(new URL('./check-phone.mjs', import.meta.url)), site], {
      encoding: 'utf8',
    });

  beforeEach(() => {
    site = mkdtempSync(join(tmpdir(), 'check-phone-'));
    writeFileSync(join(site, 'index.html'), '<p>Email me</p>');
  });
  afterEach(() => rmSync(site, { recursive: true }));

  it('passes a site without a phone number', () => {
    expect(check().status).toBe(0);
  });

  it('fails and names the page, however deep it is', () => {
    mkdirSync(join(site, 'resume'));
    writeFileSync(join(site, 'resume', 'index.html'), '<p>012-345 6789</p>');
    const result = check();
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(join('resume', 'index.html'));
  });

  it('fails when there are no pages to check', () => {
    rmSync(join(site, 'index.html'));
    expect(check().status).toBe(1);
  });
});
