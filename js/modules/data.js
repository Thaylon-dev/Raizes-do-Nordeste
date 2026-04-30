export const menuData = {
    unidades: [
        { id: 1, nome: "Unidade Centro", endereco: "Rua das Flores, 123", telefone: "(85) 99999-1111" },
        { id: 2, nome: "Unidade Shopping", endereco: "Av. Principal, 456", telefone: "(85) 99999-2222" },
        { id: 3, nome: "Unidade Beira Mar", endereco: "Orla, 789", telefone: "(85) 99999-3333" }
    ],
    cardapio: [
        { id: 1, nome: "Baião de Dois", preco: 24.90, categoria: "Pratos Principais", descricao: "Arroz, feijão verde, queijo coalho e carne de sol", imagem: "https://images.pexels.com/photos/34590138/pexels-photo-34590138.jpeg?auto=compress&cs=tinysrgb&w=1200", promo: false },
        { id: 2, nome: "Carne de Sol com Macaxeira", preco: 32.90, categoria: "Pratos Principais", descricao: "Carne de sol acebolada com macaxeira frita", imagem: "https://images.pexels.com/photos/37017289/pexels-photo-37017289.jpeg?auto=compress&cs=tinysrgb&w=1200", promo: false },
        { id: 3, nome: "Caldo de Mocotó", preco: 12.90, categoria: "Caldos", descricao: "Caldo tradicional nordestino", imagem: "https://images.pexels.com/photos/14695161/pexels-photo-14695161.jpeg?auto=compress&cs=tinysrgb&w=1200", promo: true, precoPromo: 9.90 },
        { id: 4, nome: "Suco de Caju", preco: 6.90, categoria: "Bebidas", descricao: "Suco natural de caju", imagem: "https://images.pexels.com/photos/4134388/pexels-photo-4134388.jpeg?auto=compress&cs=tinysrgb&w=1200", promo: false },
        { id: 5, nome: "Pastel de Carne do Sol", preco: 8.90, categoria: "Petiscos", descricao: "Pastel crocante com recheio de carne de sol", imagem: "https://images.pexels.com/photos/36057933/pexels-photo-36057933.jpeg?auto=compress&cs=tinysrgb&w=1200", promo: false },
        { id: 6, nome: "Cocada Nordestina", preco: 5.90, categoria: "Sobremesas", descricao: "Cocada branca tradicional", imagem: "https://images.pexels.com/photos/37096372/pexels-photo-37096372.jpeg?auto=compress&cs=tinysrgb&w=1200", promo: false },
        { id: 7, nome: "Combo Família", preco: 89.90, categoria: "Combos", descricao: "Serve 4 pessoas: Baião, Carne de Sol, Caldo e Sobremesas", imagem: "https://images.pexels.com/photos/34130779/pexels-photo-34130779.jpeg?auto=compress&cs=tinysrgb&w=1200", promo: true, precoPromo: 69.90 }
    ]
};

export const rewardsData = [
    { id: 1, nome: "Desconto de R$10", pontos: 100, descricao: "Ganhe R$10 de desconto na próxima compra", tipo: "desconto", valor: 10 },
    { id: 2, nome: "Suco Grátis", pontos: 50, descricao: "Um suco de caju grátis", tipo: "produto", produtoId: 4 },
    { id: 3, nome: "Pastel Grátis", pontos: 80, descricao: "Um pastel de carne do sol grátis", tipo: "produto", produtoId: 5 },
    { id: 4, nome: "Cocada Grátis", pontos: 40, descricao: "Uma cocada nordestina grátis", tipo: "produto", produtoId: 6 }
];

export const promotionsData = [
    { id: 1, titulo: "🔥 Caldo de Mocotó Promocional", descricao: "De R$12,90 por apenas R$9,90!", validade: "Até 30/04/2026", imagem: "promo-caldo.jpg" },
    { id: 2, titulo: "🍽️ Combo Família", descricao: "Economize R$20 no combo completo!", validade: "Até 15/05/2026", imagem: "promo-combo.jpg" },
    { id: 3, titulo: "⭐ Pontos Dobrados", descricao: "Toda quarta-feira você ganha o dobro de pontos!", validade: "Todas quartas", imagem: "promo-pontos.jpg" }
];
