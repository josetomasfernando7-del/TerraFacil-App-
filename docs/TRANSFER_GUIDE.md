# Guia de Transferência do App

## Checklist de Transferência

### 1. ✅ Código-Fonte
- [ ] Transferir repositório GitHub (Settings → Export to GitHub)
- [ ] Garantir que o novo dono tem acesso ao repo

### 2. ✅ Backend (Lovable Cloud)
O projeto usa Lovable Cloud com:
- Banco de dados PostgreSQL
- Autenticação de usuários
- Edge Functions

**Para transferir o projeto no Lovable:**
1. Vá em Settings → Transfer Project
2. Insira o email do novo proprietário
3. Eles receberão um convite

### 3. ✅ Configurar Admin
O sistema usa controle de acesso baseado em roles (RBAC).

**Para definir um administrador:**
1. Acesse o backend do projeto
2. Execute o seguinte SQL na tabela `user_roles`:

```sql
-- Primeiro, encontre o UUID do usuário (pela tabela profiles ou auth.users)
SELECT id, email FROM profiles WHERE email = 'email-do-admin@exemplo.com';

-- Depois, insira o role de admin
INSERT INTO public.user_roles (user_id, role) 
VALUES ('uuid-do-usuario-aqui', 'admin');
```

**Roles disponíveis:**
- `admin` - Acesso total ao painel de administração
- `moderator` - Para uso futuro
- `user` - Usuário padrão

### 4. ✅ Dados de Pagamento
Atualize os dados de pagamento em `src/components/PaymentModal.tsx`:

```typescript
// Multicaixa Express - Linha ~X
<p className="font-mono">SEU_NUMERO_AQUI</p>

// Transferência Bancária - Linha ~X  
<p className="font-mono">SEU_IBAN_AQUI</p>
<p>SEU_NOME_AQUI</p>
```

**Dados atuais:**
- Multicaixa: 947 534 597
- IBAN: AO06 0000 5361 4330 3016 9
- Nome: José Tomas Fernando Capolo Lino

### 5. ✅ Storage Bucket
O bucket `payment-proofs` precisa ser criado para armazenar comprovantes:

```sql
-- Criar bucket
INSERT INTO storage.buckets (id, name, public) 
VALUES ('payment-proofs', 'payment-proofs', false);

-- Política para upload
CREATE POLICY "Users can upload payment proofs"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'payment-proofs' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Política para visualização (admin)
CREATE POLICY "Admin can view payment proofs"
ON storage.objects FOR SELECT
USING (bucket_id = 'payment-proofs');
```

### 6. ✅ Domínio Personalizado (Opcional)
Para conectar um domínio próprio:
1. Vá em Project Settings → Domains
2. Adicione seu domínio
3. Configure os registros DNS:
   - A record: `@` → `185.158.133.1`
   - A record: `www` → `185.158.133.1`

### 7. ✅ Preço Premium
O preço atual é **1.000 AOA** por 30 dias.

Para alterar:
1. Edite `src/components/PaymentModal.tsx` (exibição do preço)
2. Atualize o valor padrão no banco se necessário

## Valores Importantes

| Item | Valor Atual | Onde Alterar |
|------|-------------|--------------|
| Preço Premium | 1.000 AOA | PaymentModal.tsx |
| Duração Premium | 30 dias | Admin.tsx (linha com `setDate`) |
| Multicaixa | 947 534 597 | PaymentModal.tsx |
| IBAN | AO06...3016 9 | PaymentModal.tsx |

## Contatos/Suporte

Para suporte técnico sobre a plataforma Lovable:
- Documentação: https://docs.lovable.dev
- Discord: https://discord.gg/lovable

## Estrutura de Custos

### Lovable
- Plano necessário para manter o app ativo
- Ver preços em: https://lovable.dev/pricing

### Domínio (opcional)
- Custo anual do registro do domínio
- Varia conforme registrador
