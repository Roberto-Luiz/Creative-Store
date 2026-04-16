import { createClient } from "@supabase/supabase-js";
import Link from "next/link";
import logoUrl from "../img/logo.png";
import circuloUrl from "../img/circulo.png"; // <-- ADICIONE ESTA LINHA AQUI

type Video = {
  id: string;
  titulo: string;
  descricao: string | null;
  thumbnail_url: string | null;
  youtube_url: string;
  created_at?: string;
  destaque?: boolean;
};

type Produto = {
  id: string;
  titulo: string;
  descricao: string | null;
  link_ml: string;
  imagem_url: string | null;
};


async function buscarVideosPortfolio() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!supabaseUrl || !supabaseAnonKey) {
    return [];
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey);
  const { data: ultimos, error: erroUltimos } = await supabase
    .from("videos")
    .select("id, titulo, descricao, thumbnail_url, youtube_url, created_at, destaque")
    .order("created_at", { ascending: false })
    .limit(3);

  if (erroUltimos) {
    console.error("Erro ao carregar ultimos videos na home:", erroUltimos);
    return [];
  }

  const { data: destacados, error: erroDestacados } = await supabase
    .from("videos")
    .select("id, titulo, descricao, thumbnail_url, youtube_url, created_at, destaque")
    .eq("destaque", true)
    .order("created_at", { ascending: false });

  if (erroDestacados) {
    console.error("Erro ao carregar videos destacados na home:", erroDestacados);
    return (ultimos ?? []) as Video[];
  }

  const mapa = new Map<string, Video>();
  for (const video of (destacados ?? []) as Video[]) {
    mapa.set(video.id, video);
  }
  for (const video of (ultimos ?? []) as Video[]) {
    mapa.set(video.id, video);
  }

  return Array.from(mapa.values());
}

async function buscarProdutosPortfolio() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!supabaseUrl || !supabaseAnonKey) {
    return [];
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey);
  const { data, error } = await supabase
    .from("produtos")
    .select("id, titulo, descricao, link_ml, imagem_url")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Erro ao carregar produtos na home:", error);
    return [];
  }

  return (data ?? []) as Produto[];
}

export default async function Home() {
  const videos = await buscarVideosPortfolio();
  const produtos = await buscarProdutosPortfolio();
  return (
    <div className="min-h-screen bg-purple-50 font-sans text-gray-800">

      {/* BARRA DE NAVEGAÇÃO (CABEÇALHO) */}
      <header className="bg-white shadow-sm sticky top-0 z-50 h-20">
        <div className="max-w-6xl mx-auto px-4 h-full flex justify-end items-center relative">
          <Link href="/" className="absolute top-2 left-4 md:left-0 z-50 hover:opacity-80 transition">
            <img src={logoUrl.src} alt="Dociebelle Creative Studio" className="w-48 md:w-72 h-auto object-contain drop-shadow-md" />
          </Link>
          <div className="flex items-center gap-6">
            <nav className="hidden md:flex gap-6 font-medium text-purple-900">
              <a href="#portfolio" className="hover:text-purple-600 transition">Portfólio</a>
              <a href="#catalogo" className="hover:text-purple-600 transition">Catálogo</a>
            </nav>
            <a
              href="mailto:dociebelle@outlook.com?subject=Contato através do Site Dociebelle Creative Studio"
              className="bg-purple-600 text-white px-5 py-2 rounded-full font-semibold hover:bg-purple-700 transition shadow-md inline-block text-center"
            >
              Contato
            </a>
          </div>
        </div>
      </header>

      {/* SEÇÃO PRINCIPAL (HERO) */}
      <section className="max-w-6xl mx-auto px-4 py-16 flex flex-col md:flex-row items-center justify-between gap-10">
        <div className="md:w-1/2 space-y-6 text-center md:text-left">
          <h1 className="text-4xl md:text-5xl font-extrabold text-purple-900 leading-tight">
            A criatividade que <span className="text-purple-600">educa</span> e <span className="text-purple-600">encanta.</span>
          </h1>
          <p className="text-lg text-purple-800 opacity-90">
            Bem-vindo ao meu espaço! Aqui você encontra meu portfólio de vídeos profissionais e os melhores materiais pedagógicos para as suas aulas.
          </p>
          <div className="pt-4">
            <Link href="/catalogo" className="bg-purple-600 text-white px-8 py-3 rounded-full font-bold text-lg hover:bg-purple-700 transition shadow-lg inline-block">
              Ver Catálogo Completo
            </Link>
          </div>
        </div>
        <div className="md:w-1/2 flex justify-center">
          <img
            src={circuloUrl.src}
            alt="Dociebelle Creative Studio"
            className="w-48 h-48 md:w-72 md:h-72 rounded-full object-cover border-4 border-white shadow-md"
          />
        </div>
      </section>

      {/* SEÇÃO DE VÍDEOS (PORTFÓLIO) */}
      <section id="portfolio" className="bg-white py-16">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-purple-900 mb-8 text-center">Portfólio de Vídeos</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {videos.length === 0 && (
              <p className="col-span-3 text-center text-purple-600 py-8">
                Nenhum vídeo publicado ainda.
              </p>
            )}

            {videos.map((video) => (
              <a
                key={video.id}
                href={video.youtube_url}
                target="_blank"
                rel="noreferrer"
                className="bg-purple-50 rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition border border-purple-100"
              >
                <img
                  src={
                    video.thumbnail_url ||
                    "https://placehold.co/600x400/e9d5ff/6b21a8?text=Sem+Capa"
                  }
                  alt={video.titulo}
                  className="w-full h-48 object-cover"
                />
                <div className="p-5">
                  <h3 className="font-bold text-lg text-purple-900 mb-2 line-clamp-1">
                    {video.titulo}
                  </h3>
                  <p className="text-purple-700 text-sm line-clamp-2">
                    {video.descricao || "Clique para assistir no YouTube."}
                  </p>
                </div>
              </a>
            ))}
          </div>
          <div className="mt-8 flex justify-end">
            <Link href="/portfolio" className="text-purple-700 font-bold hover:text-purple-900 flex items-center gap-2 transition text-lg">
              Ver Todos →
            </Link>
          </div>
        </div>
      </section>

      {/* SEÇÃO DO CATÁLOGO DE ATIVIDADES (MERCADO LIVRE) */}
      <section id="catalogo" className="py-16 bg-purple-50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-purple-900 mb-8 text-center">Catálogo de Atividades</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {produtos.length === 0 && (
              <p className="col-span-2 text-center text-purple-600 py-8">
                Nenhum produto cadastrado ainda.
              </p>
            )}

            {produtos.map((produto) => (
              <div key={produto.id} className="bg-white rounded-2xl p-6 shadow-md hover:shadow-lg transition flex items-center gap-6 border border-purple-100">
                {produto.imagem_url ? (
                  <img src={produto.imagem_url} alt={produto.titulo} className="w-32 h-32 rounded-xl object-cover flex-shrink-0" />
                ) : (
                  <div className="w-32 h-32 bg-purple-200 rounded-xl flex-shrink-0 flex items-center justify-center text-4xl">
                    📦
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-xl text-purple-900 mb-2 line-clamp-2" title={produto.titulo}>{produto.titulo}</h3>
                  <p className="text-purple-700 mb-4 line-clamp-2" title={produto.descricao || ""}>{produto.descricao || "Sem descrição."}</p>
                  <a href={produto.link_ml} target="_blank" rel="noreferrer" className="inline-block bg-yellow-400 text-purple-900 font-bold px-4 py-2 rounded-lg hover:bg-yellow-500 transition text-sm">
                    Comprar no Mercado Livre
                  </a>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 flex justify-end">
            <Link href="/catalogo" className="text-purple-700 font-bold hover:text-purple-900 flex items-center gap-2 transition text-lg">
              Ver Todos →
            </Link>
          </div>
        </div>
      </section>

      {/* RODAPÉ */}
      <footer className="bg-purple-900 text-purple-200 py-8 text-center flex flex-col items-center justify-center">
        <p>© 2026 Dociebelle Creative Studio.</p>
        {/* Link discreto para a área admin */}
        <a href="/admin" className="mt-2 text-purple-900 hover:text-purple-400 opacity-50 transition text-sm">
          🔒 Área Admin
        </a>
      </footer>

    </div>
  );
}