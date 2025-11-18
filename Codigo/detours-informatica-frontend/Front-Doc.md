# README do Repositório Front-End - Detours Informática

Este repositório contém o código-fonte e a documentação **exclusivamente para o front-end** do sistema de gestão da Detours Informática. A aplicação é desenvolvida utilizando HTML, CSS e JavaScript puros (vanilla).

As diretrizes para o back-end e para o projeto como um todo podem ser encontradas em seus respectivos repositórios.

## Filosofia da Arquitetura

Para garantir que a base de código deste front-end seja limpa, organizada e fácil de manter, seguimos três princípios fundamentais:

  * **Separação de Conceitos (SoC):** Cada tipo de arquivo (estrutura, estilo, lógica, assets) tem seu lugar bem definido. A lógica de uma página é separada da lógica de comunicação com a API, que por sua vez é separada da lógica de um componente reutilizável.

  * **Modularidade:** Evitamos arquivos gigantes e monolíticos. Tanto o CSS quanto o JavaScript são escritos em pequenos módulos que são importados uns pelos outros. Isso é possível graças ao `@import` do CSS e, principalmente, aos **Módulos Nativos do JavaScript (ESM)**.

  * **Clareza e Legibilidade:** O código é escrito para ser lido por humanos. A estrutura de pastas e a nomenclatura de arquivos devem ser intuitivas, permitindo que qualquer membro da equipe encontre o que precisa rapidamente.

## Estrutura de Pastas do Front-End

A organização dos arquivos segue o padrão abaixo. Entender o propósito de cada pasta é essencial para manter a consistência do projeto.

```text
/
├── index.html
├── /pages/
│   ├── login.html
│   └── painel-clientes.html
│
├── /src/
│   ├── /assets/
│   │   └── /images/
│   ├── /css/
│   │   ├── main.css
│   │   ├── /base/
│   │   ├── /components/
│   │   └── /layout/
│   └── /js/
│       ├── main.js
│       ├── /pages/
│       ├── /components/
│       ├── /services/
│       └── /utils/
│
└── README.md
```

### Detalhamento

#### `/` (Raiz do Projeto)

  * `index.html`: O ponto de entrada principal da aplicação (geralmente a tela de login).
  * `/pages/`: Contém todos os outros arquivos HTML que representam as diferentes telas do sistema (`painel-clientes.html`, `cadastro.html`, etc.).

#### `/src`

A pasta `src` (source) contém todo o nosso código-fonte.

  * `/assets/`: Armazena todos os arquivos estáticos, como imagens (`.svg`, `.png`), fontes e outros mídias.

  * `/css/`: Contém nosso código de estilização de forma modular.

      * `main.css`: Arquivo principal que importa todos os outros parciais. **É o único arquivo CSS linkado nos HTMLs.**
      * `/base/`: Estilos globais, reset de CSS, variáveis de cores e tipografia.
      * `/components/`: Estilos para componentes de UI reutilizáveis (botões, modais, tabelas, etc.). Cada componente tem seu próprio arquivo (ex: `_button.css`).
      * `/layout/`: Estilos para as grandes estruturas do site (cabeçalho, menu lateral, rodapé).

  * `/js/`: Contém nosso código JavaScript, também de forma modular.

      * `main.js`: Ponto de entrada do JavaScript. **É o único script linkado nos HTMLs**, usando `<script type="module">`. Ele é responsável por orquestrar a chamada dos scripts de cada página.
      * `/pages/`: A lógica específica de cada página. `login.js` cuida do formulário de login; `painel-clientes.js` cuida da busca e exibição dos clientes na tabela.
      * `/components/`: A lógica de componentes de UI complexos e reutilizáveis (ex: uma classe `Modal` que controla a abertura e fechamento de qualquer modal).
      * `/services/`: **Pasta crítica.** Isola toda a comunicação com a API (backend). Aqui ficam as funções `fetch` para login, busca de dados, etc. Ex: `authService.js`, `clientService.js`.
      * `/utils/`: Funções auxiliares genéricas que podem ser usadas em qualquer parte do projeto (ex: `validators.js` para validar CPF e email).
