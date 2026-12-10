"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "./supabase";

interface LinhaSupabase {
  id: number;
  logradouro: string;
  trecho?: string | null;
  setor?: string | null;
  acs_nome: string;
  registro?: string | null;
  telefone: string;
  whatsapp: string;
  foto_url?: string | null;
}

interface AgenteLogradouro {
  id: number;
  logradouro: string;
  trecho?: string | null;
  setor?: string | null;
  acs: string;
  registro: string;
  telefone: string;
  whatsapp: string;
  fotoUrl?: string | null;
}

interface AgenteNormalizado extends AgenteLogradouro {
  chaveUnica: string;
  logradouroNorm: string;
  trechoNorm: string;
  setorNorm: string;
}

const SECRETARIA_INFO = {
  secretario: "Sônia Regina",
  horario: "Segunda a sexta, 07h30 às 13h30",
  endereco: "Rua Paraná, Centro, Arapoema - TO",
  telefone: "(63) 99224-4854",
};

function normalizarTexto(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\bav\.?\s+/g, "avenida ")
    .replace(/\br\.?\s+/g, "rua ")
    .trim();
}

function obterIniciais(nome: string) {
  const partes = nome.trim().split(/\s+/);
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
}

function apenasDigitos(valor: string) {
  return valor.replace(/\D/g, "");
}

function correspondeBusca(item: AgenteNormalizado, termoNorm: string) {
  return (
    item.logradouroNorm.includes(termoNorm) ||
    item.trechoNorm.includes(termoNorm) ||
    item.setorNorm.includes(termoNorm)
  );
}

export default function Home() {
  const [registros, setRegistros] = useState<AgenteLogradouro[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroCarregamento, setErroCarregamento] = useState(false);
  const [busca, setBusca] = useState("");
  const [chaveSelecionada, setChaveSelecionada] = useState("");
  const [mostrarSugestoes, setMostrarSugestoes] = useState(false);
  const [copiadoId, setCopiadoId] = useState<number | null>(null);

  useEffect(() => {
    let ativo = true;

    async function carregarAgentes() {
      setCarregando(true);
      setErroCarregamento(false);

      const { data, error } = await supabase
        .from("agentes_logradouros")
        .select(
          "id, logradouro, trecho, setor, acs_nome, registro, telefone, whatsapp, foto_url"
        )
        .eq("ativo", true)
        .order("logradouro", { ascending: true });

      if (!ativo) return;

      if (error) {
        setErroCarregamento(true);
        setRegistros([]);
      } else if (data) {
        const mapeados: AgenteLogradouro[] = (data as LinhaSupabase[]).map(
          (linha) => ({
            id: linha.id,
            logradouro: linha.logradouro,
            trecho: linha.trecho,
            setor: linha.setor,
            acs: linha.acs_nome,
            registro: linha.registro || "Agente Comunitário de Saúde",
            telefone: linha.telefone,
            whatsapp: linha.whatsapp,
            fotoUrl: linha.foto_url,
          })
        );
        setRegistros(mapeados);
      }

      setCarregando(false);
    }

    carregarAgentes();

    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    if (copiadoId === null) return;
    const timer = setTimeout(() => setCopiadoId(null), 2000);
    return () => clearTimeout(timer);
  }, [copiadoId]);

  async function copiarTelefone(id: number, telefone: string) {
    try {
      await navigator.clipboard.writeText(telefone);
      setCopiadoId(id);
    } catch {
      const input = document.createElement("textarea");
      input.value = telefone;
      document.body.appendChild(input);
      input.select();
      const copiou = document.execCommand("copy");
      document.body.removeChild(input);
      if (copiou) {
        setCopiadoId(id);
      }
    }
  }

  function limparConsulta() {
    setBusca("");
    setChaveSelecionada("");
    setMostrarSugestoes(false);
  }

  // Normaliza todos os registros uma única vez quando os dados chegam
  const registrosNormalizados = useMemo<AgenteNormalizado[]>(() => {
    return registros.map((item) => {
      const logradouroNorm = normalizarTexto(item.logradouro);
      const trechoNorm = normalizarTexto(item.trecho || "");
      const setorNorm = normalizarTexto(item.setor || "");
      return {
        ...item,
        chaveUnica: `${logradouroNorm}|${trechoNorm}|${setorNorm}`,
        logradouroNorm,
        trechoNorm,
        setorNorm,
      };
    });
  }, [registros]);

  // Opções únicas ordenadas para o <select>
  const opcoesSelect = useMemo(() => {
    const vistos = new Set<string>();
    return registrosNormalizados
      .filter((item) => {
        if (vistos.has(item.chaveUnica)) return false;
        vistos.add(item.chaveUnica);
        return true;
      })
      .sort((a, b) => a.logradouro.localeCompare(b.logradouro, "pt-BR"));
  }, [registrosNormalizados]);

  // Sugestões deduplicadas para o campo de texto
  const sugestoes = useMemo(() => {
    const termoNorm = normalizarTexto(busca);
    if (!termoNorm) return [];

    const vistos = new Set<string>();
    const filtrados: AgenteNormalizado[] = [];

    for (const item of registrosNormalizados) {
      if (!correspondeBusca(item, termoNorm)) continue;
      if (vistos.has(item.chaveUnica)) continue;
      vistos.add(item.chaveUnica);
      filtrados.push(item);
      if (filtrados.length === 5) break;
    }

    return filtrados;
  }, [busca, registrosNormalizados]);

  const termoPesquisa = busca.trim();

  const resultados = useMemo(() => {
    if (chaveSelecionada) {
      return registrosNormalizados.filter(
        (item) => item.chaveUnica === chaveSelecionada
      );
    }

    const termoNorm = normalizarTexto(termoPesquisa);
    if (!termoNorm) return [];

    return registrosNormalizados.filter((item) =>
      correspondeBusca(item, termoNorm)
    );
  }, [chaveSelecionada, termoPesquisa, registrosNormalizados]);

  const telefoneSecretariaLimpo = apenasDigitos(SECRETARIA_INFO.telefone);
  const temTelefoneOficial =
    telefoneSecretariaLimpo.length >= 10 &&
    !/^0+$/.test(telefoneSecretariaLimpo.slice(2));
  const temEnderecoOficial = !normalizarTexto(
    SECRETARIA_INFO.endereco
  ).includes("endereco oficial");

  return (
    <div className="min-h-screen bg-[#EAF2FA] text-slate-800 flex flex-col justify-between">
      {/* Cabeçalho institucional */}
      <header className="bg-[#173E91] text-white border-b border-[#0879B9]/40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col sm:flex-row items-center gap-3.5 sm:gap-5 text-center sm:text-left">
          <div className="bg-[#FFFFFF] px-3 py-2 rounded-xl border border-white/10 shrink-0 flex items-center gap-2.5">
            <img
              src="/logo-arapoema.png"
              alt="Prefeitura de Arapoema"
              className="h-8 sm:h-10 w-auto object-contain"
            />
            <span className="h-6 sm:h-7 w-px bg-slate-200" />
            <img
              src="/logo-secretaria.png"
              alt="Secretaria Municipal de Saúde"
              className="h-8 sm:h-10 w-auto object-contain"
            />
          </div>

          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/80">
              Prefeitura Municipal de Arapoema - TO
            </p>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight leading-snug">
              ACS Arapoema
            </h1>
            <p className="text-xs sm:text-sm text-white/85">
              Portal de Consulta aos Agentes Comunitários de Saúde
            </p>
          </div>
        </div>
      </header>

      {/* Conteúdo principal */}
      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Coluna principal */}
          <div className="lg:col-span-7 space-y-5">
            <section className="bg-[#FFFFFF] rounded-2xl border border-slate-200/90 p-5 sm:p-7">
              <h2 className="text-xl sm:text-2xl font-bold text-[#173E91] tracking-tight">
                Encontre seu agente de saúde
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Informe a sua rua ou avenida para saber qual agente atende a sua
                região.
              </p>

              {carregando && (
                <p className="text-xs text-[#0879B9] mt-3">
                  Carregando ruas e avenidas...
                </p>
              )}

              {!carregando && erroCarregamento && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mt-3">
                  Não foi possível carregar a lista de ruas no momento. Tente
                  atualizar a página.
                </p>
              )}

              {/* Pesquisar rua ou avenida */}
              <div className="mt-5 space-y-3.5">
                <div className="relative">
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="pesquisar-rua"
                      className="text-sm font-semibold text-[#173E91]"
                    >
                      Pesquisar rua ou avenida
                    </label>
                    {(termoPesquisa || chaveSelecionada) && (
                      <button
                        type="button"
                        onClick={limparConsulta}
                        className="text-xs font-medium text-[#0879B9] hover:text-[#173E91] cursor-pointer"
                      >
                        Limpar
                      </button>
                    )}
                  </div>

                  <div className="relative flex items-center">
                    <svg
                      className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="11" cy="11" r="8" />
                      <path d="m21 21-4.3-4.3" />
                    </svg>

                    <input
                      id="pesquisar-rua"
                      type="text"
                      autoComplete="off"
                      placeholder="Ex.: Rua Goiás, Av. Brasil..."
                      value={busca}
                      onFocus={() => setMostrarSugestoes(true)}
                      onBlur={() => setMostrarSugestoes(false)}
                      onChange={(e) => {
                        setBusca(e.target.value);
                        setChaveSelecionada("");
                        setMostrarSugestoes(true);
                      }}
                      className="w-full rounded-xl border border-slate-300 bg-[#FFFFFF] pl-10 pr-9 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0879B9] focus:outline-none"
                    />

                    {busca && (
                      <button
                        type="button"
                        onClick={limparConsulta}
                        aria-label="Limpar busca"
                        className="absolute right-2.5 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                      >
                        ×
                      </button>
                    )}
                  </div>

                  {mostrarSugestoes && sugestoes.length > 0 && (
                    <ul className="absolute z-20 mt-1 w-full bg-[#FFFFFF] border border-slate-200 rounded-xl py-1 shadow-sm">
                      {sugestoes.map((item) => (
                        <li key={item.chaveUnica}>
                          <button
                            type="button"
                            onMouseDown={() => {
                              setChaveSelecionada(item.chaveUnica);
                              setBusca(item.logradouro);
                              setMostrarSugestoes(false);
                            }}
                            className="w-full text-left px-3.5 py-2 text-sm hover:bg-[#EAF2FA] flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <span className="font-medium text-slate-900">
                              {item.logradouro}
                              {item.trecho ? (
                                <span className="text-xs font-normal text-slate-500">
                                  {" "}
                                  • {item.trecho}
                                </span>
                              ) : item.setor ? (
                                <span className="text-xs font-normal text-slate-500">
                                  {" "}
                                  ({item.setor})
                                </span>
                              ) : null}
                            </span>
                            <span className="text-xs text-slate-500 shrink-0">
                              {item.acs}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Todas as ruas e avenidas */}
                <div>
                  <label htmlFor="todas-ruas" className="sr-only">
                    Todas as ruas e avenidas
                  </label>
                  <select
                    id="todas-ruas"
                    value={chaveSelecionada}
                    onChange={(e) => {
                      const chave = e.target.value;
                      setChaveSelecionada(chave);
                      const encontrado = opcoesSelect.find(
                        (item) => item.chaveUnica === chave
                      );
                      setBusca(encontrado ? encontrado.logradouro : "");
                      setMostrarSugestoes(false);
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#0879B9] focus:outline-none"
                  >
                    <option value="">Todas as ruas e avenidas</option>
                    {opcoesSelect.map((item) => (
                      <option key={item.chaveUnica} value={item.chaveUnica}>
                        {item.logradouro}
                        {item.trecho
                          ? ` — ${item.trecho}`
                          : item.setor
                          ? ` — ${item.setor}`
                          : ""}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Como funciona? */}
                <div className="bg-[#EAF2FA]/75 border border-slate-200/80 rounded-xl px-3.5 py-3 flex items-start gap-2.5">
                  <svg
                    className="w-4 h-4 text-[#0879B9] mt-0.5 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 16v-4" />
                    <path d="M12 8h.01" />
                  </svg>
                  <div className="text-xs sm:text-sm leading-relaxed">
                    <span className="font-semibold text-[#173E91]">
                      Como funciona?
                    </span>
                    <p className="text-slate-600 mt-0.5">
                      Informe o nome da sua rua ou avenida para localizar o agente
                      comunitário responsável.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Aviso caso ainda não haja ruas cadastradas no banco */}
            {!carregando && !erroCarregamento && registros.length === 0 && (
              <section className="bg-[#FFFFFF] rounded-2xl border border-slate-200 p-5 text-center space-y-1.5">
                <p className="text-sm font-medium text-slate-800">
                  Nenhuma rua ou avenida cadastrada no momento.
                </p>
                <p className="text-xs text-slate-500">
                  Em caso de dúvida, entre em contato com a Secretaria Municipal
                  de Saúde.
                </p>
              </section>
            )}

            {/* Resultado vazio para busca */}
            {(termoPesquisa || chaveSelecionada) &&
              registros.length > 0 &&
              resultados.length === 0 && (
                <section className="bg-[#FFFFFF] rounded-2xl border border-slate-200 p-5 text-center space-y-2.5">
                  <p className="text-sm font-medium text-slate-800">
                    Nenhuma rua ou avenida encontrada para &ldquo;
                    {termoPesquisa}&rdquo;.
                  </p>
                  <p className="text-xs text-slate-500">
                    Verifique a escrita ou entre em contato com a Secretaria
                    Municipal de Saúde.
                  </p>
                  <button
                    type="button"
                    onClick={limparConsulta}
                    className="text-xs font-semibold text-[#173E91] underline cursor-pointer"
                  >
                    Consultar outra rua ou avenida
                  </button>
                </section>
              )}

            {/* Cartões de resultado */}
            {resultados.length > 0 && (
              <section aria-live="polite" className="space-y-3">
                {resultados.map((item) => {
                  const telefoneDiscagem = apenasDigitos(item.telefone);
                  const hrefLigar = telefoneDiscagem
                    ? `tel:${telefoneDiscagem}`
                    : `tel:+${apenasDigitos(item.whatsapp)}`;

                  return (
                    <article
                      key={item.id}
                      className="bg-[#FFFFFF] rounded-2xl border border-[#0879B9]/40 p-5 sm:p-6 space-y-4 transition-opacity duration-200"
                    >
                      <div className="flex items-center gap-3.5">
                        {item.fotoUrl ? (
                          <img
                            src={item.fotoUrl}
                            alt={`Foto de ${item.acs}`}
                            className="h-12 w-12 rounded-xl object-cover border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div
                            aria-hidden="true"
                            className="h-12 w-12 rounded-xl bg-[#EAF2FA] text-[#173E91] font-bold text-sm flex items-center justify-center shrink-0"
                          >
                            {obterIniciais(item.acs)}
                          </div>
                        )}

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#173E91]">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#16A36A]" />
                              {item.logradouro}
                            </span>
                            {item.trecho && (
                              <>
                                <span className="text-xs text-slate-400">
                                  •
                                </span>
                                <span className="text-xs text-slate-500">
                                  {item.trecho}
                                </span>
                              </>
                            )}
                            {item.setor && (
                              <>
                                <span className="text-xs text-slate-400">
                                  •
                                </span>
                                <span className="text-xs text-slate-500">
                                  {item.setor}
                                </span>
                              </>
                            )}
                            <span className="text-xs text-slate-400">•</span>
                            <span className="text-xs text-slate-500">
                              {item.registro}
                            </span>
                          </div>
                          <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                            {item.acs}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-600">
                            Agente Comunitário de Saúde • {item.telefone}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <a
                          href={`https://wa.me/${apenasDigitos(
                            item.whatsapp
                          )}?text=${encodeURIComponent(
                            `Olá ${item.acs}, encontrei seu contato no portal ACS Arapoema para atendimento na ${item.logradouro}.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-[#16A36A] hover:opacity-95 text-white text-xs sm:text-sm font-medium px-3.5 py-2 rounded-lg transition"
                        >
                          WhatsApp
                        </a>

                        <a
                          href={hrefLigar}
                          className="bg-[#FFFFFF] hover:bg-[#EAF2FA]/60 text-[#173E91] border border-slate-300 text-xs sm:text-sm font-medium px-3.5 py-2 rounded-lg transition"
                        >
                          Ligar
                        </a>

                        <button
                          type="button"
                          onClick={() => copiarTelefone(item.id, item.telefone)}
                          className="bg-[#FFFFFF] hover:bg-[#EAF2FA]/60 text-slate-700 border border-slate-300 text-xs sm:text-sm font-medium px-3.5 py-2 rounded-lg transition cursor-pointer"
                        >
                          {copiadoId === item.id
                            ? "Copiado!"
                            : "Copiar número"}
                        </button>

                        <button
                          type="button"
                          onClick={limparConsulta}
                          className="w-full sm:w-auto sm:ml-auto text-left sm:text-right text-xs font-medium text-[#0879B9] hover:text-[#173E91] pt-1 sm:pt-0 sm:px-2.5 sm:py-2 cursor-pointer"
                        >
                          Consultar outra rua ou avenida
                        </button>
                      </div>
                    </article>
                  );
                })}
              </section>
            )}
          </div>

          {/* Secretaria Municipal de Saúde */}
          <aside
            id="secretaria"
            className="lg:col-span-5 bg-[#FFFFFF] rounded-2xl border border-slate-200/90 p-5 sm:p-6 space-y-3.5"
          >
            <div className="flex items-center gap-2">
              <svg
                className="w-4 h-4 text-[#0879B9] shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
                <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
                <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
              </svg>
              <h2 className="text-base sm:text-lg font-bold text-[#173E91]">
                Secretaria Municipal de Saúde
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              <div className="bg-[#EAF2FA]/65 border border-slate-200/70 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#173E91]">
                  <svg
                    className="w-3.5 h-3.5 text-[#0879B9]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  Funcionamento
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  {SECRETARIA_INFO.horario}
                </p>
              </div>

              <div className="bg-[#EAF2FA]/65 border border-slate-200/70 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#173E91]">
                  <svg
                    className="w-3.5 h-3.5 text-[#0879B9]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  Contato
                </div>
                {temTelefoneOficial ? (
                  <a
                    href={`tel:${telefoneSecretariaLimpo}`}
                    className="text-xs font-medium text-[#173E91] hover:underline block mt-1"
                  >
                    {SECRETARIA_INFO.telefone}
                  </a>
                ) : (
                  <p className="text-xs text-slate-600 mt-1">
                    {SECRETARIA_INFO.telefone}
                  </p>
                )}
              </div>

              <div className="bg-[#EAF2FA]/65 border border-slate-200/70 rounded-xl p-3 sm:col-span-2 lg:col-span-1">
                <span className="text-xs font-semibold text-[#173E91] block">
                  Gestão e Endereço
                </span>
                <p className="text-xs font-medium text-slate-800 mt-1">
                  {SECRETARIA_INFO.secretario}
                </p>
                {temEnderecoOficial ? (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      SECRETARIA_INFO.endereco
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#0879B9] hover:underline block mt-0.5"
                  >
                    {SECRETARIA_INFO.endereco}
                  </a>
                ) : (
                  <p className="text-xs text-slate-600 mt-0.5">
                    {SECRETARIA_INFO.endereco}
                  </p>
                )}
              </div>
            </div>
          </aside>
        </div>
      </main>

      
{/* Rodapé */}
<footer className="bg-[#173E91] text-white/80 text-xs py-4 mt-8">
  <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-3 text-center sm:text-left">

    <div className="flex flex-col gap-1">
      <span>
        Prefeitura de Arapoema • Secretaria Municipal de Saúde
      </span>
      <span className="text-white/60">
        Desenvolvido por <strong className="text-white/90 font-medium">Paulo André Lima Dias</strong> • 2026
      </span>
    </div>

    <div className="flex items-center gap-4">
      <a
        href="/privacidade"
        className="text-white/90 hover:text-white underline"
      >
        Política de Privacidade
      </a>

      <a
        href="/admin"
        className="text-white/90 hover:text-white underline"
      >
        Acesso Administrativo
      </a>
    </div>

  </div>
</footer>
</div>
);
}
