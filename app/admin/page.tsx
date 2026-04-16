"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../utils/supabase";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const router = useRouter();

  const fazerLogin = async (e: React.FormEvent) => {
    e.preventDefault(); // Evita que a página recarregue
    setCarregando(true);
    setErro("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });

    if (error) {
      setErro("E-mail ou senha incorretos. Tente novamente! 💜");
      setCarregando(false);
    } else {
      // Se deu certo, manda ela para o painel de controle!
      router.push("/admin/painel");
    }
  };

  return (
    <div className="min-h-screen bg-purple-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full border border-purple-100">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-purple-900 mb-2">Isa Creative Studio</h1>
          <p className="text-purple-600">Área Exclusiva da Isa 💜</p>
        </div>

        <form onSubmit={fazerLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-purple-900 mb-1">E-mail</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 border border-purple-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="isa@email.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-purple-900 mb-1">Senha</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2 border border-purple-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="••••••••"
            />
          </div>

          {/* Se der erro, mostra essa mensagem vermelha */}
          {erro && <p className="text-red-500 text-sm text-center font-medium">{erro}</p>}

          <button 
            type="submit"
            disabled={carregando}
            className="w-full bg-purple-600 text-white font-bold py-3 rounded-lg hover:bg-purple-700 transition shadow-md disabled:bg-purple-300"
          >
            {carregando ? "Entrando..." : "Entrar"}
          </button>
        </form>
        
        <div className="mt-6 text-center">
          <a href="/" className="text-sm text-purple-500 hover:text-purple-700">← Voltar para o site</a>
        </div>
      </div>
    </div>
  );
}