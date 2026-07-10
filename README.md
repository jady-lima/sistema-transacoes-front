# Frontend Vue.js com Docker

Aplicação frontend desenvolvida com Vue 3, TypeScript e Vite.

Este documento apresenta os passos necessários para executar o projeto pela primeira vez utilizando Docker, sem precisar instalar Node.js ou npm diretamente na máquina.

## Pré-requisitos

Antes de iniciar, instale:

* Git
* Docker Desktop

Para verificar se o Docker está funcionando, execute:

```bash
docker --version
```

## Clonando o projeto

Clone o repositório:

```bash
git clone https://github.com/jady-lima/sistema-transacoes-front.git
```

Entre na pasta do projeto:

```bash
cd sistema-transacoes-front
```

## Executando o projeto pela primeira vez

Com o Docker Desktop aberto, execute na raiz do projeto:

```bash
docker compose up --build
```

Após a aplicação ser iniciada, acesse:

```text
http://localhost:5173
```

## Executando em segundo plano

Para iniciar a aplicação sem manter o terminal ocupado, execute:

```bash
docker compose up --build -d
```

Depois, acesse:

```text
http://localhost:5173
```

## Parando a aplicação

Para parar e remover os containers:

```bash
docker compose down
```

## Iniciando novamente

Depois que a imagem já tiver sido criada, a aplicação pode ser iniciada com:

```bash
docker compose up
```

Ou em segundo plano:

```bash
docker compose up -d
```
