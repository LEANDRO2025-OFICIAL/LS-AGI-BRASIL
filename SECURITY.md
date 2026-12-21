# Segurança

Achou uma falha neste site? Escreva para lslicitacoes22@gmail.com com o endereço da página e os passos para reproduzir. Não abra issue pública com o detalhe da falha.

**O que este repositório contém.** Só as páginas de apresentação da LS AGI Brasil. Não há servidor, banco de dados, login, formulário nem chave de acesso. O código das plataformas fica em repositórios privados.

**O que o site se impõe.** Uma única política de conteúdo em todas as páginas, que parte de "nada é permitido" e libera só scripts, estilos, imagens e fontes da própria origem. Trusted Types obrigatório, sem política criada, o que barra a escrita de HTML por script nos navegadores que têm o recurso. Nenhuma chamada de rede, nenhum envio de formulário, nenhuma referência enviada aos sites de destino. A página não aparece dentro de quadro de outro site quando o JavaScript está ligado.

**Como isso é mantido.** `node --test testes/seguranca.test.mjs` confere política, recursos, bibliotecas (por SHA-256 contra o pacote publicado), dados sensíveis, links e paridade entre os idiomas. Pular ou afrouxar o teste para um pull request passar é motivo de recusa na revisão.
