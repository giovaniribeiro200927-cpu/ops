import { google, enabled } from "./google.js";
import express from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { randomBytes, createHash, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { z } from "zod";
import { parse } from "csv-parse/sync";
import mail from "nodemailer";
const env = process.env,
	port = Number(env.PORT || 3000),
	origin = env.ORIGIN || `http://localhost:${port}`;
const db = new DatabaseSync(env.DB || "private.sqlite"),
	q = (s) => db.prepare(s);
db.exec(readFileSync("001.sql", "utf8"));
function insert(items, uid) {
	db.exec("BEGIN IMMEDIATE");
	try {
		let n = 0;
		for (const x of items)
			n += q(
				"insert into opportunities(url,data) values(?,?) on conflict(url) do nothing",
			).run(x.url, JSON.stringify(x)).changes;
		if (uid) q("insert into audit(uid,count) values(?,?)").run(uid, n);
		db.exec("COMMIT");
		return n;
	} catch (e) {
		db.exec("ROLLBACK");
		throw e;
	}
}
insert(JSON.parse(readFileSync("catalog.json")), null);
const app = express(),
	random = () => randomBytes(32).toString("hex"),
	digest = (x) => createHash("sha256").update(x).digest("hex");
const token = (id, kind, minutes = 30) => {
	const t = random();
	q("delete from tokens where expires<?").run(Date.now());
	q("insert into tokens values(?,?,?,?)").run(
		digest(t),
		id,
		kind,
		Date.now() + minutes * 60000,
	);
	return t;
};
const lookup = (t, k) =>
	q(
		"select users.* from tokens join users on users.id=uid where key=? and kind=? and expires>?",
	).get(digest(t), k, Date.now());
async function send(u, k) {
	const link = `${origin}/#${k}=${token(u.id, k)}`;
	if (env.SMTP_URL)
		await mail.createTransport(env.SMTP_URL).sendMail({
			from: env.FROM,
			to: u.email,
			subject:
				"Opportunity OS • " +
				(k === "verify" ? "Confirmar e-mail" : "Redefinir senha"),
			text: link,
		});
	else if (env.DEV_MAIL === "1" && env.NODE_ENV !== "production")
		console.log(link);
}
const str = z.string().trim().max(500),
	password = z.string().min(10).max(128);
const fields = [
	"Nome",
	"Idade",
	"Estado",
	"Município",
	"Escolaridade",
	"Interesses",
	"Competências",
	"Objetivos",
	"Disponibilidade",
	"Modalidade",
];
const opportunity = z
	.object({
		url: z.url({ protocol: /^https$/ }).transform((v) => {
			const u = new URL(v);
			u.hash = "";
			return u.href;
		}),
		title: str.min(2),
		institution: str.min(2),
		category: str.min(2),
		description: str.min(2),
		mode: str,
		area: str,
		deadline: z.union([z.iso.date(), z.literal("")]).optional(),
		min: z.coerce.number().int().min(0).max(100).optional(),
		max: z.preprocess(
			(v) => (v === "" ? undefined : v),
			z.coerce.number().int().positive().max(100).optional(),
		),
		...Object.fromEntries(
			[
				"location",
				"school",
				"skills",
				"desired",
				"hours",
				"benefits",
				"documents",
				"steps",
				"goal",
				"free",
				"pay",
			].map((k) => [k, str.optional()]),
		),
	})
	.refine((x) => !x.max || x.max >= (x.min || 0));
app.use(
	helmet({
		strictTransportSecurity: origin.startsWith("https"),
		contentSecurityPolicy: {
			directives: { "upgrade-insecure-requests": null },
		},
	}),
);
app.use(
	"/api",
	rateLimit({ windowMs: 60000, limit: 180 }),
	express.json({ limit: "1mb" }),
	(req, res, next) => {
		res.set("Cache-Control", "no-store");
		if (
			req.method === "POST" &&
			(!req.is("application/json") || req.headers.origin !== origin)
		)
			return res.sendStatus(403);
		req.user = lookup(
			req.headers.cookie?.match(/(?:^|; )sid=(\w+)/)?.[1] || "",
			"session",
		);
		next();
	},
);
google(app, origin, q, token);
const admin = (u) => Boolean(u?.verified && u.email === env.ADMIN_EMAIL);
app.get("/api/state", (r, s) => {
	const u = r.user,
		id = u?.id;
	s.json({
		google: enabled,
		mail: Boolean(
			env.SMTP_URL || (env.DEV_MAIL === "1" && env.NODE_ENV !== "production"),
		),
		items: q("select * from opportunities")
			.all()
			.map((x) => ({ ...JSON.parse(x.data), id: x.id })),
		user: u && {
			email: u.email,
			verified: u.verified,
			profile: JSON.parse(u.profile),
			admin: admin(u),
		},
		tracks: id
			? Object.fromEntries(
					q("select * from tracking where uid=?")
						.all(id)
						.map((x) => [x.oid, JSON.parse(x.data)]),
				)
			: {},
		history: id
			? q(
					"select rowid as id,oid,CAST(stage AS INTEGER) AS stage,at from history where uid=? order by rowid desc",
				).all(id)
			: [],
		audit: admin(u)
			? q(
					"select rowid as id,count,at from audit order by rowid desc limit 20",
				).all()
			: [],
	});
});
app.post(
	"/api/auth/:action",
	rateLimit({ windowMs: 600000, limit: 30 }),
	async (r, s) => {
		const a = r.params.action,
			b = r.body;
		if (a === "verify" || a === "reset") {
			const u = lookup(str.parse(b.token), a);
			if (!u) return s.sendStatus(400);
			if (a === "verify") q("update users set verified=1 where id=?").run(u.id);
			else {
				const salt = random(),
					key = await promisify(scrypt)(password.parse(b.password), salt, 64);
				if (!lookup(b.token, a)) return s.sendStatus(400);
				q("update users set hash=? where id=?").run(
					`${salt}:${key.toString("hex")}`,
					u.id,
				);
				q("delete from tokens where uid=?").run(u.id);
			}
			q("delete from tokens where key=?").run(digest(b.token));
			return s.json({});
		}
		const email = z.email().max(254).parse(b.email).toLowerCase();
		let u = q("select * from users where email=?").get(email);
		if (a === "forgot") {
			if (u) send(u, "reset").catch(() => console.error("SMTP"));
			return s.json({});
		}
		const salt = a === "login" && u ? u.hash.split(":")[0] : random(),
			key = await promisify(scrypt)(password.parse(b.password), salt, 64);
		if (a === "signup") {
			if (
				!q("insert or ignore into users(email,hash) values(?,?)").run(
					email,
					`${salt}:${key.toString("hex")}`,
				).changes
			)
				return s.sendStatus(409);
			u = q("select * from users where email=?").get(email);
			send(u, "verify").catch(() => console.error("SMTP"));
		} else if (
			a !== "login" ||
			!u ||
			!timingSafeEqual(key, Buffer.from(u.hash.split(":")[1], "hex")) ||
			!q("select id from users where hash=? and id=?").get(u.hash, u.id)
		)
			return s.sendStatus(401);
		s.cookie("sid", token(u.id, "session", 10080), {
			httpOnly: true,
			sameSite: "lax",
			secure: origin.startsWith("https"),
			maxAge: 604800000,
		}).json({});
	},
);
app.post("/api/:action", async (r, s) => {
	const u = r.user,
		b = r.body;
	if (!u) return s.sendStatus(401);
	switch (r.params.action) {
		case "profile": {
			const p = z.partialRecord(z.enum(fields), str).parse(b);
			if (p.Idade && !/^([1-9]\d?)$/.test(p.Idade)) return s.sendStatus(400);
			q("update users set profile=? where id=?").run(JSON.stringify(p), u.id);
			break;
		}
		case "track": {
			const t = z
				.object({
					id: z.number().int(),
					saved: z.boolean().optional(),
					stage: z.number().int().min(0).max(6).optional(),
					notes: z.string().max(3000).optional(),
					date: z.union([z.iso.date(), z.literal("")]).optional(),
					done: z.array(str).max(100).optional(),
				})
				.parse(b);
			if (!q("select id from opportunities where id=?").get(t.id))
				return s.sendStatus(400);
			const old = JSON.parse(
				q("select data from tracking where uid=? and oid=?").get(u.id, t.id)
					?.data || "{}",
			);
			q("insert or replace into tracking values(?,?,?)").run(
				u.id,
				t.id,
				JSON.stringify(t),
			);
			if (t.stage !== undefined && old.stage !== t.stage)
				q("insert into history(uid,oid,stage) values(?,?,?)").run(
					u.id,
					t.id,
					t.stage,
				);
			break;
		}
		case "import": {
			if (!admin(u)) return s.sendStatus(403);
			let rows;
			try {
				rows = b.csv
					? parse(b.csv, {
							columns: true,
							trim: true,
							bom: true,
							skip_empty_lines: true,
						})
					: [b];
			} catch {
				return s.sendStatus(400);
			}
			return s.json({
				count: insert(z.array(opportunity).min(1).max(500).parse(rows), u.id),
			});
		}
		case "resend":
			await send(u, "verify");
			break;
		case "delete":
			q("delete from users where id=?").run(u.id);
			s.clearCookie("sid");
			break;
		case "logout":
			q("delete from tokens where uid=? and kind='session'").run(u.id);
			s.clearCookie("sid");
			break;
		default:
			return s.sendStatus(404);
	}
	s.json({});
});
app.use(express.static("dist"));
app.use((e, _r, s, _next) => {
	console.error(e.name);
	s.sendStatus(e instanceof z.ZodError || e.status === 400 ? 400 : 500);
});
app.listen(port, env.HOST || "127.0.0.1");
