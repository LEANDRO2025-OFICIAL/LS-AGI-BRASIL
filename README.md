# LS AGI Brasil

Site institucional da LS AGI Brasil, startup brasileira de software para órgãos públicos e para empresas que vendem ao governo. Publicado pelo GitHub Pages em https://leandro2025-oficial.github.io/LS-AGI-BRASIL/

Este repositório contém só o site. O código dos produtos fica nos repositórios indicados abaixo.

## Produtos

| Produto | Para quem | Estágio | Página | Código |
| --- | --- | --- | --- | --- |
| LS Licitante | Empresas que vendem ao governo | Em produção, acesso por convite | [página](https://leandro2025-oficial.github.io/LS-AGI-BRASIL/produtos/ls-licitante.html) | Privado. Apresentação: [ls-busca](https://leandro2025-oficial.github.io/ls-busca/) |
| CicloGov | Órgãos públicos | Pronto para piloto | [página](https://leandro2025-oficial.github.io/LS-AGI-BRASIL/produtos/ciclogov.html), [site](https://leandro2025-oficial.github.io/fiscalize/) | [fiscalize](https://github.com/LEANDRO2025-OFICIAL/fiscalize) (o repositório mantém o nome antigo) |
| Banco de Preços LS e Cesta Pública | Setor de compras do órgão | Funciona em ambiente privado, demonstração por convite | [página](https://leandro2025-oficial.github.io/LS-AGI-BRASIL/produtos/banco-de-precos.html) | Privado |
| licitacao-14133 | Quem redige os documentos do processo | Código público, linha de comando | [página](https://leandro2025-oficial.github.io/LS-AGI-BRASIL/produtos/licitacao-14133.html), [site](https://leandro2025-oficial.github.io/licitacao-14133/) | [licitacao-14133](https://github.com/LEANDRO2025-OFICIAL/licitacao-14133) |
| JurisBusca | Advocacia e procuradorias | Em desenvolvimento, base de demonstração com 24 acórdãos fictícios | [página](https://leandro2025-oficial.github.io/LS-AGI-BRASIL/produtos/jurisbusca.html), [site](https://leandro2025-oficial.github.io/jurisbusca/) | [jurisbusca](https://github.com/LEANDRO2025-OFICIAL/jurisbusca) |

Cada página de produto diz para quem é, o que faz hoje, o que ainda não faz, o estágio e como ter acesso. O mapa completo de soluções, com o que está no ar, em construção e apenas desenhado, fica na [página inicial](https://leandro2025-oficial.github.io/LS-AGI-BRASIL/#mapa).

## Contato

lslicitacoes22@gmail.com

Pedidos de convite para o LS Licitante, pilotos do CicloGov e demonstrações do Banco de Preços LS são atendidos por esse e-mail.

## Sobre o site

Páginas estáticas, sem dependências externas e sem etapa de build.

- `index.html` e `en/index.html`: página inicial, com a cena da abertura, a trilha encadeada, as plataformas e o mapa de soluções
- `produtos/` e `en/produtos/`: uma página por produto ou solução
- `assets/site.css`: cores, topo, botões e rodapé de todas as páginas; `assets/inicio.css` e `assets/produtos.css`: o que é só da home e só das páginas de produto
- `assets/papeis.js`: cena 3D da abertura em WebGL2; `assets/corrente.js`: cadeia SHA-256 que o visitante pode tentar adulterar; `assets/mapa.js`: constelações, filtro e busca; `assets/inicio.js`: rolagem da home
- `sitemap.xml`, `robots.txt` e `404.html`

Com movimento reduzido, sem WebGL2 ou sem JavaScript, todo o conteúdo continua legível no fluxo normal da página.

## Segurança

Só recursos do próprio site, sem scripts de terceiros, código embutido, formulário, cookie ou chamada de rede. A política de conteúdo (CSP) é a mesma em todas as páginas e exige Trusted Types. Os caminhos são relativos, para funcionar sob `/LS-AGI-BRASIL/`. Regras e contato em [SECURITY.md](SECURITY.md).

A trava roda a cada pull request e também no computador, sem instalar nada (Node 22 ou mais novo):

```sh
node --test testes/seguranca.test.mjs
```

Para ver localmente:

```sh
python3 -m http.server 8000
```

## Regras de conteúdo

- Nenhum nome de cliente, órgão ou processo real. Exemplos e painéis usam dados fictícios e são marcados assim.
- Cada solução aparece com o estágio real: no ar, pronto para piloto, código público, em construção, em teste ou no mapa.
- Nenhuma promessa de resultado em licitação e nenhum percentual sem fonte.
- Artigo de lei só é citado depois de conferido no texto publicado pelo Planalto.
- Contato apenas pelo e-mail comercial.

Fontes IBM Plex Sans e Source Serif 4 sob a SIL Open Font License (ver `assets/fontes/LICENCA-FONTES.txt`).

## Foto do fundador

A foto fica em `assets/img/fundador-400.webp` e `fundador-800.webp` (2:3, sem metadados). Para trocar, gere os dois tamanhos a partir da foto enviada pelo fundador; nada de imagem da internet ou rosto gerado por IA.
