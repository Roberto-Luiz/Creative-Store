import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import logoUrl from "../../img/logo.png";

type Produto = {
  id: string;
  titulo: string;
  descricao: string | null;
  link_ml: string;
  imagem_url: string | null;
  created_at?: string;
};

async function buscarTodosProdutos() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!supabaseUrl || !supabaseAnonKey) {
    return [];
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey);
  const { data, error } = await supabase
    .from("produtos")
    .select("id, titulo, descricao, link_ml, imagem_url, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Erro ao carregar catálogo de produtos:", error);
    return [];
  }

  return (data ?? []) as Produto[];
}

export default async function CatalogoPage() {
  const produtos = await buscarTodosProdutos();

  return (
    <div className="min-h-screen bg-purple-50 font-sans text-gray-800">
      <header className="bg-white shadow-sm sticky top-0 z-50 h-20">
        <div className="max-w-6xl mx-auto px-4 h-full flex justify-end items-center relative">
          <Link href="/" className="absolute top-2 left-4 md:left-0 z-50 hover:opacity-80 transition">
            <img src={logoUrl.src} alt="Isa Creative Studio" className="w-48 md:w-72 h-auto object-contain drop-shadow-md" />
          </Link>
          <Link
            href="/"
            className="bg-purple-600 text-white px-5 py-2 rounded-full font-semibold hover:bg-purple-700 transition shadow-md"
          >
            Voltar para Home
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold text-purple-900 mb-2">Catálogo de Atividades</h2>
        <p className="text-purple-700 mb-8">
          Confira todos os materiais pedagógicos disponíveis no Mercado Livre.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {produtos.length === 0 && (
            <p className="col-span-3 text-center text-purple-600 py-8">
              Nenhum produto publicado ainda.
            </p>
          )}

          {produtos.map((produto) => (
            <div key={produto.id} className="bg-white rounded-2xl p-6 shadow-md hover:shadow-lg transition flex flex-col gap-4 border border-purple-100 h-full">
              {produto.imagem_url ? (
                <img src={produto.imagem_url} alt={produto.titulo} className="w-full h-48 rounded-xl object-cover" />
              ) : (
                <div className="w-full h-48 bg-purple-200 rounded-xl flex items-center justify-center text-5xl">
                  📦
                </div>
              )}
              <div className="flex-1 flex flex-col">
                <h3 className="font-bold text-xl text-purple-900 mb-2 line-clamp-2" title={produto.titulo}>{produto.titulo}</h3>
                <p className="text-purple-700 mb-4 line-clamp-3 text-sm flex-1" title={produto.descricao || ""}>{produto.descricao || "Sem descrição."}</p>
                <a href={produto.link_ml} target="_blank" rel="noreferrer" className="w-full text-center bg-yellow-400 text-purple-900 font-bold px-4 py-3 rounded-lg hover:bg-yellow-500 transition shadow-sm mt-auto block">
                  Comprar no Mercado Livre
                </a>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
