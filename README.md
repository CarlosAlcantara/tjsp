# Estudos TJSP · Oficial de Justiça 2026

Site estático de estudos para o concurso **TJSP Oficial de Justiça** (edital 2026, VUNESP, prova em **14/03/2027**). Roda direto no **GitHub Pages**, sem servidor e sem banco de dados.

## O que tem no site

| Seção | O que faz |
|---|---|
| **Apostilas** (menu do topo) | Download das 11 apostilas em PDF, dos 11 packs de questões por matéria e do edital. |
| **Teoria** | 85 aulas curtas (uma por tema das apostilas): visão geral, pontos-chave, pegadinhas da VUNESP e **questão de fixação** com gabarito comentado. |
| **Questões** | 460 questões oficiais de 5 provas do TJSP (Oficial de Justiça 2023 e 2024; Escrevente 2021, 2024 e 2025). Você escolhe **tema e quantidade**, e pode filtrar por inéditas, todas ou só as erradas. Também há o modo **simulado** (prova completa, na ordem do caderno). |
| **Questões já feitas** | Lista de tudo o que você já resolveu, com acerto/erro, data, aproveitamento por matéria e botão para refazer as erradas. |
| **Progresso** | Barra de progresso do conteúdo estudado (aulas concluídas), por matéria, e números de questões. |
| **Cronograma** | Plano diário do início escolhido até a prova: aulas intercaladas entre as 11 matérias do Anexo VIII do edital, questões do dia, revisão aos domingos e duas semanas finais de simulados e revisão. |

As questões aparecem como **imagem recortada do caderno original** (com figuras, tabelas e textos de apoio) e as alternativas são marcadas nos botões A a E. Os gabaritos são os **definitivos** publicados no DJE; questões anuladas ficam de fora.

O progresso (aulas estudadas, questões feitas, itens do cronograma) é salvo no **localStorage do navegador**. Ele não vai para nenhum servidor. Para usar em outro aparelho, vá em **Meu progresso → Baixar backup** e importe o arquivo do outro lado.

## Como publicar no GitHub Pages

### 1. Crie o repositório
1. Entre em <https://github.com/new>.
2. Dê um nome (ex.: `estudos-tjsp-oj`), deixe **Public** (o GitHub Pages gratuito exige repositório público) e clique em **Create repository**.

### 2. Envie os arquivos

Descompacte o `.zip` antes: o GitHub não descompacta arquivos `.zip` enviados.

**Opção A: GitHub Desktop (mais fácil para muitos arquivos)**
1. Instale o [GitHub Desktop](https://desktop.github.com/) e faça login.
2. *File → Clone repository* e escolha o repositório criado.
3. Copie **todo o conteúdo** da pasta descompactada (incluindo o arquivo oculto `.nojekyll`) para a pasta do repositório clonado.
4. Escreva um resumo (ex.: "primeira versão"), clique em **Commit to main** e depois em **Push origin**.

**Opção B: pelo navegador**
O site do GitHub aceita até **100 arquivos por envio** e coloca cada envio na pasta que estiver aberta. Este projeto tem cerca de 520 arquivos (a maioria são imagens das questões), então envie em partes:
1. Na página inicial do repositório, **Add file → Upload files** e arraste: `index.html`, `README.md`, `.nojekyll` e as pastas `css`, `js`, `data`, `apostilas`, `packs` e `edital` (31 arquivos). Clique em **Commit changes**.
2. Crie a pasta das imagens: **Add file → Create new file**, digite no nome `img/q/leia-me.txt`, escreva qualquer coisa no conteúdo e clique em **Commit changes**.
3. Abra a pasta `img` no repositório e, de dentro dela, **Add file → Upload files**: arraste a pasta `t` (19 arquivos).
4. Abra a pasta `img/q` e, de dentro dela, envie uma pasta por vez: `OJ_2024_prova_v1`, `OJ_2023_prova`, `ESC_2025_prova`, `ESC_2024_prova` e `ESC_2021_prova` (no máximo 100 arquivos cada).

No fim, a imagem de uma questão deve ficar em `img/q/OJ_2023_prova/OJ_2023_prova_1.webp`. O `leia-me.txt` pode ser apagado depois.

> No Windows, o `.nojekyll` pode ficar oculto. Ele não é essencial (o site funciona sem ele), apenas evita processamento desnecessário pelo GitHub.

**Opção C: linha de comando**
```bash
cd pasta-descompactada
git init -b main
git add .
git commit -m "Site de estudos TJSP OJ 2026"
git remote add origin https://github.com/SEU-USUARIO/estudos-tjsp-oj.git
git push -u origin main
```

### 3. Ative o GitHub Pages
1. No repositório, vá em **Settings → Pages**.
2. Em **Build and deployment → Source**, escolha **Deploy from a branch**.
3. Em **Branch**, escolha `main` e a pasta `/ (root)`. Clique em **Save**.
4. Em 1 a 2 minutos o endereço aparece no topo da página: `https://SEU-USUARIO.github.io/estudos-tjsp-oj/`.

## Testar no computador antes de publicar
Abra um terminal na pasta e rode `python -m http.server 8000`; depois acesse <http://localhost:8000>. (Abrir o `index.html` com dois cliques também funciona na maioria dos navegadores.)

## Estrutura

```
index.html          página única (navegação por #/rotas)
css/style.css       visual
js/app.js           lógica: teoria, questões, histórico, progresso, cronograma
data/teoria.js      85 aulas e questões de fixação (gerado das apostilas)
data/questoes.js    índice das 460 questões, gabaritos e comentários
data/arquivos.js    lista de downloads
img/q/<prova>/      imagem de cada questão
img/t/              textos de apoio de Língua Portuguesa
apostilas/          11 apostilas em PDF
packs/              11 packs de questões em PDF
edital/             edital do concurso
```

## Observações
- Conteúdo cobre só os artigos e temas listados no Anexo VIII do edital. A lei seca completa de cada tema está nas apostilas.
- Questões de Escrevente entram como treino: a banca e o tribunal são os mesmos e várias matérias coincidem.
- Atualidades considera fatos até novembro de 2026; revise as notícias das semanas finais antes da prova.
- Material de estudo independente, sem vínculo com o TJSP ou a VUNESP.
