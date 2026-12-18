# academicWheater – Dashboard de Clima

**Aluno:** [Mariane Conceicao dos Santos]
**Matrícula:** [01905279]

## Descrição e objetivo

Aplicação web full stack que consulta as condições climáticas atuais de uma cidade.
O usuário digita o nome da cidade, escolhe entre os resultados (quando há mais de um) e
vê os dados em um dashboard. O objetivo é praticar a arquitetura cliente-servidor:

```
Frontend (React)  ->  Backend próprio (Express)  ->  Open-Meteo (API externa)
```

O frontend **não** acessa a Open-Meteo diretamente. Toda consulta externa é feita pelo backend.

## Tecnologias utilizadas

- **Backend:** JavaScript, Node.js e Express.js (com `cors`)
- **Frontend:** React 18 + Vite
- **API externa:** Open-Meteo (Geocoding API e Weather Forecast API)
- **Controle de versão:** Git e GitHub

## Requisitos para execução

| Item | Requisito |
|---|---|
| Sistema operacional | Windows 10/11, macOS ou Linux |
| Node.js | versão 18 ou superior (desenvolvido com a 22) |
| npm | versão 9 ou superior (vem com o Node.js) |
| Git | qualquer versão recente |
| Internet | **necessária** (instalação das dependências e consulta à Open-Meteo) |
| Portas livres | 3001 (backend) e 5173 (frontend) |

Confira suas versões:

```bash
node --version
npm --version
git --version
```

## Instalação e execução

### 1. Clonar o repositório

```bash
git clone https://github.com/marianesantoss2007/academicWheater.git
cd academicWheater
```

### 2. Backend (terminal 1)

```bash
cd backend
npm install
npm start
```

O backend ficará disponível em **http://localhost:3001**. Deixe este terminal aberto.
Mensagem esperada: `Backend rodando em http://localhost:3001`.

Teste rápido no navegador: http://localhost:3001/api/clima?cidade=Recife

(Opcional) Rodar o teste automatizado da camada de acesso à API: `npm test`

### 3. Frontend (terminal 2)

```bash
cd frontend
npm install
npm run dev
```

Abra **http://localhost:5173** no navegador. O Vite encaminha as chamadas `/api` para o backend em `localhost:3001`,
portanto o backend precisa estar rodando antes de usar o dashboard.

Não é necessário criar nenhum arquivo de configuração nem variável de ambiente.

## Endereços locais

| Serviço | Endereço |
|---|---|
| Frontend (dashboard) | http://localhost:5173 |
| Backend (API própria) | http://localhost:3001 |

## API própria (backend)

### `GET /api/clima?cidade=Recife`

Geocodifica a cidade, consulta o clima atual e devolve JSON:

```json
{
  "cidade": "Recife",
  "pais": "Brasil",
  "temperatura": 29.5,
  "sensacao_termica": 32.1,
  "umidade": 75,
  "vento": 18.4,
  "condicao": "Parcialmente nublado",
  "codigo_clima": 2,
  "horario": "2026-12-18T12:00"
}
```

Parâmetros opcionais `latitude`, `longitude` e `pais` são usados pelo frontend quando o usuário escolhe
uma cidade da lista (a geocodificação é pulada).

### `GET /api/cidades?nome=Recife`

Retorna as cidades encontradas (nome, país, região, latitude e longitude).

### Erros tratados

| Situação | Status | Exemplo de resposta |
|---|---|---|
| Cidade não informada | 400 | `{ "erro": "Informe o nome da cidade no parâmetro \"cidade\"." }` |
| Cidade não encontrada | 404 | `{ "erro": "Cidade \"xyz\" não encontrada." }` |
| Falha, indisponibilidade ou resposta inválida da API externa | 502 | `{ "erro": "Falha na comunicação com o serviço externo de clima. ..." }` |

## API externa utilizada: Open-Meteo

- Site oficial: https://open-meteo.com/
- Geocoding API: https://open-meteo.com/en/docs/geocoding-api
- Weather Forecast API: https://open-meteo.com/en/docs
- Condições de uso: https://open-meteo.com/en/about

Gratuita para uso não comercial, sem cadastro e sem chave de API. Dados meteorológicos reais, sem valores simulados.

## Estrutura do repositório

```
academicWheater/
├── README.md
├── LICENSE
├── backend/
│   ├── .gitignore
│   ├── package.json
│   ├── server.js
│   ├── src/
│   └── test/
└── frontend/
    ├── .gitignore
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
```

## Licença

Distribuído sob a licença MIT. Veja o arquivo [LICENSE](LICENSE).
