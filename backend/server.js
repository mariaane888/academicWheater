const express = require('express');
const cors = require('cors');
const { buscarCidades, buscarClima, ErroApi } = require('./src/openMeteo');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());

function lerTexto(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

function lerCoordenada(valor, minimo, maximo) {
  if (typeof valor !== 'string' || valor.trim() === '') return null;
  const numero = Number(valor);
  if (!Number.isFinite(numero) || numero < minimo || numero > maximo) return null;
  return numero;
}

// GET /api/cidades?nome=Recife -> lista de cidades encontradas (para o usuário escolher)
app.get('/api/cidades', async (req, res, next) => {
  try {
    const nome = lerTexto(req.query.nome);
    if (!nome) {
      return res.status(400).json({ erro: 'Informe o nome da cidade no parâmetro "nome".' });
    }
    const cidades = await buscarCidades(nome);
    if (cidades.length === 0) {
      return res.status(404).json({ erro: `Nenhuma cidade encontrada para "${nome}".` });
    }
    res.json({ cidades });
  } catch (erro) {
    next(erro);
  }
});

// GET /api/clima?cidade=Recife
// Opcionalmente aceita latitude, longitude e pais, enviados quando o usuário
// escolhe uma cidade da lista (evita geocodificar de novo e ambiguidades).
app.get('/api/clima', async (req, res, next) => {
  try {
    const cidade = lerTexto(req.query.cidade);
    if (!cidade) {
      return res.status(400).json({ erro: 'Informe o nome da cidade no parâmetro "cidade".' });
    }

    const latitude = lerCoordenada(req.query.latitude, -90, 90);
    const longitude = lerCoordenada(req.query.longitude, -180, 180);

    let local;
    if (latitude !== null && longitude !== null) {
      local = { nome: cidade, pais: lerTexto(req.query.pais), latitude, longitude };
    } else {
      const encontradas = await buscarCidades(cidade, 1);
      if (encontradas.length === 0) {
        return res.status(404).json({ erro: `Cidade "${cidade}" não encontrada.` });
      }
      local = encontradas[0];
    }

    const clima = await buscarClima(local.latitude, local.longitude);

    res.json({
      cidade: local.nome,
      pais: local.pais,
      temperatura: clima.temperatura,
      sensacao_termica: clima.sensacao_termica,
      umidade: clima.umidade,
      vento: clima.vento,
      condicao: clima.condicao,
      codigo_clima: clima.codigo_clima,
      horario: clima.horario,
    });
  } catch (erro) {
    next(erro);
  }
});

app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada.' });
});

// Tratamento centralizado de erros
// eslint-disable-next-line no-unused-vars
app.use((erro, req, res, next) => {
  if (erro instanceof ErroApi) {
    return res.status(erro.status).json({ erro: erro.message });
  }
  console.error(erro);
  res.status(500).json({ erro: 'Erro interno no servidor.' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Backend rodando em http://localhost:${PORT}`);
  });
}

module.exports = app;
