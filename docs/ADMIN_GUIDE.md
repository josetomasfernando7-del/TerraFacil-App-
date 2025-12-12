# Guia de Administração

## Acesso ao Painel Admin

1. Acesse `/admin` no navegador
2. Faça login com uma conta que tenha role de admin no banco de dados
3. O sistema verifica automaticamente se você tem permissão

## Configurando um Administrador

O sistema usa **controle de acesso baseado em roles (RBAC)** com verificação no banco de dados.

### Adicionar Admin via SQL

```sql
-- 1. Encontrar o UUID do usuário
SELECT id, email FROM profiles WHERE email = 'email@exemplo.com';

-- 2. Inserir o role de admin
INSERT INTO public.user_roles (user_id, role) 
VALUES ('uuid-do-usuario', 'admin');
```

### Remover Admin

```sql
DELETE FROM public.user_roles 
WHERE user_id = 'uuid-do-usuario' AND role = 'admin';
```

### Ver todos os admins

```sql
SELECT p.email, p.full_name, ur.role, ur.created_at
FROM user_roles ur
JOIN profiles p ON p.id = ur.user_id
WHERE ur.role = 'admin';
```

## Fluxo de Aprovação de Pagamentos

### 1. Usuário Solicita Premium
- Usuário clica em "Destacar" no seu anúncio
- Escolhe método de pagamento (Multicaixa ou Transferência)
- Faz o pagamento e envia comprovante
- Sistema registra solicitação como "pendente"

### 2. Admin Revisa Solicitação
No painel admin, você verá:
- Dados do usuário solicitante
- Anúncio a ser promovido
- Método de pagamento utilizado
- Número de referência (se informado)
- Botão para ver comprovante

### 3. Ações Disponíveis

#### Aprovar Pagamento
- Clique em "Aprovar"
- Confirme na caixa de diálogo
- Sistema automaticamente:
  - Marca pagamento como aprovado
  - Ativa status premium do anúncio
  - Define expiração em 30 dias

#### Rejeitar Pagamento
- Clique em "Rejeitar"
- Confirme na caixa de diálogo
- Sistema marca como rejeitado
- Anúncio permanece gratuito

## Verificação de Comprovantes

### Multicaixa Express
- Verifique se o valor é 1.000 AOA
- Confirme número de telefone destino: 947 534 597
- Verifique data/hora da transação

### Transferência Bancária
- Verifique se o valor é 1.000 AOA
- Confirme IBAN destino: AO06 0000 5361 4330 3016 9
- Verifique nome do beneficiário

## Troubleshooting

### Acesso negado ao admin
- Verifique se seu usuário tem role 'admin' na tabela `user_roles`
- Confirme que está logado com a conta correta

### Comprovante não abre
- Verifique se o bucket `payment-proofs` existe
- Verifique se há políticas de storage configuradas

### Não consigo aprovar
- Verifique conexão com internet
- Verifique logs do console para erros de RLS
