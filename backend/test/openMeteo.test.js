// Teste simples (sem dependências) da camada de acesso à Open-Meteo, com fetch simulado.
const assert = require('node:assert');
const { buscarCidades, buscarClima, ErroApi } = require('../src/openMeteo');

function simular(resposta) {
  global.fetch = async () => resposta;
}
const ok = (corpo) => ({ ok: true, status: 200, json: async () => corpo });

(async () => {
  simular(ok({ results: [{ name: 'Recife', country: 'Brasil', admin1: 'Pernambuco', latitude: -8.05, longitude: -34.9 }] }));
  const cidades = await buscarCidades('Recife');
  assert.strictEqual(cidades[0].nome, 'Recife');
  assert.strictEqual(cidades[0].pais, 'Brasil');

  simular(ok({}));
  assert.deepStrictEqual(await buscarCidades('xyzxyz'), []);

  simular(ok({ current: { time: '2026-12-18T12:00', temperature_2m: 29.5, apparent_temperature: 32.1, relative_humidity_2m: 75, weather_code: 2, wind_speed_10m: 18.4 } }));
  const clima = await buscarClima(-8.05, -34.9);
  assert.strictEqual(clima.condicao, 'Parcialmente nublado');
  assert.strictEqual(clima.vento, 18.4);

  simular(ok({ current: {} }));
  await assert.rejects(() => buscarClima(0, 0), (e) => e instanceof ErroApi && e.status === 502);

  simular({ ok: false, status: 503, json: async () => ({}) });
  await assert.rejects(() => buscarClima(0, 0), (e) => e instanceof ErroApi && e.status === 502);

  global.fetch = async () => { throw new Error('sem rede'); };
  await assert.rejects(() => buscarCidades('Recife'), (e) => e instanceof ErroApi && e.status === 502);

  console.log('Todos os testes passaram.');
})();
