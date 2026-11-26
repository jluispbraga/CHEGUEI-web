# lp (landing page)

Landing page institucional (pasta dentro do repositório CHEGUEI-web) (https://cheguei.agr.br). Site estático em HTML + CSS puro, sem build, sem cookies e sem analytics.

## Estrutura
- `index.html`, `privacidade.html`, `termos.html`, `styles.css`, `app.js`
- `robots.txt`, `sitemap.xml`, `favicon.svg`
- `Dockerfile` + `nginx.conf.template` (nginx:alpine)

## Formulário de lead
`POST /api/public/lead/` (nginx faz proxy para `API_UPSTREAM`, padrão `http://api:8000`).
A API (CHEGUEI-api) valida o e-mail, exige consentimento LGPD, descarta honeypot e limita a 5 envios/hora por IP.

## Executar localmente
```bash
docker build -t cheguei-lp .
docker run --rm -p 8080:80 -e API_UPSTREAM=http://host.docker.internal:8000 cheguei-lp
```
Abra http://localhost:8080. Sem Docker, rode `python -m http.server 8080` dentro da pasta (o envio do formulário só funciona atrás do nginx/API).

## Pendências de negócio
- Confirmar e-mail de contato (`contato@cheguei.agr.br` é provisório) e logo definitivo.
- Revisão jurídica de Privacidade/Termos. A LP não afirma conformidade com a Portaria MTP 671/2021.
- Compose (FEAT-101): serviço `lp` e `DOMAINS: 'cheguei.agr.br -> http://lp:80, www.cheguei.agr.br => https://cheguei.agr.br'`.

## Publicar na Vercel (gratuito)
1. Importe o repositório na Vercel e use `lp` como **Root Directory** (sem build).
2. Ajuste o `destination` em `lp/vercel.json` para o endereço real da API (o formulário envia para `/api/public/lead/`).
