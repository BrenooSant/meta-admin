import { useCallback, useState } from "react";
import { supabase } from "../../lib/supabase";

export function useSenhaProvisoria() {
  const [senha, setSenha] = useState<string | null>(null);
  const [gerando, setGerando] = useState(false);
  const [erroSenha, setErroSenha] = useState<string | null>(null);

  const gerarSenha = useCallback(async (userId: string) => {
    setGerando(true);
    setErroSenha(null);

    const { data, error } = await supabase.functions.invoke<{ senha: string }>(
      "reset-user-password",
      { body: { user_id: userId } },
    );

    setGerando(false);
    if (error || !data?.senha) {
      setErroSenha("Não deu para gerar a senha. Tente novamente.");
      return;
    }
    setSenha(data.senha);
  }, []);

  const limparSenha = useCallback(() => {
    setSenha(null);
    setErroSenha(null);
  }, []);

  return { senha, gerando, erroSenha, gerarSenha, limparSenha };
}
