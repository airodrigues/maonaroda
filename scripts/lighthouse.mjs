// Roda o Lighthouse CI (modo celular, padrão do Lighthouse) sobre dist/, usando o Chromium do
// Playwright quando não há CHROME_PATH definido. Configuração em lighthouserc.json.
//
// Boas práticas: em vez da nota da categoria, cada auditoria dela precisa de nota máxima, menos
// "is-on-https". Antivírus que inspecionam o tráfego (o Kaspersky desta máquina) injetam um script
// por http em toda página aberta no Chrome, o que zera essa auditoria localmente sem relação com o
// site; em produção o Cloudflare Pages só serve HTTPS. O mesmo script é bloqueado
// (blockedUrlPatterns) para não distorcer a nota de desempenho.
import { spawnSync } from 'node:child_process';
import { chromium } from '@playwright/test';

const env = { ...process.env, CHROME_PATH: process.env.CHROME_PATH ?? chromium.executablePath() };
const resultado = spawnSync('npx', ['lhci', 'autorun'], { stdio: 'inherit', env, shell: true });
process.exit(resultado.status ?? 1);
