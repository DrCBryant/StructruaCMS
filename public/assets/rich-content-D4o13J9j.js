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
	return typeof e == "string" && /^\?media=[a-f0-9]{32}$/.test(e);
}
function o(e) {
	let n = [];
	for (let r of e) {
		if (r.audio || r.video) {
			n.push({
				type: r.audio ? "inlineAudio" : "inlineVideo",
				attrs: { src: r.audio || r.video }
			});
			continue;
		}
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
function s(e, t) {
	let n = o(e);
	return {
		type: "paragraph",
		...t && t !== "start" ? { attrs: { align: t } } : {},
		...n.length ? { content: n } : {}
	};
}
function c(e) {
	let t = [];
	for (let n of e) {
		let e = n.type ?? "paragraph", r = s(n.segments ?? [], n.align);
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
					content: [s(e.segments ?? [], e.align), ...(e.paragraphs ?? []).map((e) => s(e.segments ?? [], e.align))]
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
function l(e) {
	let o = [];
	for (let s of e.content ?? []) {
		if (s.type === "inlineAudio" || s.type === "inlineVideo") {
			if (!a(s.attrs?.src) || s.marks?.length) return null;
			o.push({
				text: "",
				format: "normal",
				link: "",
				[s.type === "inlineAudio" ? "audio" : "video"]: s.attrs.src
			});
			continue;
		}
		if (s.type === "image") {
			let e = s.attrs?.src, t = s.attrs?.alt ?? "";
			if (typeof e != "string" || !i(e) || typeof t != "string" || n(t) > 500 || s.attrs?.title != null || s.attrs?.width != null || s.attrs?.height != null) return null;
			let a = "";
			for (let e of s.marks ?? []) {
				if (e.type !== "link" || a || typeof e.attrs?.href != "string" || !r(e.attrs.href)) return null;
				a = e.attrs.href;
			}
			o.push({
				text: "",
				format: "normal",
				link: a,
				image: e,
				alt: t
			});
			continue;
		}
		if (s.type !== "text" || typeof s.text != "string") return null;
		let e, c = !1, l = !1, u = !1, d = !1, f = "";
		for (let n of s.marks ?? []) if (n.type === "bold" && !c) c = !0;
		else if (n.type === "italic" && !l) l = !0;
		else if (n.type === "underline" && !u) u = !0;
		else if (n.type === "strike" && !d) d = !0;
		else if (n.type === "textColor" && !e && t(n.attrs?.color)) e = n.attrs.color;
		else if (n.type === "link" && !f && typeof n.attrs?.href == "string" && r(n.attrs.href)) f = n.attrs.href;
		else return null;
		let p = c ? l ? "bold-italic" : "bold" : l ? "italic" : "normal", m = {
			...e ? { color: e } : {},
			...u ? { underline: "yes" } : {},
			...d ? { strike: "yes" } : {}
		}, h = "", g = 0;
		for (let e of s.text) {
			let t = e.codePointAt(0);
			if (t >= 55296 && t <= 57343) return null;
			let n = t <= 127 ? 1 : t <= 2047 ? 2 : t <= 65535 ? 3 : 4;
			g + n > 4e3 && (o.push({
				text: h,
				format: p,
				link: f,
				...m
			}), h = "", g = 0), h += e, g += n;
		}
		h && o.push({
			text: h,
			format: p,
			link: f,
			...m
		});
	}
	return o.length <= 20 ? o : null;
}
function u(e) {
	let t = e.attrs?.align ?? "start";
	return t === "start" || t === "center" || t === "end" ? t : null;
}
function d(e) {
	let t = [], n = (e, n) => {
		let r = l(n), i = u(n);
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
				let s = r + i, c = t + o;
				if (s > 10 || c > n.length) return null;
				for (let e = t; e < c; e++) for (let t = r; t < s; t++) {
					if (n[e].has(t)) return null;
					n[e].add(t);
				}
				r = s;
				let d = [];
				for (let t of e.content) {
					let e = l(t), n = u(t);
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
		let a = u(r);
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
export { i as a, c as i, t as n, r as o, e as r, a as s, d as t };
