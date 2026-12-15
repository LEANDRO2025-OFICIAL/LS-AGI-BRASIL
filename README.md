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

- `index.html`: página inicial, com a plataforma, os produtos e o mapa de soluções
- `produtos/`: uma página por produto
- `assets/site.css` e `assets/produtos.css`: estilos; `assets/site.js`: menu, filtro do mapa e entrada das seções
- `sitemap.xml`, `robots.txt` e `404.html`

Política de segurança de conteúdo restrita: só recursos do próprio site, sem scripts de terceiros, sem estilo embutido e sem formulário. Os caminhos são relativos, para funcionar sob `/LS-AGI-BRASIL/`.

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

O espaço já está no site, oculto até a foto chegar. Para ligar: salve a foto (retrato vertical 4:5, de preferência 480 x 600 px em WebP) como `assets/img/fundador.webp` e apague o atributo `hidden` da `<figure class="fundador-foto">` em `index.html` e `en/index.html`. Use só foto fornecida pelo próprio fundador; nada de imagem da internet ou rosto gerado por IA.
