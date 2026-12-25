import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { chromium } from "playwright-core";
import { analyze } from "../src/match.ts";
test("requisito obrigatório prevalece mesmo com 100%", () => {
	const o = { min: 18, title: "Python", area: "TI", category: "Curso" };
	const result = analyze(o, {
		Idade: "16",
		Interesses: "Python",
		Objetivos: "TI",
	});
	assert.equal(result.score, 100);
	assert.equal(result.status, "Não elegível");
	assert.equal(analyze(o, {}).status, "Informações insuficientes");
	assert.equal(analyze(o, { Idade: "18" }).status, "Elegível");
	assert.equal(
		analyze({ ...o, deadline: "2000-01-01" }, { Idade: "18" }).expired,
		true,
	);
});
test("fluxos isolados", async (t) => {
	const origin = "http://127.0.0.1:39541";
	const server = spawn(process.execPath, ["server.js"], {
		env: {
			PORT: "39541",
			DB: ":memory:",
			ORIGIN: origin,
			DEV_MAIL: "1",
			ADMIN_EMAIL: "admin@example.org",
		},
	});
	t.after(() => server.kill());
	server.stderr.pipe(process.stderr);
	for (let i = 0; i < 60; i++) {
		try {
			await fetch(`${origin}/api/state`);
			break;
		} catch {
			await new Promise((r) => setTimeout(r, 80));
		}
	}
	await t.test(
		"controle de acesso, verificação, CSV, duplicação e privacidade",
		async () => {
			let cookie = "";
			async function post(url, b) {
				const r = await fetch(`${origin}/api/${url}`, {
					method: "POST",
					headers: { origin, cookie, "Content-Type": "application/json" },
					body: JSON.stringify(b),
				});
				cookie = r.headers.get("set-cookie")?.split(";")[0] || cookie;
				return r;
			}
			const link = once(server.stdout, "data");
			assert.equal(
				(
					await post("auth/signup", {
						email: "admin@example.org",
						password: "abcdefghijkl",
					})
				).status,
				200,
			);
			const csv =
				"title,url,institution,category,area,mode,description\nTeste,https://example.org,Teste,Curso,TI,Remoto,Teste";
			assert.equal((await post("import", { csv })).status, 403);
			assert.equal(
				(
					await post("auth/verify", {
						token: String((await link)[0])
							.trim()
							.split("=")[1],
					})
				).status,
				200,
			);
			for (const count of [1, 0])
				assert.deepEqual(await (await post("import", { csv })).json(), {
					count,
				});
			await post("track", { id: 1, saved: true });
			assert.deepEqual(
				(await (await fetch(`${origin}/api/state`)).json()).tracks,
				{},
			);
			const owner = cookie;
			cookie = "";
			await post("auth/signup", {
				email: "second@example.org",
				password: "abcdefghijkl",
			});
			assert.deepEqual(
				(
					await (
						await fetch(`${origin}/api/state`, { headers: { cookie } })
					).json()
				).tracks,
				{},
			);
			cookie = owner;
			await post("delete", {});
			assert.equal((await post("track", { id: 1 })).status, 401);
		},
	);
	await t.test(
		"recuperação invalida sessões e impede reutilização",
		async () => {
			const call = (path, b) =>
				fetch(`${origin}/api/auth/${path}`, {
					method: "POST",
					headers: { origin, "Content-Type": "application/json" },
					body: JSON.stringify(b),
				});
			const email = "reset@example.org",
				password = "abcdefghijkl";
			const signup = once(server.stdout, "data");
			const response = await call("signup", { email, password });
			const cookie = response.headers.get("set-cookie").split(";")[0];
			await signup;
			const wait = once(server.stdout, "data");
			await call("forgot", { email });
			const token = String((await wait)[0])
				.trim()
				.split("=")[1];
			for (const status of [200, 400])
				assert.equal(
					(await call("reset", { token, password: "senha-teste-2" })).status,
					status,
				);
			assert.equal(
				(
					await (
						await fetch(`${origin}/api/state`, { headers: { cookie } })
					).json()
				).user,
				undefined,
			);
			assert.equal((await call("login", { email, password })).status, 401);
			assert.equal(
				(await call("login", { email, password: "senha-teste-2" })).status,
				200,
			);
		},
	);
	await t.test(
		"Chromium: cadastro, perfil, favoritos, candidatura e histórico",
		async () => {
			const browser = await chromium.launch({
				executablePath: process.env.CHROME || "/usr/bin/chromium",
				args: ["--no-sandbox"],
			});
			try {
				const page = await browser.newPage({
					viewport: { width: 1440, height: 970 },
				});
				page.setDefaultTimeout(4000);
				page.on("pageerror", console.error);
				await page.goto(origin);
				const click = (name) =>
					page.getByRole("button", { name, exact: true }).first().click();
				await page.locator("h1").waitFor();
				await page.evaluate(() => document.fonts.ready);
				await page.screenshot({ path: "/tmp/landing.png" });
				await click("Começar gratuitamente");
				await page.fill("[name=email]", "ana@example.org");
				await page.fill("[name=password]", "teste-1234567");
				await click("Cadastrar");
				await page.fill("[name=Nome]", "Ana");
				await click("Continuar");
				await page.fill("[name=Interesses]", "Python");
				await click("Continuar");
				await click("Salvar perfil");
				await page.locator("article").first().waitFor();
				assert.equal(await page.locator("article").count(), 10);
				await click("Ver detalhes");
				await click("Salvar");
				await page.getByText("Remover dos salvos").waitFor();
				await click("Acompanhar candidatura");
				await page.selectOption("[name=stage]", "2");
				await click("Salvar candidatura");
				await page.locator(".board button").waitFor();
				await page.reload();
				await page.locator(".board button").click();
				await page.getByText(/UTC · Inscrição realizada/).waitFor();
				await page.setViewportSize({ width: 375, height: 812 });
				assert.ok(
					await page.evaluate(
						() => document.documentElement.scrollWidth <= innerWidth,
					),
				);
			} finally {
				await browser.close();
			}
		},
	);
});
