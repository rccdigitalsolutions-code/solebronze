# SOL BRONZE & BELEZA — Site Completo

Site comercial + loja virtual de moda praia + agendamentos + painel administrativo.
Desenvolvido em **HTML5, CSS3 e JavaScript puro** (sem frameworks, sem Python, sem Supabase/Firebird
e sem bancos de dados externos). Todos os dados ficam no **localStorage** do navegador e são
transferidos entre computadores pelo **sistema de backup JSON**.

---

## 1. Arquivos

| Arquivo | Função |
|---|---|
| `index.html` | Site público (vitrine, loja, agendamentos, contato) |
| `style.css` | Estilos do site |
| `script.js` | Lógica do site (banners, produtos, carrinho, pedidos, agendas) |
| `data.js` | Camada de dados compartilhada (padrões, localStorage, utilitários) |
| `admin.html` | Painel administrativo (`/admin.html`) |
| `admin.css` | Estilos do painel |
| `admin.js` | Lógica do painel (CRUD, agenda, pedidos, backup) |
| `assets/` | Imagens iniciais (SVG) — substitua pelas fotos reais no painel |
| `robots.txt`, `sitemap.xml` | Arquivos de SEO |
| `README.md` | Este arquivo |

---

## 2. Como abrir

**Opção 1 — simples:** abra `index.html` duplo clique no navegador (funciona offline).

**Opção 2 — recomendada (para publicar ou testar em mais de um dispositivo na rede):**

```bash
# qualquer servidor estático, sem instalar nada de banco de dados
npx serve .
# ou
python3 -m http.server 8080   # apenas para servir os arquivos localmente
```

Acesse `http://localhost:8080` e o painel em `http://localhost:8080/admin.html`.

> Importante: o site e o painel precisam estar no **mesmo endereço (origem)** para dividir os dados.
> Ao publicar, envie todos os arquivos para o mesmo domínio/pasta.

---

## 3. Painel administrativo

- Endereço: **`/admin.html`**
- Usuário: `ALTERAR_USUARIO`
- Senha: `ALTERAR_SENHA`

**Alterando as credenciais:** abra `data.js` e edite o bloco no topo do arquivo:

```js
var CREDENTIALS = {
  user: 'ALTERAR_USUARIO',   // troque
  pass: 'ALTERAR_SENHA'      // troque
};
```

> Essa é uma proteção **básica de interface**: as credenciais ficam no código do navegador,
> portanto não devem ser usadas para informações confidenciais.

### O que o painel faz

- **Dashboard** — indicadores gerais.
- **Banners** — criar, editar, ativar/desativar, excluir e reordenar (título, subtítulo, botões, destino, foto).
- **Imagens** — galeria de resultados (upload ou URL, legenda, categoria, ordem).
- **Produtos e categorias** — CRUD completo: preço, preço promocional, estoque, tamanhos, cores, fotos, destaque, ativo/inativo.
- **Serviços** — bronzeamento, manicure e pedicure (preço, duração, descrição, foto) + tipos de bronzeamento.
- **Agenda de bronzeamento / Agenda de manicure-pedicure** — confirmar, cancelar, concluir, **remarcar** e excluir; link direto de WhatsApp com o cliente.
- **Pedidos** — consulta, comprovante detalhado, status e envio por WhatsApp.
- **Avaliações** — depoimentos cadastrados (identificados no site como *depoimento cadastrado*, nunca como avaliação do Google).
- **Configurações** — dados da empresa, **logotipo** (upload ou URL, aplicado no cabeçalho e rodapé do site),
  **chave PIX**, WhatsApp, horários de atendimento, faixa promocional, nota do Google, SEO, títulos das seções e
  **disponibilidade das duas agendas** (dias, horários, intervalo, antecedência, bloqueios).
- **Backup e restauração** — exportar/importar `.json` completo (inclui fotos em Base64) e restaurar padrões.

---

## 4. Como levar os dados para outro computador

1. No painel: **Backup e restauração → EXPORTAR BACKUP COMPLETO** (baixa um `.json`).
2. No outro computador: **IMPORTAR BACKUP JSON** e confirme.
3. O painel valida o arquivo antes de substituir e oferece exportar uma cópia dos dados atuais.

---

## 5. Funcionalidades do site

- Faixa promocional, cabeçalho fixo com menu hambúrguer e ícone de carrinho.
- Slider de banners (gerenciado no painel).
- Seção de serviços (bronzeamento, manicure, pedicure) com preço opcional e duração.
- Loja de moda praia com filtros por categoria, tamanhos, cores, estoque, promoção,
  **carrinho**, identificação do comprador, **retirada ou delivery** (taxa a combinar),
  pagamento em **dinheiro (com troco), PIX (com chave exibida ao cliente), débito ou crédito**.
- **Comprovante de pedido** com impressão, "salvar como PDF" e envio pelo WhatsApp.
- **Duas agendas independentes** (bronzeamento e manicure/pedicure) com calendário visual,
  horários ocupados/indisponíveis e envio da solicitação para o WhatsApp da empresa.
- Galeria com visualização ampliada, avaliações (5,0 · 3 avaliações + link do Google Maps),
  seção de contato, rodapé e botão flutuante de WhatsApp.
- SEO: título, meta description, Open Graph, HTML semântico, ALT, lazy loading, `robots.txt` e `sitemap.xml`.

---

## 6. Dados oficiais já configurados

- **Sol Bronze & Beleza** — Rua General Teles, 1585 – Centro – Botucatu/SP – CEP 18602-120
- Telefone/WhatsApp: **(14) 99756-7946** → `5514997567946`
- Avaliação: **5,0** com **3 avaliações** → https://maps.app.goo.gl/MxVcUsXNZ9zFq6749
- Horários: Segunda a sexta 09h–17h30 · Sábado 09h–17h · Domingo a confirmar
- Instagram/Facebook e preços de serviços **não** foram inventados: preencha-os no painel
  quando a empresa confirmar.

---

## 7. Checklist de testes executados

1. Responsividade (computador/tablet/celular) ✔
2. Navegação e menu hambúrguer ✔
3. Login administrativo (credenciais corretas e incorretas) ✔
4. CRUD de banners ✔
5. Upload de imagens (Base64) ✔
6. Imagem por URL ✔
6b. Logotipo da empresa (upload/URL no cabeçalho e rodapé) ✔
7. Cadastro/edição de produtos e categorias ✔
8. Cadastro/edição de serviços e tipos de bronzeamento ✔
9. Agenda de bronzeamento e agenda de unhas (horários, bloqueios, remarcação) ✔
10. Carrinho (adicionar, quantidade, excluir) ✔
11. Formas de pagamento (dinheiro, PIX, débito, crédito) ✔
11b. Chave PIX exibida ao cliente, no comprovante e no WhatsApp ✔
12. Campo de troco ✔
13. Cálculo do pedido e desconto promocional ✔
14. Taxa de entrega a combinar ✔
15. Mensagem completa no WhatsApp (pedido e agendamento) ✔
16. Comprovante (impressão/PDF) ✔
17. Exportação JSON ✔
18. Importação JSON (arquivo inválido não apaga dados) ✔
19. Restauração de dados ✔
20. Persistência após atualizar a página ✔
