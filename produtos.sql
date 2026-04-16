-- Execute no SQL Editor do seu painel do Supabase

CREATE TABLE public.produtos (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    titulo text NOT NULL,
    descricao text,
    link_ml text NOT NULL,
    imagem_url text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE ONLY public.produtos
    ADD CONSTRAINT produtos_pkey PRIMARY KEY (id);

-- Opcionalmente adicionar row level security se necessário, 
-- mas por padrão podemos habilitar apenas para garantir
ALTER TABLE public.produtos ENABLE ROW LEVEL SECURITY;

-- Política de leitura pública (todos podem ver os produtos)
CREATE POLICY "Produtos são visíveis publicamente" ON public.produtos
    FOR SELECT
    USING (true);

-- Política de inserção/update/delete (apenas usuários logados)
CREATE POLICY "Usuários autenticados podem inserir produtos" ON public.produtos
    FOR INSERT
    WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Usuários autenticados podem atualizar produtos" ON public.produtos
    FOR UPDATE
    USING (auth.role() = 'authenticated');

CREATE POLICY "Usuários autenticados podem deletar produtos" ON public.produtos
    FOR DELETE
    USING (auth.role() = 'authenticated');
