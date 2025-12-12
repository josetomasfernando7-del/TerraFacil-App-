# Arquitetura Técnica

## Estrutura de Diretórios

```
src/
├── assets/          # Imagens e recursos estáticos
├── components/      # Componentes React reutilizáveis
│   └── ui/          # Componentes shadcn/ui
├── hooks/           # React hooks customizados
├── integrations/    # Integrações (Supabase client)
├── lib/             # Utilitários
├── pages/           # Páginas da aplicação
└── main.tsx         # Entry point

supabase/
├── config.toml      # Configuração do projeto
├── functions/       # Edge Functions
│   ├── create-checkout/   # Checkout Stripe (futuro)
│   └── upgrade-listing/   # Upgrade de listing
└── migrations/      # Migrações do banco de dados
```

## Banco de Dados

### Tabelas

#### `profiles`
Dados de perfil dos usuários.
```sql
- id: uuid (PK, referência auth.users)
- email: text
- full_name: text
- phone: text
- created_at: timestamp
- updated_at: timestamp
```

#### `listings`
Anúncios de imóveis.
```sql
- id: uuid (PK)
- user_id: uuid (FK -> profiles)
- title: text
- description: text
- price: text
- type: text ('terreno', 'fazenda', 'casa')
- province: text
- municipality: text
- contact: text
- is_premium: boolean
- premium_expires_at: timestamp
- created_at: timestamp
- updated_at: timestamp
```

#### `payment_requests`
Solicitações de pagamento premium.
```sql
- id: uuid (PK)
- listing_id: uuid (FK -> listings)
- user_id: uuid
- amount: numeric (1000.00)
- payment_method: text
- reference_number: text
- proof_url: text
- status: text ('pending', 'approved', 'rejected')
- notes: text
- reviewed_by: uuid
- reviewed_at: timestamp
- created_at: timestamp
```

### Row Level Security (RLS)

Todas as tabelas têm RLS habilitado:

- **listings**: Qualquer um pode ver; usuários editam/deletam próprios
- **profiles**: Usuários veem/editam apenas próprio perfil
- **payment_requests**: Usuários criam/veem próprios; admin vê/edita todos

## Autenticação

- Supabase Auth com email/senha
- Auto-confirmação de email habilitada
- Sessão persistida no localStorage

## Storage

### Bucket: `payment-proofs`
- Privado (não público)
- Armazena comprovantes de pagamento
- Acesso via signed URLs

## Edge Functions

### `create-checkout`
Cria sessão Stripe Checkout (preparado para futuro uso).

### `upgrade-listing`
Atualiza listing para premium após verificação de pagamento Stripe.

## Fluxo de Dados

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Usuário   │────▶│   React     │────▶│  Supabase   │
│             │◀────│   App       │◀────│  Backend    │
└─────────────┘     └─────────────┘     └─────────────┘
                           │
                           ▼
                    ┌─────────────┐
                    │   Storage   │
                    │  (proofs)   │
                    └─────────────┘
```

## Rotas da Aplicação

| Rota | Página | Acesso |
|------|--------|--------|
| `/` | Home/Listagem | Público |
| `/anuncios` | Todos os anúncios | Público |
| `/anuncio/:id` | Detalhe do anúncio | Público |
| `/publicar` | Criar anúncio | Autenticado |
| `/meus-anuncios` | Meus anúncios | Autenticado |
| `/auth` | Login/Cadastro | Público |
| `/admin` | Painel admin | Admin |
| `/payment-success` | Sucesso pagamento | Autenticado |

## Variáveis de Ambiente

```env
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJ...
VITE_SUPABASE_PROJECT_ID=xxx
```

## Secrets (Edge Functions)

- `STRIPE_SECRET_KEY`: Chave secreta do Stripe
- `SUPABASE_SERVICE_ROLE_KEY`: Chave de serviço
