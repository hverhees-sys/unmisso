// Bewaakt de ontwerpprincipes uit CLAUDE.md, voor zover ze te meten zijn.
// Draaien: node scripts/controle.mjs
// Dit bestand is gelijk in unmisso en unmisso-beheer. Pas je het aan, doe dat dan in beide.
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';

const VOORBEELDNUMMER = '612345678';

const REGELS = [
  {
    principe: 'Veilig als standaard',
    melding: 'lijkt op een sleutel of wachtwoord',
    patroon: /-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(?:gh[pousr]_|github_pat_|sk[-_]|rk_live_|whsec_|AKIA|AIza|xox[abp]-)[\w-]{16,}|(?:token|secret|password|wachtwoord|api[-_]?key|sleutel)["'`]?\s*[:=]\s*["'`]?(?=[\w+/-]*\d)[\w+/-]{16,}/gi,
  },
  {
    principe: 'Veilig als standaard',
    melding: 'mobiel nummer, kan van een klant zijn',
    patroon: /(?<![\w.])(?:(?:\+|00)?31[ -]?(?:\(0\)[ -]?)?|0)6(?:[ -]?\d){8}(?!\w)/g,
    mag: (tekst) => tekst.replace(/\D/g, '').endsWith(VOORBEELDNUMMER),
  },
  {
    principe: 'Veilig als standaard',
    melding: 'e-mailadres buiten unmisso.com, kan van een klant zijn',
    patroon: /[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b/gi,
    mag: (tekst) => /@(unmisso\.com|example\.com)$/i.test(tekst),
  },
  {
    principe: 'Niets lokaals',
    melding: 'verwijst naar een map op één computer',
    patroon: /\/Users\/\w+|\b[A-Z]:\\Users\\|file:\/\/\//g,
  },
];

const VERBODEN_BESTAND = /(^|\/)(\.env(\..+)?|\.dev\.vars(\..+)?|.+\.(pem|key|p12|pfx))$/i;

// Ook nieuwe bestanden die nog niet zijn vastgelegd, maar niet wat in .gitignore staat.
const bestanden = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .split('\0')
  .filter((pad) => pad && pad !== 'scripts/controle.mjs' && existsSync(pad));

const fouten = [];
for (const pad of bestanden) {
  if (VERBODEN_BESTAND.test(pad)) fouten.push(`${pad}: hoort niet in de repository (Veilig als standaard)`);

  const inhoud = readFileSync(pad);
  if (inhoud.includes(0)) continue; // geluid, beeld en lettertypen

  inhoud.toString('utf8').split('\n').forEach((regel, i) => {
    for (const { principe, melding, patroon, mag } of REGELS) {
      for (const [tekst] of regel.matchAll(patroon)) {
        // De gevonden tekst zelf niet tonen: het logboek van unmisso is openbaar.
        if (!mag?.(tekst)) fouten.push(`${pad}:${i + 1}: ${melding} (${principe})`);
      }
    }
  });
}

if (fouten.length) {
  console.error(`${fouten.length} probleem/problemen gevonden:\n` + fouten.join('\n'));
  process.exit(1);
}
console.log(`In orde: ${bestanden.length} bestanden gecontroleerd.`);
