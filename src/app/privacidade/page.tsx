import Link from "next/link";

export default function PoliticaPrivacidadePage() {
  return (
    <div className="min-h-screen bg-[#F5F8FC] text-slate-800 flex flex-col justify-between font-sans">
      {/* Cabeçalho */}
      <header className="bg-gradient-to-r from-[#173E91] to-[#0879B9] text-white shadow-md border-b-2 border-[#0879B9]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <span className="inline-block bg-[#FFFFFF]/15 border border-[#FFFFFF]/20 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide">
              Prefeitura de Arapoema - TO
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-2 tracking-tight">
              Política de Privacidade
            </h1>
            <p className="text-white/90 text-sm mt-0.5">
              Portal ACS Arapoema • Secretaria Municipal de Saúde
            </p>
          </div>

          <Link
            href="/"
            className="bg-[#FFFFFF] text-[#173E91] hover:bg-slate-100 text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition shrink-0"
          >
            Voltar para a consulta
          </Link>
        </div>
      </header>

      {/* Conteúdo */}
      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1">
        <article className="bg-[#FFFFFF] rounded-2xl shadow-sm border border-slate-200/90 p-6 sm:p-8 space-y-7 text-sm sm:text-base leading-relaxed text-slate-700">
          <p className="text-xs text-slate-500">
            Última atualização: dezembro de 2026 • Elaborada em linguagem simples
            nos termos da Lei nº 13.709/2018 (LGPD)
          </p>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#173E91]">
              1. Quem é responsável pelo portal
            </h2>
            <p>
              O portal <strong>ACS Arapoema</strong> é mantido no âmbito da{" "}
              <strong>Prefeitura Municipal de Arapoema - TO</strong>, por meio da{" "}
              <strong>Secretaria Municipal de Saúde</strong>, com o objetivo de
              facilitar a localização dos Agentes Comunitários de Saúde (ACS) por
              setor e ampliar o acesso da população à orientação básica em saúde.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#173E91]">
              2. Quais dados são coletados
            </h2>
            <p>
              Para consultar um setor ou agente, o cidadão{" "}
              <strong>não precisa criar conta</strong> nem informar dados pessoais
              como CPF, endereço residencial ou prontuário de saúde. A busca
              acontece diretamente na tela do navegador.
            </p>
            <p>
              No portal são exibidos dados de contato profissional e funcional
              dos Agentes Comunitários de Saúde (como nome, setor de atuação e
              telefone/WhatsApp de atendimento), além das informações institucionais
              da Secretaria. Na área administrativa (restrita à equipe autorizada),
              são gerenciados apenas os cadastros de setores, agentes e dados
              operacionais necessários ao serviço.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#173E91]">
              3. Para que os dados são utilizados
            </h2>
            <p>
              As informações exibidas servem exclusivamente para que o morador
              identifique quem é o ACS do seu setor, copie o número com facilidade,
              faça uma ligação ou inicie uma conversa de atendimento pelo
              WhatsApp, além de consultar os canais oficiais da Secretaria
              Municipal de Saúde.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#173E91]">
              4. Compartilhamento com terceiros
            </h2>
            <p>
              Não há venda ou cessão comercial de dados de cidadãos. O portal
              utiliza infraestrutura técnica de hospedagem na{" "}
              <strong>Vercel</strong> e banco de dados em nuvem no{" "}
              <strong>Supabase</strong> para funcionamento do sistema e gestão
              administrativa.
            </p>
            <p>
              Quando o usuário clica para abrir o{" "}
              <strong>WhatsApp</strong> ou realizar uma chamada telefônica, a
              interação passa a ocorrer no aplicativo ou serviço externo escolhido
              pelo próprio usuário, sujeito às regras daquela plataforma.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#173E91]">
              5. Por quanto tempo os dados são armazenados
            </h2>
            <p>
              Os dados de setores, agentes e informações institucionais ficam
              armazenados enquanto forem necessários para manter a consulta atualizada
              e atender às finalidades administrativas e legais da Secretaria
              Municipal de Saúde, sendo atualizados, corrigidos ou removidos
              quando houver mudança de equipe, setor ou solicitação cabível.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#173E91]">
              6. Como exercer seus direitos previstos na LGPD
            </h2>
            <p>
              Nos termos da Lei Geral de Proteção de Dados (Lei nº 13.709/2018),
              o titular dos dados pode solicitar informações sobre o tratamento,
              correção de dados incompletos, inexatos ou desatualizados, bem
              como demais pedidos previstos em lei, entrando em contato com a
              Secretaria Municipal de Saúde ou com o encarregado pelo tratamento
              de dados pessoais da Prefeitura.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#173E91]">
              7. Contato com o Encarregado de Proteção de Dados (DPO)
            </h2>
            <p>
              Para dúvidas sobre privacidade, proteção de dados pessoais ou
              solicitações ligadas à LGPD no âmbito municipal, utilize os canais
              oficiais da Prefeitura e da Secretaria Municipal de Saúde de
              Arapoema - TO:
            </p>
            <div className="bg-[#F5F8FC] rounded-xl p-4 border border-slate-200/80 text-sm space-y-1">
              <p>
                
<strong>Encarregado(a) de Dados (DPO):</strong>{" "}
<em>A confirmar junto à Prefeitura Municipal de Arapoema.</em>
</p>

<p>
  <strong>E-mail institucional:</strong>{" "}
  <a
    href="mailto:pmarapoema@gmail.com"
    className="text-blue-700 hover:underline"
  >
    pmarapoema@gmail.com
  </a>
</p>

<p>
  <strong>Atendimento presencial / Telefone:</strong>{" "}
  Avenida dos Garimpeiros, Lote 1017, Centro,
  Arapoema - TO, CEP 77780-000.
  Telefone: (63) 3435-1792.
</p>
</div>
</section>
</article>
</main>

{/* Rodapé */}
<footer className="bg-[#173E91] text-white/80 text-xs py-5 mt-12 border-t-2 border-[#0879B9]">
  <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-3 text-center sm:text-left">

    <div className="flex flex-col gap-1">
      <span>
        Prefeitura Municipal de Arapoema - TO • Consulta Pública
      </span>
      <span className="text-white/60">
        Desenvolvido por{" "}
        <strong className="text-white/90 font-medium">
          Paulo André Lima Dias
        </strong>{" "}
        • 2026
      </span>
    </div>

    <Link
      href="/"
      className="text-white hover:underline font-medium"
    >
      Página Inicial
    </Link>

  </div>
</footer>
</div>
);
}
