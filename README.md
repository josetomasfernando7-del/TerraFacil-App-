# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/a8c83a46-a460-4950-b22f-ee312378ee42

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/a8c83a46-a460-4950-b22f-ee312378ee42) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.
// ======================================
// Imobi Angola – Correções de Segurança
// Arquivo Único: SQL + Frontend
// ======================================

// 1️⃣ SUPABASE – Roles, Função e RLS
// ======================================

const supabaseSQL = `
-- Cria tipo ENUM de papéis
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

-- Cria tabela user_roles
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    UNIQUE (user_id, role)
);

-- Habilita RLS na tabela
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Cria função para checar papéis
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Atualiza políticas RLS críticas
ALTER POLICY "Admin can view all payment requests" 
  ON payment_requests USING (public.has_role(auth.uid(), 'admin'));

ALTER POLICY "Admin can update payment requests" 
  ON payment_requests USING (public.has_role(auth.uid(), 'admin'));

ALTER POLICY "Admin can update listings premium status" 
  ON listings USING (public.has_role(auth.uid(), 'admin'));

-- Atribui admin ao usuário
-- Substitua 'USER_ID_ADMIN' pelo UUID real do seu usuário admin
INSERT INTO public.user_roles (user_id, role)
VALUES ('USER_ID_ADMIN', 'admin');
`;

// ======================================
// 2️⃣ FRONTEND – Validação e Formulário
// ======================================

import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';

// Configura Supabase
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Validação de formulário com Zod
const listingSchema = z.object({
  title: z.string().min(3, "Título muito curto"),
  price: z.number().positive("Preço deve ser positivo"),
  description: z.string().optional(),
  location: z.string().min(3, "Informe a localização"),
});

function validateListing(formData: any) {
  const result = listingSchema.safeParse(formData);
  if (!result.success) {
    console.log(result.error.format());
    return false;
  }
  return true;
}

// Formulário de criação de listagem
export default function CreateListing() {
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = {
      title: e.currentTarget.title.value,
      price: Number(e.currentTarget.price.value),
      description: e.currentTarget.description.value,
      location: e.currentTarget.location.value,
    };

    if (!validateListing(formData)) return;

    const { error } = await supabase.from('listings').insert([formData]);
    if (error) console.error(error);
    else alert('Anúncio criado com sucesso!');
  };

  return (
    <form onSubmit={handleSubmit}>
      <input name="title" placeholder="Título" required />
      <input name="price" type="number" placeholder="Preço" required />
      <input name="description" placeholder="Descrição" />
      <input name="location" placeholder="Localização" required />
      <button type="submit">Criar Anúncio</button>
    </form>
  );
}

// ======================================
// ✅ INSTRUÇÕES
// ======================================
// 1. Copie todo este arquivo para o seu projeto Lovable.
// 2. Abra o Supabase SQL Editor, cole a string `supabaseSQL` e clique em Run.
// 3. Substitua 'USER_ID_ADMIN' pelo UUID real do seu usuário admin.
// 4. Teste: apenas admins devem acessar funções críticas.
// 5. Teste formulários: entradas inválidas devem ser bloqueadas.
// 6. Ative Leaked Password Protection no Supabase (Authentication → Settings → Security)

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/a8c83a46-a460-4950-b22f-ee312378ee42) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
