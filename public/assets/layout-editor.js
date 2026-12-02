// node_modules/@vue/shared/dist/shared.esm-bundler.js
// @__NO_SIDE_EFFECTS__
function e(e) {
	let t = /* @__PURE__ */ Object.create(null);
	for (let n of e.split(",")) t[n] = 1;
	return (e) => e in t;
}
var t = {}, n = [], r = () => {}, i = () => !1, a = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && (e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), o = (e) => e.startsWith("onUpdate:"), s = Object.assign, c = (e, t) => {
	let n = e.indexOf(t);
	n > -1 && e.splice(n, 1);
}, l = Object.prototype.hasOwnProperty, u = (e, t) => l.call(e, t), d = Array.isArray, f = (e) => x(e) === "[object Map]", p = (e) => x(e) === "[object Set]", m = (e) => x(e) === "[object Date]", h = (e) => typeof e == "function", g = (e) => typeof e == "string", _ = (e) => typeof e == "symbol", v = (e) => typeof e == "object" && !!e, y = (e) => (v(e) || h(e)) && h(e.then) && h(e.catch), b = Object.prototype.toString, x = (e) => b.call(e), S = (e) => x(e).slice(8, -1), C = (e) => x(e) === "[object Object]", w = (e) => g(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, ee = /* @__PURE__ */ e(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), te = 1e4, T = (e) => {
	let t = /* @__PURE__ */ Object.create(null), n = 0;
	return ((r) => {
		let i = t[r];
		return i === void 0 ? (++n > te && (t = /* @__PURE__ */ Object.create(null), n = 1), t[r] = e(r)) : i;
	});
}, ne = /-\w/g, E = /* @__PURE__ */ T((e) => e.replace(ne, (e) => e.slice(1).toUpperCase())), re = /\B([A-Z])/g, D = /* @__PURE__ */ T((e) => e.replace(re, "-$1").toLowerCase()), ie = /* @__PURE__ */ T((e) => e.charAt(0).toUpperCase() + e.slice(1)), O = /* @__PURE__ */ T((e) => e ? `on${ie(e)}` : ""), k = (e, t) => !Object.is(e, t), ae = (e, ...t) => {
	for (let n = 0; n < e.length; n++) e[n](...t);
}, oe = (e, t, n, r = !1) => {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		writable: r,
		value: n
	});
}, se = (e) => {
	let t = parseFloat(e);
	return isNaN(t) ? e : t;
}, ce, le = () => ce ||= typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {};
function ue(e) {
	if (d(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = g(r) ? A(r) : ue(r);
			if (i) for (let e in i) t[e] = i[e];
		}
		return t;
	}
	if (g(e) || v(e)) return e;
}
var de = /;(?![^(]*\))/g, fe = /:([^]+)/, pe = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function A(e) {
	let t = {};
	return e.replace(pe, (e) => e.startsWith("/*") ? "" : e).split(de).forEach((e) => {
		if (e) {
			let n = e.split(fe);
			n.length > 1 && (t[n[0].trim()] = n[1].trim());
		}
	}), t;
}
function me(e) {
	let t = "";
	if (g(e)) t = e;
	else if (d(e)) for (let n = 0; n < e.length; n++) {
		let r = me(e[n]);
		r && (t += r + " ");
	}
	else if (v(e)) for (let n in e) e[n] && (t += n + " ");
	return t.trim();
}
var j = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", he = /* @__PURE__ */ e(j);
j + "";
function ge(e) {
	return !!e || e === "";
}
function _e(e, t, n) {
	if (e.length !== t.length) return !1;
	let r = !0;
	for (let i = 0; r && i < e.length; i++) r = xe(e[i], t[i], n);
	return r;
}
function ve(e, t, n) {
	if (e.size !== t.size) return !1;
	let r = Array.from(t), i = new Uint8Array(r.length);
	for (let t of e) {
		let e = -1;
		for (let a = 0; a < r.length; a++) if (!i[a] && xe(t, r[a], n)) {
			e = a;
			break;
		}
		if (e < 0) return !1;
		i[e] = 1;
	}
	return !0;
}
function ye(e, t, n) {
	let r = f(e), i = f(t);
	if (r || i || (r = p(e), i = p(t), r || i)) return r && i ? ve(e, t, n) : !1;
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (let r in e) {
		let i = u(e, r), a = u(t, r);
		if (i && !a || !i && a || !xe(e[r], t[r], n)) return !1;
	}
	return Se(e) === Se(t);
}
function be(e, t, n, r) {
	n ||= [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
	let [i, a] = n;
	if (i.has(e) || a.has(t)) return i.get(e) === t && a.get(t) === e;
	i.set(e, t), a.set(t, e);
	let o = r(e, t, n);
	return i.delete(e), a.delete(t), o;
}
function xe(e, t, n) {
	if (e === t) return !0;
	let r = m(e), i = m(t);
	return r || i ? r && i ? e.getTime() === t.getTime() : !1 : (r = _(e), i = _(t), r || i ? e === t : (r = d(e), i = d(t), r || i ? r && i ? be(e, t, n, _e) : !1 : (r = v(e), i = v(t), r || i ? !r || !i ? !1 : be(e, t, n, ye) : String(e) === String(t))));
}
function Se(e) {
	return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? x(e) : String(e);
}
// node_modules/@vue/reactivity/dist/reactivity.esm-bundler.js
var M, Ce = class {
	constructor(e = !1) {
		this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && M && (M.active ? (this.parent = M, this.index = (M.scopes || (M.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
	}
	get active() {
		return this._active;
	}
	pause() {
		if (this._active) {
			this._isPaused = !0;
			let e, t;
			if (this.scopes) {
				let n = this.scopes.slice();
				for (e = 0, t = n.length; e < t; e++) n[e].pause();
			}
			for (e = 0, t = this.effects.length; e < t; e++) this.effects[e].pause();
		}
	}
	resume() {
		if (this._active && this._isPaused) {
			this._isPaused = !1;
			let e, t;
			if (this.scopes) {
				let n = this.scopes.slice();
				for (e = 0, t = n.length; e < t; e++) n[e].resume();
			}
			let n = this.effects.slice();
			for (e = 0, t = n.length; e < t; e++) n[e].resume();
		}
	}
	run(e) {
		if (this._active) {
			let t = M;
			try {
				return M = this, e();
			} finally {
				M = t;
			}
		}
	}
	on() {
		++this._on === 1 && (this.prevScope = M, M = this);
	}
	off() {
		if (this._on > 0 && --this._on === 0) {
			if (M === this) M = this.prevScope;
			else {
				let e = M;
				for (; e;) {
					if (e.prevScope === this) {
						e.prevScope = this.prevScope;
						break;
					}
					e = e.prevScope;
				}
			}
			this.prevScope = void 0;
		}
	}
	stop(e) {
		if (this._active) {
			this._active = !1;
			let t, n;
			for (t = 0, n = this.effects.length; t < n; t++) this.effects[t].stop();
			for (this.effects.length = 0, t = 0, n = this.cleanups.length; t < n; t++) this.cleanups[t]();
			if (this.cleanups.length = 0, this.scopes) {
				let e = this.scopes.slice();
				for (t = 0, n = e.length; t < n; t++) e[t].stop(!0);
				this.scopes.length = 0;
			}
			if (!this.detached && this.parent && !e) {
				let e = this.parent.scopes.pop();
				e && e !== this && (this.parent.scopes[this.index] = e, e.index = this.index);
			}
			this.parent = void 0;
		}
	}
};
function we() {
	return M;
}
var N, Te = /* @__PURE__ */ new WeakSet(), Ee = class {
	constructor(e) {
		this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, M && (M.active ? M.effects.push(this) : this.flags &= -2);
	}
	pause() {
		this.flags |= 64;
	}
	resume() {
		this.flags & 64 && (this.flags &= -65, Te.has(this) && (Te.delete(this), this.trigger()));
	}
	notify() {
		this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Ae(this);
	}
	run() {
		if (!(this.flags & 1)) return this.fn();
		this.flags |= 2, He(this), Ne(this);
		let e = N, t = P;
		N = this, P = !0;
		try {
			return this.fn();
		} finally {
			Pe(this), N = e, P = t, this.flags &= -3;
		}
	}
	stop() {
		if (this.flags & 1) {
			for (let e = this.deps; e; e = e.nextDep) Le(e);
			this.deps = this.depsTail = void 0, He(this), this.onStop && this.onStop(), this.flags &= -2;
		}
	}
	trigger() {
		this.flags & 64 ? Te.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
	}
	runIfDirty() {
		Fe(this) && this.run();
	}
	get dirty() {
		return Fe(this);
	}
}, De = 0, Oe, ke;
function Ae(e, t = !1) {
	e.flags |= 8, t ? (e.next = ke, ke = e) : (e.next = Oe, Oe = e);
}
function je() {
	De++;
}
function Me() {
	if (--De > 0) return;
	if (ke) {
		let e = ke;
		for (ke = void 0; e;) {
			let t = e.next;
			e.next = void 0, e.flags &= -9, e = t;
		}
	}
	let e;
	for (; Oe;) {
		let t = Oe;
		for (Oe = void 0; t;) {
			let n = t.next;
			if (t.next = void 0, t.flags &= -9, t.flags & 1) try {
				t.trigger();
			} catch (t) {
				e ||= t;
			}
			t = n;
		}
	}
	if (e) throw e;
}
function Ne(e) {
	for (let t = e.deps; t; t = t.nextDep) t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Pe(e) {
	let t, n = e.depsTail, r = n;
	for (; r;) {
		let e = r.prevDep;
		r.version === -1 ? (r === n && (n = e), Le(r), Re(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = e;
	}
	e.deps = t, e.depsTail = n;
}
function Fe(e) {
	for (let t = e.deps; t; t = t.nextDep) if (t.dep.version !== t.version || t.dep.computed && (Ie(t.dep.computed) || t.dep.version !== t.version)) return !0;
	return !!e._dirty;
}
function Ie(e) {
	if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Ue) || (e.globalVersion = Ue, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Fe(e)))) return;
	e.flags |= 2;
	let t = e.dep, n = N, r = P;
	N = e, P = !0;
	try {
		Ne(e);
		let n = e.fn(e._value);
		(t.version === 0 || k(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
	} catch (e) {
		throw t.version++, e;
	} finally {
		N = n, P = r, Pe(e), e.flags &= -3;
	}
}
function Le(e, t = !1) {
	let { dep: n, prevSub: r, nextSub: i } = e;
	if (r && (r.nextSub = i, e.prevSub = void 0), i && (i.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
		n.computed.flags &= -5;
		for (let e = n.computed.deps; e; e = e.nextDep) Le(e, !0);
	}
	!t && !--n.sc && n.map && n.map.delete(n.key);
}
function Re(e) {
	let { prevDep: t, nextDep: n } = e;
	t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
var P = !0, ze = [];
function Be() {
	ze.push(P), P = !1;
}
function Ve() {
	let e = ze.pop();
	P = e === void 0 || e;
}
function He(e) {
	let { cleanup: t } = e;
	if (e.cleanup = void 0, t) {
		let e = N;
		N = void 0;
		try {
			t();
		} finally {
			N = e;
		}
	}
}
var Ue = 0, We = class {
	constructor(e, t) {
		this.sub = e, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
	}
}, Ge = class {
	constructor(e) {
		this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
	}
	track(e) {
		if (!N || !P || N === this.computed) return;
		let t = this.activeLink;
		if (t === void 0 || t.sub !== N) t = this.activeLink = new We(N, this), N.deps ? (t.prevDep = N.depsTail, N.depsTail.nextDep = t, N.depsTail = t) : N.deps = N.depsTail = t, Ke(t);
		else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
			let e = t.nextDep;
			e.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = e), t.prevDep = N.depsTail, t.nextDep = void 0, N.depsTail.nextDep = t, N.depsTail = t, N.deps === t && (N.deps = e);
		}
		return t;
	}
	trigger(e) {
		this.version++, Ue++, this.notify(e);
	}
	notify(e) {
		je();
		try {
			for (let e = this.subs; e; e = e.prevSub) e.sub.notify() && e.sub.dep.notify();
		} finally {
			Me();
		}
	}
};
function Ke(e) {
	if (e.dep.sc++, e.sub.flags & 4) {
		let t = e.dep.computed;
		if (t && !e.dep.subs) {
			t.flags |= 20;
			for (let e = t.deps; e; e = e.nextDep) Ke(e);
		}
		let n = e.dep.subs;
		n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
	}
}
var qe = /* @__PURE__ */ new WeakMap(), Je = /* @__PURE__ */ Symbol(""), Ye = /* @__PURE__ */ Symbol(""), Xe = /* @__PURE__ */ Symbol("");
function F(e, t, n) {
	if (P && N) {
		let t = qe.get(e);
		t || qe.set(e, t = /* @__PURE__ */ new Map());
		let r = t.get(n);
		r || (t.set(n, r = new Ge()), r.map = t, r.key = n), r.track();
	}
}
function I(e, t, n, r, i, a) {
	let o = qe.get(e);
	if (!o) {
		Ue++;
		return;
	}
	let s = (e) => {
		e && e.trigger();
	};
	if (je(), t === "clear") o.forEach(s);
	else {
		let i = d(e), a = i && w(n);
		if (i && n === "length") {
			let e = Number(r);
			o.forEach((t, n) => {
				(n === "length" || n === Xe || !_(n) && n >= e) && s(t);
			});
		} else switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), a && s(o.get(Xe)), t) {
			case "add":
				i ? a && s(o.get("length")) : (s(o.get(Je)), f(e) && s(o.get(Ye)));
				break;
			case "delete":
				i || (s(o.get(Je)), f(e) && s(o.get(Ye)));
				break;
			case "set": f(e) && s(o.get(Je));
		}
	}
	Me();
}
function Ze(e) {
	let t = /* @__PURE__ */ z(e);
	return t === e || (F(t, "iterate", Xe), /* @__PURE__ */ R(e)) ? t : /* @__PURE__ */ Ft(e) ? /* @__PURE__ */ Pt(e) ? t.map((e) => Rt(B(e))) : t.map(Rt) : t.map(B);
}
function Qe(e) {
	return F(e = /* @__PURE__ */ z(e), "iterate", Xe), e;
}
function L(e, t) {
	return /* @__PURE__ */ Ft(e) ? Rt(/* @__PURE__ */ Pt(e) ? B(t) : t) : B(t);
}
var $e = {
	__proto__: null,
	[Symbol.iterator]() {
		return et(this, Symbol.iterator, (e) => L(this, e));
	},
	concat(...e) {
		return Ze(this).concat(...e.map((e) => d(e) ? Ze(e) : e));
	},
	entries() {
		return et(this, "entries", (e) => (e[1] = L(this, e[1]), e));
	},
	every(e, t) {
		return rt(this, "every", e, t, void 0, arguments);
	},
	filter(e, t) {
		return rt(this, "filter", e, t, (e) => e.map((e) => L(this, e)), arguments);
	},
	find(e, t) {
		return rt(this, "find", e, t, (e) => L(this, e), arguments);
	},
	findIndex(e, t) {
		return rt(this, "findIndex", e, t, void 0, arguments);
	},
	findLast(e, t) {
		return rt(this, "findLast", e, t, (e) => L(this, e), arguments);
	},
	findLastIndex(e, t) {
		return rt(this, "findLastIndex", e, t, void 0, arguments);
	},
	forEach(e, t) {
		return rt(this, "forEach", e, t, void 0, arguments);
	},
	includes(...e) {
		return at(this, "includes", e);
	},
	indexOf(...e) {
		return at(this, "indexOf", e);
	},
	join(e) {
		return Ze(this).join(e);
	},
	lastIndexOf(...e) {
		return at(this, "lastIndexOf", e);
	},
	map(e, t) {
		return rt(this, "map", e, t, void 0, arguments);
	},
	pop() {
		return ot(this, "pop");
	},
	push(...e) {
		return ot(this, "push", e);
	},
	reduce(e, ...t) {
		return it(this, "reduce", e, t);
	},
	reduceRight(e, ...t) {
		return it(this, "reduceRight", e, t);
	},
	shift() {
		return ot(this, "shift");
	},
	some(e, t) {
		return rt(this, "some", e, t, void 0, arguments);
	},
	splice(...e) {
		return ot(this, "splice", e);
	},
	toReversed() {
		return Ze(this).toReversed();
	},
	toSorted(e) {
		return Ze(this).toSorted(e);
	},
	toSpliced(...e) {
		return Ze(this).toSpliced(...e);
	},
	unshift(...e) {
		return ot(this, "unshift", e);
	},
	values() {
		return et(this, "values", (e) => L(this, e));
	}
};
function et(e, t, n) {
	let r = Qe(e), i = r[t], a = i.call(r);
	if (r !== e && !/* @__PURE__ */ R(e)) {
		if (a[Symbol.toStringTag] === "Array Iterator") {
			let e = Object.create(Object.getPrototypeOf(a));
			return e.next = () => tt(a.next(), n), i !== nt[t] && Object.defineProperties(e, {
				return: { get() {
					let e = a.return;
					return typeof e == "function" ? e.bind(a) : e;
				} },
				throw: { get() {
					let e = a.throw;
					return typeof e == "function" ? e.bind(a) : e;
				} }
			}), e;
		}
		a._next = a.next, a.next = () => tt(a._next(), n);
	}
	return a;
}
function tt(e, t) {
	return e.done || (e.value = t(e.value)), e;
}
var nt = Array.prototype;
function rt(e, t, n, r, i, a) {
	let o = Qe(e), s = o !== e && !/* @__PURE__ */ R(e), c = o[t];
	if (c !== nt[t]) {
		let t = c.apply(e, a);
		return s ? B(t) : t;
	}
	let l = n;
	o !== e && (s ? l = function(t, r) {
		return n.call(this, L(e, t), r, e);
	} : n.length > 2 && (l = function(t, r) {
		return n.call(this, t, r, e);
	}));
	let u = c.call(o, l, r);
	return s && i ? i(u) : u;
}
function it(e, t, n, r) {
	let i = Qe(e), a = i !== e && !/* @__PURE__ */ R(e), o = n, s = !1;
	i !== e && (a ? (s = r.length === 0, o = function(t, r, i) {
		return s && (s = !1, t = L(e, t)), n.call(this, t, L(e, r), i, e);
	}) : n.length > 3 && (o = function(t, r, i) {
		return n.call(this, t, r, i, e);
	}));
	let c = i[t](o, ...r);
	return s ? L(e, c) : c;
}
function at(e, t, n) {
	let r = /* @__PURE__ */ z(e);
	F(r, "iterate", Xe);
	let i = r[t](...n);
	return (i === -1 || i === !1) && /* @__PURE__ */ It(n[0]) ? (n[0] = /* @__PURE__ */ z(n[0]), r[t](...n)) : i;
}
function ot(e, t, n = []) {
	Be(), je();
	let r = (/* @__PURE__ */ z(e))[t].apply(e, n);
	return Me(), Ve(), r;
}
var st = /* @__PURE__ */ e("__proto__,__v_isRef,__isVue"), ct = /* @__PURE__ */ new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(_));
function lt(e) {
	_(e) || (e = String(e));
	let t = /* @__PURE__ */ z(this);
	return F(t, "has", e), t.hasOwnProperty(e);
}
var ut = class {
	constructor(e = !1, t = !1) {
		this._isReadonly = e, this._isShallow = t;
	}
	get(e, t, n) {
		if (t === "__v_skip") return e.__v_skip;
		let r = this._isReadonly, i = this._isShallow;
		if (t === "__v_isReactive") return !r;
		if (t === "__v_isReadonly") return r;
		if (t === "__v_isShallow") return i;
		if (t === "__v_raw") return n === (r ? i ? Ot : Dt : i ? Et : Tt).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(n) ? e : void 0;
		let a = d(e);
		if (!r) {
			let e;
			if (a && (e = $e[t])) return e;
			if (t === "hasOwnProperty") return lt;
		}
		let o = Reflect.get(e, t, /* @__PURE__ */ V(e) ? e : n);
		if ((_(t) ? ct.has(t) : st(t)) || (r || F(e, "get", t), i)) return o;
		if (/* @__PURE__ */ V(o)) {
			let e = a && w(t) ? o : o.value;
			return r && v(e) ? /* @__PURE__ */ Mt(e) : e;
		}
		return v(o) ? r ? /* @__PURE__ */ Mt(o) : /* @__PURE__ */ At(o) : o;
	}
}, dt = class extends ut {
	constructor(e = !1) {
		super(!1, e);
	}
	set(e, t, n, r) {
		let i = e[t], a = d(e) && w(t);
		if (!this._isShallow) {
			let e = /* @__PURE__ */ Ft(i);
			if (!/* @__PURE__ */ R(n) && !/* @__PURE__ */ Ft(n) && (i = /* @__PURE__ */ z(i), n = /* @__PURE__ */ z(n)), !a && /* @__PURE__ */ V(i) && !/* @__PURE__ */ V(n)) return e || (i.value = n), !0;
		}
		let o = a ? Number(t) < e.length : u(e, t), s = Reflect.set(e, t, n, /* @__PURE__ */ V(e) ? e : r);
		return e === /* @__PURE__ */ z(r) && s && (o ? k(n, i) && I(e, "set", t, n, i) : I(e, "add", t, n)), s;
	}
	deleteProperty(e, t) {
		let n = u(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
		return i && n && I(e, "delete", t, void 0, r), i;
	}
	has(e, t) {
		let n = Reflect.has(e, t);
		return _(t) && ct.has(t) || F(e, "has", t), n;
	}
	ownKeys(e) {
		return F(e, "iterate", d(e) ? "length" : Je), Reflect.ownKeys(e);
	}
}, ft = class extends ut {
	constructor(e = !1) {
		super(!0, e);
	}
	set(e, t) {
		return !0;
	}
	deleteProperty(e, t) {
		return !0;
	}
}, pt = /* @__PURE__ */ new dt(), mt = /* @__PURE__ */ new ft(), ht = /* @__PURE__ */ new dt(!0), gt = (e) => e, _t = (e) => Reflect.getPrototypeOf(e);
function vt(e, t, n) {
	return function(...r) {
		let i = this.__v_raw, a = /* @__PURE__ */ z(i), o = f(a), c = e === "entries" || e === Symbol.iterator && o, l = e === "keys" && o, u = i[e](...r), d = n ? gt : t ? Rt : B;
		return !t && F(a, "iterate", l ? Ye : Je), s(Object.create(u), { next() {
			let { value: e, done: t } = u.next();
			return t ? {
				value: e,
				done: t
			} : {
				value: c ? [d(e[0]), d(e[1])] : d(e),
				done: t
			};
		} });
	};
}
function yt(e) {
	return function(...t) {
		return e === "delete" ? !1 : e === "clear" ? void 0 : this;
	};
}
function bt(e, t) {
	let n = {
		get(n) {
			let r = this.__v_raw, i = /* @__PURE__ */ z(r), a = /* @__PURE__ */ z(n);
			e || (k(n, a) && F(i, "get", n), F(i, "get", a));
			let { has: o } = _t(i), s = t ? gt : e ? Rt : B;
			if (o.call(i, n)) return s(r.get(n));
			if (o.call(i, a)) return s(r.get(a));
			r !== i && r.get(n);
		},
		get size() {
			let t = this.__v_raw;
			return !e && F(/* @__PURE__ */ z(t), "iterate", Je), t.size;
		},
		has(t) {
			let n = this.__v_raw, r = /* @__PURE__ */ z(n), i = /* @__PURE__ */ z(t);
			return e || (k(t, i) && F(r, "has", t), F(r, "has", i)), t === i ? n.has(t) : n.has(t) || n.has(i);
		},
		forEach(n, r) {
			let i = this, a = i.__v_raw, o = /* @__PURE__ */ z(a), s = t ? gt : e ? Rt : B;
			return !e && F(o, "iterate", Je), a.forEach((e, t) => n.call(r, s(e), s(t), i));
		}
	};
	return s(n, e ? {
		add: yt("add"),
		set: yt("set"),
		delete: yt("delete"),
		clear: yt("clear")
	} : {
		add(e) {
			let n = /* @__PURE__ */ z(this), r = _t(n), i = /* @__PURE__ */ z(e), a = !t && !/* @__PURE__ */ R(e) && !/* @__PURE__ */ Ft(e) ? i : e;
			return r.has.call(n, a) || k(e, a) && r.has.call(n, e) || k(i, a) && r.has.call(n, i) || (n.add(a), I(n, "add", a, a)), this;
		},
		set(e, n) {
			t || /* @__PURE__ */ R(n) || /* @__PURE__ */ Ft(n) || (n = /* @__PURE__ */ z(n));
			let r = /* @__PURE__ */ z(this), { has: i, get: a } = _t(r), o = i.call(r, e);
			o ||= (e = /* @__PURE__ */ z(e), i.call(r, e));
			let s = a.call(r, e);
			return r.set(e, n), o ? k(n, s) && I(r, "set", e, n, s) : I(r, "add", e, n), this;
		},
		delete(e) {
			let t = /* @__PURE__ */ z(this), { has: n, get: r } = _t(t), i = n.call(t, e);
			i ||= (e = /* @__PURE__ */ z(e), n.call(t, e));
			let a = r ? r.call(t, e) : void 0, o = t.delete(e);
			return i && I(t, "delete", e, void 0, a), o;
		},
		clear() {
			let e = /* @__PURE__ */ z(this), t = e.size !== 0, n = e.clear();
			return t && I(e, "clear", void 0, void 0, void 0), n;
		}
	}), [
		"keys",
		"values",
		"entries",
		Symbol.iterator
	].forEach((r) => {
		n[r] = vt(r, e, t);
	}), n;
}
function xt(e, t) {
	let n = bt(e, t);
	return (r, i, a) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? r : Reflect.get(u(n, i) && i in r ? n : r, i, a);
}
var St = { get: /* @__PURE__ */ xt(!1, !1) }, Ct = { get: /* @__PURE__ */ xt(!1, !0) }, wt = { get: /* @__PURE__ */ xt(!0, !1) }, Tt = /* @__PURE__ */ new WeakMap(), Et = /* @__PURE__ */ new WeakMap(), Dt = /* @__PURE__ */ new WeakMap(), Ot = /* @__PURE__ */ new WeakMap();
function kt(e) {
	switch (e) {
		case "Object":
		case "Array": return 1;
		case "Map":
		case "Set":
		case "WeakMap":
		case "WeakSet": return 2;
		default: return 0;
	}
}
// @__NO_SIDE_EFFECTS__
function At(e) {
	return /* @__PURE__ */ Ft(e) ? e : Nt(e, !1, pt, St, Tt);
}
// @__NO_SIDE_EFFECTS__
function jt(e) {
	return Nt(e, !1, ht, Ct, Et);
}
// @__NO_SIDE_EFFECTS__
function Mt(e) {
	return Nt(e, !0, mt, wt, Dt);
}
function Nt(e, t, n, r, i) {
	if (!v(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
	let a = i.get(e);
	if (a) return a;
	let o = kt(S(e));
	if (o === 0) return e;
	let s = new Proxy(e, o === 2 ? r : n);
	return i.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function Pt(e) {
	return /* @__PURE__ */ Ft(e) ? /* @__PURE__ */ Pt(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Ft(e) {
	return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function R(e) {
	return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function It(e) {
	return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function z(e) {
	let t = e && e.__v_raw;
	return t ? /* @__PURE__ */ z(t) : e;
}
function Lt(e) {
	return !u(e, "__v_skip") && Object.isExtensible(e) && oe(e, "__v_skip", !0), e;
}
var B = (e) => v(e) ? /* @__PURE__ */ At(e) : e, Rt = (e) => v(e) ? /* @__PURE__ */ Mt(e) : e;
// @__NO_SIDE_EFFECTS__
function V(e) {
	return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function H(e) {
	return Bt(e, !1);
}
// @__NO_SIDE_EFFECTS__
function zt(e) {
	return Bt(e, !0);
}
function Bt(e, t) {
	return /* @__PURE__ */ V(e) ? e : new Vt(e, t);
}
var Vt = class {
	constructor(e, t) {
		this.dep = new Ge(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? e : /* @__PURE__ */ z(e), this._value = t ? e : B(e), this.__v_isShallow = t;
	}
	get value() {
		return this.dep.track(), this._value;
	}
	set value(e) {
		let t = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ R(e) || /* @__PURE__ */ Ft(e);
		e = n ? e : /* @__PURE__ */ z(e), k(e, t) && (this._rawValue = e, this._value = n ? e : B(e), this.dep.trigger());
	}
};
function Ht(e) {
	return /* @__PURE__ */ V(e) ? e.value : e;
}
var Ut = {
	get: (e, t, n) => t === "__v_raw" ? e : Ht(Reflect.get(e, t, n)),
	set: (e, t, n, r) => {
		let i = e[t];
		return /* @__PURE__ */ V(i) && !/* @__PURE__ */ V(n) ? (i.value = n, !0) : Reflect.set(e, t, n, r);
	}
};
function Wt(e) {
	return /* @__PURE__ */ Pt(e) ? e : new Proxy(e, Ut);
}
var Gt = class {
	constructor(e, t, n) {
		this.fn = e, this.setter = t, this._value = void 0, this.dep = new Ge(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Ue - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = n;
	}
	notify() {
		if (this.flags |= 16, !(this.flags & 8) && N !== this) return Ae(this, !0), !0;
	}
	get value() {
		let e = this.dep.track();
		return Ie(this), e && (e.version = this.dep.version), this._value;
	}
	set value(e) {
		this.setter && this.setter(e);
	}
};
// @__NO_SIDE_EFFECTS__
function Kt(e, t, n = !1) {
	let r, i;
	return h(e) ? r = e : (r = e.get, i = e.set), new Gt(r, i, n);
}
var qt = {}, Jt = /* @__PURE__ */ new WeakMap(), Yt = void 0;
function Xt(e, t = !1, n = Yt) {
	if (n) {
		let t = Jt.get(n);
		t || Jt.set(n, t = []), t.push(e);
	}
}
function Zt(e, n, i = t) {
	let { immediate: a, deep: o, once: s, scheduler: l, augmentJob: u, call: f } = i, p = (e) => o ? e : /* @__PURE__ */ R(e) || o === !1 || o === 0 ? Qt(e, 1) : Qt(e), m, g, _, v, y = !1, b = !1;
	if (/* @__PURE__ */ V(e) ? (g = () => e.value, y = /* @__PURE__ */ R(e)) : /* @__PURE__ */ Pt(e) ? (g = () => p(e), y = !0) : d(e) ? (b = !0, y = e.some((e) => /* @__PURE__ */ Pt(e) || /* @__PURE__ */ R(e)), g = () => e.map((e) => {
		if (/* @__PURE__ */ V(e)) return e.value;
		if (/* @__PURE__ */ Pt(e)) return p(e);
		if (h(e)) return f ? f(e, 2) : e();
	})) : g = h(e) ? n ? f ? () => f(e, 2) : e : () => {
		if (_) {
			Be();
			try {
				_();
			} finally {
				Ve();
			}
		}
		let t = Yt;
		Yt = m;
		try {
			return f ? f(e, 3, [v]) : e(v);
		} finally {
			Yt = t;
		}
	} : r, n && o) {
		let e = g, t = o === !0 ? 1e400 : o;
		g = () => Qt(e(), t);
	}
	let x = we(), S = () => {
		m.stop(), x && x.active && c(x.effects, m);
	};
	if (s && n) {
		let e = n;
		n = (...t) => {
			try {
				return e(...t);
			} finally {
				S();
			}
		};
	}
	let C = b ? Array(e.length).fill(qt) : qt, w = (e) => {
		if (m.flags & 1 && (m.dirty || e)) {
			if (n) {
				let t = m.run();
				if (e || o || y || (b ? t.some((e, t) => k(e, C[t])) : k(t, C))) {
					let e = Yt;
					Be();
					try {
						_ && _(), Yt = m;
						let e = [
							t,
							C === qt ? void 0 : b && C[0] === qt ? [] : C,
							v
						];
						C = t, f ? f(n, 3, e) : n(...e);
					} finally {
						Yt = e, Ve();
					}
				}
			} else m.run();
		}
	};
	return u && u(w), m = new Ee(g), m.scheduler = l ? () => l(w, !1) : w, v = (e) => Xt(e, !1, m), _ = m.onStop = () => {
		let e = Jt.get(m);
		if (e) {
			if (f) f(e, 4);
			else for (let t of e) t();
			Jt.delete(m);
		}
	}, n ? a ? w(!0) : C = m.run() : l ? l(w.bind(null, !0), !0) : m.run(), S.pause = m.pause.bind(m), S.resume = m.resume.bind(m), S.stop = S, S;
}
function Qt(e, t = 1e400, n) {
	if (t <= 0 || !v(e) || e.__v_skip || (n ||= /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t)) return e;
	if (n.set(e, t), t--, /* @__PURE__ */ V(e)) Qt(e.value, t, n);
	else if (d(e)) for (let r = 0; r < e.length; r++) Qt(e[r], t, n);
	else if (p(e) || f(e)) e.forEach((e) => {
		Qt(e, t, n);
	});
	else if (C(e)) {
		for (let r in e) Qt(e[r], t, n);
		for (let r of Object.getOwnPropertySymbols(e)) Object.prototype.propertyIsEnumerable.call(e, r) && Qt(e[r], t, n);
	}
	return e;
}
// node_modules/@vue/runtime-core/dist/runtime-core.esm-bundler.js
function $t(e, t, n, r) {
	try {
		return r ? e(...r) : e();
	} catch (e) {
		tn(e, t, n);
	}
}
function en(e, t, n, r) {
	if (h(e)) {
		let i = $t(e, t, n, r);
		return i && y(i) && i.catch((e) => {
			tn(e, t, n, void 0, !0);
		}), i;
	}
	if (d(e)) {
		let i = [];
		for (let a = 0; a < e.length; a++) i.push(en(e[a], t, n, r));
		return i;
	}
}
function tn(e, n, r, i = !0, a = !1) {
	let o = n ? n.vnode : null, { errorHandler: s, throwUnhandledErrorInProduction: c } = n && n.appContext.config || t;
	if (n) {
		let t = n.parent, i = n.proxy, o = `https://vuejs.org/error-reference/#runtime-${r}`;
		for (; t;) {
			let n = t.ec;
			if (n && !t.isUnmounted && (!a || t.scope.active)) {
				for (let t = 0; t < n.length; t++) if (n[t](e, i, o) === !1) return;
			}
			t = t.parent;
		}
		if (s) {
			Be(), $t(s, null, 10, [
				e,
				i,
				o
			]), Ve();
			return;
		}
	}
	nn(e, r, o, i, c);
}
function nn(e, t, n, r = !0, i = !1) {
	if (i) throw e;
	console.error(e);
}
var U = [], W = -1, G = [], rn = null, an = 0, on = /* @__PURE__ */ Promise.resolve(), sn = null;
function cn(e) {
	let t = sn || on;
	return e ? t.then(this ? e.bind(this) : e) : t;
}
function ln(e) {
	let t = W + 1, n = U.length;
	for (; t < n;) {
		let r = t + n >>> 1, i = U[r], a = _n(i);
		a < e || a === e && i.flags & 2 ? t = r + 1 : n = r;
	}
	return t;
}
function un(e) {
	if (!(e.flags & 1)) {
		let t = _n(e), n = U[U.length - 1];
		!n || !(e.flags & 2) && t >= _n(n) ? U.push(e) : U.splice(ln(t), 0, e), e.flags |= 1, dn();
	}
}
function dn() {
	sn ||= on.then(vn);
}
function fn(e) {
	if (!d(e)) rn && e.id === -1 ? rn.splice(an + 1, 0, e) : e.flags & 1 || (G.push(e), e.flags |= 1);
	else for (let t = 0; t < e.length; t++) G.push(e[t]);
	dn();
}
function pn(e, t, n, r = W + 1) {
	for (; r < U.length; r++) {
		let n = U[r];
		if (n && n.flags & 2) {
			if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t)) continue;
			U.splice(r, 1), r = e ? r - 1 : W, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
		}
	}
}
function mn(e, t, n = 0) {
	if (G.length) {
		let e = G, r = 0;
		if (t) {
			e = [];
			for (let i = 0; i < G.length; i++) {
				let a = G[i];
				(a.i === void 0 ? t.has(a) : !a.i || a.i.uid < n) ? G[r++] = a : e.push(a);
			}
		}
		let i = [...new Set(e)].sort((e, t) => _n(e) - _n(t));
		if (G.length = r, rn) {
			for (let e = 0; e < i.length; e++) rn.push(i[e]);
			return;
		}
		for (rn = i, an = 0; an < rn.length; an++) {
			let e = rn[an];
			e.flags & 4 && (e.flags &= -2), e.flags & 8 || e(), e.flags &= -2;
		}
		rn = null, an = 0;
	}
}
var hn = !1;
function gn(e, t) {
	if (hn) {
		e();
		return;
	}
	let n = t === void 0 ? void 0 : new Set(G);
	e(), hn = !0;
	try {
		pn(void 0, t), mn(void 0, n, t);
	} finally {
		hn = !1;
	}
}
var _n = (e) => e.id == null ? e.flags & 2 ? -1 : 1e400 : e.id;
function vn(e) {
	try {
		for (W = 0; W < U.length; W++) {
			let e = U[W];
			e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), $t(e, e.i, e.i ? 15 : 14), e.flags & 4 || (e.flags &= -2));
		}
	} finally {
		for (; W < U.length; W++) {
			let e = U[W];
			e && (e.flags &= -2);
		}
		W = -1, U.length = 0, mn(e), sn = null, (U.length || G.length) && vn(e);
	}
}
var K = null, yn = null;
function bn(e) {
	let t = K;
	return K = e, yn = e && e.type.__scopeId || null, t;
}
function xn(e, t = K, n) {
	if (!t || e._n) return e;
	let r = (...n) => {
		r._d && Kr(-1);
		let i = bn(t), a = Hr.length, o;
		try {
			o = e(...n);
		} finally {
			for (let e = Hr.length; e > a; e--) Wr();
			bn(i), r._d && Kr(1);
		}
		return o;
	};
	return r._n = !0, r._c = !0, r._d = !0, r;
}
function Sn(e, t, n, r) {
	let i = e;
	if (r === "beforeMount") e._mount = e;
	else if (r === "beforeUpdate") {
		let n = t && t._mount;
		n && (n._latest = e, e._mount = n);
	} else if (r === "mounted") {
		let t = e._latest;
		e._mount = e._latest = void 0, t && (i = t, t._mount = void 0);
	}
	let a = i.dirs, o = t && t.dirs;
	for (let c = 0; c < a.length; c++) {
		let l = a[c];
		o ? l.oldValue = o[c].value : r === "mounted" && l.oldValue !== void 0 && (l = s({}, l, { oldValue: void 0 }));
		let u = l.dir[r];
		u && (Be(), en(u, n, 8, [
			e.el,
			l,
			i,
			t
		]), Ve());
	}
}
function Cn(e, t, n = !1) {
	let r = ui();
	if (r || Xn) {
		let i = Xn ? Xn._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
		if (i && e in i) return i[e];
		if (arguments.length > 1) return n && h(t) ? t.call(r && r.proxy) : t;
	}
}
var wn = /* @__PURE__ */ Symbol.for("v-scx"), Tn = () => Cn(wn);
function En(e, t, n) {
	return Dn(e, t, n);
}
function Dn(e, n, i = t) {
	let { immediate: a, deep: o, flush: c, once: l } = i, u = s({}, i), d = n && a || !n && c !== "post", f;
	if (gi) {
		if (c === "sync") {
			let e = Tn();
			f = e.__watcherHandles ||= [];
		} else if (!d) {
			let e = () => {};
			return e.stop = r, e.resume = r, e.pause = r, e;
		}
	}
	let p = li;
	u.call = (e, t, n) => en(e, p, t, n);
	let m = !1;
	c === "post" ? u.scheduler = (e) => {
		e.i = p, q(e, p && p.suspense);
	} : c !== "sync" && (m = !0, u.scheduler = (e, t) => {
		t ? e() : un(e);
	}), u.augmentJob = (e) => {
		n && (e.flags |= 4), m && (e.flags |= 2, p && (e.id = p.uid, e.i = p));
	};
	let h = Zt(e, n, u);
	return gi && (f ? f.push(h) : d && h()), h;
}
var On = /* @__PURE__ */ Symbol("_vte"), kn = (e) => e.__isTeleport, An = /* @__PURE__ */ Symbol("_leaveCb");
function jn(e) {
	let t = e[0];
	if (e.length > 1) {
		for (let n of e) if (n.type !== Br) {
			t = n;
			break;
		}
	}
	return t;
}
function Mn(e) {
	if (!Vn(e)) return kn(e.type) && e.children ? jn(e.children) : e;
	if (e.component) return e.component.subTree;
	let { shapeFlag: t, children: n } = e;
	if (n) {
		if (t & 16) return n[0];
		if (t & 32 && h(n.default)) return n.default();
	}
}
function Nn(e, t) {
	if (e.shapeFlag & 6 && e.component) {
		e.transition = t;
		let n = e.component.subTree;
		Nn(kn(n.type) && Mn(n) || n, t);
	} else if (e.shapeFlag & 128) {
		let n = e.suspense;
		if (n) {
			let e = n.isHydrating ? n.pendingBranch : n.activeBranch;
			e && Nn(e, t.clone(e));
		} else e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
	} else if (e.transition = t, e.type === J && d(e.children)) {
		let n = nr(e.children, !1);
		n && Nn(n, t);
	}
}
function Pn(e) {
	if (e.component) return Pn(e.component.subTree);
	if (e.type === J) {
		let t = d(e.children) && nr(e.children, !1);
		return t ? Pn(t) : void 0;
	}
	if (e.type !== Br) return e;
}
function Fn(e) {
	e.ids = [
		e.ids[0] + e.ids[2]++ + "-",
		0,
		0
	];
}
function In(e, t) {
	let n;
	return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
var Ln = /* @__PURE__ */ new WeakMap();
function Rn(e, n, r, a, o = !1) {
	if (d(e)) {
		e.forEach((e, t) => Rn(e, n && (d(n) ? n[t] : n), r, a, o));
		return;
	}
	if (Bn(a) && !o) {
		a.shapeFlag & 512 && a.type.__asyncResolved && a.component.subTree.component && Rn(e, n, r, a.component.subTree);
		return;
	}
	let s = a.shapeFlag & 4 ? wi(a.component) : a.el, l = o ? null : s, { i: f, r: p } = e, m = n && n.r, _ = f.refs === t ? f.refs = {} : f.refs, v = f.setupState, y = /* @__PURE__ */ z(v), b = v === t ? i : (e) => !In(_, e) && u(y, e), x = (e, t) => !(t && In(_, t));
	if (m != null && m !== p) {
		if (zn(n), g(m)) _[m] = null, b(m) && (v[m] = null);
		else if (/* @__PURE__ */ V(m)) {
			let e = n;
			x(m, e.k) && (m.value = null), e.k && (_[e.k] = null);
		}
	}
	if (h(p)) $t(p, f, 12, [l, _]);
	else {
		let t = g(p), n = /* @__PURE__ */ V(p);
		if (t || n) {
			let i = () => {
				if (e.f) {
					let n = t ? b(p) ? v[p] : _[p] : x(p) || !e.k ? p.value : _[e.k];
					if (o) d(n) && c(n, s);
					else if (d(n)) n.includes(s) || n.push(s);
					else if (t) _[p] = [s], b(p) && (v[p] = _[p]);
					else {
						let t = [s];
						x(p, e.k) && (p.value = t), e.k && (_[e.k] = t);
					}
				} else t ? (_[p] = l, b(p) && (v[p] = l)) : n && (x(p, e.k) && (p.value = l), e.k && (_[e.k] = l));
			};
			if (l) {
				let t = () => {
					i(), Ln.delete(e);
				};
				t.id = -1, Ln.set(e, t), q(t, r);
			} else zn(e), i();
		}
	}
}
function zn(e) {
	let t = Ln.get(e);
	t && (t.flags |= 8, Ln.delete(e));
}
le().requestIdleCallback, le().cancelIdleCallback;
var Bn = (e) => !!e.type.__asyncLoader, Vn = (e) => e.type.__isKeepAlive, Hn = /* @__PURE__ */ Symbol.for("v-ndc"), Un = (e) => e ? hi(e) ? wi(e) : Un(e.parent) : null, Wn = /* @__PURE__ */ s(/* @__PURE__ */ Object.create(null), {
	$: (e) => e,
	$el: (e) => e.vnode.el,
	$data: (e) => e.data,
	$props: (e) => e.props,
	$attrs: (e) => e.attrs,
	$slots: (e) => e.slots,
	$refs: (e) => e.refs,
	$parent: (e) => Un(e.parent),
	$root: (e) => Un(e.root),
	$host: (e) => e.ce,
	$emit: (e) => e.emit,
	$options: (e) => e.type,
	$forceUpdate: (e) => e.f ||= () => {
		un(e.update);
	},
	$nextTick: (e) => e.n ||= cn.bind(e.proxy),
	$watch: (e) => r
}), Gn = (e, n) => e !== t && !e.__isScriptSetup && u(e, n), Kn = {
	get({ _: e }, n) {
		if (n === "__v_skip") return !0;
		let { ctx: r, setupState: i, data: a, props: o, accessCache: s, type: c, appContext: l } = e;
		if (n[0] !== "$") {
			let e = s[n];
			if (e !== void 0) switch (e) {
				case 1: return i[n];
				case 2: return a[n];
				case 4: return r[n];
				case 3: return o[n];
			}
			else if (Gn(i, n)) return s[n] = 1, i[n];
			else if (u(o, n)) return s[n] = 3, o[n];
			else if (r !== t && u(r, n)) return s[n] = 4, r[n];
			else s[n] = 0;
		}
		let d = Wn[n], f, p;
		if (d) return n === "$attrs" && F(e.attrs, "get", ""), d(e);
		if ((f = c.__cssModules) && (f = f[n])) return f;
		if (r !== t && u(r, n)) return s[n] = 4, r[n];
		if (p = l.config.globalProperties, u(p, n)) return p[n];
	},
	set({ _: e }, t, n) {
		let { data: r, setupState: i, ctx: a } = e;
		return Gn(i, t) ? (i[t] = n, !0) : u(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (a[t] = n, !0);
	},
	has({ _: { data: e, setupState: t, accessCache: n, ctx: r, appContext: i, props: a, type: o } }, s) {
		let c;
		return !!(n[s] || Gn(t, s) || u(a, s) || u(r, s) || u(Wn, s) || u(i.config.globalProperties, s) || (c = o.__cssModules) && c[s]);
	},
	defineProperty(e, t, n) {
		return n.get == null ? u(n, "value") && this.set(e, t, n.value, null) : e._.accessCache[t] = 0, Reflect.defineProperty(e, t, n);
	}
};
function qn() {
	return {
		app: null,
		config: {
			isNativeTag: i,
			performance: !1,
			globalProperties: {},
			optionMergeStrategies: {},
			errorHandler: void 0,
			warnHandler: void 0,
			compilerOptions: {}
		},
		mixins: [],
		components: {},
		directives: {},
		provides: /* @__PURE__ */ Object.create(null),
		optionsCache: /* @__PURE__ */ new WeakMap(),
		propsCache: /* @__PURE__ */ new WeakMap(),
		emitsCache: /* @__PURE__ */ new WeakMap()
	};
}
var Jn = 0;
function Yn(e, t) {
	return function(n, r = null) {
		h(n) || (n = s({}, n)), r != null && !v(r) && (r = null);
		let i = qn(), a = /* @__PURE__ */ new WeakSet(), o = [], c = !1, l = i.app = {
			_uid: Jn++,
			_component: n,
			_props: r,
			_container: null,
			_context: i,
			_instance: null,
			version: Di,
			get config() {
				return i.config;
			},
			set config(e) {},
			use(e, ...t) {
				return a.has(e) || (e && h(e.install) ? (a.add(e), e.install(l, ...t)) : h(e) && (a.add(e), e(l, ...t))), l;
			},
			mixin(e) {
				return l;
			},
			component(e, t) {
				return t ? (i.components[e] = t, l) : i.components[e];
			},
			directive(e, t) {
				return t ? (i.directives[e] = t, l) : i.directives[e];
			},
			mount(a, o, s) {
				if (!c) {
					let u = l._ceVNode || Y(n, r);
					return u.appContext = i, s === !0 ? s = "svg" : s === !1 && (s = void 0), o && t ? t(u, a) : e(u, a, s), c = !0, l._container = a, a.__vue_app__ = l, wi(u.component);
				}
			},
			onUnmount(e) {
				o.push(e);
			},
			unmount() {
				c && (en(o, l._instance, 16), e(null, l._container), delete l._container.__vue_app__);
			},
			provide(e, t) {
				return i.provides[e] = t, l;
			},
			runWithContext(e) {
				let t = Xn;
				Xn = l;
				try {
					return e();
				} finally {
					Xn = t;
				}
			}
		};
		return l;
	};
}
var Xn = null, Zn = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${E(t)}Modifiers`] || e[`${D(t)}Modifiers`];
function Qn(e, n, ...r) {
	if (e.isUnmounted) return;
	let i = e.vnode.props || t, a = r, o = n.startsWith("update:"), s = o && Zn(i, n.slice(7));
	s && (s.trim && (a = r.map((e) => g(e) ? e.trim() : e)), s.number && (a = a.map(se)));
	let c, l = i[c = O(n)] || i[c = O(E(n))];
	!l && o && (l = i[c = O(D(n))]), l && en(l, e, 6, a);
	let u = i[c + "Once"];
	if (u) {
		if (!e.emitted) e.emitted = {};
		else if (e.emitted[c]) return;
		e.emitted[c] = !0, en(u, e, 6, a);
	}
}
function $n(e, t, n = !1) {
	let r = t.emitsCache, i = r.get(e);
	if (i !== void 0) return i;
	let a = e.emits, o = {};
	return a ? (d(a) ? a.forEach((e) => o[e] = null) : s(o, a), v(e) && r.set(e, o), o) : (v(e) && r.set(e, null), null);
}
function er(e, t) {
	return !e || !a(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), u(e, t[0].toLowerCase() + t.slice(1)) || u(e, D(t)) || u(e, t));
}
function tr(e) {
	let { type: t, vnode: n, proxy: r, withProxy: i, propsOptions: [a], slots: s, attrs: c, emit: l, render: u, renderCache: d, props: f, data: p, setupState: m, ctx: h, inheritAttrs: g } = e, _ = bn(e), v, y;
	try {
		if (n.shapeFlag & 4) {
			let e = i || r, t = e;
			v = X(u.call(t, e, d, f, m, p, h)), y = c;
		} else {
			let e = t;
			v = X(e.length > 1 ? e(f, {
				attrs: c,
				slots: s,
				emit: l
			}) : e(f, null)), y = t.props ? c : rr(c);
		}
	} catch (t) {
		Hr.length = 0, tn(t, e, 1), v = Y(Br);
	}
	let b = v;
	if (y && g !== !1) {
		let e = Object.keys(y), { shapeFlag: t } = b;
		e.length && t & 7 && (a && e.some(o) && (y = ir(y, a)), b = ei(b, y, !1, !0));
	}
	return n.dirs && (b = ei(b, null, !1, !0), b.dirs = b.dirs ? b.dirs.concat(n.dirs) : n.dirs), n.transition && Nn(kn(b.type) && Mn(b) || b, n.transition), v = b, bn(_), v;
}
function nr(e, t = !0) {
	let n;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (qr(r)) {
			if (r.type !== Br || r.children === "v-if") {
				if (n) return;
				n = r;
			}
		} else return;
	}
	return n;
}
var rr = (e) => {
	let t;
	for (let n in e) (n === "class" || n === "style" || a(n)) && ((t ||= {})[n] = e[n]);
	return t;
}, ir = (e, t) => {
	let n = {};
	for (let r in e) o(r) && r.slice(9) in t || (n[r] = e[r]);
	return n;
};
function ar(e, t, n) {
	let { props: r, children: i, component: a } = e, { props: o, children: s, patchFlag: c } = t, l = a.emitsOptions;
	if (t.dirs || t.transition) return !0;
	if (n && c >= 0) {
		if (c & 1024) return !0;
		if (c & 16) return r ? or(r, o, l) : !!o;
		if (c & 8) {
			let e = t.dynamicProps;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				if (sr(o, r, n) && !er(l, n)) return !0;
			}
		}
	} else return (i || s) && (!s || !s.$stable) ? !0 : r === o ? !1 : r ? !o || or(r, o, l) : !!o;
	return !1;
}
function or(e, t, n) {
	let r = Object.keys(t);
	if (r.length !== Object.keys(e).length) return !0;
	for (let i = 0; i < r.length; i++) {
		let a = r[i];
		if (!u(e, a) || sr(t, e, a) && !er(n, a)) return !0;
	}
	return !1;
}
function sr(e, t, n) {
	let r = e[n], i = t[n];
	return n === "style" && v(r) && v(i) ? !xe(r, i) : r !== i;
}
function cr({ vnode: e, parent: t, suspense: n }, r) {
	for (; t;) {
		let n = t.subTree;
		if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = r, e = n), n === e) (e = t.vnode).el = r, t = t.parent;
		else break;
	}
	n && n.activeBranch === e && (n.vnode.el = r);
}
var lr = {}, ur = () => Object.create(lr), dr = (e) => Object.getPrototypeOf(e) === lr;
function fr(e, t, n, r = !1) {
	let i = {}, a = ur();
	e.propsDefaults = /* @__PURE__ */ Object.create(null), mr(e, t, i, a);
	for (let t in e.propsOptions[0]) t in i || (i[t] = void 0);
	e.props = n ? r ? i : /* @__PURE__ */ jt(i) : e.type.props ? i : a, e.attrs = a;
}
function pr(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ z(i), [c] = e.propsOptions, l = !1;
	if ((r || o > 0) && !(o & 16)) {
		if (o & 8) {
			let n = e.vnode.dynamicProps;
			for (let r = 0; r < n.length; r++) {
				let o = n[r];
				if (er(e.emitsOptions, o)) continue;
				let d = t[o];
				if (c) {
					if (u(a, o)) d !== a[o] && (a[o] = d, l = !0);
					else {
						let t = E(o);
						i[t] = hr(c, s, t, d, e, !1);
					}
				} else d !== a[o] && (a[o] = d, l = !0);
			}
		}
	} else {
		mr(e, t, i, a) && (l = !0);
		let r;
		for (let a in s) t && (u(t, a) || (r = D(a)) !== a && u(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = hr(c, s, a, void 0, e, !0)) : delete i[a]);
		if (a !== s) for (let e in a) t && u(t, e) || (delete a[e], l = !0);
	}
	l && I(e.attrs, "set", "");
}
function mr(e, n, r, i) {
	let [a, o] = e.propsOptions, s = !1, c;
	if (n) for (let t in n) {
		if (ee(t)) continue;
		let l = n[t], d;
		a && u(a, d = E(t)) ? !o || !o.includes(d) ? r[d] = l : (c ||= {})[d] = l : er(e.emitsOptions, t) || t in i && l === i[t] || (i[t] = l, s = !0);
	}
	if (o) {
		let n = /* @__PURE__ */ z(r), i = c || t;
		for (let t = 0; t < o.length; t++) {
			let s = o[t];
			r[s] = hr(a, n, s, i[s], e, !u(i, s));
		}
	}
	return s;
}
function hr(e, t, n, r, i, a) {
	let o = e[n];
	if (o != null) {
		let e = u(o, "default");
		if (e && r === void 0) {
			let e = o.default;
			if (o.type !== Function && !o.skipFactory && h(e)) {
				let { propsDefaults: a } = i;
				if (n in a) r = a[n];
				else {
					let o = pi(i);
					r = a[n] = e.call(null, t), o();
				}
			} else r = e;
			i.ce && i.ce._setProp(n, r);
		}
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === D(n)) && (r = !0));
	}
	return r;
}
function gr(e, r, i = !1) {
	let a = r.propsCache, o = a.get(e);
	if (o) return o;
	let c = e.props, l = {}, f = [];
	if (!c) return v(e) && a.set(e, n), n;
	if (d(c)) for (let e = 0; e < c.length; e++) {
		let n = E(c[e]);
		_r(n) && (l[n] = t);
	}
	else if (c) for (let e in c) {
		let t = E(e);
		if (_r(t)) {
			let n = c[e], r = l[t] = d(n) || h(n) ? { type: n } : s({}, n), i = r.type, a = !1, o = !0;
			if (d(i)) for (let e = 0; e < i.length; ++e) {
				let t = i[e], n = h(t) && t.name;
				if (n === "Boolean") {
					a = !0;
					break;
				}
				n === "String" && (o = !1);
			}
			else a = h(i) && i.name === "Boolean";
			r[0] = a, r[1] = o, (a || u(r, "default")) && f.push(t);
		}
	}
	let p = [l, f];
	return v(e) && a.set(e, p), p;
}
function _r(e) {
	return e[0] !== "$" && !ee(e);
}
var vr = (e) => e === "_" || e === "_ctx" || e === "$stable", yr = (e) => d(e) ? e.map(X) : [X(e)], br = (e, t, n) => {
	if (t._n) return t;
	let r = xn((...e) => yr(t(...e)), n);
	return r._c = !1, r;
}, xr = (e, t, n) => {
	let r = e._ctx;
	for (let n in e) {
		if (vr(n)) continue;
		let i = e[n];
		if (h(i)) t[n] = br(n, i, r);
		else if (i != null) {
			let e = yr(i);
			t[n] = () => e;
		}
	}
}, Sr = (e, t) => {
	let n = yr(t);
	e.slots.default = () => n;
}, Cr = (e, t, n) => {
	for (let r in t) (n || !vr(r)) && (e[r] = t[r]);
}, wr = (e, t, n) => {
	let r = e.slots = ur();
	if (e.vnode.shapeFlag & 32) {
		let e = t._;
		e ? (Cr(r, t, n), n && oe(r, "_", e, !0)) : xr(t, r);
	} else t && Sr(e, t);
}, Tr = (e, n, r) => {
	let { vnode: i, slots: a } = e, o = !0, s = t;
	if (i.shapeFlag & 32) {
		let e = n._;
		e ? r && e === 1 ? o = !1 : Cr(a, n, r) : (o = !n.$stable, xr(n, a)), s = n;
	} else n && (Sr(e, n), s = { default: 1 });
	if (o) for (let e in a) !vr(e) && s[e] == null && delete a[e];
}, q = Rr;
function Er(e) {
	return Dr(e);
}
function Dr(e, i) {
	let a = le();
	a.__VUE__ = !0;
	let { insert: o, remove: s, patchProp: c, createElement: l, createText: u, createComment: d, setText: f, setElementText: p, parentNode: m, nextSibling: h, setScopeId: g = r, insertStaticContent: _ } = e, v = (e, t, r, i = null, a = null, o = null, s = void 0, c = null, l = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !Jr(e, t) && (i = _e(e), A(e, a, o, !0), e = null), t.patchFlag === -2 && (l = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === n && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
		let { type: u, ref: d, shapeFlag: f } = t;
		switch (u) {
			case zr:
				y(e, t, r, i);
				break;
			case Br:
				b(e, t, r, i);
				break;
			case Vr:
				e ?? x(t, r, i, s);
				break;
			case J:
				ie(e, t, r, i, a, o, s, c, l);
				break;
			default: f & 1 ? w(e, t, r, i, a, o, s, c, l) : f & 6 ? O(e, t, r, i, a, o, s, c, l) : (f & 64 || f & 128) && u.process(e, t, r, i, a, o, s, c, l, ye);
		}
		d != null && a ? Rn(d, e && e.ref, o, t || e, !t) : d == null && e && e.ref != null && Rn(e.ref, null, o, e, !0);
	}, y = (e, t, n, r) => {
		if (e == null) o(t.el = u(t.children), n, r);
		else {
			let n = t.el = e.el;
			t.children !== e.children && f(n, t.children);
		}
	}, b = (e, t, n, r) => {
		e == null ? o(t.el = d(t.children || ""), n, r) : t.el = e.el;
	}, x = (e, t, n, r) => {
		[e.el, e.anchor] = _(e.children, t, n, r, e.el, e.anchor);
	}, S = ({ el: e, anchor: t }, n, r) => {
		let i;
		for (; e && e !== t;) i = h(e), o(e, n, r), e = i;
		o(t, n, r);
	}, C = ({ el: e, anchor: t }) => {
		let n;
		for (; e && e !== t;) n = h(e), s(e), e = n;
		s(t);
	}, w = (e, t, n, r, i, a, o, s, c) => {
		if (t.type === "svg" ? o = "svg" : t.type === "math" && (o = "mathml"), e == null) te(t, n, r, i, a, o, s, c);
		else {
			let n = e.el && e.el._isVueCE ? e.el : null;
			try {
				n && n._beginPatch(), E(e, t, i, a, o, s, c);
			} finally {
				n && n._endPatch();
			}
		}
	}, te = (e, t, n, r, i, a, s, u) => {
		let d, f, { props: m, shapeFlag: h, transition: g, dirs: _ } = e;
		if (d = e.el = l(e.type, a, m && m.is, m), h & 8 ? p(d, e.children) : h & 16 && ne(e.children, d, null, r, i, Or(e, a), s, u), _ && Sn(e, null, r, "created"), T(d, e, e.scopeId, s, r), m) {
			for (let e in m) e !== "value" && !ee(e) && c(d, e, null, m[e], a, r);
			"value" in m && c(d, "value", null, m.value, a), (f = m.onVnodeBeforeMount) && Z(f, r, e);
		}
		_ && Sn(e, null, r, "beforeMount");
		let v = Ar(i, g);
		v ? g.beforeEnter(d) : g && !g.persisted && (d[Lr] = !0), o(d, t, n), ((f = m && m.onVnodeMounted) || v || _) && q(() => {
			try {
				f && Z(f, r, e), v && g.enter(d), _ && Sn(e, null, r, "mounted");
			} finally {}
		}, i);
	}, T = (e, t, n, r, i) => {
		if (n && g(e, n), r) for (let t = 0; t < r.length; t++) g(e, r[t]);
		if (i) {
			let n = i.subTree;
			if (t === n || Ir(n.type) && (n.ssContent === t || n.ssFallback === t)) {
				let t = i.vnode;
				T(e, t, t.scopeId, t.slotScopeIds, i.parent);
			}
		}
	}, ne = (e, t, n, r, i, a, o, s, c = 0) => {
		for (let l = c; l < e.length; l++) {
			let c = e[l] = s ? ni(e[l]) : X(e[l]);
			v(null, c, t, n, r, i, a, o, s);
		}
	}, E = (e, n, r, i, a, o, s) => {
		let l = n.el = e.el, { patchFlag: u, dynamicChildren: d, dirs: f } = n;
		u |= e.patchFlag & 16;
		let m = e.props || t, h = n.props || t, g;
		if (r && kr(r, !1), (g = h.onVnodeBeforeUpdate) && Z(g, r, n, e), f && Sn(n, e, r, "beforeUpdate"), r && kr(r, !0), d && (!e.dynamicChildren || e.dynamicChildren.length !== d.length) && (u = 0, s = !1, d = null), (m.innerHTML && h.innerHTML == null || m.textContent && h.textContent == null) && p(l, ""), d ? re(e.dynamicChildren, d, l, r, i, Or(n, a), o) : s || ue(e, n, l, null, r, i, Or(n, a), o, !1), u > 0) {
			if (u & 16) D(l, m, h, r, a);
			else if (u & 2 && m.class !== h.class && c(l, "class", null, h.class, a), u & 4 && c(l, "style", m.style, h.style, a), u & 8) {
				let e = n.dynamicProps;
				for (let t = 0; t < e.length; t++) {
					let n = e[t], i = m[n], o = h[n];
					(o !== i || n === "value") && c(l, n, i, o, a, r);
				}
			}
			u & 1 && e.children !== n.children && p(l, n.children);
		} else !s && d == null && D(l, m, h, r, a);
		((g = h.onVnodeUpdated) || f) && q(() => {
			g && Z(g, r, n, e), f && Sn(n, e, r, "updated");
		}, i);
	}, re = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || Fr(c), d = u && (c.type === J || !Jr(c, l) || c.shapeFlag & 198) ? m(u) : n;
			v(c, l, d, null, r, i, a, o, !0);
		}
	}, D = (e, n, r, i, a) => {
		if (n !== r) {
			if (n !== t) for (let t in n) !ee(t) && !(t in r) && c(e, t, n[t], null, a, i);
			for (let t in r) {
				if (ee(t)) continue;
				let o = r[t], s = n[t];
				o !== s && t !== "value" && c(e, t, s, o, a, i);
			}
			"value" in r && c(e, "value", n.value, r.value, a);
		}
	}, ie = (e, t, n, r, i, a, s, c, l) => {
		let d = t.el = e ? e.el : u(""), f = t.anchor = e ? e.anchor : u(""), { patchFlag: p, dynamicChildren: m, slotScopeIds: h } = t;
		h && (c = c ? c.concat(h) : h), e == null ? (o(d, n, r), o(f, n, r), ne(t.children || [], n, f, i, a, s, c, l)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (re(e.dynamicChildren, m, n, i, a, s, c), (t.key != null || i && t === i.subTree) && jr(e, t, !0)) : ue(e, t, n, f, i, a, s, c, l);
	}, O = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : k(t, n, r, i, a, o, c) : oe(e, t, c);
	}, k = (e, t, n, r, i, a, o) => {
		let s = e.component = ci(e, r, i);
		if (Vn(e) && (s.ctx.renderer = ye), _i(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, se, o, a), !e.el) {
				let r = s.subTree = Y(Br);
				b(null, r, t, n), e.placeholder = r.el;
			}
		} else se(s, e, t, n, i, a, o);
	}, oe = (e, t, n) => {
		let r = t.component = e.component;
		if (ar(e, t, n)) {
			if (r.asyncDep && !r.asyncResolved) {
				t.el = e.el, t.placeholder = e.placeholder, ce(r, t, n);
				return;
			}
			r.next = t, r.update();
		} else t.el = e.el, t.placeholder = e.placeholder, r.vnode = t;
	}, se = (e, t, n, r, i, a, o) => {
		let s = () => {
			if (e.isMounted) {
				let { next: t, bu: n, u: r, parent: s, vnode: c } = e;
				{
					let n = Nr(e);
					if (n) {
						t && (t.el = c.el, ce(e, t, o)), n.asyncDep.then(() => {
							let t = () => {
								e.job.flags & 8 || (i && i.pendingBranch ? q(t, i) : l());
							};
							t.flags = 48, q(t, i);
						});
						return;
					}
				}
				let u = t, d;
				kr(e, !1), t ? (t.el = c.el, ce(e, t, o)) : t = c, n && ae(n), (d = t.props && t.props.onVnodeBeforeUpdate) && Z(d, s, t, c), kr(e, !0);
				let f = tr(e), p = e.subTree;
				e.subTree = f, v(p, f, m(p.el || Fr(p)), _e(p), e, i, a), t.el = f.el, u === null && cr(e, f.el), r && q(r, i), (d = t.props && t.props.onVnodeUpdated) && q(() => Z(d, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = Bn(t);
				if (kr(e, !1), l && ae(l), !m && (o = c && c.onVnodeBeforeMount) && Z(o, d, t), kr(e, !0), s && xe) {
					let t = () => {
						e.subTree = tr(e), xe(s, e.subTree, e, i, null);
					};
					m && p.__asyncHydrate ? p.__asyncHydrate(s, e, t) : t();
				} else {
					f.ce && f.ce._hasShadowRoot() && f.ce._injectChildStyle(p, e.parent ? e.parent.type : void 0);
					let o = e.subTree = tr(e);
					v(null, o, n, r, e, i, a), t.el = o.el;
				}
				if (u && q(u, i), !m && (o = c && c.onVnodeMounted)) {
					let e = t;
					q(() => Z(o, d, e), i);
				}
				(t.shapeFlag & 256 || d && Bn(d.vnode) && d.vnode.shapeFlag & 256) && e.a && q(e.a, i), e.isMounted = !0, t = n = r = null;
			}
		};
		e.scope.on();
		let c = e.effect = new Ee(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => un(u), kr(e, !0), l();
	}, ce = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, pr(e, t.props, r, n), Tr(e, t.children, n), Be(), pn(e), Ve();
	}, ue = (e, t, n, r, i, a, o, s, c = !1) => {
		let l = e && e.children, u = e ? e.shapeFlag : 0, d = t.children, { patchFlag: f, shapeFlag: m } = t;
		if (f > 0) {
			if (f & 128) {
				fe(l, d, n, r, i, a, o, s, c);
				return;
			}
			if (f & 256) {
				de(l, d, n, r, i, a, o, s, c);
				return;
			}
		}
		m & 8 ? (u & 16 && ge(l, i, a), d !== l && p(n, d)) : u & 16 ? m & 16 ? fe(l, d, n, r, i, a, o, s, c) : ge(l, i, a, !0) : (u & 8 && p(n, ""), m & 16 && ne(d, n, r, i, a, o, s, c));
	}, de = (e, t, r, i, a, o, s, c, l) => {
		e ||= n, t ||= n;
		let u = e.length, d = t.length, f = Math.min(u, d), p = 0;
		for (; p < f; p++) {
			let n = t[p] = l ? ni(t[p]) : X(t[p]);
			v(e[p], n, r, null, a, o, s, c, l);
		}
		u > d ? ge(e, a, o, !0, !1, f) : ne(t, r, i, a, o, s, c, l, f);
	}, fe = (e, t, r, i, a, o, s, c, l) => {
		let u = 0, d = t.length, f = e.length - 1, p = d - 1;
		for (; u <= f && u <= p;) {
			let n = e[u], i = t[u] = l ? ni(t[u]) : X(t[u]);
			if (Jr(n, i)) v(n, i, r, null, a, o, s, c, l);
			else break;
			u++;
		}
		for (; u <= f && u <= p;) {
			let n = e[f], i = t[p] = l ? ni(t[p]) : X(t[p]);
			if (Jr(n, i)) v(n, i, r, null, a, o, s, c, l);
			else break;
			f--, p--;
		}
		if (u > f) {
			if (u <= p) {
				let e = p + 1, n = e < d ? t[e].el : i;
				for (; u <= p;) v(null, t[u] = l ? ni(t[u]) : X(t[u]), r, n, a, o, s, c, l), u++;
			}
		} else if (u > p) for (; u <= f;) A(e[u], a, o, !0), u++;
		else {
			let m = u, h = u, g = /* @__PURE__ */ new Map();
			for (u = h; u <= p; u++) {
				let e = t[u] = l ? ni(t[u]) : X(t[u]);
				e.key != null && g.set(e.key, u);
			}
			let _, y = 0, b = p - h + 1, x = !1, S = 0, C = Array(b);
			for (u = 0; u < b; u++) C[u] = 0;
			for (u = m; u <= f; u++) {
				let n = e[u];
				if (y >= b) {
					A(n, a, o, !0);
					continue;
				}
				let i;
				if (n.key != null) i = g.get(n.key);
				else for (_ = h; _ <= p; _++) if (C[_ - h] === 0 && Jr(n, t[_])) {
					i = _;
					break;
				}
				i === void 0 ? A(n, a, o, !0) : (C[i - h] = u + 1, i >= S ? S = i : x = !0, v(n, t[i], r, null, a, o, s, c, l), y++);
			}
			let w = x ? Mr(C) : n;
			for (_ = w.length - 1, u = b - 1; u >= 0; u--) {
				let e = h + u, n = t[e], f = t[e + 1], p = e + 1 < d ? f.el || Fr(f) : i;
				C[u] === 0 ? v(null, n, r, p, a, o, s, c, l) : x && (_ < 0 || u !== w[_] ? pe(n, r, p, 2) : _--);
			}
		}
	}, pe = (e, t, n, r, i = null) => {
		let { el: a, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) pe(e.component.subTree, t, n, r);
		else if (d & 128) e.suspense.move(t, n, r);
		else if (d & 64) c.move(e, t, n, ye);
		else if (c === J) {
			o(a, t, n);
			for (let e = 0; e < u.length; e++) pe(u[e], t, n, r);
			o(e.anchor, t, n);
		} else if (c === Vr) S(e, t, n);
		else if (r !== 2 && d & 1 && l) {
			if (r === 0) l.persisted && !a[An] ? o(a, t, n) : (l.beforeEnter(a), o(a, t, n), q(() => l.enter(a), i));
			else {
				let { leave: r, delayLeave: i, afterLeave: c } = l, u = () => {
					e.ctx.isUnmounted ? s(a) : o(a, t, n);
				}, d = () => {
					let e = a._isLeaving || !!a[An];
					a._isLeaving && a[An](!0), l.persisted && !e ? u() : r(a, () => {
						u(), c && c();
					});
				};
				i ? i(a, u, d) : d();
			}
		} else o(a, t, n);
	}, A = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (Be(), Rn(s, null, n, e, !0), Ve()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256 && t.ctx.deactivate(e)) return;
		let h = u & 1 && f, g = !Bn(e), _;
		if (g && (_ = o && o.onVnodeBeforeUnmount) && Z(_, t, e), u & 6) he(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && Sn(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, ye, r) : l && !l.hasOnce && (a !== J || d > 0 && d & 64) ? ge(l, t, n, !1, !0) : (a === J && d & 384 || !i && u & 16) && ge(c, t, n), r && me(e);
		}
		let v = m != null && p == null;
		(g && (_ = o && o.onVnodeUnmounted) || h || v) && q(() => {
			_ && Z(_, t, e), h && Sn(e, null, t, "unmounted"), v && (e.el = null);
		}, n);
	}, me = (e) => {
		let { type: t, el: n, anchor: r, transition: i } = e, a = t === J;
		if (a && !i) {
			j(n, r);
			return;
		}
		if (t === Vr) {
			C(e), i && !i.persisted && i.afterLeave && i.afterLeave();
			return;
		}
		let o = a ? Pn(e) : e, c = () => {
			a ? m(n) && j(n, r) : s(n), i && !i.persisted && i.afterLeave && i.afterLeave();
		};
		if (o && o.shapeFlag & 1 && i && !i.persisted) {
			let { leave: e, delayLeave: t } = i, n = o.el, r = () => e(n, c);
			t ? t(n, c, r) : r();
		} else c();
	}, j = (e, t) => {
		let n;
		for (; e !== t;) n = h(e), s(e), e = n;
		s(t);
	}, he = (e, t, n) => {
		let { bum: r, scope: i, job: a, subTree: o, um: s, m: c, a: l } = e;
		Pr(c), Pr(l), r && ae(r), i.stop(), a ? (a.flags |= 8, A(o, e, t, n)) : o && (o.transition = e.vnode.transition, A(o, e, t, n)), s && q(s, t);
		let u = () => {
			e.isUnmounted = !0;
		};
		u.flags = 16, q(u, t);
	}, ge = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) A(e[o], t, n, r, i);
	}, _e = (e) => {
		if (e.shapeFlag & 6) return _e(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = h(e.anchor || e.el), n = t && t[On];
		return n ? h(n) : t;
	}, ve = (e, t, n) => {
		gn(() => {
			e == null ? t._vnode && A(t._vnode, null, null, !0) : v(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : si());
	}, ye = {
		p: v,
		um: A,
		m: pe,
		r: me,
		mt: k,
		mc: ne,
		pc: ue,
		pbc: re,
		n: _e,
		o: e
	}, be, xe;
	return i && ([be, xe] = i(ye)), {
		render: ve,
		hydrate: be,
		createApp: Yn(ve, be)
	};
}
function Or({ type: e, props: t }, n) {
	return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function kr({ effect: e, job: t }, n) {
	n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function Ar(e, t) {
	return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function jr(e, t, n = !1) {
	let r = e.children, i = t.children;
	if (d(r) && d(i)) for (let e = 0; e < r.length; e++) {
		let t = r[e], a = i[e];
		a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[e] = ni(i[e]), a.el = t.el), !n && a.patchFlag !== -2 && jr(t, a)), a.type === zr && (a.patchFlag === -1 && (a = i[e] = ni(a)), a.el = t.el), a.type === Br && !a.el && (a.el = t.el);
	}
}
function Mr(e) {
	let t = e.slice(), n = [0], r, i, a, o, s, c = e.length;
	for (r = 0; r < c; r++) {
		let c = e[r];
		if (c !== 0) {
			if (i = n[n.length - 1], e[i] < c) {
				t[r] = i, n.push(r);
				continue;
			}
			for (a = 0, o = n.length - 1; a < o;) s = a + o >> 1, e[n[s]] < c ? a = s + 1 : o = s;
			c < e[n[a]] && (a > 0 && (t[r] = n[a - 1]), n[a] = r);
		}
	}
	for (a = n.length, o = n[a - 1]; a-- > 0;) n[a] = o, o = t[o];
	return n;
}
function Nr(e) {
	let t = e.subTree.component;
	if (t) return t.asyncDep && !t.asyncResolved ? t : Nr(t);
}
function Pr(e) {
	if (e) for (let t = 0; t < e.length; t++) e[t].flags |= 8;
}
function Fr(e) {
	if (e.placeholder) return e.placeholder;
	let t = e.component;
	if (t) return Fr(t.subTree);
	let n = e.suspense;
	return n && n.activeBranch ? Fr(n.activeBranch) : null;
}
var Ir = (e) => e.__isSuspense, Lr = /* @__PURE__ */ Symbol("_deferredEnter");
function Rr(e, t) {
	t && t.pendingBranch ? d(e) ? t.effects.push(...e) : t.effects.push(e) : fn(e);
}
var J = /* @__PURE__ */ Symbol.for("v-fgt"), zr = /* @__PURE__ */ Symbol.for("v-txt"), Br = /* @__PURE__ */ Symbol.for("v-cmt"), Vr = /* @__PURE__ */ Symbol.for("v-stc"), Hr = [], Ur = null;
function Wr() {
	Hr.pop(), Ur = Hr[Hr.length - 1] || null;
}
var Gr = 1;
function Kr(e, t = !1) {
	Gr += e, e < 0 && Ur && t && (Ur.hasOnce = !0);
}
function qr(e) {
	return e ? e.__v_isVNode === !0 : !1;
}
function Jr(e, t) {
	return e.type === t.type && e.key === t.key;
}
var Yr = ({ key: e }) => e ?? null, Xr = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : g(e) || /* @__PURE__ */ V(e) || h(e) ? {
	i: K,
	r: e,
	k: t,
	f: !!n
} : e);
function Zr(e, t = null, n = null, r = 0, i = null, a = e === J ? 0 : 1, o = !1, s = !1) {
	let c = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e,
		props: t,
		key: t && Yr(t),
		ref: t && Xr(t),
		scopeId: yn,
		slotScopeIds: null,
		children: n,
		component: null,
		suspense: null,
		ssContent: null,
		ssFallback: null,
		dirs: null,
		transition: null,
		el: null,
		anchor: null,
		target: null,
		targetStart: null,
		targetAnchor: null,
		staticCount: 0,
		shapeFlag: a,
		patchFlag: r,
		dynamicProps: i,
		dynamicChildren: null,
		appContext: null,
		ctx: K
	};
	return s ? (ri(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= g(n) ? 8 : 16), Gr > 0 && !o && Ur && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && Ur.push(c), c;
}
var Y = Qr;
function Qr(e, t = null, n = null, r = 0, i = null, a = !1) {
	if (e && e !== Hn || (e = Br), qr(e)) {
		let r = ei(e, t, !0);
		return n && ri(r, n), Gr > 0 && !a && Ur && (r.shapeFlag & 6 ? Ur[Ur.indexOf(e)] = r : Ur.push(r)), r.patchFlag = -2, r;
	}
	if (Ti(e) && (e = e.__vccOpts), t) {
		t = $r(t);
		let { class: e, style: n } = t;
		e && !g(e) && (t.class = me(e)), v(n) && (/* @__PURE__ */ It(n) && !d(n) && (n = s({}, n)), t.style = ue(n));
	}
	let o = g(e) ? 1 : Ir(e) ? 128 : kn(e) ? 64 : v(e) ? 4 : h(e) ? 2 : 0;
	return Zr(e, t, n, r, i, o, a, !0);
}
function $r(e) {
	return e ? /* @__PURE__ */ It(e) ? s({}, e) : dr(e) ? s({}, e[xi] || e) : e : null;
}
function ei(e, t, n = !1, r = !1) {
	let { props: i, ref: a, patchFlag: o, children: s, transition: c } = e, l = t ? ii(i || {}, t) : i, u = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e.type,
		props: l,
		key: l && Yr(l),
		ref: t && t.ref ? n && a ? d(a) ? a.concat(Xr(t)) : [a, Xr(t)] : Xr(t) : a,
		scopeId: e.scopeId,
		slotScopeIds: e.slotScopeIds,
		children: s,
		target: e.target,
		targetStart: e.targetStart,
		targetAnchor: e.targetAnchor,
		staticCount: e.staticCount,
		shapeFlag: e.shapeFlag,
		patchFlag: t && e.type !== J ? o === -1 ? 16 : o | 16 : o,
		dynamicProps: e.dynamicProps,
		dynamicChildren: e.dynamicChildren,
		appContext: e.appContext,
		dirs: e.dirs,
		transition: c,
		component: e.component,
		suspense: e.suspense,
		ssContent: e.ssContent && ei(e.ssContent),
		ssFallback: e.ssFallback && ei(e.ssFallback),
		placeholder: e.placeholder,
		el: e.el,
		anchor: e.anchor,
		ctx: e.ctx,
		ce: e.ce,
		cacheIndex: e.cacheIndex
	};
	return c && r && Nn(u, c.clone(u)), u;
}
function ti(e = " ", t = 0) {
	return Y(zr, null, e, t);
}
function X(e) {
	return e == null || typeof e == "boolean" ? Y(Br) : d(e) ? Y(J, null, e.slice()) : qr(e) ? ni(e) : Y(zr, null, String(e));
}
function ni(e) {
	return e.el === null && e.patchFlag !== -1 || e.memo ? e : ei(e);
}
function ri(e, t) {
	let n = 0, { shapeFlag: r } = e;
	if (t == null) t = null;
	else if (d(t)) n = 16;
	else if (typeof t == "object") {
		if (r & 65) {
			let n = t.default;
			n && (n._c && (n._d = !1), ri(e, n()), n._c && (n._d = !0));
			return;
		}
		{
			n = 32;
			let r = t._;
			!r && !dr(t) ? t._ctx = K : r === 3 && K && (K.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
		}
	} else if (h(t)) {
		if (r & 65) {
			ri(e, { default: t });
			return;
		}
		t = {
			default: t,
			_ctx: K
		}, n = 32;
	} else t = String(t), r & 64 ? (n = 16, t = [ti(t)]) : n = 8;
	e.children = t, e.shapeFlag |= n;
}
function ii(...e) {
	let t = {};
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (let e in r) if (e === "class") t.class !== r.class && (t.class = me([t.class, r.class]));
		else if (e === "style") t.style = ue([t.style, r.style]);
		else if (a(e)) {
			let n = t[e], i = r[e];
			i && n !== i && !(d(n) && n.includes(i)) ? t[e] = n ? [].concat(n, i) : i : i == null && n == null && !o(e) && (t[e] = i);
		} else e !== "" && (t[e] = r[e]);
	}
	return t;
}
function Z(e, t, n, r = null) {
	en(e, t, 7, [n, r]);
}
var ai = /* @__PURE__ */ qn(), oi = 0;
function si() {
	return oi;
}
function ci(e, n, r) {
	let i = e.type, a = (n ? n.appContext : e.appContext) || ai, o = {
		uid: oi++,
		vnode: e,
		type: i,
		parent: n,
		appContext: a,
		root: null,
		next: null,
		subTree: null,
		effect: null,
		update: null,
		job: null,
		scope: new Ce(!0),
		render: null,
		proxy: null,
		exposed: null,
		exposeProxy: null,
		withProxy: null,
		provides: n ? n.provides : Object.create(a.provides),
		ids: n ? n.ids : [
			"",
			0,
			0
		],
		accessCache: null,
		renderCache: [],
		components: null,
		directives: null,
		propsOptions: gr(i, a),
		emitsOptions: $n(i, a),
		emit: null,
		emitted: null,
		propsDefaults: t,
		inheritAttrs: i.inheritAttrs,
		ctx: t,
		data: t,
		props: t,
		attrs: t,
		slots: t,
		refs: t,
		setupState: t,
		setupContext: null,
		suspense: r,
		suspenseId: r ? r.pendingId : 0,
		asyncDep: null,
		asyncResolved: !1,
		isMounted: !1,
		isUnmounted: !1,
		isDeactivated: !1,
		bc: null,
		c: null,
		bm: null,
		m: null,
		bu: null,
		u: null,
		um: null,
		bum: null,
		da: null,
		a: null,
		rtg: null,
		rtc: null,
		ec: null,
		sp: null
	};
	return o.ctx = { _: o }, o.root = n ? n.root : o, o.emit = Qn.bind(null, o), e.ce && e.ce(o), o;
}
var li = null, ui = () => li || K, di, fi;
{
	let e = le(), t = (t, n) => {
		let r;
		return (r = e[t]) || (r = e[t] = []), r.push(n), (e) => {
			r.length > 1 ? r.forEach((t) => t(e)) : r[0](e);
		};
	};
	di = t("__VUE_INSTANCE_SETTERS__", (e) => li = e), fi = t("__VUE_SSR_SETTERS__", (e) => gi = e);
}
var pi = (e) => {
	let t = li;
	return di(e), e.scope.on(), () => {
		e.scope.off(), di(t);
	};
}, mi = () => {
	li && li.scope.off(), di(null);
};
function hi(e) {
	return e.vnode.shapeFlag & 4;
}
var gi = !1;
function _i(e, t = !1, n = !1) {
	t && fi(t);
	let { props: r, children: i } = e.vnode, a = hi(e);
	fr(e, r, a, t), wr(e, i, n || t);
	let o = a ? vi(e, t) : void 0;
	return t && fi(!1), o;
}
function vi(e, t) {
	let n = e.type;
	e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Kn);
	let { setup: r } = n;
	if (r) {
		Be();
		let n = e.setupContext = r.length > 1 ? Ci(e) : null, i = pi(e), a = $t(r, e, 0, [e.props, n]), o = y(a);
		if (Ve(), i(), (o || e.sp) && !Bn(e) && Fn(e), o) {
			if (a.then(mi, mi), t) return a.then((n) => {
				fi(!0);
				try {
					yi(e, n, t);
				} finally {
					fi(!1);
				}
			}).catch((t) => {
				tn(t, e, 0, void 0, !0), e.ssrRender = (e, t) => t("<!---->");
			});
			e.asyncDep = a;
		} else yi(e, a, t);
	} else bi(e, t);
}
function yi(e, t, n) {
	h(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : v(t) && (e.setupState = Wt(t)), bi(e, n);
}
function bi(e, t, n) {
	let i = e.type;
	e.render ||= i.render || r;
}
var xi = /* @__PURE__ */ Symbol(), Si = { get(e, t) {
	return F(e, "get", ""), t === xi ? e : e[t];
} };
function Ci(e) {
	return {
		attrs: new Proxy(e.attrs, Si),
		slots: e.slots,
		emit: e.emit,
		expose: (t) => {
			e.exposed = t || {};
		}
	};
}
function wi(e) {
	return e.exposed ? e.exposeProxy ||= new Proxy(Wt(Lt(e.exposed)), {
		get(t, n) {
			if (n in t) return t[n];
			if (n in Wn) return Wn[n](e);
		},
		has(e, t) {
			return t in e || t in Wn;
		}
	}) : e.proxy;
}
function Ti(e) {
	return h(e) && "__vccOpts" in e;
}
var Ei = (e, t) => /* @__PURE__ */ Kt(e, t, gi);
function Q(e, t, n) {
	try {
		Kr(-1);
		let r = arguments.length;
		return r === 2 ? v(t) && !d(t) ? qr(t) ? Y(e, null, [t]) : Y(e, t) : Y(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && qr(n) && (n = [n]), Y(e, t, n));
	} finally {
		Kr(1);
	}
}
var Di = "3.5.46", Oi = void 0, ki = typeof window < "u" && window.trustedTypes;
if (ki) try {
	Oi = /* @__PURE__ */ ki.createPolicy("vue", { createHTML: (e) => e });
} catch {}
var Ai = Oi ? (e) => Oi.createHTML(e) : (e) => e, ji = "http://www.w3.org/2000/svg", Mi = "http://www.w3.org/1998/Math/MathML", Ni = typeof document < "u" ? document : null, Pi = Ni && /* @__PURE__ */ Ni.createElement("template"), Fi = {
	insert: (e, t, n) => {
		t.insertBefore(e, n || null);
	},
	remove: (e) => {
		let t = e.parentNode;
		t && t.removeChild(e);
	},
	createElement: (e, t, n, r) => {
		let i = t === "svg" ? Ni.createElementNS(ji, e) : t === "mathml" ? Ni.createElementNS(Mi, e) : n ? Ni.createElement(e, { is: n }) : Ni.createElement(e);
		return e === "select" && r && r.multiple != null && i.setAttribute("multiple", r.multiple), i;
	},
	createText: (e) => Ni.createTextNode(e),
	createComment: (e) => Ni.createComment(e),
	setText: (e, t) => {
		e.nodeValue = t;
	},
	setElementText: (e, t) => {
		e.textContent = t;
	},
	parentNode: (e) => e.parentNode,
	nextSibling: (e) => e.nextSibling,
	querySelector: (e) => Ni.querySelector(e),
	setScopeId(e, t) {
		e.setAttribute(t, "");
	},
	insertStaticContent(e, t, n, r, i, a) {
		let o = n ? n.previousSibling : t.lastChild;
		if (i && (i === a || i.nextSibling)) for (; t.insertBefore(i.cloneNode(!0), n), i !== a && (i = i.nextSibling););
		else {
			Pi.innerHTML = Ai(r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e);
			let i = Pi.content;
			if (r === "svg" || r === "mathml") {
				let e = i.firstChild;
				for (; e.firstChild;) i.appendChild(e.firstChild);
				i.removeChild(e);
			}
			t.insertBefore(i, n);
		}
		return [o ? o.nextSibling : t.firstChild, n ? n.previousSibling : t.lastChild];
	}
}, Ii = /* @__PURE__ */ Symbol("_vtc");
function Li(e, t, n) {
	let r = e[Ii];
	r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
var Ri = /* @__PURE__ */ Symbol("_vod"), zi = /* @__PURE__ */ Symbol("_vsh"), Bi = /* @__PURE__ */ Symbol(""), Vi = /(?:^|;)\s*display\s*:/;
function Hi(e, t, n) {
	let r = e.style, i = g(n), a = !1;
	if (n && !i) {
		if (t) {
			if (g(t)) for (let e of t.split(";")) {
				let t = e.slice(0, e.indexOf(":")).trim();
				n[t] ?? Wi(r, t, "");
			}
			else for (let e in t) n[e] ?? Wi(r, e, "");
		}
		for (let i in n) {
			i === "display" && (a = !0);
			let o = n[i];
			o == null ? Wi(r, i, "") : Ji(e, i, !g(t) && t ? t[i] : void 0, o) || Wi(r, i, o);
		}
	} else if (i) {
		if (t !== n) {
			let e = r[Bi];
			e && (n += ";" + e), r.cssText = n, a = Vi.test(n);
		}
	} else t && e.removeAttribute("style");
	Ri in e && (i && t === n || (e[Ri] = a ? r.display : ""), e[zi] && (r.display = "none"));
}
var Ui = /\s*!important$/;
function Wi(e, t, n) {
	if (d(n)) n.forEach((n) => Wi(e, t, n));
	else if (n ??= "", t.startsWith("--")) Ui.test(n) ? e.setProperty(t, n.replace(Ui, ""), "important") : e.setProperty(t, n);
	else {
		let r = qi(e, t);
		Ui.test(n) ? e.setProperty(D(r), n.replace(Ui, ""), "important") : e[r] = n;
	}
}
var Gi = [
	"Webkit",
	"Moz",
	"ms"
], Ki = {};
function qi(e, t) {
	let n = Ki[t];
	if (n) return n;
	let r = E(t);
	if (r !== "filter" && r in e) return Ki[t] = r;
	r = ie(r);
	for (let n = 0; n < Gi.length; n++) {
		let i = Gi[n] + r;
		if (i in e) return Ki[t] = i;
	}
	return t;
}
function Ji(e, t, n, r) {
	return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && g(r) && n === r;
}
var Yi = "http://www.w3.org/1999/xlink";
function Xi(e, t, n, r, i, a = he(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Yi, t.slice(6, t.length)) : e.setAttributeNS(Yi, t, n) : n == null || a && !ge(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : _(n) ? String(n) : n);
}
function Zi(e, t, n, r, i) {
	if (t === "innerHTML" || t === "textContent") {
		n != null && (e[t] = t === "innerHTML" ? Ai(n) : n);
		return;
	}
	let a = e.tagName;
	if (t === "value" && a !== "PROGRESS" && !a.includes("-")) {
		let r = a === "OPTION" ? e.getAttribute("value") || "" : e.value, i = n == null ? e.type === "checkbox" ? "on" : "" : String(n);
		r === i && "_value" in e || (e.value = i), n ?? e.removeAttribute(t), e._value = n;
		return;
	}
	let o = !1;
	if (n === "" || n == null) {
		let r = typeof e[t];
		r === "boolean" ? n = ge(n) : n == null && r === "string" ? (n = "", o = !0) : r === "number" && (n = 0, o = !0);
	}
	try {
		e[t] = n;
	} catch {}
	o && e.removeAttribute(i || t);
}
function Qi(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function $i(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
var ea = /* @__PURE__ */ Symbol("_vei");
function ta(e, t, n, r, i = null) {
	let a = e[ea] || (e[ea] = {}), o = a[t];
	if (r && o) o.value = r;
	else {
		let [n, s] = ia(t);
		r ? Qi(e, n, a[t] = ca(r, i), s) : o && ($i(e, n, o, s), a[t] = void 0);
	}
}
var na = /(Once|Passive|Capture)$/, ra = /^on:?(?:Once|Passive|Capture)$/;
function ia(e) {
	let t, n;
	for (; (n = e.match(na)) && !ra.test(e);) t ||= {}, e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
	return [e[2] === ":" ? e.slice(3) : D(e.slice(2)), t];
}
var aa = 0, oa = /* @__PURE__ */ Promise.resolve(), sa = () => aa ||= (oa.then(() => aa = 0), Date.now());
function ca(e, t) {
	let n = (e) => {
		if (!e._vts) e._vts = Date.now();
		else if (e._vts <= n.attached) return;
		let r = n.value;
		if (d(r)) {
			let n = e.stopImmediatePropagation;
			e.stopImmediatePropagation = () => {
				n.call(e), e._stopped = !0;
			};
			let i = r.slice(), a = [e];
			for (let n = 0; n < i.length && !e._stopped; n++) {
				let e = i[n];
				e && en(e, t, 5, a);
			}
		} else en(r, t, 5, [e]);
	};
	return n.value = e, n.attached = sa(), n;
}
var la = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, ua = (e, t, n, r, i, s) => {
	let c = i === "svg";
	t === "class" ? Li(e, r, c) : t === "style" ? Hi(e, n, r) : a(t) ? o(t) || ta(e, t, n, r, s) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : da(e, t, r, c)) ? (Zi(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || Xi(e, t, r, c, s, t !== "value")) : e._isVueCE && (fa(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !g(r))) ? Zi(e, E(t), r, s, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), Xi(e, t, r, c));
};
function da(e, t, n, r) {
	if (r) return !!(t === "innerHTML" || t === "textContent" || t in e && la(t) && h(n));
	if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA") return !1;
	if (t === "width" || t === "height") {
		let t = e.tagName;
		if (t === "IMG" || t === "VIDEO" || t === "CANVAS" || t === "SOURCE") return !1;
	}
	return la(t) && g(n) ? !1 : t in e;
}
function fa(e, t) {
	let n = e._def.props;
	if (!n) return !1;
	let r = E(t);
	return Array.isArray(n) ? n.some((e) => E(e) === r) : Object.keys(n).some((e) => E(e) === r);
}
var pa = /* @__PURE__ */ s({ patchProp: ua }, Fi), ma;
function ha() {
	return ma ||= Er(pa);
}
var $ = ((...e) => {
	ha().render(...e);
}), ga = ((...e) => {
	let t = ha().createApp(...e), { mount: n } = t;
	return t.mount = (e) => {
		let r = va(e);
		if (!r) return;
		let i = t._component;
		h(i) || i.render || i.template || (i.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
		let a = n(r, !1, _a(r));
		return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), a;
	}, t;
});
function _a(e) {
	if (e instanceof SVGElement) return "svg";
	if (typeof MathMLElement == "function" && e instanceof MathMLElement) return "mathml";
}
function va(e) {
	return g(e) ? document.querySelector(e) : e;
}
// admin-src/builder/autosave.ts
function ya(e, t, n, r, i, a) {
	let o = e.elements.namedItem("version"), s = e.elements.namedItem("csrf"), c = /* @__PURE__ */ H("");
	En(c, (e) => {
		n.textContent = e;
	}, { flush: "sync" });
	let l = i, u, d, f = null;
	async function p(e) {
		try {
			let t = await fetch(a, {
				method: "POST",
				body: new URLSearchParams({
					action: "save-layout",
					csrf: s.value,
					version: o.value,
					layout: e
				})
			}), n = await t.json();
			if (!t.ok || !Number.isInteger(n.version)) throw Error(n.error || "The layout could not be saved.");
			let r = o.value;
			for (let e of document.querySelectorAll("input[name=version], input[name=pageVersion]")) e.value === r && (e.value = String(n.version));
			l = e, c.value = "Layout saved to draft";
		} catch (t) {
			u = e, c.value = t instanceof SyntaxError ? "Autosave unavailable. Save the draft manually." : t instanceof Error ? t.message : "The layout could not be saved.";
		} finally {
			f = null, r.value !== e && m(r.value);
		}
	}
	function m(e) {
		r.value = e, clearTimeout(d), f || (c.value = e === l ? "" : "Unsaved layout changes", t?.checked && e !== l && e !== u && (d = setTimeout(() => {
			c.value = "Saving layout draft…", f = p(r.value);
		}, 1e3)));
	}
	return t?.addEventListener("change", () => {
		u = void 0, m(r.value);
	}), document.addEventListener("submit", (e) => {
		if (clearTimeout(d), !f || !(e.target instanceof HTMLFormElement)) return;
		e.preventDefault();
		let t = e.target, n = e.submitter;
		f.then(() => t.requestSubmit(n instanceof HTMLElement ? n : void 0));
	}, !0), { sync: m };
}
// admin-src/builder/live-preview.ts
function ba(e, t, n) {
	let r = e.querySelector("[data-live-preview]"), i = r.querySelector("iframe"), a = r.querySelector("[data-preview-width]"), o = "", s;
	function c() {
		clearTimeout(s), r.open && (s = setTimeout(() => {
			let e = document.createElement("form");
			e.method = "post", e.action = n, e.target = i.name, e.hidden = !0;
			let r = {
				action: "preview-layout",
				layout: o
			};
			for (let e of [
				"csrf",
				"title",
				"body",
				"template"
			]) r[e] = t.elements.namedItem(e).value;
			for (let [t, n] of Object.entries(r)) {
				let r = document.createElement("input");
				r.type = "hidden", r.name = t, r.value = n, e.append(r);
			}
			document.body.append(e), e.submit(), e.remove();
		}, 500));
	}
	return r.addEventListener("toggle", c), a.addEventListener("change", () => {
		i.className = "preview-frame preview-" + a.value;
	}), t.addEventListener("input", (t) => {
		e.contains(t.target) || c();
	}), t.addEventListener("change", (t) => {
		e.contains(t.target) || c();
	}), { update(e) {
		o = e, c();
	} };
}
// admin-src/builder/canvas-navigation.ts
function xa(e, t, n) {
	let r = /* @__PURE__ */ zt([]), i, a;
	function o(e) {
		return i !== e && (i = e, a = e, r.value = []), a ?? e;
	}
	function s(i, s) {
		let c = o(i);
		r.value.length >= t || (r.value = [...r.value, c], a = s, n(), cn(() => e.querySelector("button")?.focus()));
	}
	function c() {
		a = r.value.at(-1), r.value = r.value.slice(0, -1), n(), cn(() => (e.querySelector("button") ?? e.closest("section")?.querySelector("[data-add-row]"))?.focus());
	}
	return ga({ setup: () => () => r.value.length === 0 ? null : Q("button", {
		type: "button",
		onClick: c
	}, r.value.length === 1 ? "Back to page layout" : "Back to parent layout") }).mount(e), {
		current: o,
		enter: s,
		get depth() {
			return r.value.length;
		}
	};
}
// admin-src/builder/responsive-controls.ts
var Sa = [
	["", "Show everywhere"],
	["phone", "Hide on phone"],
	["tablet", "Hide on tablet"],
	["desktop", "Hide on desktop"]
], Ca = [
	["phone", "Phone"],
	["tablet", "Tablet"],
	["never", "Never"]
];
function wa(e) {
	let t = [];
	function n(n, r, i, a) {
		let o = document.createElement("div");
		return $(Q("label", [n, Q("select", {
			value: i,
			onChange: (t) => {
				let n = t.currentTarget.value, i = r.find(([e]) => e === n);
				i && (a(i[0]), e());
			}
		}, r.map(([e, t]) => Q("option", { value: e }, t)))]), o), t.push(o), o;
	}
	return {
		visibility(e) {
			return n("Device visibility", Sa, e.hiddenOn ?? "", (t) => {
				t === "" ? delete e.hiddenOn : e.hiddenOn = t;
			});
		},
		stacking(e) {
			return n("Stack columns at", Ca, e.stackAt ?? "phone", (t) => {
				e.stackAt = t;
			});
		},
		clear() {
			for (let e of t.splice(0)) $(null, e);
		}
	};
}
// admin-src/builder/structure-controls.ts
function Ta(e, t, n, r) {
	let i = [];
	function a(e) {
		let t = document.createElement("div");
		return $(Q("div", { class: "actions" }, e), t), i.push(t), t;
	}
	function o(e, n, r = !1) {
		return Q("button", {
			type: "button",
			disabled: r,
			onClick: () => t(n())
		}, e);
	}
	return {
		row(t, n, i) {
			let s = t[n], c = (e) => (t.splice(n, 1), t.splice(e, 0, s), s.id);
			return a([
				o("Move row up", () => c(n - 1), n === 0),
				o("Move row down", () => c(n + 1), n === t.length - 1),
				o("Duplicate row", () => {
					let e = i(s);
					return t.splice(n + 1, 0, e), e.id;
				}, t.length >= 50 || s.columns.some((e) => e.blocks.some((e) => r(e.type)))),
				o("Add column", () => {
					let t = {
						id: e(),
						width: 1,
						blocks: []
					}, n = s.columns.push(t);
					return s.columns.forEach((e, t) => {
						e.width = Math.floor(100 / n) + Number(t < 100 % n);
					}), t.id;
				}, s.columns.length >= 12),
				o("Remove empty row", () => {
					t.splice(n, 1);
				}, s.columns.some((e) => e.blocks.length > 0))
			]);
		},
		column(e, t) {
			let r = e.columns[t], i = [Q("label", ["Width (%)", Q("input", {
				type: "number",
				required: !0,
				min: 1,
				max: 100,
				value: r.width,
				onInput: (e) => {
					let t = e.currentTarget;
					r.width = Number.isInteger(t.valueAsNumber) ? t.valueAsNumber : null, n(t);
				}
			})])];
			for (let [e, t] of [["phoneWidth", "Phone column weight"], ["tabletWidth", "Tablet column weight"]]) i.push(Q("label", [t, Q("input", {
				type: "number",
				min: 1,
				max: 100,
				step: 1,
				value: r[e],
				placeholder: "Use base width",
				onInput: (t) => {
					let i = t.currentTarget;
					i.value === "" ? delete r[e] : r[e] = i.valueAsNumber, n(i);
				}
			})]));
			return e.columns.length > 1 && i.push(o("Remove empty column", () => {
				e.columns.splice(t, 1);
				let n = e.columns[0];
				return n.width = (n.width ?? 0) + (r.width ?? 0), e.id;
			}, r.blocks.length > 0)), a(i);
		},
		widget(t, n, i) {
			let s = n.blocks[i], c = n.id, l = (e) => (n.blocks.splice(i, 1), n.blocks.splice(e, 0, s), s.id);
			return a([
				o("Move widget up", () => l(i - 1), i === 0),
				o("Move widget down", () => l(i + 1), i === n.blocks.length - 1),
				Q("label", ["Destination column", Q("select", {
					value: c,
					onChange: (e) => {
						c = e.currentTarget.value;
					}
				}, t.map((e, t) => Q("option", { value: e.id }, "Column " + (t + 1))))]),
				o("Move widget to column", () => {
					let e = t.find((e) => e.id === c);
					return e && e !== n && e.blocks.length < 50 && (n.blocks.splice(i, 1), e.blocks.push(s)), s.id;
				}),
				o("Duplicate widget", () => {
					let t = {
						...structuredClone(s),
						id: e()
					};
					return n.blocks.splice(i + 1, 0, t), t.id;
				}, n.blocks.length >= 50 || r(s.type)),
				o("Remove widget", () => (n.blocks.splice(i, 1), n.id))
			]);
		},
		clear() {
			for (let e of i.splice(0)) $(null, e);
		}
	};
}
// admin-src/builder/widget-inserter.ts
function Ea(e, t) {
	let n = [];
	return {
		mount(r, i, a) {
			let o = document.createElement("div");
			o.className = "widget-inserter";
			let s = /* @__PURE__ */ H(""), c = /* @__PURE__ */ H(!1), l = /* @__PURE__ */ H(""), u = /* @__PURE__ */ H(null), d = /* @__PURE__ */ H(a[0]?.id ?? ""), f = /* @__PURE__ */ H(!1), p = /* @__PURE__ */ H(""), m = r.length >= 50, h = Ei(() => {
				let e = s.value.toLowerCase().trim().split(/\s+/), t = /* @__PURE__ */ new Map();
				for (let [n, r] of i) {
					let i = [
						n,
						r.title,
						r.category,
						r.description
					].join(" ").toLowerCase();
					if (c.value && !r.favorite || !e.every((e) => i.includes(e))) continue;
					let a = t.get(r.category) ?? [];
					a.push([n, r]), t.set(r.category, a);
				}
				return t;
			}), g = Ei(() => Array.from(h.value.values()).flat()), _ = Ei(() => g.value.find(([e]) => e === l.value) ?? g.value[0]);
			function v(n) {
				if (!o.isConnected || r.length >= 50) return;
				let i = {
					...n,
					id: e()
				};
				r.push(i), t(i.id);
			}
			async function y() {
				f.value = !0, p.value = "";
				try {
					let e = new URL("./index.php", location.href);
					e.searchParams.set("route", "block-presets"), e.searchParams.set("load", d.value);
					let t = await fetch(e), n = await t.json(), r = n.block;
					if (!t.ok || !r) throw Error(n.error || "Preset unavailable.");
					if (!i.some(([e, t]) => e === r.type && t.version === r.version)) throw Error("This widget cannot be inserted.");
					v(r);
				} catch (e) {
					p.value = e instanceof Error && !(e instanceof SyntaxError) ? e.message : "Preset unavailable.";
				} finally {
					f.value = !1;
				}
			}
			return $(Q({ setup: () => () => [
				Q("label", ["Find a widget", Q("input", {
					type: "search",
					value: s.value,
					onInput: (e) => {
						s.value = e.currentTarget.value;
					},
					onKeydown: (e) => {
						e.key === "Enter" && (e.preventDefault(), u.value?.disabled || u.value?.focus());
					}
				})]),
				Q("label", ["Favorites only", Q("input", {
					type: "checkbox",
					checked: c.value,
					onChange: (e) => {
						c.value = e.currentTarget.checked;
					}
				})]),
				Q("label", ["Widget", Q("select", {
					ref: u,
					value: _.value?.[0] ?? "",
					disabled: m || !_.value,
					onChange: (e) => {
						l.value = e.currentTarget.value;
					}
				}, Array.from(h.value, ([e, t]) => Q("optgroup", {
					label: e,
					key: e
				}, t.map(([e, t]) => Q("option", {
					key: e,
					value: e
				}, t.title)))))]),
				Q("p", { role: "status" }, p.value || (m ? "This column is full." : _.value ? "" : "No matching widgets.")),
				Q("button", {
					type: "button",
					disabled: m || !_.value,
					onClick: () => {
						if (!_.value) return;
						let [e, t] = _.value;
						v({
							type: e,
							version: t.version,
							attributes: {}
						});
					}
				}, "Add widget"),
				...a.length === 0 ? [] : [Q("label", ["Block preset", Q("select", {
					value: d.value,
					onChange: (e) => {
						d.value = e.currentTarget.value;
					}
				}, a.map((e) => Q("option", { value: e.id }, e.title)))]), Q("button", {
					type: "button",
					disabled: m || f.value,
					onClick: y
				}, "Insert preset")]
			] }), o), n.push(o), o;
		},
		clear() {
			for (let e of n.splice(0)) $(null, e);
		}
	};
}
// admin-src/builder/canvas-drag.ts
function Da(e, t, n) {
	let r = [];
	function i(e, r, i) {
		let { oldIndex: a, newIndex: o } = e, s = r === i;
		if (s && a === o) return;
		if (a === void 0 || o === void 0 || !Number.isInteger(a) || !Number.isInteger(o) || a < 0 || a >= r.length || o < 0 || o > i.length - Number(s)) {
			queueMicrotask(n);
			return;
		}
		let [c] = r.splice(a, 1);
		i.splice(o, 0, c), t(c.id);
	}
	return {
		widgets(t, a, o) {
			if (!e) return;
			let s = (e) => o.find((t) => t.id === e.to.dataset.columnId);
			r.push(new e(t, {
				group: "structura-widgets",
				forceFallback: !0,
				handle: ".widget-grip",
				draggable: ">fieldset",
				emptyInsertThreshold: 12,
				onMove: (e) => e.from === e.to || (s(e)?.blocks.length ?? 50) < 50,
				onEnd: (e) => {
					let t = s(e);
					!t || t !== a && t.blocks.length >= 50 ? queueMicrotask(n) : i(e, a.blocks, t.blocks);
				}
			}));
		},
		rows(t, n) {
			e && r.push(new e(t, {
				handle: ".row-grip",
				forceFallback: !0,
				draggable: ">fieldset",
				onEnd: (e) => i(e, n, n)
			}));
		},
		clear() {
			for (let e of r.splice(0)) e.destroy();
		}
	};
}
// admin-src/builder/widget-fields.ts
var Oa = {
	"image-url": "image",
	"media-file": "document",
	"audio-url": "audio",
	"video-url": "video"
}, ka = /* @__PURE__ */ new Set([
	...Object.keys(Oa),
	"url",
	"site-path",
	"osm-embed",
	"google-map-embed"
]);
function Aa(e, t, n) {
	let r = [];
	function i(e, t, n) {
		let i = document.createElement("div");
		return $(Q("label", [t, n]), i), r.push(i), e.append(i), i.querySelector("input, select, textarea");
	}
	return {
		append(r, a, o, s, c, l) {
			let u = a[o] ?? s.default, d = s.options ?? [], f = s.type === "number", p = s.type === "select" ? Q("select", {
				value: u,
				"aria-label": s.optionLabels ? s.label : void 0,
				onChange: (e) => {
					a[o] = d[e.currentTarget.selectedIndex], t(), l();
				}
			}, d.map((e) => Q("option", { value: e }, s.optionLabels?.[e] ?? String(e)))) : Q(s.type === "textarea" ? "textarea" : "input", {
				value: u,
				onInput: (e) => {
					let r = e.currentTarget;
					a[o] = f && r.value !== "" ? Number(r.value) : r.value, t(r), n();
				},
				...f ? {
					type: "number",
					min: s.min,
					max: s.max,
					step: 1,
					required: !0
				} : {
					maxlength: s.maxLength,
					inputmode: ka.has(s.type) ? "url" : void 0
				}
			}), m = i(r, s.label, p);
			c.set(o, m);
			let h = Object.hasOwn(Oa, s.type) ? Oa[s.type] : void 0, g = h ? e.filter((e) => e.kind === h) : [];
			if (g.length === 0) return;
			let _ = i(r, "Choose from Media", Q("select", {
				value: g.some((e) => e.url === m.value) ? m.value : "",
				onChange: (e) => {
					let r = g.find((t) => t.url === e.currentTarget.value);
					if (!r) return;
					m.value = r.url, a[o] = r.url;
					let i = s.type === "video-url" ? c.get("mime") : void 0;
					i && (i.value = a.mime = "video/webm");
					let l = s.altField ? c.get(s.altField) : void 0;
					l && s.altField && l.value.trim() === "" && (l.value = a[s.altField] = r.alt), t(), n();
				}
			}, [Q("option", { value: "" }, "Choose an uploaded file"), ...g.map((e) => Q("option", { value: e.url }, e.title))]));
			m.addEventListener("input", () => {
				_.value = g.some((e) => e.url === m.value) ? m.value : "";
			});
		},
		clear() {
			for (let e of r.splice(0)) $(null, e);
		}
	};
}
// admin-src/builder/widget-repeaters.ts
function ja(e) {
	let t = [];
	function n(t, n, r = !1) {
		return Q("button", {
			type: "button",
			disabled: r,
			onClick: () => e(n())
		}, t);
	}
	return {
		mount(e, r, i, a, o) {
			let s = e[r] ?? structuredClone(i.default), c = (e) => a + "-repeater-" + r + "-" + e, l = document.createElement("div"), u = s.map((e, t) => {
				Array.isArray(e) && (s[t] = { ...e });
				let r = (e) => (s.splice(e, 0, s.splice(t, 1)[0]), c(e));
				return Q("fieldset", {
					id: "layout-" + c(t),
					tabindex: -1
				}, [
					Q("legend", "Item " + (t + 1)),
					Q("div", { "data-repeater-fields": "" }),
					n("Move item up", () => r(t - 1), t === 0),
					n("Move item down", () => r(t + 1), t === s.length - 1),
					n("Remove item", () => (s.splice(t, 1), s.length === 0 ? a : c(Math.min(t, s.length - 1))))
				]);
			});
			return s.length > 0 && e[r] === void 0 && (e[r] = s), $(Q("fieldset", [
				Q("legend", i.label),
				...u,
				n("Add item", () => (e[r] = s, c(s.push({}) - 1)), s.length >= i.maxItems)
			]), l), t.push(l), l.querySelectorAll("[data-repeater-fields]").forEach((e, t) => o(e, s[t], c(t))), l;
		},
		clear() {
			for (let e of t.splice(0).reverse()) $(null, e);
		}
	};
}
// admin-src/builder/embedded-fields.ts
function Ma(e) {
	return typeof e == "object" && !!e && "rows" in e && Array.isArray(e.rows);
}
function Na(e, t) {
	let n = [];
	return {
		mount(r, i, a, o, s, c) {
			let l = document.createElement("div"), u = r[i] ?? structuredClone(a.default), d = /* @__PURE__ */ H(s[0]?.value ?? ""), f = /* @__PURE__ */ H(!1), p = /* @__PURE__ */ H("");
			function m(e) {
				r[i] = e, t(o);
			}
			async function h() {
				let t = e();
				f.value = !0, p.value = "";
				try {
					let n = new URL("./index.php", location.href);
					n.searchParams.set("route", "layouts"), n.searchParams.set("load", d.value);
					let r = await fetch(n), i = await r.json();
					if (!r.ok || !Ma(i.layout)) throw Error(i.error || "The layout is unavailable.");
					if (!l.isConnected) return;
					if (e() !== t) throw Error("The layout changed. Try again.");
					m(i.layout);
				} catch (e) {
					p.value = e instanceof Error && !(e instanceof SyntaxError) ? e.message : "The layout is unavailable.";
				} finally {
					f.value = !1;
				}
			}
			return $(Q({ setup: () => () => Q("fieldset", [
				Q("legend", a.label),
				Q("p", u.rows.length + " embedded rows"),
				...s.length === 0 ? [] : [Q("label", ["Reusable layout to embed", Q("select", {
					value: d.value,
					onChange: (e) => {
						d.value = e.currentTarget.value;
					}
				}, s.map((e) => Q("option", { value: e.value }, e.label)))]), Q("button", {
					type: "button",
					disabled: f.value,
					onClick: h
				}, "Copy reusable layout")],
				...c ? [Q("button", {
					type: "button",
					onClick: () => c(u)
				}, "Edit embedded layout")] : [],
				Q("button", {
					type: "button",
					disabled: u.rows.length === 0,
					onClick: () => m({ rows: [] })
				}, "Clear embedded layout"),
				Q("span", { role: "status" }, p.value)
			]) }), l), n.push(l), l;
		},
		clear() {
			for (let e of n.splice(0)) $(null, e);
		}
	};
}
// admin-src/builder/layout-canvas.ts
var Pa = (e) => ({
	id: "layout-" + e.id,
	tabindex: -1
}), Fa = (e) => Q("span", {
	class: "layout-grip " + e,
	"aria-hidden": "true"
}, "⠿"), Ia = () => Q("div", { "data-canvas-controls": "" });
function La(e, t, n) {
	$(null, e), $(Q(J, t.map((e, t) => Q("fieldset", Pa(e), [
		Q("legend", ["Row " + (t + 1), Fa("row-grip")]),
		Ia(),
		...e.columns.map((e, t) => Q("fieldset", Pa(e), [
			Q("legend", "Column " + (t + 1)),
			Ia(),
			Q("div", { "data-column-id": e.id }, e.blocks.map((e) => Q("fieldset", Pa(e), [Q("legend", [n.widgetTitle(e), Fa("widget-grip")]), Ia()]))),
			Ia()
		]))
	]))), e), t.forEach((t, r) => {
		let i = e.children[r];
		n.row(i.children[1], t, r), t.columns.forEach((e, r) => {
			let a = i.children[r + 2], o = a.children[2];
			n.column(a.children[1], t, r), e.blocks.forEach((t, r) => {
				let i = o.children[r];
				n.widget(i.children[1], e, r);
			}), n.widgetList(a.children[3], o, e);
		});
	});
}
// admin-src/builder/visual-editors.ts
function Ra(e, t) {
	return typeof e == "object" && !!e && !Array.isArray(e) && Object.keys(e).every((e) => t.includes(e));
}
function za(e) {
	return Array.isArray(e) && e.every((e) => Ra(e, [
		"text",
		"format",
		"link",
		"image",
		"alt",
		"underline",
		"strike"
	]) && [e.underline, e.strike].every((e) => e === void 0 || e === "yes" || e === "no") && (!e.image || e.underline !== "yes" && e.strike !== "yes"));
}
function Ba(e) {
	return e === void 0 || e === "start" || e === "center" || e === "end";
}
function Va(e) {
	return Array.isArray(e) && e.every((e) => {
		if (!Ra(e, [
			"type",
			"segments",
			"rows",
			"align"
		]) || !za(e.segments ?? []) || !Ba(e.align)) return !1;
		let t = e.rows ?? [];
		return Array.isArray(t) && ((e.type ?? "paragraph") === "table" || t.length === 0) && t.every((e) => Ra(e, ["cells"]) && Array.isArray(e.cells ?? []) && (e.cells ?? []).every((e) => Ra(e, [
			"header",
			"segments",
			"align"
		]) && Ba(e.align) && za(e.segments ?? [])));
	});
}
function Ha(e, t, n, r) {
	let i = [];
	return {
		mount(a, o, s) {
			let c = document.createElement("div"), l = /* @__PURE__ */ H(null), u = /* @__PURE__ */ H(!1), d = /* @__PURE__ */ H(!1), f = /* @__PURE__ */ H(""), p, m = !1;
			async function h() {
				if (d.value) {
					s();
					return;
				}
				let i = a.blocks ?? [];
				if (!Va(i)) {
					f.value = "This content cannot yet be edited visually. Use the structured controls.";
					return;
				}
				let h = JSON.stringify(i);
				u.value = !0;
				try {
					let { mountRichEditor: s } = await e(), u = l.value;
					if (m || !c.isConnected || !u) return;
					if (JSON.stringify(a.blocks ?? []) !== h) {
						f.value = "The content changed. Open the visual editor again.";
						return;
					}
					p = s(u, i, (e) => {
						a.blocks = e, n(u), r();
					}, t), o.hidden = !0, d.value = !0, f.value = "";
				} catch (e) {
					f.value = e instanceof Error ? e.message : "The visual editor is unavailable.";
				} finally {
					u.value = !1;
				}
			}
			return $(Q({ setup: () => () => [
				Q("button", {
					type: "button",
					disabled: u.value,
					onClick: h
				}, d.value ? "Use structured controls" : "Edit visually"),
				Q("p", { role: "status" }, f.value),
				Q("div", { ref: l })
			] }), c), i.push({
				host: c,
				destroy: () => {
					m = !0, p?.destroy();
				}
			}), c;
		},
		clear() {
			for (let { host: e, destroy: t } of i.splice(0)) t(), $(null, e);
		}
	};
}
// admin-src/builder/history.ts
var Ua = class {
	snapshots;
	position = 0;
	lastField = null;
	constructor(e) {
		this.snapshots = [e];
	}
	get canUndo() {
		return this.position > 0;
	}
	get canRedo() {
		return this.position < this.snapshots.length - 1;
	}
	record(e, t = null) {
		this.snapshots[this.position] !== e && (this.snapshots.splice(this.position + 1), t !== null && t === this.lastField ? this.snapshots[this.position] = e : (this.snapshots.push(e), this.snapshots.length > 41 && this.snapshots.shift(), this.position = this.snapshots.length - 1), this.lastField = t);
	}
	breakGroup() {
		this.lastField = null;
	}
	step(e) {
		let t = this.position + e;
		return t < 0 || t >= this.snapshots.length ? null : (this.position = t, this.lastField = null, this.snapshots[this.position]);
	}
};
// admin-src/builder/history-controls.ts
function Wa(e, t, n) {
	let r = new Ua(t), i = /* @__PURE__ */ zt(0);
	function a(t) {
		let a = r.step(t);
		a !== null && (i.value++, n(a), cn(() => {
			let n = e.querySelector(t < 0 ? "[data-undo]" : "[data-redo]"), r = e.querySelector(t < 0 ? "[data-redo]" : "[data-undo]");
			(n?.disabled ? r : n)?.focus();
		}));
	}
	return ga({ setup() {
		return () => (i.value, [Q("button", {
			type: "button",
			"data-undo": "",
			disabled: !r.canUndo,
			onClick: () => a(-1)
		}, "Undo layout change"), Q("button", {
			type: "button",
			"data-redo": "",
			disabled: !r.canRedo,
			onClick: () => a(1)
		}, "Redo layout change")]);
	} }).mount(e), {
		record(e, t = null) {
			r.record(e, t), i.value++;
		},
		breakGroup() {
			r.breakGroup();
		}
	};
}
// admin-src/builder/layout-editor.ts
function Ga(e) {
	return JSON.parse(e);
}
function Ka(e, t) {
	return e instanceof Error && !(e instanceof SyntaxError) ? e.message : t;
}
(() => {
	let e = document.querySelector("#layout-editor");
	if (!e) return;
	let t = e.closest("form");
	if (!t) return;
	let n = t.elements.namedItem("csrf"), r = t.getAttribute("action") || window.location.href, i = Ga(e.dataset.layout), a = Number(e.dataset.maxEmbeddedDepth), o = JSON.stringify(i), s = Ga(e.dataset.widgets), c = Ga(e.dataset.media), l = Ga(e.dataset.presets || "[]"), u = Object.entries(s).filter(([, e]) => !e.disabled), d = e.querySelector("[data-add-row]"), f = e.querySelector("[data-rows]"), p = document.createElement("input");
	p.type = "hidden", p.name = "layout", t.append(p);
	let m = () => Array.from(crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(16)), (e) => e.toString(16).padStart(2, "0")).join(""), h = [
		[100],
		[50, 50],
		[33, 67],
		[67, 33],
		[
			33,
			34,
			33
		],
		[
			25,
			50,
			25
		],
		[
			25,
			25,
			25,
			25
		]
	];
	function g(e) {
		let t = structuredClone(e);
		t.id = m();
		for (let e of t.columns) {
			e.id = m();
			for (let t of e.blocks) t.id = m();
		}
		return t;
	}
	let _ = Wa(e.querySelector("[data-builder-history]"), o, (e) => {
		i = Ga(e), j();
	}), v = ya(t, e.querySelector("[data-autosave]"), e.querySelector("[data-layout-status]"), p, o, r), y = ba(e, t, r);
	function b() {
		let e = JSON.stringify(i);
		v.sync(e), y.update(e);
	}
	function x(e = null) {
		_.record(JSON.stringify(i), e);
	}
	e.addEventListener("focusout", () => {
		_.breakGroup();
	});
	let S = e.querySelector("[data-layout-file]"), C = e.querySelector("[data-import-layout]"), w = e.querySelector("[data-transfer-status]");
	S.addEventListener("change", () => {
		C.disabled = (S.files?.length ?? 0) === 0, w.textContent = "";
	}), C.addEventListener("click", async () => {
		let e = S.files?.[0];
		if (e) {
			if (e.size > 5e5) w.textContent = "The layout file exceeds 500 KB.";
			else {
				C.disabled = !0, S.disabled = !0, w.textContent = "Checking layout…";
				try {
					let t = JSON.stringify(i), a = await fetch(r, {
						method: "POST",
						body: new URLSearchParams({
							action: "validate-layout",
							csrf: n.value,
							layout: await e.text()
						})
					}), o = await a.json();
					if (!a.ok || !o.layout) throw Error(o.error || "The layout could not be imported.");
					if (JSON.stringify(i) !== t) {
						w.textContent = "The layout changed during import. Retry to replace it.";
						return;
					}
					i = o.layout, x(), j(), S.value = "", w.textContent = "Layout replaced. Save your draft to keep it, or enable autosave.";
				} catch (e) {
					w.textContent = Ka(e, "The server could not validate the layout.");
				} finally {
					S.disabled = !1, C.disabled = (S.files?.length ?? 0) === 0;
				}
			}
		}
	});
	let ee = e.querySelector("[data-reusable-layout]"), te = e.querySelector("[data-apply-reusable]"), T = e.querySelector("[data-reusable-status]");
	te && ee && T && te.addEventListener("click", async () => {
		let e = JSON.stringify(i);
		te.disabled = !0, T.textContent = "";
		try {
			let t = new URL("./index.php", location.href);
			t.searchParams.set("route", "layouts"), t.searchParams.set("load", ee.value);
			let a = await fetch(t), o = await a.json();
			if (!a.ok || !o.layout) throw Error(o.error || "The layout is unavailable.");
			o.layout.rows = o.layout.rows.map(g);
			let s = await fetch(r, {
				method: "POST",
				body: new URLSearchParams({
					action: "validate-layout",
					csrf: n.value,
					layout: JSON.stringify(o.layout)
				})
			}), c = await s.json();
			if (!s.ok || !c.layout) throw Error(c.error || "The layout could not be used.");
			if (JSON.stringify(i) !== e) throw Error("The layout changed. Retry to replace it.");
			i = c.layout, x(), j(), T.textContent = "Layout replaced. Save the draft to keep it.";
		} catch (e) {
			T.textContent = Ka(e, "The server could not load the layout.");
		} finally {
			te.disabled = !1;
		}
	}), e.querySelector("[data-export-layout]").addEventListener("click", () => {
		let t = new Blob([JSON.stringify(i, null, 2)], { type: "application/json" }), n = URL.createObjectURL(t), r = document.createElement("a");
		r.href = n, r.download = "structura-layout.json", e.append(r), r.click(), r.remove(), setTimeout(() => URL.revokeObjectURL(n), 1e3);
	});
	function ne(e, t) {
		let n = document.createElement("label");
		return n.append(e, t), n;
	}
	function E(e) {
		let t = document.createElement("select");
		for (let [n, r] of e) t.add(new Option(r, String(n)));
		return t;
	}
	let re = /* @__PURE__ */ new Set([
		"core/layout-slider",
		"core/global-block",
		"core/contact-form"
	]), D = /* @__PURE__ */ new Set([
		"core/layout-builder",
		"core/layout-slider",
		"core/post-loop",
		"core/anything-carousel"
	]), ie = document.createElement("div");
	f.before(ie);
	let O = xa(ie, a, j), k = wa(() => {
		x(), b();
	}), ae = Ea(m, (e) => {
		x(), j(e);
	});
	function oe(e) {
		let t = O.depth, n = u.filter(([e]) => !(t && re.has(e)) && !(e === "core/layout-builder" && t >= a));
		return ae.mount(e.blocks, n, t === 0 ? l : []);
	}
	let se = Aa(c, x, b), ce = ja((e) => {
		x(), j(e);
	}), le = Na(() => JSON.stringify(i), (e) => {
		x(), j(e);
	}), ue = Array.from(ee?.options ?? [], (e) => ({
		value: e.value,
		label: e.label
	}));
	function de(e, t, n, r, o) {
		let s = /* @__PURE__ */ new Map();
		for (let [c, l] of Object.entries(n)) if (!(l.when && (t[l.when.field] ?? n[l.when.field].default) !== l.when.equals)) {
			if (l.type === "layout") {
				let n = O.depth, s = n < a && (o === "core/layout-builder" || n === 0 && D.has(o)) ? (e) => {
					t[c] === void 0 && (t[c] = e, x()), O.enter(i, e);
				} : void 0;
				e.append(le.mount(t, c, l, r, n === 0 ? ue : [], s));
			} else l.type === "repeater" ? e.append(ce.mount(t, c, l, r, (e, t, n) => {
				de(e, t, l.fields, n, o);
			})) : se.append(e, t, c, l, s, () => {
				Object.values(n).some((e) => e.when?.field === c) ? j(r) : b();
			});
		}
	}
	let fe = Da(window.Sortable, A, j), pe = Ha(() => import(
		/* @vite-ignore */
		"./tiptap-editor.js"
), c.filter((e) => e.kind === "image"), x, b);
	function A(e) {
		x(), queueMicrotask(() => j(e));
	}
	let me = Ta(m, (e) => {
		x(), j(e);
	}, (e) => {
		x(e), b();
	}, (e) => s[e]?.disabled === !0);
	function j(e) {
		me.clear(), ae.clear(), se.clear(), le.clear(), ce.clear(), k.clear(), pe.clear(), fe.clear(), b();
		let t = O.current(i), n = t.rows.flatMap((e) => e.columns), r = (e) => Object.hasOwn(s, e.type) ? s[e.type] : null;
		La(f, t.rows, {
			row(e, n, r) {
				e.append(me.row(t.rows, r, g), k.stacking(n));
			},
			column(e, t, n) {
				e.append(me.column(t, n), k.visibility(t.columns[n]));
			},
			widgetTitle(e) {
				let t = r(e);
				return t?.version === e.version ? t.title : "Unavailable widget: " + e.type;
			},
			widget(e, t, i) {
				let a = t.blocks[i], o = r(a);
				if (e.append(k.visibility(a)), o?.version === a.version) {
					if (Array.isArray(a.attributes) && (a.attributes = { ...a.attributes }), a.type === "core/editor") {
						let t = document.createElement("div");
						de(t, a.attributes, o.fields, a.id, a.type), e.append(pe.mount(a.attributes, t, () => j(a.id)), t);
					} else de(e, a.attributes, o.fields, a.id, a.type);
				}
				e.append(me.widget(n, t, i));
			},
			widgetList(e, t, r) {
				e.append(oe(r)), fe.widgets(t, r, n);
			}
		}), fe.rows(f, t.rows), d.disabled = t.rows.length >= 50, e && document.getElementById("layout-" + e)?.focus();
	}
	let he = E(h.map((e, t) => [t, e.join("% / ") + "%"]));
	d.before(ne("New row columns", he)), d.addEventListener("click", () => {
		let e = h[Number(he.value)].map((e) => ({
			id: m(),
			width: e,
			blocks: []
		})), t = {
			id: m(),
			columns: e
		};
		O.current(i).rows.push(t), x(), j(t.id);
	}), j(), e.hidden = !1;
})();
