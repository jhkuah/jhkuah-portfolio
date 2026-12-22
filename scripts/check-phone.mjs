/**
 * Stops a deploy when a built page contains a phone number, wherever it came from.
 * Usage: node scripts/check-phone.mjs dist
 */
import { readdirSync, readFileSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Malaysian mobile numbers: 01x followed by 7 or 8 digits, with or without separators. */
const PHONE = /(\+?6)?0?1\d[\s().-]{0,2}\d{3,4}[\s.-]?\d{4}/g;

/**
 * @param {string} text
 * @returns {string[]}
 */
export function findPhoneNumbers(text) {
  return text.match(PHONE) ?? [];
}

/** @param {string} site */
function check(site) {
  const pages = readdirSync(site, { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.html'));
  if (pages.length === 0) return `No pages found in ${site}, so nothing was checked.`;
  const found = pages.filter((page) => findPhoneNumbers(readFileSync(join(site, page), 'utf8')).length > 0);
  if (found.length > 0) return `Phone number found in ${found.join(', ')}. Remove it before publishing.`;
  console.log(`No phone number in ${pages.length} pages.`);
}

const script = process.argv[1];
if (script && realpathSync(script) === fileURLToPath(import.meta.url)) {
  const problem = check(process.argv[2] ?? 'dist');
  if (problem) {
    console.error(problem);
    process.exitCode = 1;
  }
}
