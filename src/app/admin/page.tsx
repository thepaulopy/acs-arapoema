"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../supabase";

interface RegistroAdmin {
  id: number;
  logradouro: string;
  trecho: string | null;
  setor: string | null;
  acs_nome: string;
  registro: string | null;
  telefone: string;
  whatsapp: string;
  ativo: boolean;
}

const FORM_INICIAL = {
  logradouro: "",
  trecho: "",
  setor: "",
  acs_nome: "",
  registro: "",
  telefone: "",
  whatsapp: "",
  ativo: true,
};

type FiltroStatus = "todos" | "ativos" | "inativos";

/* ---------- Estilos reutilizáveis ---------- */
const inputCls =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 " +
  "placeholder:text-slate-400 focus:border-[#0879B9] focus:outline-none focus:ring-2 focus:ring-[#0879B9]/20";
const labelCls = "block text-sm font-semibold text-slate-700 mb-1.5";
const btnPrimario =
  "inline-flex items-center justify-center gap-2 bg-[#173E91] hover:bg-[#12327a] disabled:opacity-60 " +
  "text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition cursor-pointer " +
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0879B9] focus-visible:ring-offset-2";

/* ---------- Utilitários ---------- */
function normalizar(texto: string) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function Spinner({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`h-4 w-4 animate-spin ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="3"
        opacity="0.25"
      />
      <path
        d="M22 12a10 10 0 0 0-10-10"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
      {children}
    </span>
  );
}

function Aviso({
  tipo,
  children,
}: {
  tipo: "sucesso" | "erro";
  children: React.ReactNode;
}) {
  const cores =
    tipo === "sucesso"
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : "border-red-200 bg-red-50 text-red-800";
  return (
    <div
      role={tipo === "erro" ? "alert" : "status"}
      className={`rounded-xl border px-4 py-3 text-sm font-medium ${cores}`}
    >
      {children}
    </div>
  );
}

export default function AdminPage() {
  const [sessao, setSessao] = useState<Session | null>(null);
  const [verificandoSessao, setVerificandoSessao] = useState(true);

  // Login
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erroLogin, setErroLogin] = useState("");
  const [entrando, setEntrando] = useState(false);

  // Dados e formulário
  const [registros, setRegistros] = useState<RegistroAdmin[]>([]);
  const [carregandoLista, setCarregandoLista] = useState(false);
  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [erroAcao, setErroAcao] = useState("");

  // Lista: filtro e exclusão
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState<FiltroStatus>("todos");
  const [excluirAlvo, setExcluirAlvo] = useState<RegistroAdmin | null>(null);
  const [excluindo, setExcluindo] = useState(false);

  const formRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let ativo = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!ativo) return;
      setSessao(data.session);
      setVerificandoSessao(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_evento, novaSessao) => {
      if (!ativo) return;
      setSessao(novaSessao);
      setVerificandoSessao(false);
    });

    return () => {
      ativo = false;
      subscription.unsubscribe();
    };
  }, []);

  async function carregarRegistros() {
    setCarregandoLista(true);
    setErroAcao("");

    const { data, error } = await supabase
      .from("agentes_logradouros")
      .select(
        "id, logradouro, trecho, setor, acs_nome, registro, telefone, whatsapp, ativo"
      )
      .order("logradouro", { ascending: true });

    if (error) {
      setErroAcao("Não foi possível carregar os registros.");
      setRegistros([]);
    } else if (data) {
      setRegistros(data as RegistroAdmin[]);
    }

    setCarregandoLista(false);
  }

  useEffect(() => {
    if (sessao) {
      carregarRegistros();
    } else {
      setRegistros([]);
    }
  }, [sessao]);

  // Some com a mensagem de sucesso depois de alguns segundos
  useEffect(() => {
    if (!mensagem) return;
    const t = setTimeout(() => setMensagem(""), 6000);
    return () => clearTimeout(t);
  }, [mensagem]);

  // Fecha o modal com a tecla Esc
  useEffect(() => {
    if (!excluirAlvo) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !excluindo) setExcluirAlvo(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [excluirAlvo, excluindo]);

  const resumo = useMemo(() => {
    const ativos = registros.filter((r) => r.ativo).length;
    return {
      total: registros.length,
      ativos,
      inativos: registros.length - ativos,
    };
  }, [registros]);

  const registrosFiltrados = useMemo(() => {
    const termo = normalizar(busca.trim());
    return registros.filter((r) => {
      if (filtroStatus === "ativos" && !r.ativo) return false;
      if (filtroStatus === "inativos" && r.ativo) return false;
      if (!termo) return true;
      const alvo = normalizar(
        [r.logradouro, r.trecho, r.setor, r.acs_nome, r.registro]
          .filter(Boolean)
          .join(" ")
      );
      return alvo.includes(termo);
    });
  }, [registros, busca, filtroStatus]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setErroLogin("");
    setEntrando(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: senha,
    });

    if (error) {
      setErroLogin("E-mail ou senha inválidos. Confira os dados e tente de novo.");
    }

    setEntrando(false);
  }

  async function handleSair() {
    await supabase.auth.signOut();
    limparFormulario();
  }

  function limparFormulario() {
    setForm(FORM_INICIAL);
    setEditandoId(null);
  }

  function iniciarEdicao(item: RegistroAdmin) {
    setEditandoId(item.id);
    setForm({
      logradouro: item.logradouro,
      trecho: item.trecho ?? "",
      setor: item.setor ?? "",
      acs_nome: item.acs_nome,
      registro: item.registro ?? "",
      telefone: item.telefone,
      whatsapp: item.whatsapp,
      ativo: item.ativo,
    });
    setMensagem("");
    setErroAcao("");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleSalvar(e: FormEvent) {
    e.preventDefault();
    setSalvando(true);
    setMensagem("");
    setErroAcao("");

    const whatsappLimpo = form.whatsapp.replace(/\D/g, "");
    const payload = {
      logradouro: form.logradouro.trim(),
      trecho: form.trecho.trim() || null,
      setor: form.setor.trim() || null,
      acs_nome: form.acs_nome.trim(),
      registro: form.registro.trim() || null,
      telefone: form.telefone.trim(),
      whatsapp: whatsappLimpo || form.telefone.replace(/\D/g, ""),
      ativo: form.ativo,
    };

    if (editandoId !== null) {
      const { error } = await supabase
        .from("agentes_logradouros")
        .update(payload)
        .eq("id", editandoId);

      if (error) {
        setErroAcao("Não foi possível salvar as alterações. Tente novamente.");
      } else {
        setMensagem("Alterações salvas.");
        limparFormulario();
        await carregarRegistros();
      }
    } else {
      const { error } = await supabase
        .from("agentes_logradouros")
        .insert(payload);

      if (error) {
        setErroAcao("Não foi possível cadastrar. Tente novamente.");
      } else {
        setMensagem("Logradouro cadastrado.");
        limparFormulario();
        await carregarRegistros();
      }
    }

    setSalvando(false);
  }

  async function confirmarExclusao() {
    if (!excluirAlvo) return;
    setExcluindo(true);
    setErroAcao("");
    setMensagem("");

    const { error } = await supabase
      .from("agentes_logradouros")
      .delete()
      .eq("id", excluirAlvo.id);

    if (error) {
      setErroAcao("Não foi possível excluir o registro. Tente novamente.");
    } else {
      if (editandoId === excluirAlvo.id) limparFormulario();
      setMensagem(`"${excluirAlvo.logradouro}" foi excluído.`);
      await carregarRegistros();
    }

    setExcluindo(false);
    setExcluirAlvo(null);
  }

  /* ---------- Verificando sessão ---------- */
  if (verificandoSessao) {
    return (
      <div className="min-h-screen bg-[#EAF2FA] flex items-center justify-center p-4">
        <p className="flex items-center gap-2 text-sm text-[#173E91] font-medium">
          <Spinner /> Verificando sessão...
        </p>
      </div>
    );
  }

  /* ---------- Login ---------- */
  if (!sessao) {
    return (
      <div className="min-h-screen bg-[#EAF2FA] text-slate-800 flex flex-col justify-center items-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-7 sm:p-8 space-y-6">
          <div>
            <p className="text-sm font-semibold text-[#0879B9]">
              ACS Arapoema · Área restrita
            </p>
            <h1 className="text-2xl font-bold text-[#173E91] mt-1">
              Acesso administrativo
            </h1>
            <p className="text-sm text-slate-600 mt-2">
              Entre com sua conta autorizada para gerenciar ruas e agentes.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className={labelCls}>
                E-mail
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="admin-senha" className={labelCls}>
                Senha
              </label>
              <div className="relative">
                <input
                  id="admin-senha"
                  type={mostrarSenha ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className={`${inputCls} pr-20`}
                />
                <button
                  type="button"
                  onClick={() => setMostrarSenha((v) => !v)}
                  className="absolute inset-y-0 right-2 my-auto h-8 px-2.5 text-xs font-semibold text-[#0879B9] hover:bg-[#EAF2FA] rounded-lg cursor-pointer"
                  aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                >
                  {mostrarSenha ? "Ocultar" : "Mostrar"}
                </button>
              </div>
            </div>

            {erroLogin && <Aviso tipo="erro">{erroLogin}</Aviso>}

            <button
              type="submit"
              disabled={entrando}
              className={`${btnPrimario} w-full`}
            >
              {entrando && <Spinner />}
              {entrando ? "Entrando..." : "Entrar"}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 text-center">
            <a
              href="/"
              className="text-sm font-medium text-[#0879B9] hover:underline"
            >
              Voltar para a consulta pública
            </a>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- Painel ---------- */
  return (
    <div className="min-h-screen bg-[#EAF2FA] text-slate-800">
      <header className="bg-[#173E91] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-white/80">
              ACS Arapoema · Painel de gestão
            </p>
            <h1 className="text-lg sm:text-xl font-bold">
              Gerenciar ruas e agentes (ACS)
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span
              className="hidden md:inline text-white/80 mr-1 max-w-[220px] truncate"
              title={sessao.user.email ?? ""}
            >
              {sessao.user.email}
            </span>
            <a
              href="/"
              className="bg-white/10 hover:bg-white/20 px-3.5 py-2 rounded-lg transition"
            >
              Ver portal público
            </a>
            <button
              type="button"
              onClick={handleSair}
              className="bg-white text-[#173E91] font-semibold px-3.5 py-2 rounded-lg hover:bg-slate-100 transition cursor-pointer"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Resumo */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { rotulo: "Cadastrados", valor: resumo.total, cor: "text-[#173E91]" },
            { rotulo: "Ativos", valor: resumo.ativos, cor: "text-[#16A36A]" },
            { rotulo: "Inativos", valor: resumo.inativos, cor: "text-slate-500" },
          ].map((c) => (
            <div
              key={c.rotulo}
              className="bg-white rounded-2xl border border-slate-200 px-4 py-3"
            >
              <p className="text-sm text-slate-600">{c.rotulo}</p>
              <p className={`text-2xl font-bold ${c.cor}`}>
                {carregandoLista && registros.length === 0 ? "–" : c.valor}
              </p>
            </div>
          ))}
        </div>

        {/* Avisos */}
        {mensagem && <Aviso tipo="sucesso">{mensagem}</Aviso>}
        {erroAcao && <Aviso tipo="erro">{erroAcao}</Aviso>}

        {/* Formulário */}
        <section
          ref={formRef}
          className={`scroll-mt-4 bg-white rounded-2xl border p-5 sm:p-6 ${
            editandoId !== null
              ? "border-[#0879B9] ring-2 ring-[#0879B9]/15"
              : "border-slate-200"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <h2 className="text-lg font-bold text-[#173E91]">
              {editandoId !== null
                ? `Editando o registro #${editandoId}`
                : "Novo cadastro de logradouro e agente"}
            </h2>
            {editandoId !== null && (
              <button
                type="button"
                onClick={limparFormulario}
                className="text-sm font-medium text-slate-600 hover:text-slate-900 underline cursor-pointer"
              >
                Cancelar edição
              </button>
            )}
          </div>

          <form onSubmit={handleSalvar} className="space-y-6">
            <fieldset className="space-y-4">
              <legend className="text-sm font-bold text-slate-800 pb-1">
                Localização
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="campo-logradouro" className={labelCls}>
                    Rua ou avenida *
                  </label>
                  <input
                    id="campo-logradouro"
                    type="text"
                    required
                    placeholder="Ex.: Rua Goiás"
                    value={form.logradouro}
                    onChange={(e) =>
                      setForm({ ...form, logradouro: e.target.value })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="campo-trecho" className={labelCls}>
                    Trecho (opcional)
                  </label>
                  <input
                    id="campo-trecho"
                    type="text"
                    placeholder="Ex.: Lado par"
                    value={form.trecho}
                    onChange={(e) =>
                      setForm({ ...form, trecho: e.target.value })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="campo-setor" className={labelCls}>
                    Setor ou bairro (opcional)
                  </label>
                  <input
                    id="campo-setor"
                    type="text"
                    placeholder="Ex.: Centro"
                    value={form.setor}
                    onChange={(e) =>
                      setForm({ ...form, setor: e.target.value })
                    }
                    className={inputCls}
                  />
                </div>
              </div>
            </fieldset>

            <fieldset className="space-y-4 border-t border-slate-100 pt-5">
              <legend className="text-sm font-bold text-slate-800 pb-1">
                Agente comunitário
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="campo-acs" className={labelCls}>
                    Nome do ACS *
                  </label>
                  <input
                    id="campo-acs"
                    type="text"
                    required
                    placeholder="Nome completo do agente"
                    value={form.acs_nome}
                    onChange={(e) =>
                      setForm({ ...form, acs_nome: e.target.value })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="campo-registro" className={labelCls}>
                    Microárea ou identificação
                  </label>
                  <input
                    id="campo-registro"
                    type="text"
                    placeholder="Ex.: Microárea 01"
                    value={form.registro}
                    onChange={(e) =>
                      setForm({ ...form, registro: e.target.value })
                    }
                    className={inputCls}
                  />
                </div>
                <div className="hidden lg:block" aria-hidden="true" />
                <div>
                  <label htmlFor="campo-telefone" className={labelCls}>
                    Telefone *
                  </label>
                  <input
                    id="campo-telefone"
                    type="tel"
                    required
                    placeholder="(63) 99999-9999"
                    value={form.telefone}
                    onChange={(e) =>
                      setForm({ ...form, telefone: e.target.value })
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="campo-whatsapp" className={labelCls}>
                    WhatsApp com DDI *
                  </label>
                  <input
                    id="campo-whatsapp"
                    type="tel"
                    required
                    placeholder="5563999999999"
                    value={form.whatsapp}
                    onChange={(e) =>
                      setForm({ ...form, whatsapp: e.target.value })
                    }
                    className={inputCls}
                  />
                </div>
                <div className="flex items-end pb-2.5">
                  <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.ativo}
                      onChange={(e) =>
                        setForm({ ...form, ativo: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-slate-300 accent-[#173E91]"
                    />
                    Mostrar na consulta pública
                  </label>
                </div>
              </div>
            </fieldset>

            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" disabled={salvando} className={btnPrimario}>
                {salvando && <Spinner />}
                {salvando
                  ? "Salvando..."
                  : editandoId !== null
                  ? "Salvar alterações"
                  : "Cadastrar"}
              </button>
              {editandoId !== null && (
                <button
                  type="button"
                  onClick={limparFormulario}
                  className="text-sm font-semibold text-slate-700 border border-slate-300 hover:bg-slate-50 px-5 py-2.5 rounded-xl transition cursor-pointer"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Lista */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-lg font-bold text-[#173E91]">
              Registros cadastrados
            </h2>
            <button
              type="button"
              onClick={carregarRegistros}
              disabled={carregandoLista}
              className="text-sm font-medium text-[#0879B9] hover:underline disabled:opacity-60 cursor-pointer"
            >
              {carregandoLista ? "Atualizando..." : "Atualizar lista"}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="flex-1">
              <label htmlFor="filtro-busca" className="sr-only">
                Filtrar registros
              </label>
              <input
                id="filtro-busca"
                type="search"
                placeholder="Filtrar por rua, setor ou nome do ACS"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className={inputCls}
              />
            </div>
            <div
              role="group"
              aria-label="Filtrar por situação"
              className="inline-flex rounded-xl border border-slate-300 overflow-hidden self-start"
            >
              {(
                [
                  ["todos", "Todos"],
                  ["ativos", "Ativos"],
                  ["inativos", "Inativos"],
                ] as [FiltroStatus, string][]
              ).map(([valor, rotulo]) => (
                <button
                  key={valor}
                  type="button"
                  aria-pressed={filtroStatus === valor}
                  onClick={() => setFiltroStatus(valor)}
                  className={`px-4 py-2.5 text-sm font-medium transition cursor-pointer ${
                    filtroStatus === valor
                      ? "bg-[#173E91] text-white"
                      : "bg-white text-slate-700 hover:bg-[#EAF2FA]"
                  }`}
                >
                  {rotulo}
                </button>
              ))}
            </div>
          </div>

          {carregandoLista && registros.length === 0 ? (
            <div className="space-y-3" aria-busy="true">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-14 rounded-xl bg-slate-100 animate-pulse motion-reduce:animate-none"
                />
              ))}
            </div>
          ) : registros.length === 0 ? (
            <p className="text-sm text-slate-600 py-6 text-center">
              Nenhum registro cadastrado ainda. Use o formulário acima para
              cadastrar a primeira rua.
            </p>
          ) : registrosFiltrados.length === 0 ? (
            <p className="text-sm text-slate-600 py-6 text-center">
              Nenhum registro encontrado com esse filtro. Tente digitar só
              parte do nome.
            </p>
          ) : (
            <>
              <p className="text-sm text-slate-500 mb-1">
                Mostrando {registrosFiltrados.length} de {registros.length}
              </p>
              <ul className="divide-y divide-slate-200">
                {registrosFiltrados.map((item) => {
                  const emEdicao = editandoId === item.id;
                  const telLimpo = item.telefone.replace(/\D/g, "");
                  return (
                    <li
                      key={item.id}
                      className={`py-4 px-3 -mx-3 flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-lg ${
                        emEdicao
                          ? "bg-[#EAF2FA] border-l-4 border-[#0879B9]"
                          : ""
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-base text-slate-900">
                            {item.logradouro}
                          </span>
                          {item.trecho && <Chip>{item.trecho}</Chip>}
                          {item.setor && <Chip>{item.setor}</Chip>}
                          <span
                            className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                              item.ativo
                                ? "bg-emerald-50 text-[#12804f]"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {item.ativo ? "Ativo" : "Inativo"}
                          </span>
                        </div>
                        <p className="text-sm text-slate-700 mt-1">
                          ACS: <strong>{item.acs_nome}</strong>
                          {item.registro ? ` (${item.registro})` : ""}
                        </p>
                        <p className="text-sm mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-1">
                          <a
                            href={`tel:+${telLimpo.startsWith("55") ? telLimpo : "55" + telLimpo}`}
                            className="text-[#0879B9] hover:underline"
                          >
                            {item.telefone}
                          </a>
                          {item.whatsapp && (
                            <a
                              href={`https://wa.me/${item.whatsapp}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#12804f] font-medium hover:underline"
                            >
                              Testar WhatsApp
                            </a>
                          )}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => iniciarEdicao(item)}
                          className="text-sm font-medium text-[#173E91] border border-slate-300 hover:bg-[#EAF2FA] px-4 py-2 rounded-lg transition cursor-pointer"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => setExcluirAlvo(item)}
                          className="text-sm font-medium text-red-700 hover:bg-red-50 px-3 py-2 rounded-lg transition cursor-pointer"
                        >
                          Excluir
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </section>
      </main>

      {/* Modal de exclusão */}
      {excluirAlvo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50"
          onClick={() => !excluindo && setExcluirAlvo(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-exclusao"
            className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3
              id="titulo-exclusao"
              className="text-lg font-bold text-slate-900"
            >
              Excluir &quot;{excluirAlvo.logradouro}&quot;?
            </h3>
            <p className="text-sm text-slate-600 mt-2">
              O registro será removido da consulta pública. Esta ação não pode
              ser desfeita. Para apenas esconder a rua, desmarque “Mostrar na
              consulta pública” ao editar.
            </p>
            <div className="flex justify-end gap-2 mt-6">
              <button
                type="button"
                autoFocus
                disabled={excluindo}
                onClick={() => setExcluirAlvo(null)}
                className="text-sm font-semibold text-slate-700 border border-slate-300 hover:bg-slate-50 px-4 py-2.5 rounded-xl transition cursor-pointer disabled:opacity-60"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={excluindo}
                onClick={confirmarExclusao}
                className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 px-4 py-2.5 rounded-xl transition cursor-pointer disabled:opacity-60"
              >
                {excluindo && <Spinner />}
                {excluindo ? "Excluindo..." : "Excluir registro"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
