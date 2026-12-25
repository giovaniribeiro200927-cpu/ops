import { useCallback, useState, useEffect, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import {
	ArrowRight,
	ArrowUpRight,
	Bookmark,
	LayoutDashboard,
	Compass,
	Columns3,
	Settings,
	Search,
	SlidersHorizontal,
	Moon,
	Sun,
	GraduationCap,
	MapPin,
	LogOut,
	X,
	Sparkles,
	CodeXml,
	ShieldCheck,
	ChevronRight,
	Database,
	Globe,
	Terminal,
	Braces,
	Menu,
	Star,
	Share2,
	Scale,
	CalendarDays,
} from "lucide-react";
import "@fontsource-variable/inter";
import "./style.css";
import { analyze, norm, list, type Profile, type Offer } from "./match";
type Track = {
	saved?: boolean;
	stage?: number;
	notes?: string;
	date?: string;
	done?: string[];
};
type State = {
	google: boolean;
	mail: boolean;
	user?: {
		email: string;
		profile: Profile | null;
		admin: boolean;
		verified: number;
	};
	items: Offer[];
	tracks: Record<number, Track>;
	history: { id: number; oid: number; stage: number; at: string }[];
	audit: { id: number; count: number; at: string }[];
};
const pages = [
	"Visão geral",
	"Explorar",
	"Recomendações",
	"Salvas",
	"Candidaturas",
	"Configurações",
	"Administração",
];
const icons = [
	LayoutDashboard,
	Compass,
	Sparkles,
	Bookmark,
	Columns3,
	Settings,
	ShieldCheck,
];
const stages = [
	"Interesse",
	"Em preparação",
	"Inscrição realizada",
	"Em análise",
	"Entrevista",
	"Aprovado",
	"Não aprovado",
];
const groups = [
	["Nome", "Idade", "Estado", "Município"],
	["Escolaridade", "Interesses", "Competências"],
	["Objetivos", "Disponibilidade", "Modalidade"],
];
const hints: Profile = {
	Interesses: "Tecnologia, Python",
	Competências: "Git, SQL",
	Objetivos: "Programação, estágio",
	Disponibilidade: "Manhã",
	Escolaridade: "Ensino médio",
};
const fields: Profile = {
	title: "Título",
	url: "URL oficial HTTPS",
	institution: "Instituição",
	category: "Categoria",
	area: "Área",
	mode: "Modalidade",
	description: "Descrição",
	min: "Idade mínima",
	max: "Idade máxima",
	school: "Escolaridade",
	location: "Local",
	skills: "Competências obrigatórias",
	desired: "Desejáveis",
	documents: "Documentos",
	steps: "Etapas",
	benefits: "Benefícios",
	pay: "Remuneração",
	free: "Gratuito",
	hours: "Disponibilidade",
	goal: "Objetivo",
	deadline: "Prazo",
};
const hash = () => {
	try {
		return decodeURIComponent(location.hash.slice(1));
	} catch {
		return "";
	}
};
const go = (x: string) => {
	location.hash = encodeURIComponent(x);
	window.scrollTo(0, 0);
};
function Logo() {
	return (
		<button type="button" className="logo" onClick={() => go("")}>
			<svg width="33" height="33" viewBox="0 0 36 36" aria-hidden="true">
				<rect width="36" height="36" rx="10" fill="#5054ef" />
				<path d="M7 25L17 9H23L13 25ZM17 25L25 12L29 18L24 25Z" fill="white" />
			</svg>
			Opportunity <span>OS</span>
		</button>
	);
}
function Art() {
	return (
		<svg
			className="art"
			viewBox="0 0 1100 380"
			aria-hidden="true"
			fill="none"
			stroke="#5357eb"
			strokeWidth="2.3"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path
				strokeDasharray="6 8"
				strokeWidth="1.7"
				d="M1120 285C1010 316 963 219 1008 218C1056 219 985 305 932 221Q915 194 946 148"
			/>
			<g transform="translate(926 94) rotate(-12)">
				<path fill="#ebedff" d="M0 18L85 0 48 61 34 37 17 49 19 29Z" />
				<path fill="#a5aaff" d="M19 29L85 0 34 37 17 49Z" />
				<path d="M34 37L19 29M30 40L32 34" />
			</g>
			<path
				fill="#d5dbff"
				d="M118 114Q121 146 145 148Q121 150 118 181Q114 150 91 148Q115 145 118 114Z"
			/>
			<path d="M156 109V130M146 120H166M80 179V193M73 186H87" />
		</svg>
	);
}
function Landing({
	theme,
	preview,
}: {
	theme: React.ReactNode;
	preview: React.ReactNode;
}) {
	return (
		<>
			<header>
				<Logo />
				<nav>
					<a href="#recursos">Recursos</a>
					<a href="#como">Como funciona</a>
					<a href="#faq">Dúvidas</a>
				</nav>
				<div>
					{theme}
					<button type="button" onClick={() => go("Entrar")}>
						Entrar
					</button>
					<button
						type="button"
						className="primary"
						onClick={() => go("Criar conta")}
					>
						Criar conta <ArrowRight />
					</button>
				</div>
			</header>
			<main className="hero">
				<Art />
				<div className="pill">
					<Sparkles /> Sua plataforma de oportunidades
				</div>
				<h1>
					Seu futuro começa com
					<br />a <em>oportunidade certa.</em>
				</h1>
				<p>
					Descubra oportunidades compatíveis com seu perfil, desenvolva as
					habilidades necessárias e transforme seus objetivos em conquistas
					reais.
				</p>
				<div className="actions">
					<button
						type="button"
						className="primary"
						onClick={() => go("Criar conta")}
					>
						Começar gratuitamente <ArrowRight />
					</button>
					<button
						type="button"
						className="border"
						onClick={() => go("Explorar")}
					>
						<Compass />
						Explorar oportunidades
					</button>
				</div>
				<div className="preview">{preview}</div>
			</main>
			<section id="recursos">
				<small>RECURSOS</small>
				<h2>Da descoberta à candidatura</h2>
				<div className="grid">
					{(
						[
							[
								Compass,
								"Explore",
								"Filtre cursos, bolsas e vagas por área, modalidade e instituição.",
							],
							[
								Star,
								"Entenda os requisitos",
								"Confira as lacunas do seu perfil antes de se inscrever.",
							],
							[
								Columns3,
								"Acompanhe",
								"Salve oportunidades, registre prazos e atualize cada etapa.",
							],
						] as const
					).map(([I, t, d]) => (
						<article key={t}>
							<I />
							<h3>{t}</h3>
							{d}
						</article>
					))}
				</div>
			</section>
			<section id="como">
				<small>COMO FUNCIONA</small>
				<h2>O que a compatibilidade mede?</h2>
				<p>
					Preencha o perfil e confira os pontos de cada critério. Somamos os
					pontos obtidos e dividimos pelo total aplicável. Um requisito
					obrigatório não atendido impede a recomendação. A nota não prevê
					aprovação.
				</p>
			</section>
			<section id="faq">
				<h2>Dúvidas frequentes</h2>
				<details>
					<summary>Quanto custa?</summary>O acesso é gratuito.
				</details>
				<details>
					<summary>Como faço a inscrição?</summary>Abra a oportunidade e siga o
					link oficial. Só você envia a candidatura.
				</details>
				<details>
					<summary>Quem vê meu perfil?</summary>Seu perfil é privado. Você pode
					exportar e excluir seus dados nas configurações.
				</details>
				<button
					type="button"
					className="primary"
					onClick={() => go("Criar conta")}
				>
					Criar conta gratuita
				</button>
			</section>
			<footer>
				<Logo />
				Educação e carreira • Brasil
			</footer>
		</>
	);
}
function App() {
	const [state, set] = useState<State>(),
		[page, route] = useState(hash),
		[dark, toggle] = useState(localStorage.theme === "dark"),
		[error, err] = useState(""),
		[busy, wait] = useState(false),
		[step, next] = useState(0),
		[draft, edit] = useState<Profile>({}),
		[filters, filter] = useState<Profile>({}),
		[advanced, expand] = useState(false),
		[limit, more] = useState(12),
		[compare, pick] = useState<number[]>([]),
		[menu, open] = useState(false);
	const load = useCallback(async () => {
		const r = await fetch("/api/state");
		if (!r.ok) throw Error();
		set(await r.json());
	}, []);
	useEffect(() => {
		load().catch(() => err("Falha ao carregar"));
		window.onhashchange = () => {
			route(hash());
			err("");
			open(false);
			next(0);
			edit({});
			if (["como", "faq", "recursos"].includes(hash()))
				setTimeout(() => document.getElementById(hash())?.scrollIntoView(), 50);
			else window.scrollTo(0, 0);
		};
	}, [load]);
	useEffect(() => {
		document.documentElement.className = dark ? "dark" : "";
		localStorage.theme = dark ? "dark" : "light";
	}, [dark]);
	async function post(
		path: string,
		body: unknown = {},
		dest?: string,
		msg?: string,
	) {
		if (busy) return;
		wait(true);
		err("");
		try {
			const r = await fetch(`/api/${path}`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(body),
			});
			if (!r.ok) {
				err(
					(
						{
							401: "Confira seu e-mail e senha.",
							409: "E-mail já cadastrado.",
							429: "Tente novamente mais tarde.",
							403: "Acesso negado. Confira a origem configurada.",
						} as Record<number, string>
					)[r.status] || "Confira os campos, o arquivo ou a validade do link.",
				);
				return;
			}
			const result = await r.json();
			await load();
			if (dest !== undefined) go(dest);
			if (msg) err(msg);
			if (path === "import")
				err(
					result.count +
						" novas oportunidades publicadas. URLs repetidas foram ignoradas.",
				);
			if (["logout", "delete"].includes(path)) {
				filter({});
				pick([]);
			}
		} catch {
			err("Conexão interrompida. Atualize a página.");
		} finally {
			wait(false);
		}
	}
	if (!state)
		return (
			<div className="loading">
				{error ? (
					<button type="button" onClick={() => location.reload()}>
						Tentar novamente
					</button>
				) : (
					"Carregando…"
				)}
			</div>
		);
	const { user: u, tracks, items, history } = state,
		p = u?.profile || {},
		name = p.Nome || u?.email.split("@")[0];
	const current = page || (u ? "Visão geral" : "");
	const theme = (
		<button
			type="button"
			aria-label="Alternar tema"
			onClick={() => toggle(!dark)}
		>
			{dark ? <Sun /> : <Moon />}
		</button>
	);
	const rows = items.map((o) => analyze(o, p)),
		active = rows.filter((x) => !x.expired),
		rank = active
			.filter((x) => !x.missing.length)
			.sort((a, b) => b.score - a.score)
			.slice(0, 10);
	const applications = rows.filter((x) => tracks[x.id]?.stage !== undefined);
	const track = (id: number, t: Track) =>
		u ? post("track", { ...tracks[id], ...t, id }) : go("Criar conta");
	const selected = rows.find((x) => current === `oferta/${x.id}`);
	const toast = error && (
		<button
			type="button"
			aria-live="assertive"
			className="toast"
			onClick={() => err("")}
		>
			{error}
			<X />
		</button>
	);
	function sidebar(pre = false) {
		return (
			<aside className={menu ? "open" : ""}>
				<Logo />
				<small>MENU PRINCIPAL</small>
				{pages.map((x, i) => {
					const Icon = icons[i];
					return (
						(i !== 6 || u?.admin) && (
							<button
								type="button"
								className={(pre ? "Explorar" : current) === x ? "active" : ""}
								key={x}
								onClick={() => go(!u && i !== 1 ? "Entrar" : x)}
							>
								<Icon />
								{x}
							</button>
						)
					);
				})}
				{u && (
					<button type="button" onClick={() => post("logout", {}, "")}>
						<LogOut />
						Sair
					</button>
				)}
			</aside>
		);
	}
	function cards(data: typeof rows, pre = false) {
		return data.length ? (
			<div className="grid">
				{data.map((o) => {
					const [I, c] = /Python|PHP/.test(o.title)
						? [Terminal, "blue"]
						: /Git|Java /.test(o.title)
							? [Braces, "orange"]
							: /SQL/.test(o.title)
								? [Database, "blue"]
								: /HTML/.test(o.title)
									? [Globe, "orange"]
									: /Segurança/.test(o.title)
										? [ShieldCheck, "green"]
										: [CodeXml, "purple"];
					const t = tracks[o.id];
					return (
						<article key={o.id}>
							<div className="line">
								<span className={`mark ${c}`}>
									<I />
								</span>
								<div className="grow">
									<b>{o.institution}</b>
									<div className="muted">{o.category}</div>
								</div>
								<button
									type="button"
									aria-label="Salvar"
									aria-pressed={!!t?.saved}
									onClick={() => track(o.id, { saved: !t?.saved })}
								>
									<Bookmark fill={t?.saved ? "currentColor" : "none"} />
								</button>
							</div>
							<button
								type="button"
								className="title"
								onClick={() => go(`oferta/${o.id}`)}
							>
								{o.title}
							</button>
							<div className="line muted">
								<MapPin />
								{o.location || o.mode} · {o.area}
							</div>
							{u && (
								<p>
									{o.status} · {o.score}% de afinidade
								</p>
							)}
							<div className="line bottom">
								<button
									type="button"
									className="link"
									onClick={() => go(`oferta/${o.id}`)}
								>
									Ver detalhes <ChevronRight />
								</button>
								{!pre && (
									<button
										type="button"
										aria-label="Comparar"
										aria-pressed={compare.includes(o.id)}
										onClick={() =>
											pick(
												compare.includes(o.id)
													? compare.filter((i) => i !== o.id)
													: [...compare, o.id],
											)
										}
									>
										<Scale />
									</button>
								)}
							</div>
						</article>
					);
				})}
			</div>
		) : (
			<p>Nenhuma oportunidade nesta seleção.</p>
		);
	}
	function explorer(pre = false) {
		const data = active.filter((o) =>
			Object.entries(filters).every(
				([k, v]) =>
					!v ||
					(k === "q"
						? norm(
								[o.title, o.institution, o.area, o.description].join(" "),
							).includes(norm(v))
						: k === "age"
							? (!o.min || o.min <= +v) && (!o.max || o.max >= +v)
							: k === "score"
								? o.score >= +v
								: k === "deadline"
									? o.deadline && o.deadline <= v
									: k === "verified"
										? o.verified
										: norm(String(o[k as keyof Offer] || "")).includes(
												norm(v),
											)),
			),
		);
		function change(k: string, v: string) {
			filter({ ...filters, [k]: v });
			more(12);
		}
		return (
			<>
				<div className="line heading">
					<h2 className="grow">Explorar oportunidades</h2>
					<button
						type="button"
						className="border"
						onClick={() => {
							expand(!advanced);
							if (pre) go("Explorar");
						}}
					>
						<SlidersHorizontal />
						Filtros
					</button>
				</div>
				<label className="search">
					<Search />
					<input
						placeholder="Buscar oportunidades, áreas ou instituições..."
						value={filters.q || ""}
						onChange={(e) => change("q", e.target.value)}
						onKeyDown={(e) => {
							if (e.key === "Enter") go("Explorar");
						}}
					/>
				</label>
				{advanced && !pre && (
					<article className="grid">
						{Object.entries({
							category: "Categoria",
							institution: "Instituição",
							area: "Área",
							location: "Local",
							mode: "Modalidade",
							school: "Escolaridade",
							skills: "Requisitos",
							age: "Idade",
							deadline: "Até",
							score: "Afinidade mínima",
							pay: "Remuneração",
							free: "Gratuito",
						}).map(([k, v]) => (
							<label key={k}>
								{v}
								<input
									type={
										k === "deadline"
											? "date"
											: ["score", "age"].includes(k)
												? "number"
												: "text"
									}
									value={filters[k] || ""}
									onChange={(e) => change(k, e.target.value)}
								/>
							</label>
						))}
						<label>
							<input
								type="checkbox"
								checked={!!filters.verified}
								onChange={(e) =>
									change("verified", e.target.checked ? "1" : "")
								}
							/>{" "}
							Fonte conferida
						</label>
						<button type="button" onClick={() => filter({})}>
							Limpar filtros
						</button>
					</article>
				)}
				<div className="line tabs">
					<b className="grow">{data.length} oportunidades</b>
					{compare.length > 0 && (
						<button type="button" onClick={() => go("Comparar")}>
							Comparar ({compare.length})
						</button>
					)}
					{pre && (
						<button
							type="button"
							className="link"
							onClick={() => go("Explorar")}
						>
							Ver todas <ArrowRight />
						</button>
					)}
				</div>
				{cards(data.slice(0, pre ? 3 : limit), pre)}
				{!pre && data.length > limit && (
					<button type="button" onClick={() => more(limit + 12)}>
						Carregar mais
					</button>
				)}
			</>
		);
	}
	if (!u && ["", "como", "recursos", "faq"].includes(current))
		return (
			<Landing
				theme={theme}
				preview={
					<div className="shell">
						{sidebar(true)}
						<div className="content">{explorer(true)}</div>
					</div>
				}
			/>
		);
	const [action, token] = current.split("=");
	const form = (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		return Object.fromEntries(new FormData(e.currentTarget));
	};
	if (
		["Entrar", "Criar conta", "Recuperar senha", "reset", "verify"].includes(
			action,
		)
	) {
		const signup = action === "Criar conta",
			forgot = action === "Recuperar senha",
			verify = action === "verify",
			reset = action === "reset";
		return (
			<div className="center">
				<Logo />
				<form
					onSubmit={(e) =>
						post(
							"auth/" +
								(signup
									? "signup"
									: forgot
										? "forgot"
										: token
											? action
											: "login"),
							{ ...form(e), token },
							forgot ? undefined : token ? "Entrar" : "Visão geral",
							forgot
								? "Se a conta existir, consulte o e-mail ou o correio local."
								: undefined,
						)
					}
				>
					<h2>{verify ? "Confirmar e-mail" : reset ? "Nova senha" : action}</h2>
					{state.google && !token && !forgot && (
						<a className="primary" href="/api/google">
							Continuar com Google
						</a>
					)}
					{!state.mail && (
						<p>
							Servidor sem envio de e-mails. Confirmação e recuperação
							indisponíveis.
						</p>
					)}
					{!token && (
						<label>
							E-mail
							<input required type="email" name="email" />
						</label>
					)}
					{!forgot && !verify && (
						<label>
							Senha (mínimo 10 caracteres)
							<input
								required
								type="password"
								minLength={10}
								maxLength={128}
								name="password"
							/>
						</label>
					)}
					{signup && (
						<p>
							Perfil privado. Usamos seus dados para organizar candidaturas e
							calcular recomendações. Você pode excluí-los nas configurações.
						</p>
					)}
					<button type="submit" className="primary" disabled={busy}>
						{forgot ? "Enviar link" : signup ? "Cadastrar" : "Continuar"}{" "}
						<ArrowRight />
					</button>
					<button
						type="button"
						onClick={() => go(action === "Entrar" ? "Criar conta" : "Entrar")}
					>
						{action === "Entrar" ? "Criar conta" : "Entrar"}
					</button>
					{state.mail && action === "Entrar" && (
						<button type="button" onClick={() => go("Recuperar senha")}>
							Esqueci a senha
						</button>
					)}
				</form>
				{toast}
			</div>
		);
	}
	function profile(onboard: boolean) {
		return (
			<form
				key={step}
				onSubmit={(e) => {
					const v = { ...draft, ...form(e) } as Profile;
					if (onboard && step < 2) {
						edit(v);
						next(step + 1);
					} else
						post(
							"profile",
							v,
							onboard ? "Recomendações" : undefined,
							onboard ? undefined : "Perfil atualizado",
						);
				}}
			>
				{onboard && (
					<>
						<small>SEU PERFIL · {step + 1} DE 3</small>
						<h2>{["Vamos começar", "Seu aprendizado", "Seus planos"][step]}</h2>
					</>
				)}
				<p>
					Campos opcionais. Separe interesses, competências e objetivos por
					vírgulas.
				</p>
				{(onboard ? groups[step] : groups.flat()).map((k) => (
					<label htmlFor={k} key={k}>
						{k}
						{k === "Modalidade" ? (
							<select id={k} name={k} defaultValue={draft[k] ?? p[k]}>
								<option value="">Sem preferência</option>
								<option>Remoto</option>
								<option>Presencial</option>
								<option>Híbrido</option>
							</select>
						) : (
							<input
								id={k}
								name={k}
								defaultValue={draft[k] ?? p[k]}
								placeholder={hints[k]}
								maxLength={500}
								type={k === "Idade" ? "number" : "text"}
								min={1}
								max={99}
							/>
						)}
					</label>
				))}
				<button type="submit" className="primary">
					{onboard && step < 2 ? "Continuar" : "Salvar perfil"}
				</button>
				{onboard && (
					<button
						type="button"
						onClick={() => post("profile", draft, "Visão geral")}
					>
						Pular e concluir
					</button>
				)}
			</form>
		);
	}
	if (u && !u.profile)
		return (
			<div className="center">
				<Logo />
				{profile(true)}
				{toast}
			</div>
		);
	function detail(o: (typeof rows)[number]) {
		const t = tracks[o.id] || {},
			done = t.done || [];
		return (
			<article key={o.id}>
				<small>
					{o.institution} · {o.category}
				</small>
				<h2>{o.title}</h2>
				<p>{o.description}</p>
				{Object.entries(fields)
					.filter(([k]) => k !== "description")
					.slice(4)
					.map(([k, v]) => {
						const x = o[k as keyof Offer];
						return x ? (
							<p key={k}>
								<b>{v}</b> · {x}
							</p>
						) : null;
					})}
				<p>
					{o.expired
						? "Encerrada"
						: o.deadline
							? "Dentro do prazo"
							: "Sem prazo informado"}{" "}
					·{" "}
					{o.verified
						? `Página conferida em ${o.verified}`
						: "Cadastro manual, sem verificação automática"}
					. Confirme requisitos, documentos e vagas na fonte.
				</p>
				<div className="line wrap">
					<a className="primary" href={o.url} target="_blank" rel="noreferrer">
						Fonte e inscrição <ArrowUpRight />
					</a>
					<button
						type="button"
						onClick={() => track(o.id, { saved: !t.saved })}
					>
						<Bookmark />
						{t.saved ? "Remover dos salvos" : "Salvar"}
					</button>
					<button
						type="button"
						onClick={async () => {
							try {
								await navigator.clipboard.writeText(location.href);
								err("Link copiado");
							} catch {
								err(location.href);
							}
						}}
					>
						<Share2 />
						Compartilhar
					</button>
				</div>
				{u ? (
					<>
						<h3>
							{o.status} · Afinidade {o.score}%
						</h3>
						<p>{o.reasons.join(" • ")}</p>
						<p>
							Percentual dos pontos aplicáveis. Campos pessoais vazios não
							pontuam. A nota não prevê aprovação.
						</p>
						{o.met.map((v) => (
							<p key={v}>Atendido · {v}</p>
						))}
						{o.unknown.map((v) => (
							<p key={v}>Complete o perfil para avaliar · {v}</p>
						))}
						{o.missing.map((v) => (
							<p key={v}>
								{list(o.skills).includes(v)
									? "Estude e pratique"
									: "Requisito pendente"}{" "}
								· {v}
							</p>
						))}
						<h3>Checklist de preparação</h3>
						{[
							...new Set([
								...o.met,
								...o.unknown,
								...o.missing,
								...list(o.documents),
								"Conferir requisitos na fonte",
								"Preparar documentos",
							]),
						].map((x) => (
							<label key={x}>
								<input
									type="checkbox"
									checked={done.includes(x)}
									onChange={() =>
										track(o.id, {
											done: done.includes(x)
												? done.filter((a) => a !== x)
												: [...done, x],
										})
									}
								/>
								{x}
							</label>
						))}
						{t.stage === undefined ? (
							<button
								type="button"
								className="primary"
								onClick={() => track(o.id, { stage: 0 })}
							>
								Acompanhar candidatura
							</button>
						) : (
							<form
								onSubmit={(e) => {
									const b = form(e);
									post(
										"track",
										{ ...t, ...b, id: o.id, stage: Number(b.stage) },
										"Candidaturas",
									);
								}}
							>
								<h3>Minha candidatura</h3>
								<label>
									Etapa
									<select name="stage" defaultValue={t.stage}>
										{stages.map((v, i) => (
											<option key={v} value={i}>
												{v}
											</option>
										))}
									</select>
								</label>
								<label>
									Próxima tarefa e notas
									<textarea
										maxLength={3000}
										name="notes"
										defaultValue={t.notes}
									/>
								</label>
								<label>
									Prazo pessoal
									<input type="date" name="date" defaultValue={t.date} />
								</label>
								<button type="submit" className="primary">
									Salvar candidatura
								</button>
								{history
									.filter((h) => h.oid === o.id)
									.map((h) => (
										<p key={h.id}>
											{h.at} UTC · {stages[h.stage]}
										</p>
									))}
							</form>
						)}
					</>
				) : (
					<button type="button" onClick={() => go("Entrar")}>
						Entrar para analisar o perfil
					</button>
				)}
			</article>
		);
	}
	function content() {
		if (selected) return detail(selected);
		if (current === "Comparar")
			return (
				<div className="grid">
					{rows.filter((x) => compare.includes(x.id)).map(detail)}
				</div>
			);
		if (!u || current === "Explorar") return explorer();
		if (current === "Salvas")
			return cards(rows.filter((o) => tracks[o.id]?.saved));
		if (current === "Recomendações")
			return (
				<>
					<p>
						Até dez opções sem impedimentos conhecidos. Confira pendências e
						condições na fonte oficial.
					</p>
					{cards(rank)}
				</>
			);
		if (current === "Candidaturas")
			return (
				<>
					<p>
						Arraste os cartões ou abra uma candidatura para mudar a etapa.
						Nenhuma inscrição é enviada pelo sistema.
					</p>
					<div className="board">
						{stages.map((v, i) => (
							<fieldset
								key={v}
								onDragOver={(e) => e.preventDefault()}
								onDrop={(e) => {
									const id = Number(e.dataTransfer.getData("text"));
									if (applications.some((o) => o.id === id))
										track(id, { stage: i });
								}}
							>
								<b>{v}</b>
								{applications
									.filter((o) => tracks[o.id].stage === i)
									.map((o) => (
										<button
											type="button"
											className="border"
											key={o.id}
											draggable
											onDragStart={(e) =>
												e.dataTransfer.setData("text", String(o.id))
											}
											onClick={() => go(`oferta/${o.id}`)}
										>
											{o.title} {tracks[o.id].date}
										</button>
									))}
							</fieldset>
						))}
					</div>
				</>
			);
		if (current === "Configurações")
			return (
				<>
					{profile(false)}
					<h3>
						{u.email} · {u.verified ? "Verificado" : "Sem verificação"}
					</h3>
					{state?.mail && !u.verified && (
						<button
							type="button"
							onClick={() =>
								post(
									"resend",
									{},
									undefined,
									"Confira o correio configurado no servidor.",
								)
							}
						>
							Reenviar confirmação
						</button>
					)}
					<a
						download="meus-dados.json"
						href={
							"data:application/json;charset=utf-8," +
							encodeURIComponent(
								JSON.stringify({
									...state,
									audit: undefined,
									items: rows.filter((x) => tracks[x.id]),
								}),
							)
						}
					>
						Exportar dados
					</a>
					<button
						type="button"
						onClick={() => {
							if (
								confirm(
									"Excluir sua conta e todos os dados pessoais definitivamente?",
								)
							)
								post("delete", {}, "");
						}}
					>
						Excluir conta
					</button>
				</>
			);
		if (current === "Administração" && u.admin)
			return (
				<>
					<form onSubmit={(e) => post("import", form(e))}>
						<label>
							CSV com cabeçalho · até 500 linhas
							<input
								type="file"
								accept=".csv"
								onChange={async (e) => {
									const f = e.currentTarget.files?.[0],
										a = e.currentTarget.form?.elements.namedItem(
											"csv",
										) as HTMLTextAreaElement;
									if (f) a.value = await f.text();
								}}
							/>
						</label>
						<textarea
							name="csv"
							required
							aria-label="Revisar CSV"
							placeholder={Object.keys(fields).join(",")}
						/>
						<button type="submit" className="primary">
							Publicar CSV revisado
						</button>
					</form>
					<form onSubmit={(e) => post("import", form(e))}>
						<h3>Cadastro manual</h3>
						{Object.entries(fields).map(([k, v], i) => (
							<label key={k}>
								{v}
								<input
									required={i < 7}
									name={k}
									type={k === "deadline" ? "date" : "text"}
								/>
							</label>
						))}
						<button type="submit" className="primary">
							Publicar
						</button>
					</form>
					{state?.audit.map((a) => (
						<p key={a.id}>
							{a.at} UTC · {a.count} inclusões
						</p>
					))}
				</>
			);
		return (
			<>
				<h2>Olá, {name}</h2>
				<div className="grid">
					{[
						["Salvas", rows.filter((o) => tracks[o.id]?.saved).length],
						["Candidaturas", applications.length],
						[
							"Aprovações",
							applications.filter((o) => tracks[o.id].stage === 5).length,
						],
					].map(([x, n]) => (
						<article key={x}>
							<b>{x}</b>
							<h2>{n}</h2>
						</article>
					))}
				</div>
				<h3>
					<CalendarDays /> Próximos prazos e tarefas
				</h3>
				{rows
					.filter(
						(o) => o.deadline || tracks[o.id]?.date || tracks[o.id]?.notes,
					)
					.sort((a, b) =>
						(tracks[a.id]?.date || a.deadline || "z").localeCompare(
							tracks[b.id]?.date || b.deadline || "z",
						),
					)
					.map((o) => (
						<button
							type="button"
							key={o.id}
							onClick={() => go(`oferta/${o.id}`)}
						>
							{tracks[o.id]?.date} {o.deadline} {o.title} ·{" "}
							{tracks[o.id]?.notes}
						</button>
					))}
				{!rows.some(
					(o) => o.deadline || tracks[o.id]?.notes || tracks[o.id]?.date,
				) && <p>Sem prazos ou tarefas registrados.</p>}
				<h3>Recomendadas para você</h3>
				{cards(rank.slice(0, 3))}
				<h3>Atividade recente</h3>
				{history.slice(0, 5).map((h) => (
					<p key={h.id}>
						{h.at} · {rows.find((o) => o.id === h.oid)?.title} ·{" "}
						{stages[h.stage]}
					</p>
				))}
				{!history.length && <p>Suas mudanças de etapa aparecerão aqui.</p>}
			</>
		);
	}
	return (
		<div className="shell">
			{sidebar()}
			<div className="grow panel">
				<div className="bar">
					<button
						type="button"
						className="mobile"
						aria-label="Menu"
						onClick={() => open(!menu)}
					>
						{menu ? <X /> : <Menu />}
					</button>
					<button type="button" className="grow" onClick={() => go("Explorar")}>
						<GraduationCap />
						{selected ? "Voltar ao catálogo" : "Oportunidades"}
					</button>
					{theme}
					<button
						type="button"
						onClick={() => go(u ? "Configurações" : "Entrar")}
					>
						{name || "Entrar"}
					</button>
				</div>
				<main className="content">
					{!selected && current !== "Explorar" && <h2>{current}</h2>}
					{content()}
				</main>
			</div>
			{toast}
		</div>
	);
}
const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
