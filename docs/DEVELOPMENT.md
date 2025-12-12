# Guia de Desenvolvimento

## Pré-requisitos

- Node.js 18+
- npm ou bun
- Conta Lovable (para desenvolvimento)

## Desenvolvimento Local

### 1. Clonar o Repositório

```bash
git clone <url-do-repositorio>
cd <nome-do-projeto>
```

### 2. Instalar Dependências

```bash
npm install
# ou
bun install
```

### 3. Iniciar Servidor de Desenvolvimento

```bash
npm run dev
# ou
bun dev
```

Acesse `http://localhost:5173`

## Configuração do Supabase

O projeto usa Lovable Cloud, que já inclui:
- Banco de dados PostgreSQL
- Autenticação
- Storage
- Edge Functions

### Migrações

As migrações estão em `supabase/migrations/` e são aplicadas automaticamente.

## Estrutura de Componentes

### Páginas Principais

- `Index.tsx` - Página inicial com listagem
- `Listings.tsx` - Todos os anúncios
- `ListingDetail.tsx` - Detalhe de um anúncio
- `CreateListing.tsx` - Formulário de criação
- `MyListings.tsx` - Anúncios do usuário
- `Auth.tsx` - Login e cadastro
- `Admin.tsx` - Painel administrativo

### Componentes Reutilizáveis

- `Header.tsx` - Navegação principal
- `PaymentModal.tsx` - Modal de pagamento premium
- `NavLink.tsx` - Links de navegação

## Customização

### Alterar Dados de Pagamento

Edite `src/components/PaymentModal.tsx`:

```typescript
// Multicaixa Express
<p>947 534 597</p>

// Transferência Bancária
<p>AO06 0000 5361 4330 3016 9</p>
<p>José Tomas Fernando Capolo Lino</p>
```

### Alterar Preço Premium

Edite valor no PaymentModal e na tabela `payment_requests`:

```sql
ALTER TABLE payment_requests 
ALTER COLUMN amount SET DEFAULT 2000.00;
```

### Adicionar Novas Províncias

Edite os componentes de formulário que listam províncias.

### Alterar Admin

Edite `src/pages/Admin.tsx`:

```typescript
const ADMIN_EMAIL = "novo-email@admin.com";
```

## Deploy

### Via Lovable

1. Clique em "Publish" no editor
2. Clique em "Update" para publicar

### Via GitHub

1. Conecte o repositório ao GitHub
2. Configure deploy automático (Vercel, Netlify, etc.)

## Testes

### Testar Fluxo de Pagamento

1. Crie uma conta de teste
2. Publique um anúncio
3. Vá em "Meus Anúncios"
4. Clique em "Destacar"
5. Preencha dados de pagamento
6. Acesse `/admin` com conta admin
7. Aprove o pagamento

## Troubleshooting

### Erro de Autenticação
- Verifique se o usuário está logado
- Limpe localStorage e faça login novamente

### Anúncio não aparece
- Verifique console para erros
- Confirme que foi criado no banco

### Admin não funciona
- Verifique se email corresponde ao ADMIN_EMAIL
- Verifique políticas RLS no banco
