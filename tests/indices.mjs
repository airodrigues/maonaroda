import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onRequest } from '../functions/admin.js';
import { lerIndices } from '../src/lib/indices.js';
test('somente admin pode editar, preserva histórico e valida dados', async () => {
  const env = { SENHA_ADMIN: crypto.randomUUID(), VISUAL: new Map() };
  env.VISUAL.put = env.VISUAL.set;
  const origem = 'https://exemplo.test';
  const salvar = (dados, login = true) =>
    onRequest({
      env,
      request: new Request(origem + '/admin/', {
        method: 'POST',
        headers: { Origin: origem, Authorization: login ? 'Basic ' + btoa('admin:' + env.SENHA_ADMIN) : '' },
        body: new URLSearchParams({
          indice: 'ipca',
          periodo: '2026-11',
          taxa: '-1,23',
          fonte: 'https://www.ibge.gov.br/',
          ...dados,
        }),
      }),
    });
  assert.equal((await salvar({}, false)).status, 401);
  for (const dados of [
    { taxa: 'NaN' },
    { taxa: '' },
    { fonte: 'javascript:alert(1)' },
    { periodo: '2026-13' },
    { indice: 'inicio' },
  ])
    assert.equal((await salvar(dados)).status, 400);
  assert.equal((await salvar({})).status, 303);
  const valores = await lerIndices(env);
  assert.equal(valores.ipca.valores['2026-11'].taxa, -1.23);
  assert.ok(valores.ipca.valores['2026-10']);
  assert.equal(env.VISUAL.has('inicio'), false);
});
