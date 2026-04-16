"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../utils/supabase";
import logoUrl from "../../../img/logo.png";

type Video = {
  id: string;
  titulo: string;
  youtube_url: string;
  descricao: string | null;
  thumbnail_url: string | null;
  created_at: string;
  destaque?: boolean;
};

type Produto = {
  id: string;
  titulo: string;
  descricao: string | null;
  link_ml: string;
  imagem_url: string | null;
  created_at: string;
};

export default function Painel() {
  const router = useRouter();

  // Controle de Menus e Telas
  const [menuAtivo, setMenuAtivo] = useState("videos");
  const [modalAberto, setModalAberto] = useState(false);
  const [listaVideos, setListaVideos] = useState<Video[]>([]);
  const [videoEmEdicao, setVideoEmEdicao] = useState<Video | null>(null);

  const [modalProdutoAberto, setModalProdutoAberto] = useState(false);
  const [listaProdutos, setListaProdutos] = useState<Produto[]>([]);
  const [produtoEmEdicao, setProdutoEmEdicao] = useState<Produto | null>(null);

  // Campos do Formulário (Vídeos)
  const [url, setUrl] = useState("");
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [thumb, setThumb] = useState("");

  // Campos do Formulário (Produtos)
  const [linkMercadoLivre, setLinkMercadoLivre] = useState("");
  const [tituloProduto, setTituloProduto] = useState("");
  const [descricaoProduto, setDescricaoProduto] = useState("");
  const [imagemProduto, setImagemProduto] = useState("");

  const [erroSalvar, setErroSalvar] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [buscandoYoutube, setBuscandoYoutube] = useState(false);

  const buscarVideos = useCallback(async () => {
    const { data, error } = await supabase
      .from("videos")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Erro ao buscar videos:", error);
      return;
    }

    if (data) {
      setListaVideos(data as Video[]);
    }
  }, []);

  const buscarProdutos = useCallback(async () => {
    const { data, error } = await supabase
      .from("produtos")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Erro ao buscar produtos:", error);
      return;
    }

    if (data) {
      setListaProdutos(data as Produto[]);
    }
  }, []);

  // Carrega os dados assim que a página abre
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    buscarVideos();
    buscarProdutos();
  }, [buscarVideos, buscarProdutos]);

  // A MÁGICA: Puxar dados do YouTube automaticamente
  const autoPreencherYoutube = async (linkDigitado: string) => {
    setUrl(linkDigitado);
    if (!linkDigitado.includes("youtu")) return; // Só busca se tiver "youtu" no link

    setBuscandoYoutube(true);
    try {
      // Usamos uma API pública que envelopa o YouTube para evitar bloqueios do navegador
      const res = await fetch(`https://noembed.com/embed?url=${linkDigitado}`);
      const data = await res.json();

      if (data.title) {
        setTitulo(data.title);
        setThumb(data.thumbnail_url);
      }
    } catch (erro) {
      console.log("Erro ao puxar dados do YouTube", erro);
    }
    setBuscandoYoutube(false);
  };

  const salvarVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    setCarregando(true);
    setErroSalvar("");

    const { error } = await supabase.from("videos").insert([
      { titulo: titulo, youtube_url: url, descricao: descricao, thumbnail_url: thumb }
    ]);

    if (!error) {
      setModalAberto(false); // Fecha a janelinha
      buscarVideos(); // Atualiza a galeria
      // Limpa os campos
      setUrl(""); setTitulo(""); setDescricao(""); setThumb("");
    } else {
      const mensagemErro = error.message || "Erro desconhecido ao salvar o video.";
      console.error("Erro ao salvar video:", error);
      setErroSalvar(mensagemErro);
    }
    setCarregando(false);
  };

  const abrirModalNovoVideo = () => {
    setVideoEmEdicao(null);
    setErroSalvar("");
    setUrl("");
    setTitulo("");
    setDescricao("");
    setThumb("");
    setModalAberto(true);
  };

  const abrirModalEdicao = (video: Video) => {
    setVideoEmEdicao(video);
    setErroSalvar("");
    setUrl(video.youtube_url);
    setTitulo(video.titulo);
    setDescricao(video.descricao || "");
    setThumb(video.thumbnail_url || "");
    setModalAberto(true);
  };

  const salvarEdicao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoEmEdicao) return;

    setCarregando(true);
    setErroSalvar("");

    const { error } = await supabase
      .from("videos")
      .update({
        titulo: titulo,
        youtube_url: url,
        descricao: descricao,
        thumbnail_url: thumb,
      })
      .eq("id", videoEmEdicao.id);

    if (error) {
      console.error("Erro ao editar video:", error);
      setErroSalvar(error.message || "Erro ao editar o video.");
      setCarregando(false);
      return;
    }

    setModalAberto(false);
    setVideoEmEdicao(null);
    await buscarVideos();
    setCarregando(false);
  };

  const alternarDestaque = async (video: Video) => {
    const { error } = await supabase
      .from("videos")
      .update({ destaque: !video.destaque })
      .eq("id", video.id);

    if (error) {
      console.error("Erro ao alternar destaque:", error);
      alert(error.message || "Nao foi possivel atualizar a estrela.");
      return;
    }

    await buscarVideos();
  };

  const excluirVideo = async (videoId: string) => {
    const confirmou = window.confirm("Tem certeza que deseja excluir este video?");
    if (!confirmou) return;

    const { error } = await supabase.from("videos").delete().eq("id", videoId);

    if (error) {
      console.error("Erro ao excluir video:", error);
      alert(error.message || "Nao foi possivel excluir o video.");
      return;
    }

    await buscarVideos();
  };

  const abrirModalNovoProduto = () => {
    setProdutoEmEdicao(null);
    setErroSalvar("");
    setLinkMercadoLivre("");
    setTituloProduto("");
    setDescricaoProduto("");
    setImagemProduto("");
    setModalProdutoAberto(true);
  };

  const abrirModalEdicaoProduto = (produto: Produto) => {
    setProdutoEmEdicao(produto);
    setErroSalvar("");
    setLinkMercadoLivre(produto.link_ml);
    setTituloProduto(produto.titulo);
    setDescricaoProduto(produto.descricao || "");
    setImagemProduto(produto.imagem_url || "");
    setModalProdutoAberto(true);
  };

  const salvarProduto = async (e: React.FormEvent) => {
    e.preventDefault();
    setCarregando(true);
    setErroSalvar("");

    if (produtoEmEdicao) {
      const { error } = await supabase
        .from("produtos")
        .update({
          titulo: tituloProduto,
          link_ml: linkMercadoLivre,
          descricao: descricaoProduto,
          imagem_url: imagemProduto
        })
        .eq("id", produtoEmEdicao.id);

      if (error) {
        setErroSalvar(error.message || "Erro ao editar produto.");
      } else {
        setModalProdutoAberto(false);
        setProdutoEmEdicao(null);
        buscarProdutos();
      }
    } else {
      const { error } = await supabase.from("produtos").insert([
        { titulo: tituloProduto, link_ml: linkMercadoLivre, descricao: descricaoProduto, imagem_url: imagemProduto }
      ]);

      if (error) {
        setErroSalvar(error.message || "Erro ao salvar produto.");
      } else {
        setModalProdutoAberto(false);
        buscarProdutos();
      }
    }
    setCarregando(false);
  };

  const excluirProduto = async (produtoId: string) => {
    const confirmou = window.confirm("Tem certeza que deseja excluir este produto?");
    if (!confirmou) return;

    const { error } = await supabase.from("produtos").delete().eq("id", produtoId);
    if (error) {
      console.error("Erro ao excluir produto:", error);
      alert(error.message || "Não foi possível excluir o produto.");
      return;
    }
    await buscarProdutos();
  };

  const fazerLogout = async () => {
    await supabase.auth.signOut();
    router.push("/admin");
  };

  return (
    <div className="flex min-h-screen bg-purple-50 font-sans text-gray-800">

      {/* MENU LATERAL ESQUERDO */}
      <aside className="w-64 bg-white border-r border-purple-100 p-6 flex flex-col hidden md:flex">
        <div className="mb-8 flex justify-center">
          <img src={logoUrl.src} alt="Isa Creative Studio" className="w-48 h-auto object-contain" />
        </div>

        <nav className="flex-1 space-y-2">
          <button
            onClick={() => setMenuAtivo("videos")}
            className={`w-full text-left px-4 py-3 rounded-xl font-bold transition ${menuAtivo === "videos" ? "bg-purple-600 text-white shadow-md" : "text-purple-700 hover:bg-purple-100"}`}
          >
            🎬 Galeria de Vídeos
          </button>
          <button
            onClick={() => setMenuAtivo("produtos")}
            className={`w-full text-left px-4 py-3 rounded-xl font-bold transition ${menuAtivo === "produtos" ? "bg-purple-600 text-white shadow-md" : "text-purple-700 hover:bg-purple-100"}`}
          >
            📦 Catálogo (Mercado Livre)
          </button>
        </nav>

        <button onClick={fazerLogout} className="text-purple-500 hover:text-red-500 font-medium text-left px-4 py-2 mt-auto">
          Sair do Painel
        </button>
      </aside>

      {/* ÁREA PRINCIPAL DIREITA */}
      <main className="flex-1 p-8">
        {menuAtivo === "videos" && (
          <div>
            <div className="flex justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-sm border border-purple-100">
              <div>
                <h1 className="text-2xl font-bold text-purple-900">Seus Vídeos</h1>
                <p className="text-purple-600 text-sm">Gerencie o portfólio que aparece no seu site.</p>
              </div>
              <button
                onClick={abrirModalNovoVideo}
                className="bg-purple-600 text-white px-6 py-3 rounded-full font-bold hover:bg-purple-700 transition shadow-md flex items-center gap-2"
              >
                + Novo Vídeo
              </button>
            </div>

            {/* GALERIA DE VÍDEOS */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {listaVideos.length === 0 && <p className="text-purple-500 col-span-3 text-center py-10">Nenhum vídeo cadastrado ainda.</p>}

              {listaVideos.map((video) => (
                <div key={video.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-purple-100 hover:shadow-md transition">
                  <img
                    src={video.thumbnail_url || "https://placehold.co/600x400/e9d5ff/6b21a8?text=Sem+Capa"}
                    alt={video.titulo}
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-4">
                    <h3 className="font-bold text-purple-900 line-clamp-1">{video.titulo}</h3>
                    <p className="text-sm text-purple-600 mt-1 line-clamp-2">{video.descricao || "Sem descrição."}</p>
                    <div className="mt-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => abrirModalEdicao(video)}
                        className="px-3 py-2 rounded-lg bg-purple-100 text-purple-800 text-sm font-semibold hover:bg-purple-200"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => alternarDestaque(video)}
                        className={`px-3 py-2 rounded-lg text-sm font-semibold ${video.destaque
                            ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                          }`}
                        title={video.destaque ? "Remover destaque" : "Destacar no portfólio"}
                      >
                        {video.destaque ? "★ Destaque" : "☆ Destacar"}
                      </button>
                      <button
                        type="button"
                        onClick={() => excluirVideo(video.id)}
                        className="ml-auto px-3 py-2 rounded-lg bg-red-100 text-red-700 text-sm font-semibold hover:bg-red-200"
                        title="Excluir vídeo"
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {menuAtivo === "produtos" && (
          <div>
            <div className="flex justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-sm border border-purple-100">
              <div>
                <h1 className="text-2xl font-bold text-purple-900">Seus Produtos (ML)</h1>
                <p className="text-purple-600 text-sm">Gerencie o que ela vende no Mercado Livre.</p>
              </div>
              <button
                onClick={abrirModalNovoProduto}
                className="bg-purple-600 text-white px-6 py-3 rounded-full font-bold hover:bg-purple-700 transition shadow-md flex items-center gap-2"
              >
                + Novo Produto
              </button>
            </div>

            {/* LISTA DE PRODUTOS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {listaProdutos.length === 0 && <p className="text-purple-500 col-span-2 text-center py-10">Nenhum produto cadastrado ainda.</p>}

              {listaProdutos.map((produto) => (
                <div key={produto.id} className="bg-white p-6 rounded-2xl border border-purple-100 flex gap-4 items-center shadow-sm hover:shadow-md transition">
                  {produto.imagem_url ? (
                    <img src={produto.imagem_url} alt={produto.titulo} className="w-24 h-24 rounded-lg object-cover flex-shrink-0" />
                  ) : (
                    <div className="w-24 h-24 bg-purple-100 rounded-lg flex-shrink-0 flex items-center justify-center text-3xl">📦</div>
                  )}
                  <div className="flex-1 w-full min-w-0">
                    <h3 className="font-bold text-purple-900 line-clamp-1" title={produto.titulo}>{produto.titulo}</h3>
                    <p className="text-sm text-purple-600 line-clamp-1 mb-2" title={produto.link_ml}>Link: {produto.link_ml}</p>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => abrirModalEdicaoProduto(produto)}
                        className="text-sm text-purple-600 font-bold hover:text-purple-800"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => excluirProduto(produto.id)}
                        className="text-sm text-red-500 font-bold hover:text-red-700"
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* JANELA (MODAL) DE ADICIONAR VÍDEO */}
      {modalAberto && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white p-8 rounded-3xl w-full max-w-lg shadow-2xl">
            <h2 className="text-2xl font-bold text-purple-900 mb-6">
              {videoEmEdicao ? "Editar Vídeo" : "Adicionar Novo Vídeo"}
            </h2>

            <form onSubmit={videoEmEdicao ? salvarEdicao : salvarVideo} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-purple-900 mb-1">1. Cole o Link do YouTube</label>
                <input
                  type="url" required value={url}
                  onChange={(e) => autoPreencherYoutube(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full px-4 py-3 border border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 bg-purple-50/50"
                />
                {buscandoYoutube && <p className="text-xs text-purple-500 mt-1 animate-pulse">Buscando informações do YouTube...</p>}
              </div>

              {/* Preview da Capa */}
              {thumb && (
                <div className="rounded-xl overflow-hidden shadow-sm border border-purple-100">
                  <img src={thumb} alt="Capa" className="w-full h-auto" />
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-purple-900 mb-1">2. Título (Puxado automaticamente)</label>
                <input
                  type="text" required value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  className="w-full px-4 py-3 border border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-purple-900 mb-1">3. Descrição (Opcional)</label>
                <textarea
                  rows={3} value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Escreva algo sobre este vídeo..."
                  className="w-full px-4 py-3 border border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                ></textarea>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setModalAberto(false);
                    setVideoEmEdicao(null);
                  }}
                  className="flex-1 px-4 py-3 text-purple-600 font-bold hover:bg-purple-50 rounded-xl transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit" disabled={carregando}
                  className="flex-1 bg-purple-600 text-white font-bold py-3 rounded-xl hover:bg-purple-700 transition shadow-md disabled:opacity-50"
                >
                  {carregando
                    ? "Salvando..."
                    : videoEmEdicao
                      ? "Salvar Alterações"
                      : "Salvar no Portfólio"}
                </button>
              </div>
              {erroSalvar && (
                <p className="text-sm text-red-600 font-medium pt-2">{erroSalvar}</p>
              )}
            </form>
          </div>
        </div>
      )}

      {/* JANELA (MODAL) DE PRODUTO */}
      {modalProdutoAberto && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white p-8 rounded-3xl w-full max-w-lg shadow-2xl">
            <h2 className="text-2xl font-bold text-purple-900 mb-6">
              {produtoEmEdicao ? "Editar Produto" : "Adicionar Novo Produto"}
            </h2>

            <form onSubmit={salvarProduto} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-purple-900 mb-1">Título do Produto</label>
                <input
                  type="text" required value={tituloProduto}
                  onChange={(e) => setTituloProduto(e.target.value)}
                  placeholder="Ex: Kit Alfabetização 50 Páginas"
                  className="w-full px-4 py-3 border border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-purple-900 mb-1">Link do Mercado Livre</label>
                <input
                  type="url" required value={linkMercadoLivre}
                  onChange={(e) => setLinkMercadoLivre(e.target.value)}
                  placeholder="https://produto.mercadolivre.com.br/MLB-..."
                  className="w-full px-4 py-3 border border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-purple-900 mb-1">URL da Imagem (Opcional)</label>
                <input
                  type="url" value={imagemProduto}
                  onChange={(e) => setImagemProduto(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-4 py-3 border border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {/* Preview da Imagem */}
              {imagemProduto && (
                <div className="rounded-xl overflow-hidden shadow-sm border border-purple-100 flex justify-center bg-purple-50 p-2">
                  <img src={imagemProduto} alt="Preview" className="h-32 object-contain" />
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-purple-900 mb-1">Breve Descrição (Opcional)</label>
                <textarea
                  rows={2} value={descricaoProduto}
                  onChange={(e) => setDescricaoProduto(e.target.value)}
                  placeholder="Escreva algo sobre este produto..."
                  className="w-full px-4 py-3 border border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                ></textarea>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setModalProdutoAberto(false);
                    setProdutoEmEdicao(null);
                  }}
                  className="flex-1 px-4 py-3 text-purple-600 font-bold hover:bg-purple-50 rounded-xl transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit" disabled={carregando}
                  className="flex-1 bg-purple-600 text-white font-bold py-3 rounded-xl hover:bg-purple-700 transition shadow-md disabled:opacity-50"
                >
                  {carregando
                    ? "Salvando..."
                    : produtoEmEdicao
                      ? "Salvar Alterações"
                      : "Salvar Produto"}
                </button>
              </div>
              {erroSalvar && (
                <p className="text-sm text-red-600 font-medium pt-2">{erroSalvar}</p>
              )}
            </form>
          </div>
        </div>
      )}

    </div>
  );
}