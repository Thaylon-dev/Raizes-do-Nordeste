# Raizes do Sertão


Projeto front-end Raizes do sertão para simular pedidos em um restaurante de comida nordestina.


A proposta é simples: ter a mesma experiência de compra em três canais diferentes, sem depender de backend:

- site web tradicional
- tela com cara de app
- totem de autoatendimento


Os dados ficam no `localStorage`. Não existe banco, API ou pagamento real por trás.


## Caminhos principais


- `index.html`: cardápio web, seleção de unidade e entrada principal do projeto
- `app.html`: versão mais compacta, pensada para celular
- `totem.html`: fluxo de autoatendimento com resumo lateral
- `cart.html`: carrinho
- `checkout.html`: pagamento simulado
- `tracking.html`: acompanhamento do pedido
- `orders.html`: pedidos ativos e histórico
- `profile.html`: dados do usuário, endereços e LGPD
- `loyalty.html`: pontos, níveis e recompensas
- `promotions.html`: promo codes


## Estrutura do projeto


```text
.
├── index.html
├── app.html
├── totem.html
├── cart.html
├── checkout.html
├── tracking.html
├── orders.html
├── loyalty.html
├── profile.html
├── promotions.html
├── css/
├── js/
│   ├── script.js
│   └── modules/
└── data/
```


O ponto de entrada do JavaScript é [js/script.js](./js/script.js). Ele carrega o estado salvo, inicializa os controles globais e chama a renderização certa para cada página.


A pasta [js/modules](./js/modules) concentra as partes de regra e interface:
- [data.js](./js/modules/data.js): produtos, unidades, promoções e recompensas usados hoje pela aplicação
- [state.js](./js/modules/state.js): estado compartilhado entre os módulos
- [storage.js](./js/modules/storage.js): leitura, gravação e normalização do `localStorage`
- [menu.js](./js/modules/menu.js): cardapio web, filtros, unidade e adicionar ao carrinho
- [app.js](./js/modules/app.js): experiencia do canal app
- [totem.js](./js/modules/totem.js): experiência do canal totem
- [cart.js](./js/modules/cart.js): carrinho e totais
- [checkout.js](./js/modules/checkout.js): resumo, PIX, dinheiro e fechamento do pedido
- [orders.js](./js/modules/orders.js): pedidos ativos, histórico e reordenação
- [tracking.js](./js/modules/tracking.js): status do pedido, QR simulado e avaliação
- [auth.js](./js/modules/auth.js): login simples, sessão e menu de conta
- [profile.js](./js/modules/profile.js): perfil, endereços e consentimento LGPD
- [loyalty.js](./js/modules/loyalty.js): pontos, histórico e resgate
- [theme.js](./js/modules/theme.js): alternância entre tema claro e escuro
- [ui.js](./js/modules/ui.js): toasts, modais e atualizações pequenas de interface


## CSS e tema


O CSS entra por [css/main.css](./css/main.css), que importa base, componentes, layouts, páginas e utilidades.


A identidade visual usa tons terrosos, dourados e fundos quentes para combinar com a proposta regional do restaurante. Quando mexer no visual, tente manter essa linha em vez de puxar para uma paleta fria ou genérica.


O tema escuro fica concentrado em [css/components/theme-toggle.css](./css/components/theme-toggle.css). O JavaScript aplica `data-theme="dark"` no elemento raiz e salva a escolha na chave `raízes theme`.


Alguns cuidados importantes no tema escuro:
- `--color-primary-dark` vira claro no modo escuro, porque é usado para títulos e textos em superfícies escuras.
- Para texto em cima de botões ou fundos dourados, use `--text-on-warm`.
- Cards, formulários, Badges, status, header, footer, banner LGPD e menus de conta já tem sobrescritas próprias nesse arquivo.
- Se aparecer texto claro em fundo claro, provavelmente algum componente está usando uma variável de marca como se fosse cor de leitura.


## Fluxo de pedido


O caminho principal do usuário e:


1. escolher uma unidade
2. filtrar e navegar pelo cardápio
3. adicionar itens ao carrinho
4. revisar o pedido
5. escolher PIX ou dinheiro
6. confirmar
7. acompanhar o status em `tracking.html` ou `orders.html`


Se a pessoa tentar pedir sem unidade selecionada, a aplicação mostra um aviso. Este bloqueio existe de propósito para evitar carrinho sem contexto de atendimento.


## Dados salvos no navegador


As chaves mais importantes no `localStorage` são:
- `raízes user`
- `raízes users`
- `raízes unit`
- `raízes theme`
- `lgpd_accepted`


Como tudo roda no navegador, limpar o `localStorage` zera a simulação. Também vale testar com dados antigos salvos, porque o projeto tem normalização defensiva para não quebrar quando encontra estruturas incompletas.


## Checklist de teste


Antes de considerar uma mudança pronta, passe pelo fluxo abaixo:


1. Validar a página inicial no ambiente publicado.
2. Alternar entre tema claro e escuro.
3. Conferir se textos, botões e cards continuam legíveis.
4. Tentar adicionar um item sem unidade selecionada.
5. Selecionar uma unidade e adicionar itens ao carrinho.
6. Abrir `cart.html` e revisar subtotal, desconto e total.
7. Fechar pedido em `checkout.html` usando PIX.
8. Repetir o fechamento usando dinheiro e valor de troco.
9. Abrir `tracking.html` e `orders.html`.
10. Conferir também `profile.html`, `loyalty.html`, `promotions.html`, `app.html` e `totem.html`.


## Onde mexer


Para mudar produtos, unidades, promoções ou recompensas, comece por [js/modules/data.js](./js/modules/data.js).


Para mexer em persistência ou estado salvo:
- [js/modules/storage.js](./js/modules/storage.js)
- [js/modules/state.js](./js/modules/state.js)


Para login e conta:
- [js/modules/auth.js](./js/modules/auth.js)
- [js/modules/profile.js](./js/modules/profile.js)


Para visual:
- [css/main.css](./css/main.css)
- [css/components/theme-toggle.css](./css/components/theme-toggle.css), se envolver tema claro/escuro
- arquivos em `css/components`
- arquivos em `css/layouts`
- arquivos em `css/pages`


Para canais específicos:
- web: [index.html](./index.html), [js/modules/menu.js](./js/modules/menu.js), [css/pages/home.css](./css/pages/home.css)
- app: [app.html](./app.html), [js/modules/app.js](./js/modules/app.js), [css/pages/app.css](./css/pages/app.css)
- totem: [totem.html](./totem.html), [js/modules/totem.js](./js/modules/totem.js), [css/pages/totem.css](./css/pages/totem.css)

## Limites conhecidos

- Não há backend real.
- Não há banco de dados.
- O pagamento é apenas simulado.
- O rastreamento do pedido também é simulado.
- Os dados usados pela interface estão em [js/modules/data.js](./js/modules/data.js).
- `data/menu.json` existe no projeto, mas ainda não é a fonte usada pela aplicação.


## Melhorias futuras

- Usar `data/menu.json` ou uma API real como fonte do cardápio.
- Remover `onclick` inline e centralizar eventos no JavaScript.
- Melhorar validações de formulário.
- Adicionar testes automatizados para carrinho, checkout e persistência.
- Separar melhor estilos de marca e estilos de leitura para facilitar novos temas.



