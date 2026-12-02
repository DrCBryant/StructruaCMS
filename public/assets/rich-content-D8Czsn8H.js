// admin-src/builder/rich-content.ts
var e = [
	"navy",
	"plum",
	"rust"
];
function t(t) {
	return e.some((e) => e === t);
}
var n = (e) => new TextEncoder().encode(e).length;
function r(e) {
	if (!e) return !0;
	if (n(e) > 2048 || /[\x00-\x20\x7f\\]/.test(e)) return !1;
	if (/^\/(?!\/)|^[?#]/.test(e)) return !0;
	try {
		let t = new URL(e);
		return ["http:", "https:"].includes(t.protocol) && !!t.hostname && !t.username && !t.password;
	} catch {
		return !1;
	}
}
function i(e) {
	if (!e || !r(e)) return !1;
	if (/^\/(?!\/)/.test(e) || /^\?media=[a-f0-9]{32}$/.test(e)) return !0;
	try {
		return new URL(e).protocol === "https:";
	} catch {
		return !1;
	}
}
function a(e) {
	let n = [];
	for (let r of e) {
		if (r.image) {
			let e = {
				type: "image",
				attrs: {
					src: r.image,
					alt: r.alt ?? ""
				}
			};
			r.link && (e.marks = [{
				type: "link",
				attrs: { href: r.link }
			}]), n.push(e);
			continue;
		}
		if (!r.text) continue;
		let e = [];
		(r.format === "bold" || r.format === "bold-italic") && e.push({ type: "bold" }), (r.format === "italic" || r.format === "bold-italic") && e.push({ type: "italic" }), r.underline === "yes" && e.push({ type: "underline" }), r.strike === "yes" && e.push({ type: "strike" }), t(r.color) && e.push({
			type: "textColor",
			attrs: { color: r.color }
		}), r.link && e.push({
			type: "link",
			attrs: { href: r.link }
		}), n.push({
			type: "text",
			text: r.text,
			...e.length ? { marks: e } : {}
		});
	}
	return n;
}
function o(e, t) {
	let n = a(e);
	return {
		type: "paragraph",
		...t && t !== "start" ? { attrs: { align: t } } : {},
		...n.length ? { content: n } : {}
	};
}
function s(e) {
	let t = [];
	for (let n of e) {
		let e = n.type ?? "paragraph", r = o(n.segments ?? [], n.align);
		if (e === "table") t.push({
			type: "table",
			...r.attrs ? { attrs: r.attrs } : {},
			content: (n.rows ?? []).map((e) => ({
				type: "tableRow",
				content: (e.cells ?? []).map((e) => ({
					type: e.header === "yes" ? "tableHeader" : "tableCell",
					attrs: {
						colspan: e.colspan ?? 1,
						rowspan: e.rowspan ?? 1
					},
					content: [o(e.segments ?? [], e.align), ...(e.paragraphs ?? []).map((e) => o(e.segments ?? [], e.align))]
				}))
			}))
		});
		else if (e === "bullet" || e === "numbered") {
			let n = e === "bullet" ? "bulletList" : "orderedList", i = t.at(-1);
			i?.type !== n && (i = {
				type: n,
				content: []
			}, t.push(i)), i.content.push({
				type: "listItem",
				content: [r]
			});
		} else e === "quote" ? t.push({
			type: "blockquote",
			content: [r]
		}) : /^heading[2-6]$/.test(e) ? t.push({
			type: "heading",
			attrs: {
				...r.attrs,
				level: Number(e.at(-1))
			},
			...r.content ? { content: r.content } : {}
		}) : t.push(r);
	}
	return {
		type: "doc",
		content: t.length ? t : [{ type: "paragraph" }]
	};
}
function c(e) {
	let a = [];
	for (let o of e.content ?? []) {
		if (o.type === "image") {
			let e = o.attrs?.src, t = o.attrs?.alt ?? "";
			if (typeof e != "string" || !i(e) || typeof t != "string" || n(t) > 500 || o.attrs?.title != null || o.attrs?.width != null || o.attrs?.height != null) return null;
			let s = "";
			for (let e of o.marks ?? []) {
				if (e.type !== "link" || s || typeof e.attrs?.href != "string" || !r(e.attrs.href)) return null;
				s = e.attrs.href;
			}
			a.push({
				text: "",
				format: "normal",
				link: s,
				image: e,
				alt: t
			});
			continue;
		}
		if (o.type !== "text" || typeof o.text != "string") return null;
		let e, s = !1, c = !1, l = !1, u = !1, d = "";
		for (let n of o.marks ?? []) if (n.type === "bold" && !s) s = !0;
		else if (n.type === "italic" && !c) c = !0;
		else if (n.type === "underline" && !l) l = !0;
		else if (n.type === "strike" && !u) u = !0;
		else if (n.type === "textColor" && !e && t(n.attrs?.color)) e = n.attrs.color;
		else if (n.type === "link" && !d && typeof n.attrs?.href == "string" && r(n.attrs.href)) d = n.attrs.href;
		else return null;
		let f = s ? c ? "bold-italic" : "bold" : c ? "italic" : "normal", p = {
			...e ? { color: e } : {},
			...l ? { underline: "yes" } : {},
			...u ? { strike: "yes" } : {}
		}, m = "", h = 0;
		for (let e of o.text) {
			let t = e.codePointAt(0);
			if (t >= 55296 && t <= 57343) return null;
			let n = t <= 127 ? 1 : t <= 2047 ? 2 : t <= 65535 ? 3 : 4;
			h + n > 4e3 && (a.push({
				text: m,
				format: f,
				link: d,
				...p
			}), m = "", h = 0), m += e, h += n;
		}
		m && a.push({
			text: m,
			format: f,
			link: d,
			...p
		});
	}
	return a.length <= 20 ? a : null;
}
function l(e) {
	let t = e.attrs?.align ?? "start";
	return t === "start" || t === "center" || t === "end" ? t : null;
}
function u(e) {
	let t = [], n = (e, n) => {
		let r = c(n), i = l(n);
		return r === null || i === null || t.length >= 40 ? !1 : (t.push({
			type: e,
			segments: r,
			...i === "start" ? {} : { align: i }
		}), !0);
	};
	if (e.type !== "doc") return null;
	for (let r of e.content ?? []) if (r.type === "paragraph") {
		if (!n("paragraph", r)) return null;
	} else if (r.type === "heading" && Number.isInteger(r.attrs?.level) && r.attrs.level >= 2 && r.attrs.level <= 6) {
		if (!n("heading" + r.attrs.level, r)) return null;
	} else if (r.type === "blockquote") {
		if (r.content?.length !== 1 || r.content[0].type !== "paragraph" || !n("quote", r.content[0])) return null;
	} else if (r.type === "bulletList" || r.type === "orderedList") {
		if (r.type === "orderedList" && (r.attrs?.start ?? 1) !== 1) return null;
		for (let e of r.content ?? []) if (e.type !== "listItem" || e.content?.length !== 1 || e.content[0].type !== "paragraph" || !n(r.type === "bulletList" ? "bullet" : "numbered", e.content[0])) return null;
	} else if (r.type === "table") {
		if (t.length >= 40 || !r.content?.length || r.content.length > 20) return null;
		let e = [], n = Array.from({ length: r.content.length }, () => /* @__PURE__ */ new Set());
		for (let [t, i] of r.content.entries()) {
			if (i.type !== "tableRow" || (i.content?.length ?? 0) > 10) return null;
			let r = 0, a = [];
			for (let e of i.content ?? []) {
				let i = e.attrs?.colspan ?? 1, o = e.attrs?.rowspan ?? 1;
				if (!["tableCell", "tableHeader"].includes(e.type ?? "") || !Number.isInteger(i) || i < 1 || !Number.isInteger(o) || o < 1 || e.attrs?.colwidth != null || !e.content?.length || e.content.length > 10 || e.content.some((e) => e.type !== "paragraph")) return null;
				for (; n[t].has(r);) r++;
				let s = r + i, u = t + o;
				if (s > 10 || u > n.length) return null;
				for (let e = t; e < u; e++) for (let t = r; t < s; t++) {
					if (n[e].has(t)) return null;
					n[e].add(t);
				}
				r = s;
				let d = [];
				for (let t of e.content) {
					let e = c(t), n = l(t);
					if (e === null || n === null) return null;
					d.push({
						segments: e,
						...n === "start" ? {} : { align: n }
					});
				}
				let [f, ...p] = d;
				a.push({
					header: e.type === "tableHeader" ? "yes" : "no",
					...f,
					...p.length ? { paragraphs: p } : {},
					...i === 1 ? {} : { colspan: i },
					...o === 1 ? {} : { rowspan: o }
				});
			}
			e.push({ cells: a });
		}
		let i = n[0].size;
		if (i === 0 || n.some((e) => e.size !== i || Math.max(...e) !== i - 1)) return null;
		let a = l(r);
		if (a === null) return null;
		t.push({
			type: "table",
			segments: [],
			rows: e,
			...a === "start" ? {} : { align: a }
		});
	} else return null;
	return t;
}
export { i as a, s as i, t as n, r as o, e as r, u as t };
