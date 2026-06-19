# Cadastro Multi-etapas — Desafio Técnico React

Aplicação front-end desenvolvida em **React 19 + TypeScript** para um formulário de cadastro dividido em três etapas, com busca automática de CEP, listagem de profissões via serviço mockado, tela de resumo e exportação em PDF.

---

## Desafio técnico proposto

### Formulário em 3 etapas

| Etapa | Campos |
|-------|--------|
| **1. Dados Pessoais** | Nome completo, Data de nascimento, CPF, Telefone, E-mail |
| **2. Informações Residenciais** | CEP, Endereço, Bairro, Cidade, Estado |
| **3. Informações Profissionais** | Empresa, Profissão, Salário, Tempo de Empresa |

### Critérios de avaliação

1. **Busca automática por CEP** — requisição `GET` para serviço mockado (`json-server`); preenchimento automático de endereço, bairro, cidade e estado.
2. **Lista de profissões** — requisição `GET` para serviço mockado; popular um `select` com pelo menos 5 opções.
3. **Resumo e exportação** — tela de resumo com todos os dados e exportação para PDF.

### Outros requisitos

- Máscaras e validações em Data de nascimento, Telefone, CPF e Salário.
- Aplicação responsiva.

### Diferenciais

- Cobertura de testes unitários mínima de 80%.
- Biblioteca de UI (Tailwind CSS).
- Gerenciamento de estado.

---

## Como o desafio foi cumprido

### 1. Formulário em 3 etapas

Implementado com um **wizard multi-step** em `App.tsx`, controlado pelo `FormContext` que determina qual etapa está ativa (`currentStep`). O componente `Layout` exibe um **stepper visual** responsivo com indicadores de progresso e rótulos para cada etapa.

Cada etapa é um componente dedicado:

- `Step1.tsx` — dados pessoais
- `Step2.tsx` — informações residenciais
- `Step3.tsx` — informações profissionais
- `Summary.tsx` — tela de resumo e exportação

### 2. Busca automática por CEP

| Requisito | Implementação |
|-----------|---------------|
| `GET` mockado | `axios.get('http://localhost:3001/ceps/{cep}')` → `json-server` na porta 3001 |
| Fallback | Caso o `json-server` esteja indisponível, a busca cai automaticamente para a API pública **ViaCEP** (`https://viacep.com.br/ws/{cep}/json/`) |
| Preenchimento automático | Ao digitar 8 dígitos no campo de CEP, a função `fetchCep` é acionada via `onAccept` do `IMaskInput`; os campos de endereço, bairro, cidade e estado são populados via `react-hook-form` `setValue` |
| Feedback visual | Spinner de carregamento exibido durante a requisição; mensagem de erro exibida quando o CEP não é encontrado em nenhum dos serviços |

O mock (`db.json`) possui **3 CEPs** cadastrados e serve como fonte primária. CEPs não cadastrados localmente são resolvidos pelo ViaCEP.

### 3. Lista de profissões

| Requisito | Implementação |
|-----------|---------------|
| `GET` mockado | `axios.get('http://localhost:3001/professions')` → `json-server` na porta 3001 |
| Select com 5+ opções | `<select>` populado com **7 profissões** retornadas pelo servidor mock |
| Carregamento | Disparado no `useEffect` de `Step3` ao montar o componente |
| Fallback | Lista de profissões padrão exibida caso o servidor mock esteja indisponível |

### 4. Resumo e exportação PDF

- `Summary.tsx` exibe todos os 14 campos organizados em 3 seções
- Botão **Exportar PDF** gera o arquivo `resumo-cadastro.pdf` via **jsPDF** (renderização nativa, sem captura de tela)
- Layout do PDF em 2 colunas com cabeçalho colorido, seções destacadas e rodapé
- Indicador de carregamento no botão durante a geração do arquivo

### 5. Máscaras e validações

Biblioteca **react-imask** para campos de texto e **react-number-format** para salário. Validação de schema com **Zod** + **React Hook Form**:

| Campo | Máscara | Validação |
|-------|---------|-----------|
| Data de Nascimento | `DD/MM/AAAA` | Formato completo obrigatório |
| CPF | `000.000.000-00` | 14 caracteres com máscara |
| Telefone | `(00) 00000-0000` | 15 caracteres com máscara |
| Salário | Formato BRL `R$ 0.000,00` | Valor numérico positivo |
| CEP | `00000-000` | 9 caracteres com máscara |

### 6. Persistência entre etapas

O **`FormContext`** (React Context API) mantém o estado global do formulário em `formData`. Ao navegar entre etapas, os dados preenchidos são preservados via `defaultValues` no `useForm` de cada componente. `updateFormData` faz merge parcial do estado ao avançar.

### 7. Responsividade

Layout adaptável com Tailwind CSS:

- Cards centralizados com `max-w-2xl`
- Stepper com ícones e rótulos que se adaptam a telas pequenas
- Grids de 2 colunas que empilham em telas menores (`grid-cols-1 sm:grid-cols-2`)
- Botões e inputs com tamanhos e espaçamentos responsivos

### 8. Diferenciais entregues

| Diferencial | Solução |
|-------------|---------|
| **Testes ≥ 80%** | 41 testes unitários em 6 suítes; cobertura de **90% (statements) / 92% (lines)** (`npm run coverage`) |
| **UI Library** | **Tailwind CSS v4** com design system indigo + glassmorphism |
| **Estado global** | **React Context API** (`FormContext`) com tipagem TypeScript completa |
| **Fallback de CEP** | ViaCEP como serviço secundário automático quando o mock não responde (**plus do desafio**) |

---

## Stack tecnológica

- React 19 + TypeScript
- Vite 8 + `@tailwindcss/vite`
- React Hook Form 7 + Zod 4
- react-imask / react-number-format
- Axios
- jsPDF
- json-server (mock API)
- Vitest + Testing Library + coverage-v8

---

## Estrutura do projeto

```
src/
├── components/
│   ├── Layout.tsx          # Stepper visual e shell da aplicação
│   ├── Step1.tsx           # Etapa 1 — Dados Pessoais
│   ├── Step2.tsx           # Etapa 2 — Informações Residenciais (+ busca CEP)
│   ├── Step3.tsx           # Etapa 3 — Informações Profissionais (+ fetch profissões)
│   ├── Summary.tsx         # Resumo + exportação PDF
│   └── __tests__/          # Suítes de testes unitários
├── context/
│   └── FormContext.tsx     # Estado global do formulário
├── index.css               # Tailwind CSS v4
└── main.tsx                # Entry point React
db.json                     # Mock de CEPs e profissões (json-server)
```

---

## Como executar

### Pré-requisitos

- Node.js 20+
- npm 10+

### Instalação

```bash
npm install
```

### Desenvolvimento

```bash
# Terminal 1 — Mock API (CEPs + Profissões)
npm run server

# Terminal 2 — Aplicação React
npm run dev
```

Acesse: [http://localhost:5173](http://localhost:5173)

Mock API: [http://localhost:3001](http://localhost:3001)

### Build de produção

```bash
npm run build
```

### Testes

```bash
# Testes interativos (watch)
npm test

# Testes com relatório de cobertura
npm run coverage
```

---

## Endpoints do mock (json-server)

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `GET` | `/professions` | Lista de 7 profissões |
| `GET` | `/ceps/{cep}` | Dados do CEP (sem hífen) |

---

## CEPs para teste (mock)

| CEP | Logradouro | Bairro | Cidade | UF |
|-----|------------|--------|--------|----|
| `01001-000` | Praça da Sé | Sé | São Paulo | SP |
| `20040-020` | Rua do Ouvidor | Centro | Rio de Janeiro | RJ |
| `30140-071` | Rua dos Caetés | Centro | Belo Horizonte | MG |

> CEPs não cadastrados no mock são resolvidos automaticamente pelo **ViaCEP** (fallback).

---

## Dados de exemplo para teste

| Campo | Valor válido |
|-------|--------------|
| CPF | `123.456.789-09` |
| Data de Nascimento | `01/01/1990` |
| Telefone | `(11) 99999-9999` |
| CEP (mock) | `01001-000` |
| Salário | `R$ 8.000,00` |

---

## Resultado dos testes

```
 Test Files  6 passed (6)
      Tests  41 passed (41)

 % Coverage report
 ─────────────────────────────────────────────────────
 File              │ Stmts │ Branch │ Funcs │ Lines
 ─────────────────────────────────────────────────────
 All files         │  90%  │ 82.35% │ 81.08%│  92%
  FormContext.tsx  │ 100%  │  100%  │  100% │ 100%
  Layout.tsx       │ 100%  │ 78.57% │  100% │ 100%
  Step1.tsx        │ 87.5% │  100%  │ 88.88%│ 87.5%
  Step2.tsx        │ 90.69%│   90%  │ 71.42%│ 92.85%
  Step3.tsx        │  84%  │ 58.33% │ 66.66%│  84%
  Summary.tsx      │ 88.88%│   75%  │ 83.33%│ 95.83%
```

---

## Fluxo da aplicação

```mermaid
flowchart LR
    A[Etapa 1\nDados Pessoais] --> B[Etapa 2\nResidenciais]
    B --> C[Etapa 3\nProfissionais]
    C --> D[Resumo]
    D --> E[Exportar PDF]

    B -. GET /ceps/:cep .-> F[json-server :3001]
    B -. fallback .-> G[ViaCEP API]
    C -. GET /professions .-> F
```

1. Usuário preenche as três etapas com validação Zod em tempo real.
2. Ao digitar o CEP completo (8 dígitos), os campos de endereço são preenchidos automaticamente via `json-server`; se indisponível, o ViaCEP é acionado.
3. Na etapa profissional, as profissões são carregadas do `json-server` ao montar o componente.
4. Ao concluir, o usuário visualiza o resumo completo e pode exportar os dados em PDF.

---

## Decisões técnicas relevantes

- **React Context API** centraliza o estado do formulário, evitando perda de dados entre etapas e simplificando o resumo final — sem a complexidade de uma biblioteca de estado externa.
- **Zod + React Hook Form** proveem validação tipada com schema declarativo por etapa, cada uma com seu próprio `useForm` e `zodResolver`.
- **json-server** simula os endpoints de CEP e profissões conforme o requisito de serviço mockado, sem necessidade de backend real.
- **Fallback ViaCEP** implementa o diferencial do desafio: se o mock não responder, a aplicação consome a API pública dos Correios de forma transparente ao usuário.
- **jsPDF nativo** (sem `html2canvas`) garante exportação PDF independente do CSS/Tailwind, com layout estruturado programaticamente e sem problemas de renderização no ambiente do browser.

---

## Autor

Projeto desenvolvido como solução para o desafio técnico de cadastro multi-etapas em React + TypeScript.
