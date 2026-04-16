import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import logoUrl from "../../img/logo.png";

type Video = {
  id: string;
  titulo: string;
  descricao: string | null;
  thumbnail_url: string | null;
  youtube_url: string;
  created_at: string;
};

async function buscarTodosVideos() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!supabaseUrl || !supabaseAnonKey) {
    return [];
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey);
  const { data, error } = await supabase
    .from("videos")
    .select("id, titulo, descricao, thumbnail_url, youtube_url, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Erro ao carregar galeria de videos:", error);
    return [];
  }

  return (data ?? []) as Video[];
}

export default async function PortfolioPage() {
  const videos = await buscarTodosVideos();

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
        <h2 className="text-3xl font-bold text-purple-900 mb-2">Galeria de Vídeos</h2>
        <p className="text-purple-700 mb-8">
          Aqui estão todos os vídeos cadastrados no seu portfólio.
        </p>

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
              className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition border border-purple-100"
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
      </main>
    </div>
  );
}
