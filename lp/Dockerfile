FROM nginx:1.27-alpine
# nginx:alpine aplica envsubst em /etc/nginx/templates/*.template na inicialização
ENV API_UPSTREAM=http://api:8000
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY index.html privacidade.html termos.html styles.css app.js favicon.svg robots.txt sitemap.xml /usr/share/nginx/html/
EXPOSE 80
