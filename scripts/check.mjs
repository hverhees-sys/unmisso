// Guards the design principles in CLAUDE.md, as far as they can be measured.
// Run: node scripts/check.mjs
// This file is identical in unmisso and unmisso-beheer. Change it in both.
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';

const EXAMPLE_NUMBER = '612345678';
// Unmisso's own business number, public on the website. Never add a customer's number.
const BUSINESS_NUMBER = '625324929';

const RULES = [
  {
    principle: 'Secure by default',
    message: 'looks like a key or password',
    pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(?:gh[pousr]_|github_pat_|sk[-_]|rk_live_|whsec_|AKIA|AIza|xox[abp]-)[\w-]{16,}|(?:token|secret|password|wachtwoord|api[-_]?key|sleutel)["'`]?\s*[:=]\s*["'`]?(?=[\w+/-]*\d)[\w+/-]{16,}/gi,
  },
  {
    principle: 'Secure by default',
    message: 'mobile number, may belong to a customer',
    pattern: /(?<![\w.])(?:(?:\+|00)?31[ -]?(?:\(0\)[ -]?)?|0)6(?:[ -]?\d){8}(?!\w)/g,
    allow: (text) => [EXAMPLE_NUMBER, BUSINESS_NUMBER].some((number) => text.replace(/\D/g, '').endsWith(number)),
  },
  {
    principle: 'Secure by default',
    message: 'email address outside unmisso.com, may belong to a customer',
    pattern: /[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b/gi,
    allow: (text) => /@((mail\.)?unmisso\.com|example\.com)$/i.test(text),
  },
  {
    principle: 'Nothing local',
    message: 'points to a folder on one computer',
    pattern: /\/Users\/\w+|\b[A-Z]:\\Users\\|file:\/\/\//g,
  },
];

const FORBIDDEN_FILE = /(^|\/)(\.env(\..+)?|\.dev\.vars(\..+)?|.+\.(pem|key|p12|pfx))$/i;

// Includes new files that are not committed yet, but nothing listed in .gitignore.
const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .split('\0')
  .filter((path) => path && path !== 'scripts/check.mjs' && existsSync(path));

const problems = [];
for (const path of files) {
  if (FORBIDDEN_FILE.test(path)) problems.push(`${path}: does not belong in the repository (Secure by default)`);

  const content = readFileSync(path);
  if (content.includes(0)) continue; // audio, images and fonts

  content.toString('utf8').split('\n').forEach((line, i) => {
    for (const { principle, message, pattern, allow } of RULES) {
      for (const [text] of line.matchAll(pattern)) {
        // Never print the match itself: the unmisso logs are public.
        if (!allow?.(text)) problems.push(`${path}:${i + 1}: ${message} (${principle})`);
      }
    }
  });
}

if (problems.length) {
  console.error(`Problems found: ${problems.length}\n` + problems.join('\n'));
  process.exit(1);
}
console.log(`OK: ${files.length} files checked.`);
