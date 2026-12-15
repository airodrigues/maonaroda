import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onRequest } from '../functions/admin.js';

const senha = crypto.randomUUID();
const origem = 'https://exemplo.test';
const executar = (env, headers = {}, body) =>
  onRequest({
    env,
    request: new Request(origem + '/admin/', { headers, method: body ? 'POST' : 'GET', body }),
  });

test('painel fechado por padrão, login, origem, opções e gravação', async () => {
  const env = { SENHA_ADMIN: senha, VISUAL: new Map() };
  env.VISUAL.put = env.VISUAL.set;
  const login = { Authorization: 'Basic ' + btoa('admin:' + senha) };
  const escrita = { ...login, Origin: origem };
  assert.equal((await executar({})).status, 503);
  assert.equal((await executar(env)).status, 401);
  assert.equal((await executar(env, { Authorization: 'Basic Zm9v' })).status, 401);
  assert.match(await (await executar(env, login)).text(), /value="e" checked/);
  assert.equal((await executar(env, login, 'visual=f')).status, 403);
  assert.equal((await executar(env, escrita, 'visual=x')).status, 400);
  for (const visual of ['f', 'd', 'e']) {
    assert.equal((await executar(env, escrita, 'visual=' + visual)).status, 303);
    assert.equal(env.VISUAL.get('inicio'), visual);
  }
});
