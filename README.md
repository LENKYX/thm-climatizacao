# THM Climatização — Site oficial

Site institucional da **THM Engenharia de Climatização** — ar-condicionado em Campo Grande/MS.
Página única com loja, calculadora de BTU, buscador de modelos, formulário de orçamento e páginas de serviço (laudo técnico, PMOC, ART, instalação e manutenção).

🔗 Versão publicada: https://thm-climatizacao.netlify.app/

## Estrutura

```
index.html          # home (loja, BTU, buscador, orçamento, FAQ, trabalhe conosco)
laudo-tecnico.html  # página do serviço: laudo técnico
pmoc.html           # página do serviço: PMOC
art.html            # página do serviço: ART
instalacao.html     # página do serviço: instalação
manutencao.html     # página do serviço: manutenção
styles.css          # estilos do site
sw.js               # service worker (cache offline)
manifest.json       # PWA (ícones 192/512)
supabase.js         # conexão pública com o banco de orçamentos (chave publicável)
assets/             # logo, ícones, QR do WhatsApp, áudio, adesivo PDF
tools/mirror.py     # script que espelhou o site publicado neste repositório
```

As páginas usam links com extensão `.html` (ex.: `laudo-tecnico.html`) para funcionar
tanto no Netlify quanto no GitHub Pages.

## Rodar localmente

```bash
python3 -m http.server 8000
# abrir http://localhost:8000
```

Não há build: é site estático (HTML/CSS/JS puro).

## Banco de orçamentos (Supabase)

O arquivo `supabase.js` contém apenas a **chave publicável** do projeto
`uzififnhdzfobynsbcgk` (segredo do servidor não existe no front-end).
Tabelas usadas: `empresas`, `produtos`, `configuracoes`, `pedidos_orcamento`.

## Deploy

- **Netlify**: aponte o repositório para o site (pasta raiz, sem build).
- **GitHub Pages**: Settings → Pages → deploy da branch `main`, pasta `/ (root)`.

## Contato

- WhatsApp: https://wa.me/556798197380
- E-mail: thmclimatizacao@gmail.com
- Endereço: Av. Duque de Caxias, 154 — Campo Grande/MS
