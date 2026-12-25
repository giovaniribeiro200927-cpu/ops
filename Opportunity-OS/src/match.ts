export type Profile = Record<string, string>;
export type Offer = {
	id: number;
	title: string;
	category: string;
	area: string;
	mode: string;
	institution: string;
	url: string;
	description: string;
	min?: number;
	max?: number;
	school?: string;
	skills?: string;
	desired?: string;
	goal?: string;
	hours?: string;
	location?: string;
	deadline?: string;
	verified?: string;
	benefits?: string;
	pay?: string;
	free?: string;
	steps?: string;
	documents?: string;
};
export const norm = (s = "") =>
	s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").trim();
export const list = (s = "") =>
	s
		.split(/[,;]/)
		.map((v) => v.trim())
		.filter(Boolean);
export const weights = [30, 20, 15, 15, 10, 10];
export function analyze(
	o: Offer,
	p: Profile,
	day = new Date().toISOString().slice(0, 10),
) {
	const missing: string[] = [],
		met: string[] = [],
		unknown: string[] = [];
	function check(label: string, value: string, ok: boolean) {
		(value ? (ok ? met : missing) : unknown).push(label);
	}
	if (o.min || o.max)
		check(
			`Idade ${o.min || 0}–${o.max || "∞"}`,
			p.Idade,
			+p.Idade >= (o.min || 0) && +p.Idade <= (o.max || Infinity),
		);
	const school = norm(p.Escolaridade) === norm(o.school);
	if (o.school) check(o.school, p.Escolaridade, school);
	const has = (v: string) => list(p.Competências).map(norm).includes(norm(v));
	for (const v of list(o.skills)) check(v, p.Competências, has(v));
	const expired = !!o.deadline && o.deadline < day;
	if (expired) missing.push("Prazo encerrado");
	const skills = list([o.skills, o.desired].join(","));
	const topic = norm([o.title, o.area, o.category, o.goal].join(" "));
	const related = (v: string) => list(v).some((x) => topic.includes(norm(x)));
	const factors: [string, boolean, number][] = [
		[
			"Competências",
			!!skills.length,
			skills.filter(has).length / (skills.length || 1),
		],
		["Interesses", true, +related(p.Interesses)],
		["Escolaridade", !!o.school, +school],
		[
			"Modalidade e local",
			!!(o.mode || o.location),
			+(
				(!o.mode || p.Modalidade === o.mode) &&
				(!o.location ||
					[p.Estado, p.Município].map(norm).includes(norm(o.location)))
			),
		],
		["Objetivos", true, +related(p.Objetivos)],
		[
			"Disponibilidade",
			!!o.hours,
			+(norm(p.Disponibilidade) === norm(o.hours)),
		],
	];
	let total = 0,
		points = 0;
	const reasons = factors.flatMap(([label, use, value], i) => {
		if (!use) return [];
		total += weights[i];
		points += value * weights[i];
		return [`${label} ${Math.round(weights[i] * value)}/${weights[i]}`];
	});
	return {
		...o,
		expired,
		missing,
		met,
		unknown,
		reasons,
		score: Math.round((points * 100) / total),
		status: missing.length
			? "Não elegível"
			: unknown.length || !met.length
				? "Informações insuficientes"
				: o.documents
					? "Possivelmente elegível"
					: "Elegível",
	};
}
