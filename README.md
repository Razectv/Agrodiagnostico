# AgroDiag IA — V5

## O que esta versão faz
- Frontend mobile.
- Botão de análise realmente chama o backend.
- Backend mantém a chave da API fora do navegador.
- Código `516736.04` possui uma ficha técnica inicial para teste sem gastar API.
- Outros códigos são enviados ao modelo configurado quando a API está ativa.
- Endpoint `/api/status` mostra se a chave foi configurada.

## Instalação
1. Instale Node.js 20+.
2. Abra o terminal dentro desta pasta.
3. Execute:
   `npm install`
4. Duplique `.env.example` como `.env`.
5. Abra `.env` e coloque sua chave:
   `OPENAI_API_KEY=sua_chave`
6. Opcionalmente altere `OPENAI_MODEL`.
7. Execute:
   `npm start`
8. Abra `http://localhost:3000`.

## Segurança
Nunca coloque a chave diretamente no HTML/JavaScript do navegador e nunca publique o `.env`.

## Próxima etapa
Adicionar análise real de fotos/visão e uma biblioteca de manuais/esquemas com fontes verificáveis.
