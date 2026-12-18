import { useState } from 'react';

const ICONES = [
  [[0], '☀️'],
  [[1], '🌤️'],
  [[2], '⛅'],
  [[3], '☁️'],
  [[45, 48], '🌫️'],
  [[51, 53, 55, 56, 57], '🌦️'],
  [[61, 63, 65, 66, 67, 80, 81, 82], '🌧️'],
  [[71, 73, 75, 77, 85, 86], '❄️'],
  [[95, 96, 99], '⛈️'],
];

function iconeDoClima(codigo) {
  const achado = ICONES.find(([codigos]) => codigos.includes(codigo));
  return achado ? achado[1] : '🌡️';
}

function formatarHorario(iso) {
  if (!iso) return '—';
  const [data, hora] = iso.split('T');
  const [ano, mes, dia] = data.split('-');
  return { data: `${dia}/${mes}/${ano}`, hora: hora || '' };
}

function formatarNumero(valor) {
  return Number(valor).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
}

async function chamarApi(url) {
  let resposta;
  try {
    resposta = await fetch(url);
  } catch {
    throw new Error('Não foi possível falar com o servidor. Confira se o backend está rodando.');
  }
  const corpo = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    throw new Error(corpo.erro || 'Algo deu errado. Tente novamente.');
  }
  return corpo;
}

export default function App() {
  const [busca, setBusca] = useState('');
  const [opcoes, setOpcoes] = useState([]);
  const [clima, setClima] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  async function consultarClima(params) {
    const dados = await chamarApi(`/api/clima?${new URLSearchParams(params)}`);
    setClima(dados);
    setOpcoes([]);
  }

  async function aoBuscar(evento) {
    evento.preventDefault();
    const nome = busca.trim();
    if (!nome) {
      setErro('Digite o nome de uma cidade.');
      return;
    }

    setCarregando(true);
    setErro('');
    setOpcoes([]);
    try {
      const { cidades } = await chamarApi(`/api/cidades?${new URLSearchParams({ nome })}`);
      if (cidades.length === 1) {
        await escolher(cidades[0]);
      } else {
        setOpcoes(cidades);
      }
    } catch (e) {
      setClima(null);
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }

  async function escolher(cidade) {
    setCarregando(true);
    setErro('');
    try {
      await consultarClima({
        cidade: cidade.nome,
        pais: cidade.pais,
        latitude: cidade.latitude,
        longitude: cidade.longitude,
      });
    } catch (e) {
      setClima(null);
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }

  const horario = clima ? formatarHorario(clima.horario) : null;

  return (
    <main className="pagina">
      <header className="topo">
        <h1>Clima agora</h1>
        <form className="busca" onSubmit={aoBuscar} role="search">
          <label htmlFor="cidade" className="visually-hidden">
            Nome da cidade
          </label>
          <input
            id="cidade"
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Ex.: Recife"
            autoComplete="off"
          />
          <button type="submit" disabled={carregando}>
            {carregando ? 'Buscando…' : 'Buscar clima'}
          </button>
        </form>
      </header>

      {erro && (
        <p className="aviso" role="alert">
          {erro}
        </p>
      )}

      {opcoes.length > 1 && (
        <section className="opcoes" aria-label="Cidades encontradas">
          <p>Encontramos mais de uma cidade. Escolha a sua:</p>
          <ul>
            {opcoes.map((c) => (
              <li key={`${c.latitude}-${c.longitude}`}>
                <button type="button" onClick={() => escolher(c)}>
                  <strong>{c.nome}</strong>
                  <span>{[c.regiao, c.pais].filter(Boolean).join(', ')}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!clima && !erro && opcoes.length === 0 && (
        <p className="vazio">Digite uma cidade para ver temperatura, umidade e vento neste momento.</p>
      )}

      {clima && (
        <section className="painel" aria-live="polite">
          <article className="destaque">
            <div className="local">
              <h2>{clima.cidade}</h2>
              <p>{clima.pais}</p>
            </div>
            <div className="leitura">
              <span className="icone" aria-hidden="true">
                {iconeDoClima(clima.codigo_clima)}
              </span>
              <span className="graus">{formatarNumero(clima.temperatura)}°C</span>
            </div>
            <p className="condicao">{clima.condicao}</p>
          </article>

          <article className="cartao">
            <h3>Sensação térmica</h3>
            <p className="valor">{formatarNumero(clima.sensacao_termica)}°C</p>
            <p className="nota">Temperatura aparente</p>
          </article>

          <article className="cartao">
            <h3>Umidade relativa</h3>
            <p className="valor">{formatarNumero(clima.umidade)}%</p>
            <div className="barra" role="img" aria-label={`Umidade em ${clima.umidade}%`}>
              <div style={{ width: `${Math.min(100, Math.max(0, clima.umidade))}%` }} />
            </div>
          </article>

          <article className="cartao">
            <h3>Velocidade do vento</h3>
            <p className="valor">
              {formatarNumero(clima.vento)} <small>km/h</small>
            </p>
          </article>

          <article className="cartao">
            <h3>Horário da consulta</h3>
            <p className="valor pequeno">{horario.hora}</p>
            <p className="nota">{horario.data} (horário local da cidade)</p>
          </article>
        </section>
      )}
    </main>
  );
}
