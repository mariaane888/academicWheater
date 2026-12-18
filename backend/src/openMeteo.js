// Comunicação com a Open-Meteo (Geocoding API + Weather Forecast API).
const { descreverCodigo } = require('./weatherCodes');

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const TIMEOUT_MS = 8000;

class ErroApi extends Error {
  constructor(status, mensagem) {
    super(mensagem);
    this.status = status;
  }
}

async function obterJson(url) {
  let resposta;
  try {
    resposta = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch (erro) {
    throw new ErroApi(
      502,
      'Falha na comunicação com o serviço externo de clima. Tente novamente em instantes.'
    );
  }

  if (!resposta.ok) {
    throw new ErroApi(
      502,
      `O serviço externo de clima está indisponível (status ${resposta.status}).`
    );
  }

  try {
    return await resposta.json();
  } catch (erro) {
    throw new ErroApi(502, 'O serviço externo de clima devolveu uma resposta inválida.');
  }
}

// Etapa 1 – Geocodificação: nome da cidade -> lista de locais com coordenadas.
async function buscarCidades(nome, quantidade = 5) {
  const params = new URLSearchParams({
    name: nome,
    count: String(quantidade),
    language: 'pt',
    format: 'json',
  });
  const dados = await obterJson(`${GEOCODING_URL}?${params}`);

  if (dados === null || typeof dados !== 'object') {
    throw new ErroApi(502, 'O serviço externo de clima devolveu uma resposta inválida.');
  }

  const resultados = Array.isArray(dados.results) ? dados.results : [];
  return resultados.map((r) => ({
    nome: r.name,
    pais: r.country || r.country_code || '',
    regiao: r.admin1 || '',
    latitude: r.latitude,
    longitude: r.longitude,
  }));
}

// Etapa 2 – Previsão: coordenadas -> condições atuais.
async function buscarClima(latitude, longitude) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m',
    wind_speed_unit: 'kmh',
    temperature_unit: 'celsius',
    timezone: 'auto',
  });
  const dados = await obterJson(`${FORECAST_URL}?${params}`);
  const atual = dados && dados.current;

  if (
    !atual ||
    typeof atual.temperature_2m !== 'number' ||
    typeof atual.apparent_temperature !== 'number' ||
    typeof atual.relative_humidity_2m !== 'number' ||
    typeof atual.wind_speed_10m !== 'number'
  ) {
    throw new ErroApi(502, 'O serviço externo de clima devolveu dados incompletos.');
  }

  return {
    temperatura: atual.temperature_2m,
    sensacao_termica: atual.apparent_temperature,
    umidade: atual.relative_humidity_2m,
    vento: atual.wind_speed_10m,
    codigo_clima: atual.weather_code,
    condicao: descreverCodigo(atual.weather_code),
    horario: atual.time,
  };
}

module.exports = { buscarCidades, buscarClima, ErroApi };
