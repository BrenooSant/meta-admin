import { createClient } from "@supabase/supabase-js"
import { senhaProvisoria } from "../_shared/senha.ts"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
}

function responder(corpo: unknown, status = 200) {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  })
}

// Gera uma senha provisória para um cliente do app. Só administradores.
// No primeiro acesso com ela, o app pede para o cliente criar a própria.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders })

  try {
    const authHeader = req.headers.get("Authorization")
    if (!authHeader) return responder({ error: "Não autorizado." }, 401)

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    )

    const { data: { user } } = await supabaseAdmin.auth.getUser(authHeader.replace("Bearer ", ""))
    if (!user) return responder({ error: "Token inválido." }, 401)

    const { data: admin } = await supabaseAdmin
      .from("admins").select("id").eq("id", user.id).maybeSingle()
    if (!admin) return responder({ error: "Acesso negado." }, 403)

    const { user_id } = await req.json()
    if (!user_id) return responder({ error: "Cliente não informado." }, 400)

    // Uma conta de administrador nunca tem a senha trocada por aqui
    const { data: alvoAdmin } = await supabaseAdmin
      .from("admins").select("id").eq("id", user_id).maybeSingle()
    if (alvoAdmin) return responder({ error: "Essa conta é de administrador." }, 403)

    const { data: cliente } = await supabaseAdmin
      .from("users").select("id, phone").eq("id", user_id).maybeSingle()
    const digitos = (cliente?.phone ?? "").replace(/\D/g, "")
    if (!cliente || !/^\d{10,11}$/.test(digitos)) {
      return responder({ error: "Cliente sem telefone válido." }, 404)
    }

    const senha = senhaProvisoria()
    const { error } = await supabaseAdmin.auth.admin.updateUserById(cliente.id, {
      password: senha,
      // Quem foi cadastrado pelo painel não tinha o e-mail interno que o app
      // usa no login. Com ele, a pessoa passa a conseguir entrar.
      email: `${digitos}@quadra.app`,
      email_confirm: true,
      user_metadata: { senha_propria: false },
    })
    if (error) {
      console.error("reset-user-password:", error.message)
      return responder({ error: "Não deu para gerar a senha." }, 500)
    }

    return responder({ senha })
  } catch (err) {
    console.error("reset-user-password:", err)
    return responder({ error: "Erro inesperado." }, 500)
  }
})
