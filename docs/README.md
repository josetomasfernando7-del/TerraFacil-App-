# Angola Imóveis - Plataforma de Anúncios Imobiliários

## Visão Geral

Plataforma web para compra e venda de imóveis em Angola, incluindo terrenos, fazendas e casas. O sistema permite que usuários publiquem anúncios gratuitamente e promovam para destaque premium mediante pagamento.

## Funcionalidades Principais

### Para Usuários
- ✅ Cadastro e login com email/senha
- ✅ Publicar anúncios de imóveis (terrenos, fazendas, casas)
- ✅ Gerenciar próprios anúncios ("Meus Anúncios")
- ✅ Promover anúncios para premium (destaque visual)
- ✅ Visualizar contatos de vendedores (apenas logado)
- ✅ Buscar e filtrar anúncios por província/tipo

### Para Administradores
- ✅ Painel administrativo em `/admin`
- ✅ Aprovar/rejeitar solicitações de pagamento premium
- ✅ Visualizar comprovantes de pagamento

## Modelo de Monetização

- **Anúncios Gratuitos**: Qualquer usuário pode publicar
- **Anúncios Premium**: 1.000 AOA (Kwanza Angolano)
  - Destaque visual na listagem
  - Validade de 30 dias

### Métodos de Pagamento Aceitos
1. **Multicaixa Express**: 947 534 597
2. **Transferência Bancária**: 
   - IBAN: AO06 0000 5361 4330 3016 9
   - Titular: José Tomas Fernando Capolo Lino

## Stack Tecnológico

| Camada | Tecnologia |
|--------|------------|
| Frontend | React 18 + TypeScript |
| Estilização | Tailwind CSS + shadcn/ui |
| Roteamento | React Router v6 |
| Backend | Lovable Cloud (Supabase) |
| Banco de Dados | PostgreSQL |
| Autenticação | Supabase Auth |
| Armazenamento | Supabase Storage |
| Pagamentos | Manual (Stripe configurado para futuro) |

## Links Importantes

- [Guia de Administração](./ADMIN_GUIDE.md)
- [Arquitetura Técnica](./ARCHITECTURE.md)
- [Configuração de Desenvolvimento](./DEVELOPMENT.md)
