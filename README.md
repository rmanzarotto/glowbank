# Glowbank 2027

Releitura do app Glowbank, banco digital conceitual. Projeto de Rafael Manzarotto, Senior Product Designer.

**No ar:** https://rmanzarotto.github.io/glowbank/

A Home separa o dinheiro em duas metades: o que está livre até o próximo salário e o que já tem destino. O mesmo gesto de juntar as duas envia um Pix.

## O que dá para fazer

- Abrir conta, escolher entre First, Spax e Dark e entrar com a digital ou com a senha.
- Enviar Pix juntando as duas metades com o dedo, ou pelo botão de sempre.
- Testar o que acontece quando o Pix passa do valor livre, quando a chave é nova e quando o outro banco não responde.
- Contestar um Pix e acompanhar o pedido.
- Girar o cartão, bloquear, trocar o virtual, ajustar limite, parcelar a fatura vendo o custo.
- Guardar em metas, investir, pedir crédito com o CET à vista, converter moeda.
- Mudar o tema, o tamanho do texto e desligar o movimento em Menu, Aparência e leitura.

Dados, taxas, cotações e pessoas são exemplos. Nenhum dinheiro se move e nada é enviado para servidor.

## Endereços diretos

`#tela=pix`, `&tema=escuro` e `&conta=spax` abrem uma tela, um tema ou uma conta. Exemplo: https://rmanzarotto.github.io/glowbank/#tela=cartoes&conta=dark

## Arquivos

| Caminho | O que é |
|---|---|
| `telas.js` | As 42 telas, os textos e os dados de exemplo |
| `app.js` | Navegação, gestos, cartão em 3D, folhas, teclado e voltar do aparelho |
| `app.css` | Cores por tema e por conta, tipografia, movimento |
| `icones.js` | Ícones Phosphor em traço Bold, licença MIT |
| `qa.js` | Conferência automática: no console, `await QA()` e `await MACACO()` |

Sem dependências e sem build. HTML, CSS e JavaScript.

## Conferências

- Contraste de 4,5:1 no texto e 3:1 no texto grande, alvo de toque de 44, texto cortado, botão sem nome e tela sem saída, em 360, 390 e 430 de largura, nos dois temas.
- Altura de 390x664, 360x616, 320x568 e celular deitado; texto a 125%.
- 268 toques automáticos, um em cada botão, sem erro de execução.
- 342 toques de verdade em botões e folhas a cada rodada, em celular e computador: nenhum coberto, nenhum perdido.
- 758 gestos de segurar e puxar por rodada, em todas as telas, no início, no meio e no fim da lista: menu, cabeçalho e rodapé não saem do lugar.
- Teclado aberto em cada campo, com e sem redução de movimento; voltar do aparelho em cada profundidade; recarregar no meio de um fluxo.
- Cinco pessoas sintéticas, do cadastro à contestação de um Pix, em vários tamanhos de tela.

Não houve teste com pessoas nem com leitor de tela em aparelho.

## Créditos

Tipografia Special Gothic (Google Fonts, licença OFL). Ícones Phosphor (MIT). As peças de vidro foram feitas com geração de imagem. As fotos são da campanha original do projeto.
