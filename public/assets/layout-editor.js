import { n as e, s as t } from "./rich-content-D4o13J9j.js";
// node_modules/@vue/shared/dist/shared.esm-bundler.js
// @__NO_SIDE_EFFECTS__
function n(e) {
	let t = /* @__PURE__ */ Object.create(null);
	for (let n of e.split(",")) t[n] = 1;
	return (e) => e in t;
}
var r = {}, i = [], a = () => {}, o = () => !1, s = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && (e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), c = (e) => e.startsWith("onUpdate:"), l = Object.assign, u = (e, t) => {
	let n = e.indexOf(t);
	n > -1 && e.splice(n, 1);
}, d = Object.prototype.hasOwnProperty, f = (e, t) => d.call(e, t), p = Array.isArray, m = (e) => C(e) === "[object Map]", h = (e) => C(e) === "[object Set]", g = (e) => C(e) === "[object Date]", _ = (e) => typeof e == "function", v = (e) => typeof e == "string", y = (e) => typeof e == "symbol", b = (e) => typeof e == "object" && !!e, x = (e) => (b(e) || _(e)) && _(e.then) && _(e.catch), S = Object.prototype.toString, C = (e) => S.call(e), w = (e) => C(e).slice(8, -1), ee = (e) => C(e) === "[object Object]", te = (e) => v(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, T = /* @__PURE__ */ n(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), E = 1e4, ne = (e) => {
	let t = /* @__PURE__ */ Object.create(null), n = 0;
	return ((r) => {
		let i = t[r];
		return i === void 0 ? (++n > E && (t = /* @__PURE__ */ Object.create(null), n = 1), t[r] = e(r)) : i;
	});
}, re = /-\w/g, D = /* @__PURE__ */ ne((e) => e.replace(re, (e) => e.slice(1).toUpperCase())), ie = /\B([A-Z])/g, ae = /* @__PURE__ */ ne((e) => e.replace(ie, "-$1").toLowerCase()), oe = /* @__PURE__ */ ne((e) => e.charAt(0).toUpperCase() + e.slice(1)), O = /* @__PURE__ */ ne((e) => e ? `on${oe(e)}` : ""), k = (e, t) => !Object.is(e, t), se = (e, ...t) => {
	for (let n = 0; n < e.length; n++) e[n](...t);
}, ce = (e, t, n, r = !1) => {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		writable: r,
		value: n
	});
}, le = (e) => {
	let t = parseFloat(e);
	return isNaN(t) ? e : t;
}, ue, de = () => ue ||= typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {};
function fe(e) {
	if (p(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = v(r) ? he(r) : fe(r);
			if (i) for (let e in i) t[e] = i[e];
		}
		return t;
	}
	if (v(e) || b(e)) return e;
}
var pe = /;(?![^(]*\))/g, A = /:([^]+)/, me = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function he(e) {
	let t = {};
	return e.replace(me, (e) => e.startsWith("/*") ? "" : e).split(pe).forEach((e) => {
		if (e) {
			let n = e.split(A);
			n.length > 1 && (t[n[0].trim()] = n[1].trim());
		}
	}), t;
}
function ge(e) {
	let t = "";
	if (v(e)) t = e;
	else if (p(e)) for (let n = 0; n < e.length; n++) {
		let r = ge(e[n]);
		r && (t += r + " ");
	}
	else if (b(e)) for (let n in e) e[n] && (t += n + " ");
	return t.trim();
}
var j = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", _e = /* @__PURE__ */ n(j);
j + "";
function M(e) {
	return !!e || e === "";
}
function N(e, t, n) {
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
	let r = m(e), i = m(t);
	if (r || i || (r = h(e), i = h(t), r || i)) return r && i ? ve(e, t, n) : !1;
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (let r in e) {
		let i = f(e, r), a = f(t, r);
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
	let r = g(e), i = g(t);
	return r || i ? r && i ? e.getTime() === t.getTime() : !1 : (r = y(e), i = y(t), r || i ? e === t : (r = p(e), i = p(t), r || i ? r && i ? be(e, t, n, N) : !1 : (r = b(e), i = b(t), r || i ? !r || !i ? !1 : be(e, t, n, ye) : String(e) === String(t))));
}
function Se(e) {
	return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? C(e) : String(e);
}
// node_modules/@vue/reactivity/dist/reactivity.esm-bundler.js
var P, Ce = class {
	constructor(e = !1) {
		this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && P && (P.active ? (this.parent = P, this.index = (P.scopes || (P.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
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
			let t = P;
			try {
				return P = this, e();
			} finally {
				P = t;
			}
		}
	}
	on() {
		++this._on === 1 && (this.prevScope = P, P = this);
	}
	off() {
		if (this._on > 0 && --this._on === 0) {
			if (P === this) P = this.prevScope;
			else {
				let e = P;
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
	return P;
}
var F, Te = /* @__PURE__ */ new WeakSet(), Ee = class {
	constructor(e) {
		this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, P && (P.active ? P.effects.push(this) : this.flags &= -2);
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
		let e = F, t = I;
		F = this, I = !0;
		try {
			return this.fn();
		} finally {
			Pe(this), F = e, I = t, this.flags &= -3;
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
	let t = e.dep, n = F, r = I;
	F = e, I = !0;
	try {
		Ne(e);
		let n = e.fn(e._value);
		(t.version === 0 || k(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
	} catch (e) {
		throw t.version++, e;
	} finally {
		F = n, I = r, Pe(e), e.flags &= -3;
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
var I = !0, ze = [];
function Be() {
	ze.push(I), I = !1;
}
function Ve() {
	let e = ze.pop();
	I = e === void 0 || e;
}
function He(e) {
	let { cleanup: t } = e;
	if (e.cleanup = void 0, t) {
		let e = F;
		F = void 0;
		try {
			t();
		} finally {
			F = e;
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
		if (!F || !I || F === this.computed) return;
		let t = this.activeLink;
		if (t === void 0 || t.sub !== F) t = this.activeLink = new We(F, this), F.deps ? (t.prevDep = F.depsTail, F.depsTail.nextDep = t, F.depsTail = t) : F.deps = F.depsTail = t, Ke(t);
		else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
			let e = t.nextDep;
			e.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = e), t.prevDep = F.depsTail, t.nextDep = void 0, F.depsTail.nextDep = t, F.depsTail = t, F.deps === t && (F.deps = e);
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
function L(e, t, n) {
	if (I && F) {
		let t = qe.get(e);
		t || qe.set(e, t = /* @__PURE__ */ new Map());
		let r = t.get(n);
		r || (t.set(n, r = new Ge()), r.map = t, r.key = n), r.track();
	}
}
function Ze(e, t, n, r, i, a) {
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
		let i = p(e), a = i && te(n);
		if (i && n === "length") {
			let e = Number(r);
			o.forEach((t, n) => {
				(n === "length" || n === Xe || !y(n) && n >= e) && s(t);
			});
		} else switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), a && s(o.get(Xe)), t) {
			case "add":
				i ? a && s(o.get("length")) : (s(o.get(Je)), m(e) && s(o.get(Ye)));
				break;
			case "delete":
				i || (s(o.get(Je)), m(e) && s(o.get(Ye)));
				break;
			case "set": m(e) && s(o.get(Je));
		}
	}
	Me();
}
function Qe(e) {
	let t = /* @__PURE__ */ z(e);
	return t === e || (L(t, "iterate", Xe), /* @__PURE__ */ R(e)) ? t : /* @__PURE__ */ Lt(e) ? /* @__PURE__ */ It(e) ? t.map((e) => Bt(B(e))) : t.map(Bt) : t.map(B);
}
function $e(e) {
	return L(e = /* @__PURE__ */ z(e), "iterate", Xe), e;
}
function et(e, t) {
	return /* @__PURE__ */ Lt(e) ? Bt(/* @__PURE__ */ It(e) ? B(t) : t) : B(t);
}
var tt = {
	__proto__: null,
	[Symbol.iterator]() {
		return nt(this, Symbol.iterator, (e) => et(this, e));
	},
	concat(...e) {
		return Qe(this).concat(...e.map((e) => p(e) ? Qe(e) : e));
	},
	entries() {
		return nt(this, "entries", (e) => (e[1] = et(this, e[1]), e));
	},
	every(e, t) {
		return at(this, "every", e, t, void 0, arguments);
	},
	filter(e, t) {
		return at(this, "filter", e, t, (e) => e.map((e) => et(this, e)), arguments);
	},
	find(e, t) {
		return at(this, "find", e, t, (e) => et(this, e), arguments);
	},
	findIndex(e, t) {
		return at(this, "findIndex", e, t, void 0, arguments);
	},
	findLast(e, t) {
		return at(this, "findLast", e, t, (e) => et(this, e), arguments);
	},
	findLastIndex(e, t) {
		return at(this, "findLastIndex", e, t, void 0, arguments);
	},
	forEach(e, t) {
		return at(this, "forEach", e, t, void 0, arguments);
	},
	includes(...e) {
		return st(this, "includes", e);
	},
	indexOf(...e) {
		return st(this, "indexOf", e);
	},
	join(e) {
		return Qe(this).join(e);
	},
	lastIndexOf(...e) {
		return st(this, "lastIndexOf", e);
	},
	map(e, t) {
		return at(this, "map", e, t, void 0, arguments);
	},
	pop() {
		return ct(this, "pop");
	},
	push(...e) {
		return ct(this, "push", e);
	},
	reduce(e, ...t) {
		return ot(this, "reduce", e, t);
	},
	reduceRight(e, ...t) {
		return ot(this, "reduceRight", e, t);
	},
	shift() {
		return ct(this, "shift");
	},
	some(e, t) {
		return at(this, "some", e, t, void 0, arguments);
	},
	splice(...e) {
		return ct(this, "splice", e);
	},
	toReversed() {
		return Qe(this).toReversed();
	},
	toSorted(e) {
		return Qe(this).toSorted(e);
	},
	toSpliced(...e) {
		return Qe(this).toSpliced(...e);
	},
	unshift(...e) {
		return ct(this, "unshift", e);
	},
	values() {
		return nt(this, "values", (e) => et(this, e));
	}
};
function nt(e, t, n) {
	let r = $e(e), i = r[t], a = i.call(r);
	if (r !== e && !/* @__PURE__ */ R(e)) {
		if (a[Symbol.toStringTag] === "Array Iterator") {
			let e = Object.create(Object.getPrototypeOf(a));
			return e.next = () => rt(a.next(), n), i !== it[t] && Object.defineProperties(e, {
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
		a._next = a.next, a.next = () => rt(a._next(), n);
	}
	return a;
}
function rt(e, t) {
	return e.done || (e.value = t(e.value)), e;
}
var it = Array.prototype;
function at(e, t, n, r, i, a) {
	let o = $e(e), s = o !== e && !/* @__PURE__ */ R(e), c = o[t];
	if (c !== it[t]) {
		let t = c.apply(e, a);
		return s ? B(t) : t;
	}
	let l = n;
	o !== e && (s ? l = function(t, r) {
		return n.call(this, et(e, t), r, e);
	} : n.length > 2 && (l = function(t, r) {
		return n.call(this, t, r, e);
	}));
	let u = c.call(o, l, r);
	return s && i ? i(u) : u;
}
function ot(e, t, n, r) {
	let i = $e(e), a = i !== e && !/* @__PURE__ */ R(e), o = n, s = !1;
	i !== e && (a ? (s = r.length === 0, o = function(t, r, i) {
		return s && (s = !1, t = et(e, t)), n.call(this, t, et(e, r), i, e);
	}) : n.length > 3 && (o = function(t, r, i) {
		return n.call(this, t, r, i, e);
	}));
	let c = i[t](o, ...r);
	return s ? et(e, c) : c;
}
function st(e, t, n) {
	let r = /* @__PURE__ */ z(e);
	L(r, "iterate", Xe);
	let i = r[t](...n);
	return (i === -1 || i === !1) && /* @__PURE__ */ Rt(n[0]) ? (n[0] = /* @__PURE__ */ z(n[0]), r[t](...n)) : i;
}
function ct(e, t, n = []) {
	Be(), je();
	let r = (/* @__PURE__ */ z(e))[t].apply(e, n);
	return Me(), Ve(), r;
}
var lt = /* @__PURE__ */ n("__proto__,__v_isRef,__isVue"), ut = /* @__PURE__ */ new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(y));
function dt(e) {
	y(e) || (e = String(e));
	let t = /* @__PURE__ */ z(this);
	return L(t, "has", e), t.hasOwnProperty(e);
}
var ft = class {
	constructor(e = !1, t = !1) {
		this._isReadonly = e, this._isShallow = t;
	}
	get(e, t, n) {
		if (t === "__v_skip") return e.__v_skip;
		let r = this._isReadonly, i = this._isShallow;
		if (t === "__v_isReactive") return !r;
		if (t === "__v_isReadonly") return r;
		if (t === "__v_isShallow") return i;
		if (t === "__v_raw") return n === (r ? i ? At : kt : i ? Ot : Dt).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(n) ? e : void 0;
		let a = p(e);
		if (!r) {
			let e;
			if (a && (e = tt[t])) return e;
			if (t === "hasOwnProperty") return dt;
		}
		let o = Reflect.get(e, t, /* @__PURE__ */ V(e) ? e : n);
		if ((y(t) ? ut.has(t) : lt(t)) || (r || L(e, "get", t), i)) return o;
		if (/* @__PURE__ */ V(o)) {
			let e = a && te(t) ? o : o.value;
			return r && b(e) ? /* @__PURE__ */ Pt(e) : e;
		}
		return b(o) ? r ? /* @__PURE__ */ Pt(o) : /* @__PURE__ */ Mt(o) : o;
	}
}, pt = class extends ft {
	constructor(e = !1) {
		super(!1, e);
	}
	set(e, t, n, r) {
		let i = e[t], a = p(e) && te(t);
		if (!this._isShallow) {
			let e = /* @__PURE__ */ Lt(i);
			if (!/* @__PURE__ */ R(n) && !/* @__PURE__ */ Lt(n) && (i = /* @__PURE__ */ z(i), n = /* @__PURE__ */ z(n)), !a && /* @__PURE__ */ V(i) && !/* @__PURE__ */ V(n)) return e || (i.value = n), !0;
		}
		let o = a ? Number(t) < e.length : f(e, t), s = Reflect.set(e, t, n, /* @__PURE__ */ V(e) ? e : r);
		return e === /* @__PURE__ */ z(r) && s && (o ? k(n, i) && Ze(e, "set", t, n, i) : Ze(e, "add", t, n)), s;
	}
	deleteProperty(e, t) {
		let n = f(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
		return i && n && Ze(e, "delete", t, void 0, r), i;
	}
	has(e, t) {
		let n = Reflect.has(e, t);
		return y(t) && ut.has(t) || L(e, "has", t), n;
	}
	ownKeys(e) {
		return L(e, "iterate", p(e) ? "length" : Je), Reflect.ownKeys(e);
	}
}, mt = class extends ft {
	constructor(e = !1) {
		super(!0, e);
	}
	set(e, t) {
		return !0;
	}
	deleteProperty(e, t) {
		return !0;
	}
}, ht = /* @__PURE__ */ new pt(), gt = /* @__PURE__ */ new mt(), _t = /* @__PURE__ */ new pt(!0), vt = (e) => e, yt = (e) => Reflect.getPrototypeOf(e);
function bt(e, t, n) {
	return function(...r) {
		let i = this.__v_raw, a = /* @__PURE__ */ z(i), o = m(a), s = e === "entries" || e === Symbol.iterator && o, c = e === "keys" && o, u = i[e](...r), d = n ? vt : t ? Bt : B;
		return !t && L(a, "iterate", c ? Ye : Je), l(Object.create(u), { next() {
			let { value: e, done: t } = u.next();
			return t ? {
				value: e,
				done: t
			} : {
				value: s ? [d(e[0]), d(e[1])] : d(e),
				done: t
			};
		} });
	};
}
function xt(e) {
	return function(...t) {
		return e === "delete" ? !1 : e === "clear" ? void 0 : this;
	};
}
function St(e, t) {
	let n = {
		get(n) {
			let r = this.__v_raw, i = /* @__PURE__ */ z(r), a = /* @__PURE__ */ z(n);
			e || (k(n, a) && L(i, "get", n), L(i, "get", a));
			let { has: o } = yt(i), s = t ? vt : e ? Bt : B;
			if (o.call(i, n)) return s(r.get(n));
			if (o.call(i, a)) return s(r.get(a));
			r !== i && r.get(n);
		},
		get size() {
			let t = this.__v_raw;
			return !e && L(/* @__PURE__ */ z(t), "iterate", Je), t.size;
		},
		has(t) {
			let n = this.__v_raw, r = /* @__PURE__ */ z(n), i = /* @__PURE__ */ z(t);
			return e || (k(t, i) && L(r, "has", t), L(r, "has", i)), t === i ? n.has(t) : n.has(t) || n.has(i);
		},
		forEach(n, r) {
			let i = this, a = i.__v_raw, o = /* @__PURE__ */ z(a), s = t ? vt : e ? Bt : B;
			return !e && L(o, "iterate", Je), a.forEach((e, t) => n.call(r, s(e), s(t), i));
		}
	};
	return l(n, e ? {
		add: xt("add"),
		set: xt("set"),
		delete: xt("delete"),
		clear: xt("clear")
	} : {
		add(e) {
			let n = /* @__PURE__ */ z(this), r = yt(n), i = /* @__PURE__ */ z(e), a = !t && !/* @__PURE__ */ R(e) && !/* @__PURE__ */ Lt(e) ? i : e;
			return r.has.call(n, a) || k(e, a) && r.has.call(n, e) || k(i, a) && r.has.call(n, i) || (n.add(a), Ze(n, "add", a, a)), this;
		},
		set(e, n) {
			t || /* @__PURE__ */ R(n) || /* @__PURE__ */ Lt(n) || (n = /* @__PURE__ */ z(n));
			let r = /* @__PURE__ */ z(this), { has: i, get: a } = yt(r), o = i.call(r, e);
			o ||= (e = /* @__PURE__ */ z(e), i.call(r, e));
			let s = a.call(r, e);
			return r.set(e, n), o ? k(n, s) && Ze(r, "set", e, n, s) : Ze(r, "add", e, n), this;
		},
		delete(e) {
			let t = /* @__PURE__ */ z(this), { has: n, get: r } = yt(t), i = n.call(t, e);
			i ||= (e = /* @__PURE__ */ z(e), n.call(t, e));
			let a = r ? r.call(t, e) : void 0, o = t.delete(e);
			return i && Ze(t, "delete", e, void 0, a), o;
		},
		clear() {
			let e = /* @__PURE__ */ z(this), t = e.size !== 0, n = e.clear();
			return t && Ze(e, "clear", void 0, void 0, void 0), n;
		}
	}), [
		"keys",
		"values",
		"entries",
		Symbol.iterator
	].forEach((r) => {
		n[r] = bt(r, e, t);
	}), n;
}
function Ct(e, t) {
	let n = St(e, t);
	return (r, i, a) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? r : Reflect.get(f(n, i) && i in r ? n : r, i, a);
}
var wt = { get: /* @__PURE__ */ Ct(!1, !1) }, Tt = { get: /* @__PURE__ */ Ct(!1, !0) }, Et = { get: /* @__PURE__ */ Ct(!0, !1) }, Dt = /* @__PURE__ */ new WeakMap(), Ot = /* @__PURE__ */ new WeakMap(), kt = /* @__PURE__ */ new WeakMap(), At = /* @__PURE__ */ new WeakMap();
function jt(e) {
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
function Mt(e) {
	return /* @__PURE__ */ Lt(e) ? e : Ft(e, !1, ht, wt, Dt);
}
// @__NO_SIDE_EFFECTS__
function Nt(e) {
	return Ft(e, !1, _t, Tt, Ot);
}
// @__NO_SIDE_EFFECTS__
function Pt(e) {
	return Ft(e, !0, gt, Et, kt);
}
function Ft(e, t, n, r, i) {
	if (!b(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
	let a = i.get(e);
	if (a) return a;
	let o = jt(w(e));
	if (o === 0) return e;
	let s = new Proxy(e, o === 2 ? r : n);
	return i.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function It(e) {
	return /* @__PURE__ */ Lt(e) ? /* @__PURE__ */ It(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Lt(e) {
	return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function R(e) {
	return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Rt(e) {
	return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function z(e) {
	let t = e && e.__v_raw;
	return t ? /* @__PURE__ */ z(t) : e;
}
function zt(e) {
	return !f(e, "__v_skip") && Object.isExtensible(e) && ce(e, "__v_skip", !0), e;
}
var B = (e) => b(e) ? /* @__PURE__ */ Mt(e) : e, Bt = (e) => b(e) ? /* @__PURE__ */ Pt(e) : e;
// @__NO_SIDE_EFFECTS__
function V(e) {
	return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function H(e) {
	return Ht(e, !1);
}
// @__NO_SIDE_EFFECTS__
function Vt(e) {
	return Ht(e, !0);
}
function Ht(e, t) {
	return /* @__PURE__ */ V(e) ? e : new Ut(e, t);
}
var Ut = class {
	constructor(e, t) {
		this.dep = new Ge(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? e : /* @__PURE__ */ z(e), this._value = t ? e : B(e), this.__v_isShallow = t;
	}
	get value() {
		return this.dep.track(), this._value;
	}
	set value(e) {
		let t = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ R(e) || /* @__PURE__ */ Lt(e);
		e = n ? e : /* @__PURE__ */ z(e), k(e, t) && (this._rawValue = e, this._value = n ? e : B(e), this.dep.trigger());
	}
};
function Wt(e) {
	return /* @__PURE__ */ V(e) ? e.value : e;
}
var Gt = {
	get: (e, t, n) => t === "__v_raw" ? e : Wt(Reflect.get(e, t, n)),
	set: (e, t, n, r) => {
		let i = e[t];
		return /* @__PURE__ */ V(i) && !/* @__PURE__ */ V(n) ? (i.value = n, !0) : Reflect.set(e, t, n, r);
	}
};
function Kt(e) {
	return /* @__PURE__ */ It(e) ? e : new Proxy(e, Gt);
}
var qt = class {
	constructor(e, t, n) {
		this.fn = e, this.setter = t, this._value = void 0, this.dep = new Ge(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Ue - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = n;
	}
	notify() {
		if (this.flags |= 16, !(this.flags & 8) && F !== this) return Ae(this, !0), !0;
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
function Jt(e, t, n = !1) {
	let r, i;
	return _(e) ? r = e : (r = e.get, i = e.set), new qt(r, i, n);
}
var Yt = {}, Xt = /* @__PURE__ */ new WeakMap(), Zt = void 0;
function Qt(e, t = !1, n = Zt) {
	if (n) {
		let t = Xt.get(n);
		t || Xt.set(n, t = []), t.push(e);
	}
}
function $t(e, t, n = r) {
	let { immediate: i, deep: o, once: s, scheduler: c, augmentJob: l, call: d } = n, f = (e) => o ? e : /* @__PURE__ */ R(e) || o === !1 || o === 0 ? en(e, 1) : en(e), m, h, g, v, y = !1, b = !1;
	if (/* @__PURE__ */ V(e) ? (h = () => e.value, y = /* @__PURE__ */ R(e)) : /* @__PURE__ */ It(e) ? (h = () => f(e), y = !0) : p(e) ? (b = !0, y = e.some((e) => /* @__PURE__ */ It(e) || /* @__PURE__ */ R(e)), h = () => e.map((e) => {
		if (/* @__PURE__ */ V(e)) return e.value;
		if (/* @__PURE__ */ It(e)) return f(e);
		if (_(e)) return d ? d(e, 2) : e();
	})) : h = _(e) ? t ? d ? () => d(e, 2) : e : () => {
		if (g) {
			Be();
			try {
				g();
			} finally {
				Ve();
			}
		}
		let t = Zt;
		Zt = m;
		try {
			return d ? d(e, 3, [v]) : e(v);
		} finally {
			Zt = t;
		}
	} : a, t && o) {
		let e = h, t = o === !0 ? 1e400 : o;
		h = () => en(e(), t);
	}
	let x = we(), S = () => {
		m.stop(), x && x.active && u(x.effects, m);
	};
	if (s && t) {
		let e = t;
		t = (...t) => {
			try {
				return e(...t);
			} finally {
				S();
			}
		};
	}
	let C = b ? Array(e.length).fill(Yt) : Yt, w = (e) => {
		if (m.flags & 1 && (m.dirty || e)) {
			if (t) {
				let n = m.run();
				if (e || o || y || (b ? n.some((e, t) => k(e, C[t])) : k(n, C))) {
					let e = Zt;
					Be();
					try {
						g && g(), Zt = m;
						let e = [
							n,
							C === Yt ? void 0 : b && C[0] === Yt ? [] : C,
							v
						];
						C = n, d ? d(t, 3, e) : t(...e);
					} finally {
						Zt = e, Ve();
					}
				}
			} else m.run();
		}
	};
	return l && l(w), m = new Ee(h), m.scheduler = c ? () => c(w, !1) : w, v = (e) => Qt(e, !1, m), g = m.onStop = () => {
		let e = Xt.get(m);
		if (e) {
			if (d) d(e, 4);
			else for (let t of e) t();
			Xt.delete(m);
		}
	}, t ? i ? w(!0) : C = m.run() : c ? c(w.bind(null, !0), !0) : m.run(), S.pause = m.pause.bind(m), S.resume = m.resume.bind(m), S.stop = S, S;
}
function en(e, t = 1e400, n) {
	if (t <= 0 || !b(e) || e.__v_skip || (n ||= /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t)) return e;
	if (n.set(e, t), t--, /* @__PURE__ */ V(e)) en(e.value, t, n);
	else if (p(e)) for (let r = 0; r < e.length; r++) en(e[r], t, n);
	else if (h(e) || m(e)) e.forEach((e) => {
		en(e, t, n);
	});
	else if (ee(e)) {
		for (let r in e) en(e[r], t, n);
		for (let r of Object.getOwnPropertySymbols(e)) Object.prototype.propertyIsEnumerable.call(e, r) && en(e[r], t, n);
	}
	return e;
}
// node_modules/@vue/runtime-core/dist/runtime-core.esm-bundler.js
function tn(e, t, n, r) {
	try {
		return r ? e(...r) : e();
	} catch (e) {
		rn(e, t, n);
	}
}
function nn(e, t, n, r) {
	if (_(e)) {
		let i = tn(e, t, n, r);
		return i && x(i) && i.catch((e) => {
			rn(e, t, n, void 0, !0);
		}), i;
	}
	if (p(e)) {
		let i = [];
		for (let a = 0; a < e.length; a++) i.push(nn(e[a], t, n, r));
		return i;
	}
}
function rn(e, t, n, i = !0, a = !1) {
	let o = t ? t.vnode : null, { errorHandler: s, throwUnhandledErrorInProduction: c } = t && t.appContext.config || r;
	if (t) {
		let r = t.parent, i = t.proxy, o = `https://vuejs.org/error-reference/#runtime-${n}`;
		for (; r;) {
			let t = r.ec;
			if (t && !r.isUnmounted && (!a || r.scope.active)) {
				for (let n = 0; n < t.length; n++) if (t[n](e, i, o) === !1) return;
			}
			r = r.parent;
		}
		if (s) {
			Be(), tn(s, null, 10, [
				e,
				i,
				o
			]), Ve();
			return;
		}
	}
	an(e, n, o, i, c);
}
function an(e, t, n, r = !0, i = !1) {
	if (i) throw e;
	console.error(e);
}
var U = [], W = -1, G = [], on = null, sn = 0, cn = /* @__PURE__ */ Promise.resolve(), ln = null;
function un(e) {
	let t = ln || cn;
	return e ? t.then(this ? e.bind(this) : e) : t;
}
function dn(e) {
	let t = W + 1, n = U.length;
	for (; t < n;) {
		let r = t + n >>> 1, i = U[r], a = yn(i);
		a < e || a === e && i.flags & 2 ? t = r + 1 : n = r;
	}
	return t;
}
function fn(e) {
	if (!(e.flags & 1)) {
		let t = yn(e), n = U[U.length - 1];
		!n || !(e.flags & 2) && t >= yn(n) ? U.push(e) : U.splice(dn(t), 0, e), e.flags |= 1, pn();
	}
}
function pn() {
	ln ||= cn.then(bn);
}
function mn(e) {
	if (!p(e)) on && e.id === -1 ? on.splice(sn + 1, 0, e) : e.flags & 1 || (G.push(e), e.flags |= 1);
	else for (let t = 0; t < e.length; t++) G.push(e[t]);
	pn();
}
function hn(e, t, n, r = W + 1) {
	for (; r < U.length; r++) {
		let n = U[r];
		if (n && n.flags & 2) {
			if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t)) continue;
			U.splice(r, 1), r = e ? r - 1 : W, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
		}
	}
}
function gn(e, t, n = 0) {
	if (G.length) {
		let e = G, r = 0;
		if (t) {
			e = [];
			for (let i = 0; i < G.length; i++) {
				let a = G[i];
				(a.i === void 0 ? t.has(a) : !a.i || a.i.uid < n) ? G[r++] = a : e.push(a);
			}
		}
		let i = [...new Set(e)].sort((e, t) => yn(e) - yn(t));
		if (G.length = r, on) {
			for (let e = 0; e < i.length; e++) on.push(i[e]);
			return;
		}
		for (on = i, sn = 0; sn < on.length; sn++) {
			let e = on[sn];
			e.flags & 4 && (e.flags &= -2), e.flags & 8 || e(), e.flags &= -2;
		}
		on = null, sn = 0;
	}
}
var _n = !1;
function vn(e, t) {
	if (_n) {
		e();
		return;
	}
	let n = t === void 0 ? void 0 : new Set(G);
	e(), _n = !0;
	try {
		hn(void 0, t), gn(void 0, n, t);
	} finally {
		_n = !1;
	}
}
var yn = (e) => e.id == null ? e.flags & 2 ? -1 : 1e400 : e.id;
function bn(e) {
	try {
		for (W = 0; W < U.length; W++) {
			let e = U[W];
			e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), tn(e, e.i, e.i ? 15 : 14), e.flags & 4 || (e.flags &= -2));
		}
	} finally {
		for (; W < U.length; W++) {
			let e = U[W];
			e && (e.flags &= -2);
		}
		W = -1, U.length = 0, gn(e), ln = null, (U.length || G.length) && bn(e);
	}
}
var K = null, xn = null;
function Sn(e) {
	let t = K;
	return K = e, xn = e && e.type.__scopeId || null, t;
}
function Cn(e, t = K, n) {
	if (!t || e._n) return e;
	let r = (...n) => {
		r._d && Jr(-1);
		let i = Sn(t), a = Wr.length, o;
		try {
			o = e(...n);
		} finally {
			for (let e = Wr.length; e > a; e--) Kr();
			Sn(i), r._d && Jr(1);
		}
		return o;
	};
	return r._n = !0, r._c = !0, r._d = !0, r;
}
function wn(e, t, n, r) {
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
	for (let s = 0; s < a.length; s++) {
		let c = a[s];
		o ? c.oldValue = o[s].value : r === "mounted" && c.oldValue !== void 0 && (c = l({}, c, { oldValue: void 0 }));
		let u = c.dir[r];
		u && (Be(), nn(u, n, 8, [
			e.el,
			c,
			i,
			t
		]), Ve());
	}
}
function Tn(e, t, n = !1) {
	let r = fi();
	if (r || Qn) {
		let i = Qn ? Qn._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
		if (i && e in i) return i[e];
		if (arguments.length > 1) return n && _(t) ? t.call(r && r.proxy) : t;
	}
}
var En = /* @__PURE__ */ Symbol.for("v-scx"), Dn = () => Tn(En);
function On(e, t, n) {
	return kn(e, t, n);
}
function kn(e, t, n = r) {
	let { immediate: i, deep: o, flush: s, once: c } = n, u = l({}, n), d = t && i || !t && s !== "post", f;
	if (vi) {
		if (s === "sync") {
			let e = Dn();
			f = e.__watcherHandles ||= [];
		} else if (!d) {
			let e = () => {};
			return e.stop = a, e.resume = a, e.pause = a, e;
		}
	}
	let p = di;
	u.call = (e, t, n) => nn(e, p, t, n);
	let m = !1;
	s === "post" ? u.scheduler = (e) => {
		e.i = p, q(e, p && p.suspense);
	} : s !== "sync" && (m = !0, u.scheduler = (e, t) => {
		t ? e() : fn(e);
	}), u.augmentJob = (e) => {
		t && (e.flags |= 4), m && (e.flags |= 2, p && (e.id = p.uid, e.i = p));
	};
	let h = $t(e, t, u);
	return vi && (f ? f.push(h) : d && h()), h;
}
var An = /* @__PURE__ */ Symbol("_vte"), jn = (e) => e.__isTeleport, Mn = /* @__PURE__ */ Symbol("_leaveCb");
function Nn(e) {
	let t = e[0];
	if (e.length > 1) {
		for (let n of e) if (n.type !== Hr) {
			t = n;
			break;
		}
	}
	return t;
}
function Pn(e) {
	if (!Un(e)) return jn(e.type) && e.children ? Nn(e.children) : e;
	if (e.component) return e.component.subTree;
	let { shapeFlag: t, children: n } = e;
	if (n) {
		if (t & 16) return n[0];
		if (t & 32 && _(n.default)) return n.default();
	}
}
function Fn(e, t) {
	if (e.shapeFlag & 6 && e.component) {
		e.transition = t;
		let n = e.component.subTree;
		Fn(jn(n.type) && Pn(n) || n, t);
	} else if (e.shapeFlag & 128) {
		let n = e.suspense;
		if (n) {
			let e = n.isHydrating ? n.pendingBranch : n.activeBranch;
			e && Fn(e, t.clone(e));
		} else e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
	} else if (e.transition = t, e.type === J && p(e.children)) {
		let n = ir(e.children, !1);
		n && Fn(n, t);
	}
}
function In(e) {
	if (e.component) return In(e.component.subTree);
	if (e.type === J) {
		let t = p(e.children) && ir(e.children, !1);
		return t ? In(t) : void 0;
	}
	if (e.type !== Hr) return e;
}
function Ln(e) {
	e.ids = [
		e.ids[0] + e.ids[2]++ + "-",
		0,
		0
	];
}
function Rn(e, t) {
	let n;
	return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
var zn = /* @__PURE__ */ new WeakMap();
function Bn(e, t, n, i, a = !1) {
	if (p(e)) {
		e.forEach((e, r) => Bn(e, t && (p(t) ? t[r] : t), n, i, a));
		return;
	}
	if (Hn(i) && !a) {
		i.shapeFlag & 512 && i.type.__asyncResolved && i.component.subTree.component && Bn(e, t, n, i.component.subTree);
		return;
	}
	let s = i.shapeFlag & 4 ? Ei(i.component) : i.el, c = a ? null : s, { i: l, r: d } = e, m = t && t.r, h = l.refs === r ? l.refs = {} : l.refs, g = l.setupState, y = /* @__PURE__ */ z(g), b = g === r ? o : (e) => !Rn(h, e) && f(y, e), x = (e, t) => !(t && Rn(h, t));
	if (m != null && m !== d) {
		if (Vn(t), v(m)) h[m] = null, b(m) && (g[m] = null);
		else if (/* @__PURE__ */ V(m)) {
			let e = t;
			x(m, e.k) && (m.value = null), e.k && (h[e.k] = null);
		}
	}
	if (_(d)) tn(d, l, 12, [c, h]);
	else {
		let t = v(d), r = /* @__PURE__ */ V(d);
		if (t || r) {
			let i = () => {
				if (e.f) {
					let n = t ? b(d) ? g[d] : h[d] : x(d) || !e.k ? d.value : h[e.k];
					if (a) p(n) && u(n, s);
					else if (p(n)) n.includes(s) || n.push(s);
					else if (t) h[d] = [s], b(d) && (g[d] = h[d]);
					else {
						let t = [s];
						x(d, e.k) && (d.value = t), e.k && (h[e.k] = t);
					}
				} else t ? (h[d] = c, b(d) && (g[d] = c)) : r && (x(d, e.k) && (d.value = c), e.k && (h[e.k] = c));
			};
			if (c) {
				let t = () => {
					i(), zn.delete(e);
				};
				t.id = -1, zn.set(e, t), q(t, n);
			} else Vn(e), i();
		}
	}
}
function Vn(e) {
	let t = zn.get(e);
	t && (t.flags |= 8, zn.delete(e));
}
de().requestIdleCallback, de().cancelIdleCallback;
var Hn = (e) => !!e.type.__asyncLoader, Un = (e) => e.type.__isKeepAlive, Wn = /* @__PURE__ */ Symbol.for("v-ndc"), Gn = (e) => e ? _i(e) ? Ei(e) : Gn(e.parent) : null, Kn = /* @__PURE__ */ l(/* @__PURE__ */ Object.create(null), {
	$: (e) => e,
	$el: (e) => e.vnode.el,
	$data: (e) => e.data,
	$props: (e) => e.props,
	$attrs: (e) => e.attrs,
	$slots: (e) => e.slots,
	$refs: (e) => e.refs,
	$parent: (e) => Gn(e.parent),
	$root: (e) => Gn(e.root),
	$host: (e) => e.ce,
	$emit: (e) => e.emit,
	$options: (e) => e.type,
	$forceUpdate: (e) => e.f ||= () => {
		fn(e.update);
	},
	$nextTick: (e) => e.n ||= un.bind(e.proxy),
	$watch: (e) => a
}), qn = (e, t) => e !== r && !e.__isScriptSetup && f(e, t), Jn = {
	get({ _: e }, t) {
		if (t === "__v_skip") return !0;
		let { ctx: n, setupState: i, data: a, props: o, accessCache: s, type: c, appContext: l } = e;
		if (t[0] !== "$") {
			let e = s[t];
			if (e !== void 0) switch (e) {
				case 1: return i[t];
				case 2: return a[t];
				case 4: return n[t];
				case 3: return o[t];
			}
			else if (qn(i, t)) return s[t] = 1, i[t];
			else if (f(o, t)) return s[t] = 3, o[t];
			else if (n !== r && f(n, t)) return s[t] = 4, n[t];
			else s[t] = 0;
		}
		let u = Kn[t], d, p;
		if (u) return t === "$attrs" && L(e.attrs, "get", ""), u(e);
		if ((d = c.__cssModules) && (d = d[t])) return d;
		if (n !== r && f(n, t)) return s[t] = 4, n[t];
		if (p = l.config.globalProperties, f(p, t)) return p[t];
	},
	set({ _: e }, t, n) {
		let { data: r, setupState: i, ctx: a } = e;
		return qn(i, t) ? (i[t] = n, !0) : f(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (a[t] = n, !0);
	},
	has({ _: { data: e, setupState: t, accessCache: n, ctx: r, appContext: i, props: a, type: o } }, s) {
		let c;
		return !!(n[s] || qn(t, s) || f(a, s) || f(r, s) || f(Kn, s) || f(i.config.globalProperties, s) || (c = o.__cssModules) && c[s]);
	},
	defineProperty(e, t, n) {
		return n.get == null ? f(n, "value") && this.set(e, t, n.value, null) : e._.accessCache[t] = 0, Reflect.defineProperty(e, t, n);
	}
};
function Yn() {
	return {
		app: null,
		config: {
			isNativeTag: o,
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
var Xn = 0;
function Zn(e, t) {
	return function(n, r = null) {
		_(n) || (n = l({}, n)), r != null && !b(r) && (r = null);
		let i = Yn(), a = /* @__PURE__ */ new WeakSet(), o = [], s = !1, c = i.app = {
			_uid: Xn++,
			_component: n,
			_props: r,
			_container: null,
			_context: i,
			_instance: null,
			version: ki,
			get config() {
				return i.config;
			},
			set config(e) {},
			use(e, ...t) {
				return a.has(e) || (e && _(e.install) ? (a.add(e), e.install(c, ...t)) : _(e) && (a.add(e), e(c, ...t))), c;
			},
			mixin(e) {
				return c;
			},
			component(e, t) {
				return t ? (i.components[e] = t, c) : i.components[e];
			},
			directive(e, t) {
				return t ? (i.directives[e] = t, c) : i.directives[e];
			},
			mount(a, o, l) {
				if (!s) {
					let u = c._ceVNode || Y(n, r);
					return u.appContext = i, l === !0 ? l = "svg" : l === !1 && (l = void 0), o && t ? t(u, a) : e(u, a, l), s = !0, c._container = a, a.__vue_app__ = c, Ei(u.component);
				}
			},
			onUnmount(e) {
				o.push(e);
			},
			unmount() {
				s && (nn(o, c._instance, 16), e(null, c._container), delete c._container.__vue_app__);
			},
			provide(e, t) {
				return i.provides[e] = t, c;
			},
			runWithContext(e) {
				let t = Qn;
				Qn = c;
				try {
					return e();
				} finally {
					Qn = t;
				}
			}
		};
		return c;
	};
}
var Qn = null, $n = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${D(t)}Modifiers`] || e[`${ae(t)}Modifiers`];
function er(e, t, ...n) {
	if (e.isUnmounted) return;
	let i = e.vnode.props || r, a = n, o = t.startsWith("update:"), s = o && $n(i, t.slice(7));
	s && (s.trim && (a = n.map((e) => v(e) ? e.trim() : e)), s.number && (a = a.map(le)));
	let c, l = i[c = O(t)] || i[c = O(D(t))];
	!l && o && (l = i[c = O(ae(t))]), l && nn(l, e, 6, a);
	let u = i[c + "Once"];
	if (u) {
		if (!e.emitted) e.emitted = {};
		else if (e.emitted[c]) return;
		e.emitted[c] = !0, nn(u, e, 6, a);
	}
}
function tr(e, t, n = !1) {
	let r = t.emitsCache, i = r.get(e);
	if (i !== void 0) return i;
	let a = e.emits, o = {};
	return a ? (p(a) ? a.forEach((e) => o[e] = null) : l(o, a), b(e) && r.set(e, o), o) : (b(e) && r.set(e, null), null);
}
function nr(e, t) {
	return !e || !s(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), f(e, t[0].toLowerCase() + t.slice(1)) || f(e, ae(t)) || f(e, t));
}
function rr(e) {
	let { type: t, vnode: n, proxy: r, withProxy: i, propsOptions: [a], slots: o, attrs: s, emit: l, render: u, renderCache: d, props: f, data: p, setupState: m, ctx: h, inheritAttrs: g } = e, _ = Sn(e), v, y;
	try {
		if (n.shapeFlag & 4) {
			let e = i || r, t = e;
			v = X(u.call(t, e, d, f, m, p, h)), y = s;
		} else {
			let e = t;
			v = X(e.length > 1 ? e(f, {
				attrs: s,
				slots: o,
				emit: l
			}) : e(f, null)), y = t.props ? s : ar(s);
		}
	} catch (t) {
		Wr.length = 0, rn(t, e, 1), v = Y(Hr);
	}
	let b = v;
	if (y && g !== !1) {
		let e = Object.keys(y), { shapeFlag: t } = b;
		e.length && t & 7 && (a && e.some(c) && (y = or(y, a)), b = ni(b, y, !1, !0));
	}
	return n.dirs && (b = ni(b, null, !1, !0), b.dirs = b.dirs ? b.dirs.concat(n.dirs) : n.dirs), n.transition && Fn(jn(b.type) && Pn(b) || b, n.transition), v = b, Sn(_), v;
}
function ir(e, t = !0) {
	let n;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (Yr(r)) {
			if (r.type !== Hr || r.children === "v-if") {
				if (n) return;
				n = r;
			}
		} else return;
	}
	return n;
}
var ar = (e) => {
	let t;
	for (let n in e) (n === "class" || n === "style" || s(n)) && ((t ||= {})[n] = e[n]);
	return t;
}, or = (e, t) => {
	let n = {};
	for (let r in e) c(r) && r.slice(9) in t || (n[r] = e[r]);
	return n;
};
function sr(e, t, n) {
	let { props: r, children: i, component: a } = e, { props: o, children: s, patchFlag: c } = t, l = a.emitsOptions;
	if (t.dirs || t.transition) return !0;
	if (n && c >= 0) {
		if (c & 1024) return !0;
		if (c & 16) return r ? cr(r, o, l) : !!o;
		if (c & 8) {
			let e = t.dynamicProps;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				if (lr(o, r, n) && !nr(l, n)) return !0;
			}
		}
	} else return (i || s) && (!s || !s.$stable) ? !0 : r === o ? !1 : r ? !o || cr(r, o, l) : !!o;
	return !1;
}
function cr(e, t, n) {
	let r = Object.keys(t);
	if (r.length !== Object.keys(e).length) return !0;
	for (let i = 0; i < r.length; i++) {
		let a = r[i];
		if (!f(e, a) || lr(t, e, a) && !nr(n, a)) return !0;
	}
	return !1;
}
function lr(e, t, n) {
	let r = e[n], i = t[n];
	return n === "style" && b(r) && b(i) ? !xe(r, i) : r !== i;
}
function ur({ vnode: e, parent: t, suspense: n }, r) {
	for (; t;) {
		let n = t.subTree;
		if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = r, e = n), n === e) (e = t.vnode).el = r, t = t.parent;
		else break;
	}
	n && n.activeBranch === e && (n.vnode.el = r);
}
var dr = {}, fr = () => Object.create(dr), pr = (e) => Object.getPrototypeOf(e) === dr;
function mr(e, t, n, r = !1) {
	let i = {}, a = fr();
	e.propsDefaults = /* @__PURE__ */ Object.create(null), gr(e, t, i, a);
	for (let t in e.propsOptions[0]) t in i || (i[t] = void 0);
	e.props = n ? r ? i : /* @__PURE__ */ Nt(i) : e.type.props ? i : a, e.attrs = a;
}
function hr(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ z(i), [c] = e.propsOptions, l = !1;
	if ((r || o > 0) && !(o & 16)) {
		if (o & 8) {
			let n = e.vnode.dynamicProps;
			for (let r = 0; r < n.length; r++) {
				let o = n[r];
				if (nr(e.emitsOptions, o)) continue;
				let u = t[o];
				if (c) {
					if (f(a, o)) u !== a[o] && (a[o] = u, l = !0);
					else {
						let t = D(o);
						i[t] = _r(c, s, t, u, e, !1);
					}
				} else u !== a[o] && (a[o] = u, l = !0);
			}
		}
	} else {
		gr(e, t, i, a) && (l = !0);
		let r;
		for (let a in s) t && (f(t, a) || (r = ae(a)) !== a && f(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = _r(c, s, a, void 0, e, !0)) : delete i[a]);
		if (a !== s) for (let e in a) t && f(t, e) || (delete a[e], l = !0);
	}
	l && Ze(e.attrs, "set", "");
}
function gr(e, t, n, i) {
	let [a, o] = e.propsOptions, s = !1, c;
	if (t) for (let r in t) {
		if (T(r)) continue;
		let l = t[r], u;
		a && f(a, u = D(r)) ? !o || !o.includes(u) ? n[u] = l : (c ||= {})[u] = l : nr(e.emitsOptions, r) || r in i && l === i[r] || (i[r] = l, s = !0);
	}
	if (o) {
		let t = /* @__PURE__ */ z(n), i = c || r;
		for (let r = 0; r < o.length; r++) {
			let s = o[r];
			n[s] = _r(a, t, s, i[s], e, !f(i, s));
		}
	}
	return s;
}
function _r(e, t, n, r, i, a) {
	let o = e[n];
	if (o != null) {
		let e = f(o, "default");
		if (e && r === void 0) {
			let e = o.default;
			if (o.type !== Function && !o.skipFactory && _(e)) {
				let { propsDefaults: a } = i;
				if (n in a) r = a[n];
				else {
					let o = hi(i);
					r = a[n] = e.call(null, t), o();
				}
			} else r = e;
			i.ce && i.ce._setProp(n, r);
		}
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === ae(n)) && (r = !0));
	}
	return r;
}
function vr(e, t, n = !1) {
	let a = t.propsCache, o = a.get(e);
	if (o) return o;
	let s = e.props, c = {}, u = [];
	if (!s) return b(e) && a.set(e, i), i;
	if (p(s)) for (let e = 0; e < s.length; e++) {
		let t = D(s[e]);
		yr(t) && (c[t] = r);
	}
	else if (s) for (let e in s) {
		let t = D(e);
		if (yr(t)) {
			let n = s[e], r = c[t] = p(n) || _(n) ? { type: n } : l({}, n), i = r.type, a = !1, o = !0;
			if (p(i)) for (let e = 0; e < i.length; ++e) {
				let t = i[e], n = _(t) && t.name;
				if (n === "Boolean") {
					a = !0;
					break;
				}
				n === "String" && (o = !1);
			}
			else a = _(i) && i.name === "Boolean";
			r[0] = a, r[1] = o, (a || f(r, "default")) && u.push(t);
		}
	}
	let d = [c, u];
	return b(e) && a.set(e, d), d;
}
function yr(e) {
	return e[0] !== "$" && !T(e);
}
var br = (e) => e === "_" || e === "_ctx" || e === "$stable", xr = (e) => p(e) ? e.map(X) : [X(e)], Sr = (e, t, n) => {
	if (t._n) return t;
	let r = Cn((...e) => xr(t(...e)), n);
	return r._c = !1, r;
}, Cr = (e, t, n) => {
	let r = e._ctx;
	for (let n in e) {
		if (br(n)) continue;
		let i = e[n];
		if (_(i)) t[n] = Sr(n, i, r);
		else if (i != null) {
			let e = xr(i);
			t[n] = () => e;
		}
	}
}, wr = (e, t) => {
	let n = xr(t);
	e.slots.default = () => n;
}, Tr = (e, t, n) => {
	for (let r in t) (n || !br(r)) && (e[r] = t[r]);
}, Er = (e, t, n) => {
	let r = e.slots = fr();
	if (e.vnode.shapeFlag & 32) {
		let e = t._;
		e ? (Tr(r, t, n), n && ce(r, "_", e, !0)) : Cr(t, r);
	} else t && wr(e, t);
}, Dr = (e, t, n) => {
	let { vnode: i, slots: a } = e, o = !0, s = r;
	if (i.shapeFlag & 32) {
		let e = t._;
		e ? n && e === 1 ? o = !1 : Tr(a, t, n) : (o = !t.$stable, Cr(t, a)), s = t;
	} else t && (wr(e, t), s = { default: 1 });
	if (o) for (let e in a) !br(e) && s[e] == null && delete a[e];
}, q = Br;
function Or(e) {
	return kr(e);
}
function kr(e, t) {
	let n = de();
	n.__VUE__ = !0;
	let { insert: o, remove: s, patchProp: c, createElement: l, createText: u, createComment: d, setText: f, setElementText: p, parentNode: m, nextSibling: h, setScopeId: g = a, insertStaticContent: _ } = e, v = (e, t, n, r = null, a = null, o = null, s = void 0, c = null, l = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !Xr(e, t) && (r = _e(e), A(e, a, o, !0), e = null), t.patchFlag === -2 && (l = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === i && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
		let { type: u, ref: d, shapeFlag: f } = t;
		switch (u) {
			case Vr:
				y(e, t, n, r);
				break;
			case Hr:
				b(e, t, n, r);
				break;
			case Ur:
				e ?? x(t, n, r, s);
				break;
			case J:
				ie(e, t, n, r, a, o, s, c, l);
				break;
			default: f & 1 ? w(e, t, n, r, a, o, s, c, l) : f & 6 ? ae(e, t, n, r, a, o, s, c, l) : (f & 64 || f & 128) && u.process(e, t, n, r, a, o, s, c, l, N);
		}
		d != null && a ? Bn(d, e && e.ref, o, t || e, !t) : d == null && e && e.ref != null && Bn(e.ref, null, o, e, !0);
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
		if (t.type === "svg" ? o = "svg" : t.type === "math" && (o = "mathml"), e == null) ee(t, n, r, i, a, o, s, c);
		else {
			let n = e.el && e.el._isVueCE ? e.el : null;
			try {
				n && n._beginPatch(), ne(e, t, i, a, o, s, c);
			} finally {
				n && n._endPatch();
			}
		}
	}, ee = (e, t, n, r, i, a, s, u) => {
		let d, f, { props: m, shapeFlag: h, transition: g, dirs: _ } = e;
		if (d = e.el = l(e.type, a, m && m.is, m), h & 8 ? p(d, e.children) : h & 16 && E(e.children, d, null, r, i, Ar(e, a), s, u), _ && wn(e, null, r, "created"), te(d, e, e.scopeId, s, r), m) {
			for (let e in m) e !== "value" && !T(e) && c(d, e, null, m[e], a, r);
			"value" in m && c(d, "value", null, m.value, a), (f = m.onVnodeBeforeMount) && Z(f, r, e);
		}
		_ && wn(e, null, r, "beforeMount");
		let v = Mr(i, g);
		v ? g.beforeEnter(d) : g && !g.persisted && (d[zr] = !0), o(d, t, n), ((f = m && m.onVnodeMounted) || v || _) && q(() => {
			try {
				f && Z(f, r, e), v && g.enter(d), _ && wn(e, null, r, "mounted");
			} finally {}
		}, i);
	}, te = (e, t, n, r, i) => {
		if (n && g(e, n), r) for (let t = 0; t < r.length; t++) g(e, r[t]);
		if (i) {
			let n = i.subTree;
			if (t === n || Rr(n.type) && (n.ssContent === t || n.ssFallback === t)) {
				let t = i.vnode;
				te(e, t, t.scopeId, t.slotScopeIds, i.parent);
			}
		}
	}, E = (e, t, n, r, i, a, o, s, c = 0) => {
		for (let l = c; l < e.length; l++) {
			let c = e[l] = s ? ii(e[l]) : X(e[l]);
			v(null, c, t, n, r, i, a, o, s);
		}
	}, ne = (e, t, n, i, a, o, s) => {
		let l = t.el = e.el, { patchFlag: u, dynamicChildren: d, dirs: f } = t;
		u |= e.patchFlag & 16;
		let m = e.props || r, h = t.props || r, g;
		if (n && jr(n, !1), (g = h.onVnodeBeforeUpdate) && Z(g, n, t, e), f && wn(t, e, n, "beforeUpdate"), n && jr(n, !0), d && (!e.dynamicChildren || e.dynamicChildren.length !== d.length) && (u = 0, s = !1, d = null), (m.innerHTML && h.innerHTML == null || m.textContent && h.textContent == null) && p(l, ""), d ? re(e.dynamicChildren, d, l, n, i, Ar(t, a), o) : s || le(e, t, l, null, n, i, Ar(t, a), o, !1), u > 0) {
			if (u & 16) D(l, m, h, n, a);
			else if (u & 2 && m.class !== h.class && c(l, "class", null, h.class, a), u & 4 && c(l, "style", m.style, h.style, a), u & 8) {
				let e = t.dynamicProps;
				for (let t = 0; t < e.length; t++) {
					let r = e[t], i = m[r], o = h[r];
					(o !== i || r === "value") && c(l, r, i, o, a, n);
				}
			}
			u & 1 && e.children !== t.children && p(l, t.children);
		} else !s && d == null && D(l, m, h, n, a);
		((g = h.onVnodeUpdated) || f) && q(() => {
			g && Z(g, n, t, e), f && wn(t, e, n, "updated");
		}, i);
	}, re = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || Lr(c), d = u && (c.type === J || !Xr(c, l) || c.shapeFlag & 198) ? m(u) : n;
			v(c, l, d, null, r, i, a, o, !0);
		}
	}, D = (e, t, n, i, a) => {
		if (t !== n) {
			if (t !== r) for (let r in t) !T(r) && !(r in n) && c(e, r, t[r], null, a, i);
			for (let r in n) {
				if (T(r)) continue;
				let o = n[r], s = t[r];
				o !== s && r !== "value" && c(e, r, s, o, a, i);
			}
			"value" in n && c(e, "value", t.value, n.value, a);
		}
	}, ie = (e, t, n, r, i, a, s, c, l) => {
		let d = t.el = e ? e.el : u(""), f = t.anchor = e ? e.anchor : u(""), { patchFlag: p, dynamicChildren: m, slotScopeIds: h } = t;
		h && (c = c ? c.concat(h) : h), e == null ? (o(d, n, r), o(f, n, r), E(t.children || [], n, f, i, a, s, c, l)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (re(e.dynamicChildren, m, n, i, a, s, c), (t.key != null || i && t === i.subTree) && Nr(e, t, !0)) : le(e, t, n, f, i, a, s, c, l);
	}, ae = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : oe(t, n, r, i, a, o, c) : O(e, t, c);
	}, oe = (e, t, n, r, i, a, o) => {
		let s = e.component = ui(e, r, i);
		if (Un(e) && (s.ctx.renderer = N), yi(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, k, o, a), !e.el) {
				let r = s.subTree = Y(Hr);
				b(null, r, t, n), e.placeholder = r.el;
			}
		} else k(s, e, t, n, i, a, o);
	}, O = (e, t, n) => {
		let r = t.component = e.component;
		if (sr(e, t, n)) {
			if (r.asyncDep && !r.asyncResolved) {
				t.el = e.el, t.placeholder = e.placeholder, ce(r, t, n);
				return;
			}
			r.next = t, r.update();
		} else t.el = e.el, t.placeholder = e.placeholder, r.vnode = t;
	}, k = (e, t, n, r, i, a, o) => {
		let s = () => {
			if (e.isMounted) {
				let { next: t, bu: n, u: r, parent: s, vnode: c } = e;
				{
					let n = Fr(e);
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
				jr(e, !1), t ? (t.el = c.el, ce(e, t, o)) : t = c, n && se(n), (d = t.props && t.props.onVnodeBeforeUpdate) && Z(d, s, t, c), jr(e, !0);
				let f = rr(e), p = e.subTree;
				e.subTree = f, v(p, f, m(p.el || Lr(p)), _e(p), e, i, a), t.el = f.el, u === null && ur(e, f.el), r && q(r, i), (d = t.props && t.props.onVnodeUpdated) && q(() => Z(d, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = Hn(t);
				if (jr(e, !1), l && se(l), !m && (o = c && c.onVnodeBeforeMount) && Z(o, d, t), jr(e, !0), s && ye) {
					let t = () => {
						e.subTree = rr(e), ye(s, e.subTree, e, i, null);
					};
					m && p.__asyncHydrate ? p.__asyncHydrate(s, e, t) : t();
				} else {
					f.ce && f.ce._hasShadowRoot() && f.ce._injectChildStyle(p, e.parent ? e.parent.type : void 0);
					let o = e.subTree = rr(e);
					v(null, o, n, r, e, i, a), t.el = o.el;
				}
				if (u && q(u, i), !m && (o = c && c.onVnodeMounted)) {
					let e = t;
					q(() => Z(o, d, e), i);
				}
				(t.shapeFlag & 256 || d && Hn(d.vnode) && d.vnode.shapeFlag & 256) && e.a && q(e.a, i), e.isMounted = !0, t = n = r = null;
			}
		};
		e.scope.on();
		let c = e.effect = new Ee(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => fn(u), jr(e, !0), l();
	}, ce = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, hr(e, t.props, r, n), Dr(e, t.children, n), Be(), hn(e), Ve();
	}, le = (e, t, n, r, i, a, o, s, c = !1) => {
		let l = e && e.children, u = e ? e.shapeFlag : 0, d = t.children, { patchFlag: f, shapeFlag: m } = t;
		if (f > 0) {
			if (f & 128) {
				fe(l, d, n, r, i, a, o, s, c);
				return;
			}
			if (f & 256) {
				ue(l, d, n, r, i, a, o, s, c);
				return;
			}
		}
		m & 8 ? (u & 16 && j(l, i, a), d !== l && p(n, d)) : u & 16 ? m & 16 ? fe(l, d, n, r, i, a, o, s, c) : j(l, i, a, !0) : (u & 8 && p(n, ""), m & 16 && E(d, n, r, i, a, o, s, c));
	}, ue = (e, t, n, r, a, o, s, c, l) => {
		e ||= i, t ||= i;
		let u = e.length, d = t.length, f = Math.min(u, d), p = 0;
		for (; p < f; p++) {
			let r = t[p] = l ? ii(t[p]) : X(t[p]);
			v(e[p], r, n, null, a, o, s, c, l);
		}
		u > d ? j(e, a, o, !0, !1, f) : E(t, n, r, a, o, s, c, l, f);
	}, fe = (e, t, n, r, a, o, s, c, l) => {
		let u = 0, d = t.length, f = e.length - 1, p = d - 1;
		for (; u <= f && u <= p;) {
			let r = e[u], i = t[u] = l ? ii(t[u]) : X(t[u]);
			if (Xr(r, i)) v(r, i, n, null, a, o, s, c, l);
			else break;
			u++;
		}
		for (; u <= f && u <= p;) {
			let r = e[f], i = t[p] = l ? ii(t[p]) : X(t[p]);
			if (Xr(r, i)) v(r, i, n, null, a, o, s, c, l);
			else break;
			f--, p--;
		}
		if (u > f) {
			if (u <= p) {
				let e = p + 1, i = e < d ? t[e].el : r;
				for (; u <= p;) v(null, t[u] = l ? ii(t[u]) : X(t[u]), n, i, a, o, s, c, l), u++;
			}
		} else if (u > p) for (; u <= f;) A(e[u], a, o, !0), u++;
		else {
			let m = u, h = u, g = /* @__PURE__ */ new Map();
			for (u = h; u <= p; u++) {
				let e = t[u] = l ? ii(t[u]) : X(t[u]);
				e.key != null && g.set(e.key, u);
			}
			let _, y = 0, b = p - h + 1, x = !1, S = 0, C = Array(b);
			for (u = 0; u < b; u++) C[u] = 0;
			for (u = m; u <= f; u++) {
				let r = e[u];
				if (y >= b) {
					A(r, a, o, !0);
					continue;
				}
				let i;
				if (r.key != null) i = g.get(r.key);
				else for (_ = h; _ <= p; _++) if (C[_ - h] === 0 && Xr(r, t[_])) {
					i = _;
					break;
				}
				i === void 0 ? A(r, a, o, !0) : (C[i - h] = u + 1, i >= S ? S = i : x = !0, v(r, t[i], n, null, a, o, s, c, l), y++);
			}
			let w = x ? Pr(C) : i;
			for (_ = w.length - 1, u = b - 1; u >= 0; u--) {
				let e = h + u, i = t[e], f = t[e + 1], p = e + 1 < d ? f.el || Lr(f) : r;
				C[u] === 0 ? v(null, i, n, p, a, o, s, c, l) : x && (_ < 0 || u !== w[_] ? pe(i, n, p, 2) : _--);
			}
		}
	}, pe = (e, t, n, r, i = null) => {
		let { el: a, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) pe(e.component.subTree, t, n, r);
		else if (d & 128) e.suspense.move(t, n, r);
		else if (d & 64) c.move(e, t, n, N);
		else if (c === J) {
			o(a, t, n);
			for (let e = 0; e < u.length; e++) pe(u[e], t, n, r);
			o(e.anchor, t, n);
		} else if (c === Ur) S(e, t, n);
		else if (r !== 2 && d & 1 && l) {
			if (r === 0) l.persisted && !a[Mn] ? o(a, t, n) : (l.beforeEnter(a), o(a, t, n), q(() => l.enter(a), i));
			else {
				let { leave: r, delayLeave: i, afterLeave: c } = l, u = () => {
					e.ctx.isUnmounted ? s(a) : o(a, t, n);
				}, d = () => {
					let e = a._isLeaving || !!a[Mn];
					a._isLeaving && a[Mn](!0), l.persisted && !e ? u() : r(a, () => {
						u(), c && c();
					});
				};
				i ? i(a, u, d) : d();
			}
		} else o(a, t, n);
	}, A = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (Be(), Bn(s, null, n, e, !0), Ve()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256 && t.ctx.deactivate(e)) return;
		let h = u & 1 && f, g = !Hn(e), _;
		if (g && (_ = o && o.onVnodeBeforeUnmount) && Z(_, t, e), u & 6) ge(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && wn(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, N, r) : l && !l.hasOnce && (a !== J || d > 0 && d & 64) ? j(l, t, n, !1, !0) : (a === J && d & 384 || !i && u & 16) && j(c, t, n), r && me(e);
		}
		let v = m != null && p == null;
		(g && (_ = o && o.onVnodeUnmounted) || h || v) && q(() => {
			_ && Z(_, t, e), h && wn(e, null, t, "unmounted"), v && (e.el = null);
		}, n);
	}, me = (e) => {
		let { type: t, el: n, anchor: r, transition: i } = e, a = t === J;
		if (a && !i) {
			he(n, r);
			return;
		}
		if (t === Ur) {
			C(e), i && !i.persisted && i.afterLeave && i.afterLeave();
			return;
		}
		let o = a ? In(e) : e, c = () => {
			a ? m(n) && he(n, r) : s(n), i && !i.persisted && i.afterLeave && i.afterLeave();
		};
		if (o && o.shapeFlag & 1 && i && !i.persisted) {
			let { leave: e, delayLeave: t } = i, n = o.el, r = () => e(n, c);
			t ? t(n, c, r) : r();
		} else c();
	}, he = (e, t) => {
		let n;
		for (; e !== t;) n = h(e), s(e), e = n;
		s(t);
	}, ge = (e, t, n) => {
		let { bum: r, scope: i, job: a, subTree: o, um: s, m: c, a: l } = e;
		Ir(c), Ir(l), r && se(r), i.stop(), a ? (a.flags |= 8, A(o, e, t, n)) : o && (o.transition = e.vnode.transition, A(o, e, t, n)), s && q(s, t);
		let u = () => {
			e.isUnmounted = !0;
		};
		u.flags = 16, q(u, t);
	}, j = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) A(e[o], t, n, r, i);
	}, _e = (e) => {
		if (e.shapeFlag & 6) return _e(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = h(e.anchor || e.el), n = t && t[An];
		return n ? h(n) : t;
	}, M = (e, t, n) => {
		vn(() => {
			e == null ? t._vnode && A(t._vnode, null, null, !0) : v(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : li());
	}, N = {
		p: v,
		um: A,
		m: pe,
		r: me,
		mt: oe,
		mc: E,
		pc: le,
		pbc: re,
		n: _e,
		o: e
	}, ve, ye;
	return t && ([ve, ye] = t(N)), {
		render: M,
		hydrate: ve,
		createApp: Zn(M, ve)
	};
}
function Ar({ type: e, props: t }, n) {
	return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function jr({ effect: e, job: t }, n) {
	n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function Mr(e, t) {
	return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Nr(e, t, n = !1) {
	let r = e.children, i = t.children;
	if (p(r) && p(i)) for (let e = 0; e < r.length; e++) {
		let t = r[e], a = i[e];
		a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[e] = ii(i[e]), a.el = t.el), !n && a.patchFlag !== -2 && Nr(t, a)), a.type === Vr && (a.patchFlag === -1 && (a = i[e] = ii(a)), a.el = t.el), a.type === Hr && !a.el && (a.el = t.el);
	}
}
function Pr(e) {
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
function Fr(e) {
	let t = e.subTree.component;
	if (t) return t.asyncDep && !t.asyncResolved ? t : Fr(t);
}
function Ir(e) {
	if (e) for (let t = 0; t < e.length; t++) e[t].flags |= 8;
}
function Lr(e) {
	if (e.placeholder) return e.placeholder;
	let t = e.component;
	if (t) return Lr(t.subTree);
	let n = e.suspense;
	return n && n.activeBranch ? Lr(n.activeBranch) : null;
}
var Rr = (e) => e.__isSuspense, zr = /* @__PURE__ */ Symbol("_deferredEnter");
function Br(e, t) {
	t && t.pendingBranch ? p(e) ? t.effects.push(...e) : t.effects.push(e) : mn(e);
}
var J = /* @__PURE__ */ Symbol.for("v-fgt"), Vr = /* @__PURE__ */ Symbol.for("v-txt"), Hr = /* @__PURE__ */ Symbol.for("v-cmt"), Ur = /* @__PURE__ */ Symbol.for("v-stc"), Wr = [], Gr = null;
function Kr() {
	Wr.pop(), Gr = Wr[Wr.length - 1] || null;
}
var qr = 1;
function Jr(e, t = !1) {
	qr += e, e < 0 && Gr && t && (Gr.hasOnce = !0);
}
function Yr(e) {
	return e ? e.__v_isVNode === !0 : !1;
}
function Xr(e, t) {
	return e.type === t.type && e.key === t.key;
}
var Zr = ({ key: e }) => e ?? null, Qr = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : v(e) || /* @__PURE__ */ V(e) || _(e) ? {
	i: K,
	r: e,
	k: t,
	f: !!n
} : e);
function $r(e, t = null, n = null, r = 0, i = null, a = e === J ? 0 : 1, o = !1, s = !1) {
	let c = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e,
		props: t,
		key: t && Zr(t),
		ref: t && Qr(t),
		scopeId: xn,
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
	return s ? (ai(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= v(n) ? 8 : 16), qr > 0 && !o && Gr && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && Gr.push(c), c;
}
var Y = ei;
function ei(e, t = null, n = null, r = 0, i = null, a = !1) {
	if (e && e !== Wn || (e = Hr), Yr(e)) {
		let r = ni(e, t, !0);
		return n && ai(r, n), qr > 0 && !a && Gr && (r.shapeFlag & 6 ? Gr[Gr.indexOf(e)] = r : Gr.push(r)), r.patchFlag = -2, r;
	}
	if (Di(e) && (e = e.__vccOpts), t) {
		t = ti(t);
		let { class: e, style: n } = t;
		e && !v(e) && (t.class = ge(e)), b(n) && (/* @__PURE__ */ Rt(n) && !p(n) && (n = l({}, n)), t.style = fe(n));
	}
	let o = v(e) ? 1 : Rr(e) ? 128 : jn(e) ? 64 : b(e) ? 4 : _(e) ? 2 : 0;
	return $r(e, t, n, r, i, o, a, !0);
}
function ti(e) {
	return e ? /* @__PURE__ */ Rt(e) ? l({}, e) : pr(e) ? l({}, e[Ci] || e) : e : null;
}
function ni(e, t, n = !1, r = !1) {
	let { props: i, ref: a, patchFlag: o, children: s, transition: c } = e, l = t ? oi(i || {}, t) : i, u = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e.type,
		props: l,
		key: l && Zr(l),
		ref: t && t.ref ? n && a ? p(a) ? a.concat(Qr(t)) : [a, Qr(t)] : Qr(t) : a,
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
		ssContent: e.ssContent && ni(e.ssContent),
		ssFallback: e.ssFallback && ni(e.ssFallback),
		placeholder: e.placeholder,
		el: e.el,
		anchor: e.anchor,
		ctx: e.ctx,
		ce: e.ce,
		cacheIndex: e.cacheIndex
	};
	return c && r && Fn(u, c.clone(u)), u;
}
function ri(e = " ", t = 0) {
	return Y(Vr, null, e, t);
}
function X(e) {
	return e == null || typeof e == "boolean" ? Y(Hr) : p(e) ? Y(J, null, e.slice()) : Yr(e) ? ii(e) : Y(Vr, null, String(e));
}
function ii(e) {
	return e.el === null && e.patchFlag !== -1 || e.memo ? e : ni(e);
}
function ai(e, t) {
	let n = 0, { shapeFlag: r } = e;
	if (t == null) t = null;
	else if (p(t)) n = 16;
	else if (typeof t == "object") {
		if (r & 65) {
			let n = t.default;
			n && (n._c && (n._d = !1), ai(e, n()), n._c && (n._d = !0));
			return;
		}
		{
			n = 32;
			let r = t._;
			!r && !pr(t) ? t._ctx = K : r === 3 && K && (K.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
		}
	} else if (_(t)) {
		if (r & 65) {
			ai(e, { default: t });
			return;
		}
		t = {
			default: t,
			_ctx: K
		}, n = 32;
	} else t = String(t), r & 64 ? (n = 16, t = [ri(t)]) : n = 8;
	e.children = t, e.shapeFlag |= n;
}
function oi(...e) {
	let t = {};
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (let e in r) if (e === "class") t.class !== r.class && (t.class = ge([t.class, r.class]));
		else if (e === "style") t.style = fe([t.style, r.style]);
		else if (s(e)) {
			let n = t[e], i = r[e];
			i && n !== i && !(p(n) && n.includes(i)) ? t[e] = n ? [].concat(n, i) : i : i == null && n == null && !c(e) && (t[e] = i);
		} else e !== "" && (t[e] = r[e]);
	}
	return t;
}
function Z(e, t, n, r = null) {
	nn(e, t, 7, [n, r]);
}
var si = /* @__PURE__ */ Yn(), ci = 0;
function li() {
	return ci;
}
function ui(e, t, n) {
	let i = e.type, a = (t ? t.appContext : e.appContext) || si, o = {
		uid: ci++,
		vnode: e,
		type: i,
		parent: t,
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
		provides: t ? t.provides : Object.create(a.provides),
		ids: t ? t.ids : [
			"",
			0,
			0
		],
		accessCache: null,
		renderCache: [],
		components: null,
		directives: null,
		propsOptions: vr(i, a),
		emitsOptions: tr(i, a),
		emit: null,
		emitted: null,
		propsDefaults: r,
		inheritAttrs: i.inheritAttrs,
		ctx: r,
		data: r,
		props: r,
		attrs: r,
		slots: r,
		refs: r,
		setupState: r,
		setupContext: null,
		suspense: n,
		suspenseId: n ? n.pendingId : 0,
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
	return o.ctx = { _: o }, o.root = t ? t.root : o, o.emit = er.bind(null, o), e.ce && e.ce(o), o;
}
var di = null, fi = () => di || K, pi, mi;
{
	let e = de(), t = (t, n) => {
		let r;
		return (r = e[t]) || (r = e[t] = []), r.push(n), (e) => {
			r.length > 1 ? r.forEach((t) => t(e)) : r[0](e);
		};
	};
	pi = t("__VUE_INSTANCE_SETTERS__", (e) => di = e), mi = t("__VUE_SSR_SETTERS__", (e) => vi = e);
}
var hi = (e) => {
	let t = di;
	return pi(e), e.scope.on(), () => {
		e.scope.off(), pi(t);
	};
}, gi = () => {
	di && di.scope.off(), pi(null);
};
function _i(e) {
	return e.vnode.shapeFlag & 4;
}
var vi = !1;
function yi(e, t = !1, n = !1) {
	t && mi(t);
	let { props: r, children: i } = e.vnode, a = _i(e);
	mr(e, r, a, t), Er(e, i, n || t);
	let o = a ? bi(e, t) : void 0;
	return t && mi(!1), o;
}
function bi(e, t) {
	let n = e.type;
	e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Jn);
	let { setup: r } = n;
	if (r) {
		Be();
		let n = e.setupContext = r.length > 1 ? Ti(e) : null, i = hi(e), a = tn(r, e, 0, [e.props, n]), o = x(a);
		if (Ve(), i(), (o || e.sp) && !Hn(e) && Ln(e), o) {
			if (a.then(gi, gi), t) return a.then((n) => {
				mi(!0);
				try {
					xi(e, n, t);
				} finally {
					mi(!1);
				}
			}).catch((t) => {
				rn(t, e, 0, void 0, !0), e.ssrRender = (e, t) => t("<!---->");
			});
			e.asyncDep = a;
		} else xi(e, a, t);
	} else Si(e, t);
}
function xi(e, t, n) {
	_(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : b(t) && (e.setupState = Kt(t)), Si(e, n);
}
function Si(e, t, n) {
	let r = e.type;
	e.render ||= r.render || a;
}
var Ci = /* @__PURE__ */ Symbol(), wi = { get(e, t) {
	return L(e, "get", ""), t === Ci ? e : e[t];
} };
function Ti(e) {
	return {
		attrs: new Proxy(e.attrs, wi),
		slots: e.slots,
		emit: e.emit,
		expose: (t) => {
			e.exposed = t || {};
		}
	};
}
function Ei(e) {
	return e.exposed ? e.exposeProxy ||= new Proxy(Kt(zt(e.exposed)), {
		get(t, n) {
			if (n in t) return t[n];
			if (n in Kn) return Kn[n](e);
		},
		has(e, t) {
			return t in e || t in Kn;
		}
	}) : e.proxy;
}
function Di(e) {
	return _(e) && "__vccOpts" in e;
}
var Oi = (e, t) => /* @__PURE__ */ Jt(e, t, vi);
function Q(e, t, n) {
	try {
		Jr(-1);
		let r = arguments.length;
		return r === 2 ? b(t) && !p(t) ? Yr(t) ? Y(e, null, [t]) : Y(e, t) : Y(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && Yr(n) && (n = [n]), Y(e, t, n));
	} finally {
		Jr(1);
	}
}
var ki = "3.5.46", Ai = void 0, ji = typeof window < "u" && window.trustedTypes;
if (ji) try {
	Ai = /* @__PURE__ */ ji.createPolicy("vue", { createHTML: (e) => e });
} catch {}
var Mi = Ai ? (e) => Ai.createHTML(e) : (e) => e, Ni = "http://www.w3.org/2000/svg", Pi = "http://www.w3.org/1998/Math/MathML", Fi = typeof document < "u" ? document : null, Ii = Fi && /* @__PURE__ */ Fi.createElement("template"), Li = {
	insert: (e, t, n) => {
		t.insertBefore(e, n || null);
	},
	remove: (e) => {
		let t = e.parentNode;
		t && t.removeChild(e);
	},
	createElement: (e, t, n, r) => {
		let i = t === "svg" ? Fi.createElementNS(Ni, e) : t === "mathml" ? Fi.createElementNS(Pi, e) : n ? Fi.createElement(e, { is: n }) : Fi.createElement(e);
		return e === "select" && r && r.multiple != null && i.setAttribute("multiple", r.multiple), i;
	},
	createText: (e) => Fi.createTextNode(e),
	createComment: (e) => Fi.createComment(e),
	setText: (e, t) => {
		e.nodeValue = t;
	},
	setElementText: (e, t) => {
		e.textContent = t;
	},
	parentNode: (e) => e.parentNode,
	nextSibling: (e) => e.nextSibling,
	querySelector: (e) => Fi.querySelector(e),
	setScopeId(e, t) {
		e.setAttribute(t, "");
	},
	insertStaticContent(e, t, n, r, i, a) {
		let o = n ? n.previousSibling : t.lastChild;
		if (i && (i === a || i.nextSibling)) for (; t.insertBefore(i.cloneNode(!0), n), i !== a && (i = i.nextSibling););
		else {
			Ii.innerHTML = Mi(r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e);
			let i = Ii.content;
			if (r === "svg" || r === "mathml") {
				let e = i.firstChild;
				for (; e.firstChild;) i.appendChild(e.firstChild);
				i.removeChild(e);
			}
			t.insertBefore(i, n);
		}
		return [o ? o.nextSibling : t.firstChild, n ? n.previousSibling : t.lastChild];
	}
}, Ri = /* @__PURE__ */ Symbol("_vtc");
function zi(e, t, n) {
	let r = e[Ri];
	r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
var Bi = /* @__PURE__ */ Symbol("_vod"), Vi = /* @__PURE__ */ Symbol("_vsh"), Hi = /* @__PURE__ */ Symbol(""), Ui = /(?:^|;)\s*display\s*:/;
function Wi(e, t, n) {
	let r = e.style, i = v(n), a = !1;
	if (n && !i) {
		if (t) {
			if (v(t)) for (let e of t.split(";")) {
				let t = e.slice(0, e.indexOf(":")).trim();
				n[t] ?? Ki(r, t, "");
			}
			else for (let e in t) n[e] ?? Ki(r, e, "");
		}
		for (let i in n) {
			i === "display" && (a = !0);
			let o = n[i];
			o == null ? Ki(r, i, "") : Xi(e, i, !v(t) && t ? t[i] : void 0, o) || Ki(r, i, o);
		}
	} else if (i) {
		if (t !== n) {
			let e = r[Hi];
			e && (n += ";" + e), r.cssText = n, a = Ui.test(n);
		}
	} else t && e.removeAttribute("style");
	Bi in e && (i && t === n || (e[Bi] = a ? r.display : ""), e[Vi] && (r.display = "none"));
}
var Gi = /\s*!important$/;
function Ki(e, t, n) {
	if (p(n)) n.forEach((n) => Ki(e, t, n));
	else if (n ??= "", t.startsWith("--")) Gi.test(n) ? e.setProperty(t, n.replace(Gi, ""), "important") : e.setProperty(t, n);
	else {
		let r = Yi(e, t);
		Gi.test(n) ? e.setProperty(ae(r), n.replace(Gi, ""), "important") : e[r] = n;
	}
}
var qi = [
	"Webkit",
	"Moz",
	"ms"
], Ji = {};
function Yi(e, t) {
	let n = Ji[t];
	if (n) return n;
	let r = D(t);
	if (r !== "filter" && r in e) return Ji[t] = r;
	r = oe(r);
	for (let n = 0; n < qi.length; n++) {
		let i = qi[n] + r;
		if (i in e) return Ji[t] = i;
	}
	return t;
}
function Xi(e, t, n, r) {
	return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && v(r) && n === r;
}
var Zi = "http://www.w3.org/1999/xlink";
function Qi(e, t, n, r, i, a = _e(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Zi, t.slice(6, t.length)) : e.setAttributeNS(Zi, t, n) : n == null || a && !M(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : y(n) ? String(n) : n);
}
function $i(e, t, n, r, i) {
	if (t === "innerHTML" || t === "textContent") {
		n != null && (e[t] = t === "innerHTML" ? Mi(n) : n);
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
		r === "boolean" ? n = M(n) : n == null && r === "string" ? (n = "", o = !0) : r === "number" && (n = 0, o = !0);
	}
	try {
		e[t] = n;
	} catch {}
	o && e.removeAttribute(i || t);
}
function ea(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function ta(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
var na = /* @__PURE__ */ Symbol("_vei");
function ra(e, t, n, r, i = null) {
	let a = e[na] || (e[na] = {}), o = a[t];
	if (r && o) o.value = r;
	else {
		let [n, s] = oa(t);
		r ? ea(e, n, a[t] = ua(r, i), s) : o && (ta(e, n, o, s), a[t] = void 0);
	}
}
var ia = /(Once|Passive|Capture)$/, aa = /^on:?(?:Once|Passive|Capture)$/;
function oa(e) {
	let t, n;
	for (; (n = e.match(ia)) && !aa.test(e);) t ||= {}, e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
	return [e[2] === ":" ? e.slice(3) : ae(e.slice(2)), t];
}
var sa = 0, ca = /* @__PURE__ */ Promise.resolve(), la = () => sa ||= (ca.then(() => sa = 0), Date.now());
function ua(e, t) {
	let n = (e) => {
		if (!e._vts) e._vts = Date.now();
		else if (e._vts <= n.attached) return;
		let r = n.value;
		if (p(r)) {
			let n = e.stopImmediatePropagation;
			e.stopImmediatePropagation = () => {
				n.call(e), e._stopped = !0;
			};
			let i = r.slice(), a = [e];
			for (let n = 0; n < i.length && !e._stopped; n++) {
				let e = i[n];
				e && nn(e, t, 5, a);
			}
		} else nn(r, t, 5, [e]);
	};
	return n.value = e, n.attached = la(), n;
}
var da = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, fa = (e, t, n, r, i, a) => {
	let o = i === "svg";
	t === "class" ? zi(e, r, o) : t === "style" ? Wi(e, n, r) : s(t) ? c(t) || ra(e, t, n, r, a) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : pa(e, t, r, o)) ? ($i(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || Qi(e, t, r, o, a, t !== "value")) : e._isVueCE && (ma(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !v(r))) ? $i(e, D(t), r, a, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), Qi(e, t, r, o));
};
function pa(e, t, n, r) {
	if (r) return !!(t === "innerHTML" || t === "textContent" || t in e && da(t) && _(n));
	if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA") return !1;
	if (t === "width" || t === "height") {
		let t = e.tagName;
		if (t === "IMG" || t === "VIDEO" || t === "CANVAS" || t === "SOURCE") return !1;
	}
	return da(t) && v(n) ? !1 : t in e;
}
function ma(e, t) {
	let n = e._def.props;
	if (!n) return !1;
	let r = D(t);
	return Array.isArray(n) ? n.some((e) => D(e) === r) : Object.keys(n).some((e) => D(e) === r);
}
var ha = /* @__PURE__ */ l({ patchProp: fa }, Li), ga;
function _a() {
	return ga ||= Or(ha);
}
var $ = ((...e) => {
	_a().render(...e);
}), va = ((...e) => {
	let t = _a().createApp(...e), { mount: n } = t;
	return t.mount = (e) => {
		let r = ba(e);
		if (!r) return;
		let i = t._component;
		_(i) || i.render || i.template || (i.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
		let a = n(r, !1, ya(r));
		return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), a;
	}, t;
});
function ya(e) {
	if (e instanceof SVGElement) return "svg";
	if (typeof MathMLElement == "function" && e instanceof MathMLElement) return "mathml";
}
function ba(e) {
	return v(e) ? document.querySelector(e) : e;
}
// admin-src/builder/autosave.ts
function xa(e, t, n, r, i, a) {
	let o = e.elements.namedItem("version"), s = e.elements.namedItem("csrf"), c = /* @__PURE__ */ H("");
	On(c, (e) => {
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
			l = e;
			let i = document.querySelectorAll("[data-publication-schedule]:not([hidden])");
			for (let e of i) e.hidden = !0;
			c.value = i.length ? "Layout saved. Publication schedule cleared." : "Layout saved to draft";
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
function Sa(e, t, n, r) {
	let i = e.querySelector("[data-live-preview]"), a = i.querySelector("iframe"), o = i.querySelector("[data-preview-width]"), s = "", c = 0, l;
	function u() {
		clearTimeout(l), i.open && (l = setTimeout(() => {
			let e = document.createElement("form");
			e.method = "post";
			let r = new URL(n, location.href);
			r.searchParams.set("previewRevision", String(c)), e.action = r.href, e.target = a.name, e.hidden = !0;
			let i = {
				action: "preview-layout",
				layout: s
			};
			for (let e of [
				"csrf",
				"title",
				"body",
				"template"
			]) i[e] = t.elements.namedItem(e).value;
			for (let [t, n] of Object.entries(i)) {
				let r = document.createElement("input");
				r.type = "hidden", r.name = t, r.value = n, e.append(r);
			}
			document.body.append(e), e.submit(), e.remove();
		}, 500));
	}
	return window.addEventListener("message", (e) => {
		if (!i.open || e.source !== a.contentWindow || e.origin !== "null") return;
		let t = e.data;
		if (typeof t != "object" || !t || !("type" in t) || t.type !== "structura:edit-widget" || !("id" in t) || typeof t.id != "string" || t.id.length > 455 || !("revision" in t) || t.revision !== String(c)) return;
		let n = t.id.split("/");
		n.every((e) => /^[A-Za-z0-9_-]{1,64}$/.test(e)) && r(n);
	}), i.addEventListener("toggle", u), o.addEventListener("change", () => {
		a.className = "preview-frame preview-" + o.value;
	}), t.addEventListener("input", (t) => {
		e.contains(t.target) || u();
	}), t.addEventListener("change", (t) => {
		e.contains(t.target) || u();
	}), { update(e) {
		s !== e && c++, s = e, u();
	} };
}
// admin-src/builder/canvas-navigation.ts
function Ca(e, t, n) {
	let r = /* @__PURE__ */ Vt([]), i, a;
	function o(e) {
		return i !== e && (i = e, a = e, r.value = []), a ?? e;
	}
	function s(i, s) {
		let c = o(i);
		r.value.length >= t || (r.value = [...r.value, c], a = s, n(), un(() => e.querySelector("button")?.focus()));
	}
	function c() {
		a = r.value.at(-1), r.value = r.value.slice(0, -1), n(), un(() => (e.querySelector("button") ?? e.closest("section")?.querySelector("[data-add-row]"))?.focus());
	}
	va({ setup: () => () => r.value.length === 0 ? null : Q("button", {
		type: "button",
		onClick: c
	}, r.value.length === 1 ? "Back to page layout" : "Back to parent layout") }).mount(e);
	function l(e, t) {
		i = e, a = t.at(-1) ?? e, r.value = t.length ? [e, ...t.slice(0, -1)] : [];
	}
	return {
		current: o,
		enter: s,
		show: l,
		get depth() {
			return r.value.length;
		}
	};
}
// admin-src/builder/responsive-controls.ts
var wa = [
	["", "Show everywhere"],
	["phone", "Hide on phone"],
	["tablet", "Hide on tablet"],
	["desktop", "Hide on desktop"]
], Ta = [
	["", "Default"],
	["panel", "Panel"],
	["outline", "Outline"]
], Ea = [
	["phone", "Phone"],
	["tablet", "Tablet"],
	["never", "Never"]
];
function Da(e) {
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
			return n("Device visibility", wa, e.hiddenOn ?? "", (t) => {
				t === "" ? delete e.hiddenOn : e.hiddenOn = t;
			});
		},
		surface(e) {
			return n("Design surface", Ta, e.surface ?? "", (t) => {
				t === "" ? delete e.surface : e.surface = t;
			});
		},
		stacking(e) {
			return n("Stack columns at", Ea, e.stackAt ?? "phone", (t) => {
				e.stackAt = t;
			});
		},
		clear() {
			for (let e of t.splice(0)) $(null, e);
		}
	};
}
// admin-src/builder/structure-controls.ts
function Oa(e, t, n, r) {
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
		column(e, r) {
			let i = e.columns[r], s = [Q("label", ["Width (%)", Q("input", {
				type: "number",
				required: !0,
				min: 1,
				max: 100,
				value: i.width,
				onInput: (e) => {
					let t = e.currentTarget;
					i.width = Number.isInteger(t.valueAsNumber) ? t.valueAsNumber : null, n(t);
				}
			})])];
			for (let [e, t] of [["phoneWidth", "Phone column weight"], ["tabletWidth", "Tablet column weight"]]) s.push(Q("label", [t, Q("input", {
				type: "number",
				min: 1,
				max: 100,
				step: 1,
				value: i[e],
				placeholder: "Use base width",
				onInput: (t) => {
					let r = t.currentTarget;
					r.value === "" ? delete i[e] : i[e] = r.valueAsNumber, n(r);
				}
			})]));
			if (e.columns.length > 1) for (let [e, t] of [["phoneOrder", "Phone visual order"], ["tabletOrder", "Tablet visual order"]]) s.push(Q("label", [t, Q("input", {
				type: "number",
				min: 1,
				max: 12,
				step: 1,
				value: i[e],
				placeholder: String(r + 1),
				onInput: (t) => {
					let r = t.currentTarget;
					r.value === "" ? delete i[e] : i[e] = r.valueAsNumber, n(r);
				}
			})]));
			let c = e.columns[r + 1];
			if (c) {
				let n = i.id + "-resize", a = () => (i.width ?? 0) + (c.width ?? 0), o = () => e.columns.every((e) => e.width !== null && e.width >= 1) && e.columns.reduce((e, t) => e + (t.width ?? 0), 0) === 100, l = (e) => {
					let t = e.currentTarget;
					t.max = String(Math.max(1, a() - 1)), t.value = String(i.width ?? 1);
				};
				s.push(Q("label", ["Resize columns " + (r + 1) + " and " + (r + 2), Q("input", {
					id: "layout-" + n,
					type: "range",
					min: 1,
					max: Math.max(1, a() - 1),
					value: i.width ?? 1,
					onFocus: l,
					onPointerdown: l,
					onChange: (e) => {
						let r = e.currentTarget;
						if (!o()) {
							l(e), r.setCustomValidity("Set valid column widths totaling 100% before resizing."), r.reportValidity(), r.setCustomValidity("");
							return;
						}
						let s = a();
						i.width = Math.max(1, Math.min(s - 1, r.valueAsNumber)), c.width = s - i.width, t(n);
					}
				})]));
			}
			return e.columns.length > 1 && s.push(o("Remove empty column", () => {
				e.columns.splice(r, 1);
				let t = e.columns[0];
				return t.width = (t.width ?? 0) + (i.width ?? 0), e.id;
			}, i.blocks.length > 0)), a(s);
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
function ka(e, t) {
	let n = [];
	return {
		mount(r, i, a) {
			let o = document.createElement("div");
			o.className = "widget-inserter";
			let s = /* @__PURE__ */ H(""), c = /* @__PURE__ */ H(!1), l = /* @__PURE__ */ H(""), u = /* @__PURE__ */ H(null), d = /* @__PURE__ */ H(a[0]?.id ?? ""), f = /* @__PURE__ */ H(!1), p = /* @__PURE__ */ H(""), m = r.length >= 50, h = Oi(() => {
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
			}), g = Oi(() => Array.from(h.value.values()).flat()), _ = Oi(() => g.value.find(([e]) => e === l.value) ?? g.value[0]);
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
function Aa(e, t, n) {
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
var ja = {
	"image-url": "image",
	"media-file": "document",
	"audio-url": "audio",
	"video-url": "video"
}, Ma = /* @__PURE__ */ new Set([
	...Object.keys(ja),
	"url",
	"site-path",
	"osm-embed",
	"google-map-embed"
]);
function Na(e, t, n) {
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
					inputmode: Ma.has(s.type) ? "url" : void 0
				}
			}), m = i(r, s.label, p);
			c.set(o, m);
			let h = Object.hasOwn(ja, s.type) ? ja[s.type] : void 0, g = h ? e.filter((e) => e.kind === h) : [];
			if (g.length === 0) return;
			let _ = i(r, "Choose from Media", Q("select", {
				value: g.some((e) => e.url === m.value) ? m.value : "",
				onChange: (e) => {
					let r = g.find((t) => t.url === e.currentTarget.value);
					if (!r) return;
					m.value = r.url, a[o] = r.url;
					let i = s.type === "video-url" ? c.get("mime") : void 0;
					i && (i.value = a.mime = r.mime);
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
function Pa(e) {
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
function Fa(e) {
	return typeof e == "object" && !!e && "rows" in e && Array.isArray(e.rows);
}
function Ia(e, t) {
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
					if (!r.ok || !Fa(i.layout)) throw Error(i.error || "The layout is unavailable.");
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
var La = (e) => ({
	id: "layout-" + e.id,
	tabindex: -1
}), Ra = (e) => Q("span", {
	class: "layout-grip " + e,
	"aria-hidden": "true"
}, "⠿"), za = () => Q("div", { "data-canvas-controls": "" });
function Ba(e, t, n) {
	$(null, e), $(Q(J, t.map((e, t) => Q("fieldset", La(e), [
		Q("legend", ["Row " + (t + 1), Ra("row-grip")]),
		za(),
		Q("div", {
			class: "canvas-columns",
			style: { gridTemplateColumns: e.columns.map((e) => `minmax(6.25rem, ${e.width || 1}fr)`).join(" ") }
		}, e.columns.map((e, t) => Q("fieldset", La(e), [
			Q("legend", "Column " + (t + 1) + " · " + e.width + "%"),
			za(),
			Q("div", { "data-column-id": e.id }, e.blocks.map((e) => Q("fieldset", La(e), [Q("legend", [n.widgetTitle(e), Ra("widget-grip")]), za()]))),
			za()
		])))
	]))), e), t.forEach((t, r) => {
		let i = e.children[r];
		n.row(i.children[1], t, r), t.columns.forEach((e, r) => {
			let a = i.children[2].children[r], o = a.children[2];
			n.column(a.children[1], t, r), e.blocks.forEach((t, r) => {
				let i = o.children[r];
				n.widget(i.children[1], e, r);
			}), n.widgetList(a.children[3], o, e);
		});
	});
}
// admin-src/builder/visual-editors.ts
function Va(e, t) {
	return typeof e == "object" && !!e && !Array.isArray(e) && Object.keys(e).every((e) => t.includes(e));
}
function Ha(n) {
	return Array.isArray(n) && n.every((n) => Va(n, [
		"text",
		"format",
		"link",
		"image",
		"alt",
		"underline",
		"strike",
		"color",
		"audio",
		"video"
	]) && [n.underline, n.strike].every((e) => e === void 0 || e === "yes" || e === "no") && (n.color === void 0 || n.color === "default" || e(n.color)) && (!(n.audio || n.video) || t(n.audio || n.video) && !(n.audio && n.video) && !n.image && !n.text && !n.link && !n.alt && (n.format ?? "normal") === "normal" && n.underline !== "yes" && n.strike !== "yes" && !e(n.color)) && (!n.image || n.underline !== "yes" && n.strike !== "yes" && !e(n.color)));
}
function Ua(e) {
	return e === void 0 || e === "start" || e === "center" || e === "end";
}
function Wa(e) {
	return Array.isArray(e) && e.every((e) => {
		if (!Va(e, [
			"type",
			"segments",
			"rows",
			"align"
		]) || !Ha(e.segments ?? []) || !Ua(e.align)) return !1;
		let t = e.rows ?? [];
		return Array.isArray(t) && ((e.type ?? "paragraph") === "table" || t.length === 0) && t.every((e) => Va(e, ["cells"]) && Array.isArray(e.cells ?? []) && (e.cells ?? []).every((e) => Va(e, [
			"header",
			"segments",
			"align",
			"colspan",
			"rowspan",
			"paragraphs"
		]) && Ua(e.align) && Ha(e.segments ?? []) && Array.isArray(e.paragraphs ?? []) && (e.paragraphs ?? []).every((e) => Va(e, ["align", "segments"]) && Ua(e.align) && Ha(e.segments ?? []))));
	});
}
function Ga(e, t, n, r, i) {
	let a = [];
	return {
		mount(o, s, c) {
			let l = document.createElement("div"), u = /* @__PURE__ */ H(null), d = /* @__PURE__ */ H(!1), f = /* @__PURE__ */ H(!1), p = /* @__PURE__ */ H(""), m, h = !1;
			async function g() {
				if (f.value) {
					c();
					return;
				}
				let a = o.blocks ?? [];
				if (!Wa(a)) {
					p.value = "This content cannot yet be edited visually. Use the structured controls.";
					return;
				}
				let g = JSON.stringify(a);
				d.value = !0;
				try {
					let { mountRichEditor: c } = await e(), d = u.value;
					if (h || !l.isConnected || !d) return;
					if (JSON.stringify(o.blocks ?? []) !== g) {
						p.value = "The content changed. Open the visual editor again.";
						return;
					}
					m = c(d, a, (e) => {
						o.blocks = e, n(d), r();
					}, t, i), s.hidden = !0, f.value = !0, p.value = "";
				} catch (e) {
					p.value = e instanceof Error ? e.message : "The visual editor is unavailable.";
				} finally {
					d.value = !1;
				}
			}
			return $(Q({ setup: () => () => [
				Q("button", {
					type: "button",
					disabled: d.value,
					onClick: g
				}, f.value ? "Use structured controls" : "Edit visually"),
				Q("p", { role: "status" }, p.value),
				Q("div", { ref: u })
			] }), l), a.push({
				host: l,
				destroy: () => {
					h = !0, m?.destroy();
				}
			}), l;
		},
		clear() {
			for (let { host: e, destroy: t } of a.splice(0)) t(), $(null, e);
		}
	};
}
// admin-src/builder/history.ts
var Ka = class {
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
function qa(e, t, n) {
	let r = new Ka(t), i = /* @__PURE__ */ Vt(0);
	function a(t) {
		let a = r.step(t);
		a !== null && (i.value++, n(a), un(() => {
			let n = e.querySelector(t < 0 ? "[data-undo]" : "[data-redo]"), r = e.querySelector(t < 0 ? "[data-redo]" : "[data-undo]");
			(n?.disabled ? r : n)?.focus();
		}));
	}
	return va({ setup() {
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
function Ja(e) {
	return JSON.parse(e);
}
function Ya(e, t) {
	return e instanceof Error && !(e instanceof SyntaxError) ? e.message : t;
}
(() => {
	let e = document.querySelector("#layout-editor");
	if (!e) return;
	let t = e.closest("form");
	if (!t) return;
	let n = t.elements.namedItem("csrf"), r = t.getAttribute("action") || window.location.href, i = Ja(e.dataset.layout), a = Number(e.dataset.maxEmbeddedDepth), o = JSON.stringify(i), s = Ja(e.dataset.widgets), c = Ja(e.dataset.media), l = Ja(e.dataset.presets || "[]"), u = Object.entries(s).filter(([, e]) => !e.disabled), d = e.querySelector("[data-add-row]"), f = e.querySelector("[data-rows]"), p = document.createElement("input");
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
	let _ = qa(e.querySelector("[data-builder-history]"), o, (e) => {
		i = Ja(e), M();
	}), v = xa(t, e.querySelector("[data-autosave]"), e.querySelector("[data-layout-status]"), p, o, r), y = Sa(e, t, r, (e) => {
		let t = i, n = [], r = e.pop();
		for (; e.length;) {
			let r = e.shift(), i = t.rows.flatMap((e) => e.columns).flatMap((e) => e.blocks).find((e) => e.id === r);
			if (!i || n.length >= a) return;
			let o;
			if (i.type === "core/layout-builder") o = i.attributes.layout;
			else if (i.type === "core/post-loop") o = i.attributes.template;
			else if (i.type === "core/layout-slider" || i.type === "core/anything-carousel") {
				let t = /^slide-(0|[1-9][0-9]?)$/.exec(e.shift() ?? ""), n = i.attributes.slides;
				if (!t || !Array.isArray(n)) return;
				o = n[Number(t[1])]?.layout;
			} else return;
			if (typeof o != "object" || !o || !("rows" in o) || !Array.isArray(o.rows)) return;
			t = o, n.push(t);
		}
		t.rows.some((e) => e.columns.some((e) => e.blocks.some((e) => e.id === r))) && (O.show(i, n), M(r), f.querySelector(`[data-inspect="${CSS.escape(r)}"]`)?.click());
	});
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
					i = o.layout, x(), M(), S.value = "", w.textContent = "Layout replaced. Save your draft to keep it, or enable autosave.";
				} catch (e) {
					w.textContent = Ya(e, "The server could not validate the layout.");
				} finally {
					S.disabled = !1, C.disabled = (S.files?.length ?? 0) === 0;
				}
			}
		}
	});
	let ee = e.querySelector("[data-reusable-layout]"), te = e.querySelector("[data-apply-reusable]"), T = e.querySelector("[data-reusable-status]"), E = e.querySelector("[data-insert-row-preset]");
	async function ne(e) {
		if (!te || !ee || !T || !E) return;
		if (e && (O.depth !== 0 || i.rows.length >= 50)) {
			T.textContent = "Return to a page layout with room for another row.";
			return;
		}
		let t = O.current(i), a = JSON.stringify(i);
		te.disabled = !0, E.disabled = !0, T.textContent = "";
		try {
			let o = new URL("./index.php", location.href);
			o.searchParams.set("route", "layouts"), o.searchParams.set("load", ee.value);
			let s = await fetch(o), c = await s.json();
			if (!s.ok || !c.layout) throw Error(c.error || "The layout is unavailable.");
			if (e && c.layout.rows.length !== 1) throw Error("Choose a reusable layout with exactly one row.");
			c.layout.rows = c.layout.rows.map(g);
			let l = await fetch(r, {
				method: "POST",
				body: new URLSearchParams({
					action: "validate-layout",
					csrf: n.value,
					layout: JSON.stringify(c.layout)
				})
			}), u = await l.json();
			if (!l.ok || !u.layout) throw Error(u.error || "The layout could not be used.");
			if (JSON.stringify(i) !== a) throw Error("The layout changed. Retry to replace it.");
			if (e && O.current(i) !== t) throw Error("The active layout changed. Try again.");
			let d = e ? u.layout.rows[0] : void 0;
			d ? i.rows.push(d) : i = u.layout, x(), M(d?.id), T.textContent = d ? "Row inserted. Save the draft to keep it." : "Layout replaced. Save the draft to keep it.";
		} catch (e) {
			T.textContent = Ya(e, "The server could not load the layout.");
		} finally {
			te.disabled = !1, E.disabled = !1;
		}
	}
	te?.addEventListener("click", () => {
		ne(!1);
	}), E?.addEventListener("click", () => {
		ne(!0);
	}), e.querySelector("[data-export-layout]").addEventListener("click", () => {
		let t = new Blob([JSON.stringify(i, null, 2)], { type: "application/json" }), n = URL.createObjectURL(t), r = document.createElement("a");
		r.href = n, r.download = "structura-layout.json", e.append(r), r.click(), r.remove(), setTimeout(() => URL.revokeObjectURL(n), 1e3);
	});
	function re(e, t) {
		let n = document.createElement("label");
		return n.append(e, t), n;
	}
	function D(e) {
		let t = document.createElement("select");
		for (let [n, r] of e) t.add(new Option(r, String(n)));
		return t;
	}
	let ie = /* @__PURE__ */ new Set([
		"core/layout-slider",
		"core/global-block",
		"core/contact-form"
	]), ae = /* @__PURE__ */ new Set([
		"core/layout-builder",
		"core/layout-slider",
		"core/post-loop",
		"core/anything-carousel"
	]), oe = document.createElement("div");
	f.before(oe);
	let O = Ca(oe, a, M), k = Da(() => {
		x(), b();
	}), se = ka(m, (e) => {
		x(), M(e);
	});
	function ce(e) {
		let t = O.depth, n = u.filter(([e]) => !(t && ie.has(e)) && !(e === "core/layout-builder" && t >= a));
		return se.mount(e.blocks, n, t === 0 ? l : []);
	}
	let le = Na(c, x, b), ue = Pa((e) => {
		x(), M(e);
	}), de = Ia(() => JSON.stringify(i), (e) => {
		x(), M(e);
	}), fe = Array.from(ee?.options ?? [], (e) => ({
		value: e.value,
		label: e.label
	}));
	function pe(e, t, n, r, o) {
		let s = /* @__PURE__ */ new Map();
		for (let [c, l] of Object.entries(n)) if (!(l.when && (t[l.when.field] ?? n[l.when.field].default) !== l.when.equals)) {
			if (l.type === "layout") {
				let n = O.depth, s = n < a && (o === "core/layout-builder" || n === 0 && ae.has(o)) ? (e) => {
					t[c] === void 0 && (t[c] = e, x()), O.enter(i, e);
				} : void 0;
				e.append(de.mount(t, c, l, r, n === 0 ? fe : [], s));
			} else l.type === "repeater" ? e.append(ue.mount(t, c, l, r, (e, t, n) => {
				pe(e, t, l.fields, n, o);
			})) : le.append(e, t, c, l, s, () => {
				Object.values(n).some((e) => e.when?.field === c) ? M(r) : b();
			});
		}
	}
	let A = Aa(window.Sortable, he, M), me = Ga(() => import(
		/* @vite-ignore */
		"./tiptap-editor.js"
), c.filter((e) => e.kind === "image"), x, b, c);
	function he(e) {
		x(), queueMicrotask(() => M(e));
	}
	let ge = Oa(m, (e) => {
		x(), M(e);
	}, (e) => {
		x(e), b();
	}, (e) => s[e]?.disabled === !0);
	function j(e, t, n, r, i) {
		let a = document.createElement("button");
		a.type = "button", a.textContent = n, a.title = n, a.setAttribute("aria-label", n), n === "Edit widget" && (a.textContent = "✎"), n.endsWith(" settings") && (a.textContent = "⚙"), a.setAttribute("aria-haspopup", "dialog"), a.dataset.inspect = t;
		let o = document.createElement("dialog");
		o.className = "canvas-inspector", o.dataset.inspector = t, o.setAttribute("aria-label", r);
		let s = document.createElement("h3");
		s.textContent = r;
		let c = document.createElement("button");
		c.type = "button", c.textContent = "Done", c.onclick = () => o.close();
		let l = document.createElement("div");
		o.append(s, c, l), e.append(a, o), a.onclick = () => {
			l.hasChildNodes() || i(l), o.showModal();
		}, o.addEventListener("close", () => {
			o.isConnected && (M(), f.querySelector(`[data-inspect="${CSS.escape(t)}"]`)?.focus());
		});
	}
	function _e(e, t) {
		if (e.type === "core/editor" && Array.isArray(e.attributes.blocks)) for (let t of e.attributes.blocks) {
			if (!Array.isArray(t?.segments)) continue;
			let e = t.segments.map((e) => e?.text ?? "").join("").trim();
			if (e) return e.slice(0, 100);
		}
		for (let t of [
			"title",
			"heading",
			"text",
			"body",
			"label",
			"caption",
			...Object.keys(e.attributes)
		]) {
			let n = e.attributes[t];
			if (typeof n == "string" && n.trim() && !/^[a-f0-9]{32}$/.test(n)) return n.trim().slice(0, 100);
		}
		return t?.description || t?.category || e.type;
	}
	function M(e) {
		let t = f.querySelector("dialog[open]")?.dataset.inspector;
		ge.clear(), se.clear(), le.clear(), de.clear(), ue.clear(), k.clear(), me.clear(), A.clear(), b();
		let n = O.current(i), r = n.rows.flatMap((e) => e.columns), a = (e) => Object.hasOwn(s, e.type) ? s[e.type] : null;
		Ba(f, n.rows, {
			row(e, t, r) {
				j(e, t.id, "Row settings", "Row " + (r + 1), (e) => e.append(ge.row(n.rows, r, g), k.stacking(t), k.surface(t)));
			},
			column(e, t, n) {
				let r = t.columns[n], i = ge.column(t, n), a = i.querySelector("input[type=range]")?.closest("label");
				j(e, r.id, "Column settings", "Column " + (n + 1), (e) => e.append(i, k.visibility(r), k.surface(r))), a && e.append(a);
			},
			widgetTitle(e) {
				let t = a(e);
				return t?.version === e.version ? t.title : "Unavailable widget: " + e.type;
			},
			widget(e, t, n) {
				let i = t.blocks[n], o = a(i), s = document.createElement("small");
				s.textContent = _e(i, o), e.append(s), j(e, i.id, "Edit widget", o?.title || i.type, (e) => {
					if (e.append(k.visibility(i), k.surface(i)), o?.version === i.version) {
						if (Array.isArray(i.attributes) && (i.attributes = { ...i.attributes }), i.type === "core/editor") {
							let t = document.createElement("div");
							pe(t, i.attributes, o.fields, i.id, i.type), e.append(me.mount(i.attributes, t, () => M(i.id)), t);
						} else pe(e, i.attributes, o.fields, i.id, i.type);
					}
					e.append(ge.widget(r, t, n));
				}), e.parentElement.addEventListener("click", (t) => {
					t.target.closest("button, dialog, .widget-grip") || e.querySelector("button")?.click();
				});
			},
			widgetList(e, t, n) {
				j(e, "insert-" + n.id, "+ Add widget", "Add widget", (e) => e.append(ce(n))), A.widgets(t, n, r);
			}
		}), A.rows(f, n.rows), d.disabled = n.rows.length >= 50;
		let o = t && e?.startsWith(t + "-repeater-");
		t && (e === t || o) && f.querySelector(`[data-inspect="${CSS.escape(t)}"]`)?.click(), e && (o || e !== t) && document.getElementById("layout-" + e)?.focus();
	}
	let N = D(h.map((e, t) => [t, e.join("% / ") + "%"]));
	d.before(re("New row columns", N)), d.addEventListener("click", () => {
		let e = h[Number(N.value)].map((e) => ({
			id: m(),
			width: e,
			blocks: []
		})), t = {
			id: m(),
			columns: e
		};
		O.current(i).rows.push(t), N.closest("details").open = !1, x(), M(t.id);
	}), e.querySelector("[data-toolbar-widget]")?.addEventListener("click", () => {
		O.current(i).rows.length || d.click(), f.querySelector("[data-inspect^=\"insert-\"]")?.click();
	}), e.querySelector("[data-open-live]")?.addEventListener("click", () => {
		let t = e.querySelector("[data-live-preview]");
		t.open = !t.open;
	}), e.querySelector("[data-responsive-preview]")?.addEventListener("click", () => {
		let t = e.querySelector("[data-live-preview]");
		t.open = !0, t.querySelector("select")?.focus();
	}), e.querySelector(".canvas-end-row")?.addEventListener("click", () => {
		N.closest("details").open = !0, N.focus();
	});
	let ve = [e, ...t.closest("section").querySelectorAll(".page-options")], ye = document.createElement("nav");
	ye.className = "workspace-sections", ye.setAttribute("aria-label", "Page editing sections");
	let be = (e) => {
		ve.forEach((t, n) => {
			t.hidden = n !== e, t instanceof HTMLDetailsElement && (t.open = n === e), ye.children[n].setAttribute("aria-pressed", String(n === e));
		});
	};
	ve.forEach((e, t) => {
		let n = document.createElement("button");
		n.type = "button", n.textContent = e.querySelector(":scope > summary")?.textContent || "Page Builder", n.onclick = () => be(t), ye.append(n);
	}), t.before(ye), t.addEventListener("invalid", (e) => {
		let t = e.target, n = ve.findIndex((e) => e.contains(t));
		n >= 0 && be(n);
	}, !0), be(0), M(), e.hidden = !1;
})();
