import { randomBytes, createHash } from "node:crypto";
const { GOOGLE_CLIENT_ID: client_id, GOOGLE_CLIENT_SECRET: client_secret } =
	process.env;
export const enabled = Boolean(client_id && client_secret);
export function google(app, origin, q, token) {
	if (!enabled) return;
	const redirect_uri = `${origin}/api/google/callback`;
	const options = {
		httpOnly: true,
		sameSite: "lax",
		secure: origin.startsWith("https"),
	};
	const challenge = (v) => createHash("sha256").update(v).digest("base64url");
	app.get("/api/google", (_r, s) => {
		const verifier = randomBytes(48).toString("hex");
		s.cookie("oauth", verifier, { ...options, maxAge: 600000 });
		s.redirect(
			"https://accounts.google.com/o/oauth2/v2/auth?" +
				new URLSearchParams({
					client_id,
					redirect_uri,
					response_type: "code",
					scope: "openid email",
					state: challenge(`state${verifier}`),
					code_challenge: challenge(verifier),
					code_challenge_method: "S256",
				}),
		);
	});
	app.get("/api/google/callback", async (r, s) => {
		const verifier = r.headers.cookie?.match(/(?:^|; )oauth=(\w+)/)?.[1];
		s.clearCookie("oauth");
		if (
			!verifier ||
			r.query.state !== challenge(`state${verifier}`) ||
			typeof r.query.code !== "string"
		)
			return s.sendStatus(400);
		const auth = await fetch("https://oauth2.googleapis.com/token", {
			method: "POST",
			body: new URLSearchParams({
				client_id,
				client_secret,
				redirect_uri,
				code: r.query.code,
				code_verifier: verifier,
				grant_type: "authorization_code",
			}),
		});
		if (!auth.ok) return s.sendStatus(401);
		const access = await auth.json();
		const result = await fetch(
			"https://openidconnect.googleapis.com/v1/userinfo",
			{ headers: { Authorization: `Bearer ${access.access_token}` } },
		);
		if (!result.ok) return s.sendStatus(401);
		const { sub, email, email_verified } = await result.json();
		if (!sub || !email || email_verified !== true) return s.sendStatus(403);
		let u = q("select id from users where google=?").get(sub);
		if (!u) {
			const added = q(
				"insert or ignore into users(email,hash,google,verified) values(?,?,?,1)",
			).run(
				email.toLowerCase(),
				`${randomBytes(32).toString("hex")}:${randomBytes(64).toString("hex")}`,
				sub,
			);
			if (!added.changes)
				return s.status(409).send("E-mail já cadastrado. Entre com sua senha.");
			u = { id: added.lastInsertRowid };
		}
		s.cookie("sid", token(u.id, "session", 10080), {
			...options,
			maxAge: 604800000,
		}).redirect("/");
	});
}
