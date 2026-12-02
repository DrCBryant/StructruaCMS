import { n as e } from "./rich-content-D8Czsn8H.js";
// node_modules/@vue/shared/dist/shared.esm-bundler.js
// @__NO_SIDE_EFFECTS__
function t(e) {
	let t = /* @__PURE__ */ Object.create(null);
	for (let n of e.split(",")) t[n] = 1;
	return (e) => e in t;
}
var n = {}, r = [], i = () => {}, a = () => !1, o = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && (e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), s = (e) => e.startsWith("onUpdate:"), c = Object.assign, l = (e, t) => {
	let n = e.indexOf(t);
	n > -1 && e.splice(n, 1);
}, u = Object.prototype.hasOwnProperty, d = (e, t) => u.call(e, t), f = Array.isArray, p = (e) => S(e) === "[object Map]", m = (e) => S(e) === "[object Set]", h = (e) => S(e) === "[object Date]", g = (e) => typeof e == "function", _ = (e) => typeof e == "string", v = (e) => typeof e == "symbol", y = (e) => typeof e == "object" && !!e, b = (e) => (y(e) || g(e)) && g(e.then) && g(e.catch), x = Object.prototype.toString, S = (e) => x.call(e), C = (e) => S(e).slice(8, -1), w = (e) => S(e) === "[object Object]", ee = (e) => _(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, te = /* @__PURE__ */ t(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), ne = 1e4, T = (e) => {
	let t = /* @__PURE__ */ Object.create(null), n = 0;
	return ((r) => {
		let i = t[r];
		return i === void 0 ? (++n > ne && (t = /* @__PURE__ */ Object.create(null), n = 1), t[r] = e(r)) : i;
	});
}, re = /-\w/g, E = /* @__PURE__ */ T((e) => e.replace(re, (e) => e.slice(1).toUpperCase())), ie = /\B([A-Z])/g, D = /* @__PURE__ */ T((e) => e.replace(ie, "-$1").toLowerCase()), ae = /* @__PURE__ */ T((e) => e.charAt(0).toUpperCase() + e.slice(1)), oe = /* @__PURE__ */ T((e) => e ? `on${ae(e)}` : ""), O = (e, t) => !Object.is(e, t), se = (e, ...t) => {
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
	if (f(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = _(r) ? he(r) : fe(r);
			if (i) for (let e in i) t[e] = i[e];
		}
		return t;
	}
	if (_(e) || y(e)) return e;
}
var pe = /;(?![^(]*\))/g, me = /:([^]+)/, k = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function he(e) {
	let t = {};
	return e.replace(k, (e) => e.startsWith("/*") ? "" : e).split(pe).forEach((e) => {
		if (e) {
			let n = e.split(me);
			n.length > 1 && (t[n[0].trim()] = n[1].trim());
		}
	}), t;
}
function A(e) {
	let t = "";
	if (_(e)) t = e;
	else if (f(e)) for (let n = 0; n < e.length; n++) {
		let r = A(e[n]);
		r && (t += r + " ");
	}
	else if (y(e)) for (let n in e) e[n] && (t += n + " ");
	return t.trim();
}
var ge = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", _e = /* @__PURE__ */ t(ge);
ge + "";
function ve(e) {
	return !!e || e === "";
}
function ye(e, t, n) {
	if (e.length !== t.length) return !1;
	let r = !0;
	for (let i = 0; r && i < e.length; i++) r = Ce(e[i], t[i], n);
	return r;
}
function be(e, t, n) {
	if (e.size !== t.size) return !1;
	let r = Array.from(t), i = new Uint8Array(r.length);
	for (let t of e) {
		let e = -1;
		for (let a = 0; a < r.length; a++) if (!i[a] && Ce(t, r[a], n)) {
			e = a;
			break;
		}
		if (e < 0) return !1;
		i[e] = 1;
	}
	return !0;
}
function xe(e, t, n) {
	let r = p(e), i = p(t);
	if (r || i || (r = m(e), i = m(t), r || i)) return r && i ? be(e, t, n) : !1;
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (let r in e) {
		let i = d(e, r), a = d(t, r);
		if (i && !a || !i && a || !Ce(e[r], t[r], n)) return !1;
	}
	return we(e) === we(t);
}
function Se(e, t, n, r) {
	n ||= [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
	let [i, a] = n;
	if (i.has(e) || a.has(t)) return i.get(e) === t && a.get(t) === e;
	i.set(e, t), a.set(t, e);
	let o = r(e, t, n);
	return i.delete(e), a.delete(t), o;
}
function Ce(e, t, n) {
	if (e === t) return !0;
	let r = h(e), i = h(t);
	return r || i ? r && i ? e.getTime() === t.getTime() : !1 : (r = v(e), i = v(t), r || i ? e === t : (r = f(e), i = f(t), r || i ? r && i ? Se(e, t, n, ye) : !1 : (r = y(e), i = y(t), r || i ? !r || !i ? !1 : Se(e, t, n, xe) : String(e) === String(t))));
}
function we(e) {
	return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? S(e) : String(e);
}
// node_modules/@vue/reactivity/dist/reactivity.esm-bundler.js
var j, Te = class {
	constructor(e = !1) {
		this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && j && (j.active ? (this.parent = j, this.index = (j.scopes || (j.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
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
			let t = j;
			try {
				return j = this, e();
			} finally {
				j = t;
			}
		}
	}
	on() {
		++this._on === 1 && (this.prevScope = j, j = this);
	}
	off() {
		if (this._on > 0 && --this._on === 0) {
			if (j === this) j = this.prevScope;
			else {
				let e = j;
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
function Ee() {
	return j;
}
var M, De = /* @__PURE__ */ new WeakSet(), Oe = class {
	constructor(e) {
		this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, j && (j.active ? j.effects.push(this) : this.flags &= -2);
	}
	pause() {
		this.flags |= 64;
	}
	resume() {
		this.flags & 64 && (this.flags &= -65, De.has(this) && (De.delete(this), this.trigger()));
	}
	notify() {
		this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Me(this);
	}
	run() {
		if (!(this.flags & 1)) return this.fn();
		this.flags |= 2, We(this), Fe(this);
		let e = M, t = N;
		M = this, N = !0;
		try {
			return this.fn();
		} finally {
			Ie(this), M = e, N = t, this.flags &= -3;
		}
	}
	stop() {
		if (this.flags & 1) {
			for (let e = this.deps; e; e = e.nextDep) ze(e);
			this.deps = this.depsTail = void 0, We(this), this.onStop && this.onStop(), this.flags &= -2;
		}
	}
	trigger() {
		this.flags & 64 ? De.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
	}
	runIfDirty() {
		Le(this) && this.run();
	}
	get dirty() {
		return Le(this);
	}
}, ke = 0, Ae, je;
function Me(e, t = !1) {
	e.flags |= 8, t ? (e.next = je, je = e) : (e.next = Ae, Ae = e);
}
function Ne() {
	ke++;
}
function Pe() {
	if (--ke > 0) return;
	if (je) {
		let e = je;
		for (je = void 0; e;) {
			let t = e.next;
			e.next = void 0, e.flags &= -9, e = t;
		}
	}
	let e;
	for (; Ae;) {
		let t = Ae;
		for (Ae = void 0; t;) {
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
function Fe(e) {
	for (let t = e.deps; t; t = t.nextDep) t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Ie(e) {
	let t, n = e.depsTail, r = n;
	for (; r;) {
		let e = r.prevDep;
		r.version === -1 ? (r === n && (n = e), ze(r), Be(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = e;
	}
	e.deps = t, e.depsTail = n;
}
function Le(e) {
	for (let t = e.deps; t; t = t.nextDep) if (t.dep.version !== t.version || t.dep.computed && (Re(t.dep.computed) || t.dep.version !== t.version)) return !0;
	return !!e._dirty;
}
function Re(e) {
	if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Ge) || (e.globalVersion = Ge, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Le(e)))) return;
	e.flags |= 2;
	let t = e.dep, n = M, r = N;
	M = e, N = !0;
	try {
		Fe(e);
		let n = e.fn(e._value);
		(t.version === 0 || O(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
	} catch (e) {
		throw t.version++, e;
	} finally {
		M = n, N = r, Ie(e), e.flags &= -3;
	}
}
function ze(e, t = !1) {
	let { dep: n, prevSub: r, nextSub: i } = e;
	if (r && (r.nextSub = i, e.prevSub = void 0), i && (i.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
		n.computed.flags &= -5;
		for (let e = n.computed.deps; e; e = e.nextDep) ze(e, !0);
	}
	!t && !--n.sc && n.map && n.map.delete(n.key);
}
function Be(e) {
	let { prevDep: t, nextDep: n } = e;
	t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
var N = !0, Ve = [];
function He() {
	Ve.push(N), N = !1;
}
function Ue() {
	let e = Ve.pop();
	N = e === void 0 || e;
}
function We(e) {
	let { cleanup: t } = e;
	if (e.cleanup = void 0, t) {
		let e = M;
		M = void 0;
		try {
			t();
		} finally {
			M = e;
		}
	}
}
var Ge = 0, Ke = class {
	constructor(e, t) {
		this.sub = e, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
	}
}, qe = class {
	constructor(e) {
		this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
	}
	track(e) {
		if (!M || !N || M === this.computed) return;
		let t = this.activeLink;
		if (t === void 0 || t.sub !== M) t = this.activeLink = new Ke(M, this), M.deps ? (t.prevDep = M.depsTail, M.depsTail.nextDep = t, M.depsTail = t) : M.deps = M.depsTail = t, Je(t);
		else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
			let e = t.nextDep;
			e.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = e), t.prevDep = M.depsTail, t.nextDep = void 0, M.depsTail.nextDep = t, M.depsTail = t, M.deps === t && (M.deps = e);
		}
		return t;
	}
	trigger(e) {
		this.version++, Ge++, this.notify(e);
	}
	notify(e) {
		Ne();
		try {
			for (let e = this.subs; e; e = e.prevSub) e.sub.notify() && e.sub.dep.notify();
		} finally {
			Pe();
		}
	}
};
function Je(e) {
	if (e.dep.sc++, e.sub.flags & 4) {
		let t = e.dep.computed;
		if (t && !e.dep.subs) {
			t.flags |= 20;
			for (let e = t.deps; e; e = e.nextDep) Je(e);
		}
		let n = e.dep.subs;
		n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
	}
}
var Ye = /* @__PURE__ */ new WeakMap(), Xe = /* @__PURE__ */ Symbol(""), Ze = /* @__PURE__ */ Symbol(""), Qe = /* @__PURE__ */ Symbol("");
function P(e, t, n) {
	if (N && M) {
		let t = Ye.get(e);
		t || Ye.set(e, t = /* @__PURE__ */ new Map());
		let r = t.get(n);
		r || (t.set(n, r = new qe()), r.map = t, r.key = n), r.track();
	}
}
function $e(e, t, n, r, i, a) {
	let o = Ye.get(e);
	if (!o) {
		Ge++;
		return;
	}
	let s = (e) => {
		e && e.trigger();
	};
	if (Ne(), t === "clear") o.forEach(s);
	else {
		let i = f(e), a = i && ee(n);
		if (i && n === "length") {
			let e = Number(r);
			o.forEach((t, n) => {
				(n === "length" || n === Qe || !v(n) && n >= e) && s(t);
			});
		} else switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), a && s(o.get(Qe)), t) {
			case "add":
				i ? a && s(o.get("length")) : (s(o.get(Xe)), p(e) && s(o.get(Ze)));
				break;
			case "delete":
				i || (s(o.get(Xe)), p(e) && s(o.get(Ze)));
				break;
			case "set": p(e) && s(o.get(Xe));
		}
	}
	Pe();
}
function et(e) {
	let t = /* @__PURE__ */ z(e);
	return t === e || (P(t, "iterate", Qe), /* @__PURE__ */ R(e)) ? t : /* @__PURE__ */ L(e) ? /* @__PURE__ */ It(e) ? t.map((e) => zt(B(e))) : t.map(zt) : t.map(B);
}
function tt(e) {
	return P(e = /* @__PURE__ */ z(e), "iterate", Qe), e;
}
function F(e, t) {
	return /* @__PURE__ */ L(e) ? zt(/* @__PURE__ */ It(e) ? B(t) : t) : B(t);
}
var nt = {
	__proto__: null,
	[Symbol.iterator]() {
		return rt(this, Symbol.iterator, (e) => F(this, e));
	},
	concat(...e) {
		return et(this).concat(...e.map((e) => f(e) ? et(e) : e));
	},
	entries() {
		return rt(this, "entries", (e) => (e[1] = F(this, e[1]), e));
	},
	every(e, t) {
		return I(this, "every", e, t, void 0, arguments);
	},
	filter(e, t) {
		return I(this, "filter", e, t, (e) => e.map((e) => F(this, e)), arguments);
	},
	find(e, t) {
		return I(this, "find", e, t, (e) => F(this, e), arguments);
	},
	findIndex(e, t) {
		return I(this, "findIndex", e, t, void 0, arguments);
	},
	findLast(e, t) {
		return I(this, "findLast", e, t, (e) => F(this, e), arguments);
	},
	findLastIndex(e, t) {
		return I(this, "findLastIndex", e, t, void 0, arguments);
	},
	forEach(e, t) {
		return I(this, "forEach", e, t, void 0, arguments);
	},
	includes(...e) {
		return st(this, "includes", e);
	},
	indexOf(...e) {
		return st(this, "indexOf", e);
	},
	join(e) {
		return et(this).join(e);
	},
	lastIndexOf(...e) {
		return st(this, "lastIndexOf", e);
	},
	map(e, t) {
		return I(this, "map", e, t, void 0, arguments);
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
		return I(this, "some", e, t, void 0, arguments);
	},
	splice(...e) {
		return ct(this, "splice", e);
	},
	toReversed() {
		return et(this).toReversed();
	},
	toSorted(e) {
		return et(this).toSorted(e);
	},
	toSpliced(...e) {
		return et(this).toSpliced(...e);
	},
	unshift(...e) {
		return ct(this, "unshift", e);
	},
	values() {
		return rt(this, "values", (e) => F(this, e));
	}
};
function rt(e, t, n) {
	let r = tt(e), i = r[t], a = i.call(r);
	if (r !== e && !/* @__PURE__ */ R(e)) {
		if (a[Symbol.toStringTag] === "Array Iterator") {
			let e = Object.create(Object.getPrototypeOf(a));
			return e.next = () => it(a.next(), n), i !== at[t] && Object.defineProperties(e, {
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
		a._next = a.next, a.next = () => it(a._next(), n);
	}
	return a;
}
function it(e, t) {
	return e.done || (e.value = t(e.value)), e;
}
var at = Array.prototype;
function I(e, t, n, r, i, a) {
	let o = tt(e), s = o !== e && !/* @__PURE__ */ R(e), c = o[t];
	if (c !== at[t]) {
		let t = c.apply(e, a);
		return s ? B(t) : t;
	}
	let l = n;
	o !== e && (s ? l = function(t, r) {
		return n.call(this, F(e, t), r, e);
	} : n.length > 2 && (l = function(t, r) {
		return n.call(this, t, r, e);
	}));
	let u = c.call(o, l, r);
	return s && i ? i(u) : u;
}
function ot(e, t, n, r) {
	let i = tt(e), a = i !== e && !/* @__PURE__ */ R(e), o = n, s = !1;
	i !== e && (a ? (s = r.length === 0, o = function(t, r, i) {
		return s && (s = !1, t = F(e, t)), n.call(this, t, F(e, r), i, e);
	}) : n.length > 3 && (o = function(t, r, i) {
		return n.call(this, t, r, i, e);
	}));
	let c = i[t](o, ...r);
	return s ? F(e, c) : c;
}
function st(e, t, n) {
	let r = /* @__PURE__ */ z(e);
	P(r, "iterate", Qe);
	let i = r[t](...n);
	return (i === -1 || i === !1) && /* @__PURE__ */ Lt(n[0]) ? (n[0] = /* @__PURE__ */ z(n[0]), r[t](...n)) : i;
}
function ct(e, t, n = []) {
	He(), Ne();
	let r = (/* @__PURE__ */ z(e))[t].apply(e, n);
	return Pe(), Ue(), r;
}
var lt = /* @__PURE__ */ t("__proto__,__v_isRef,__isVue"), ut = /* @__PURE__ */ new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(v));
function dt(e) {
	v(e) || (e = String(e));
	let t = /* @__PURE__ */ z(this);
	return P(t, "has", e), t.hasOwnProperty(e);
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
		let a = f(e);
		if (!r) {
			let e;
			if (a && (e = nt[t])) return e;
			if (t === "hasOwnProperty") return dt;
		}
		let o = Reflect.get(e, t, /* @__PURE__ */ V(e) ? e : n);
		if ((v(t) ? ut.has(t) : lt(t)) || (r || P(e, "get", t), i)) return o;
		if (/* @__PURE__ */ V(o)) {
			let e = a && ee(t) ? o : o.value;
			return r && y(e) ? /* @__PURE__ */ Pt(e) : e;
		}
		return y(o) ? r ? /* @__PURE__ */ Pt(o) : /* @__PURE__ */ Mt(o) : o;
	}
}, pt = class extends ft {
	constructor(e = !1) {
		super(!1, e);
	}
	set(e, t, n, r) {
		let i = e[t], a = f(e) && ee(t);
		if (!this._isShallow) {
			let e = /* @__PURE__ */ L(i);
			if (!/* @__PURE__ */ R(n) && !/* @__PURE__ */ L(n) && (i = /* @__PURE__ */ z(i), n = /* @__PURE__ */ z(n)), !a && /* @__PURE__ */ V(i) && !/* @__PURE__ */ V(n)) return e || (i.value = n), !0;
		}
		let o = a ? Number(t) < e.length : d(e, t), s = Reflect.set(e, t, n, /* @__PURE__ */ V(e) ? e : r);
		return e === /* @__PURE__ */ z(r) && s && (o ? O(n, i) && $e(e, "set", t, n, i) : $e(e, "add", t, n)), s;
	}
	deleteProperty(e, t) {
		let n = d(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
		return i && n && $e(e, "delete", t, void 0, r), i;
	}
	has(e, t) {
		let n = Reflect.has(e, t);
		return v(t) && ut.has(t) || P(e, "has", t), n;
	}
	ownKeys(e) {
		return P(e, "iterate", f(e) ? "length" : Xe), Reflect.ownKeys(e);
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
		let i = this.__v_raw, a = /* @__PURE__ */ z(i), o = p(a), s = e === "entries" || e === Symbol.iterator && o, l = e === "keys" && o, u = i[e](...r), d = n ? vt : t ? zt : B;
		return !t && P(a, "iterate", l ? Ze : Xe), c(Object.create(u), { next() {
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
			e || (O(n, a) && P(i, "get", n), P(i, "get", a));
			let { has: o } = yt(i), s = t ? vt : e ? zt : B;
			if (o.call(i, n)) return s(r.get(n));
			if (o.call(i, a)) return s(r.get(a));
			r !== i && r.get(n);
		},
		get size() {
			let t = this.__v_raw;
			return !e && P(/* @__PURE__ */ z(t), "iterate", Xe), t.size;
		},
		has(t) {
			let n = this.__v_raw, r = /* @__PURE__ */ z(n), i = /* @__PURE__ */ z(t);
			return e || (O(t, i) && P(r, "has", t), P(r, "has", i)), t === i ? n.has(t) : n.has(t) || n.has(i);
		},
		forEach(n, r) {
			let i = this, a = i.__v_raw, o = /* @__PURE__ */ z(a), s = t ? vt : e ? zt : B;
			return !e && P(o, "iterate", Xe), a.forEach((e, t) => n.call(r, s(e), s(t), i));
		}
	};
	return c(n, e ? {
		add: xt("add"),
		set: xt("set"),
		delete: xt("delete"),
		clear: xt("clear")
	} : {
		add(e) {
			let n = /* @__PURE__ */ z(this), r = yt(n), i = /* @__PURE__ */ z(e), a = !t && !/* @__PURE__ */ R(e) && !/* @__PURE__ */ L(e) ? i : e;
			return r.has.call(n, a) || O(e, a) && r.has.call(n, e) || O(i, a) && r.has.call(n, i) || (n.add(a), $e(n, "add", a, a)), this;
		},
		set(e, n) {
			t || /* @__PURE__ */ R(n) || /* @__PURE__ */ L(n) || (n = /* @__PURE__ */ z(n));
			let r = /* @__PURE__ */ z(this), { has: i, get: a } = yt(r), o = i.call(r, e);
			o ||= (e = /* @__PURE__ */ z(e), i.call(r, e));
			let s = a.call(r, e);
			return r.set(e, n), o ? O(n, s) && $e(r, "set", e, n, s) : $e(r, "add", e, n), this;
		},
		delete(e) {
			let t = /* @__PURE__ */ z(this), { has: n, get: r } = yt(t), i = n.call(t, e);
			i ||= (e = /* @__PURE__ */ z(e), n.call(t, e));
			let a = r ? r.call(t, e) : void 0, o = t.delete(e);
			return i && $e(t, "delete", e, void 0, a), o;
		},
		clear() {
			let e = /* @__PURE__ */ z(this), t = e.size !== 0, n = e.clear();
			return t && $e(e, "clear", void 0, void 0, void 0), n;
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
	return (r, i, a) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? r : Reflect.get(d(n, i) && i in r ? n : r, i, a);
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
	return /* @__PURE__ */ L(e) ? e : Ft(e, !1, ht, wt, Dt);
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
	if (!y(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
	let a = i.get(e);
	if (a) return a;
	let o = jt(C(e));
	if (o === 0) return e;
	let s = new Proxy(e, o === 2 ? r : n);
	return i.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function It(e) {
	return /* @__PURE__ */ L(e) ? /* @__PURE__ */ It(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function L(e) {
	return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function R(e) {
	return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Lt(e) {
	return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function z(e) {
	let t = e && e.__v_raw;
	return t ? /* @__PURE__ */ z(t) : e;
}
function Rt(e) {
	return !d(e, "__v_skip") && Object.isExtensible(e) && ce(e, "__v_skip", !0), e;
}
var B = (e) => y(e) ? /* @__PURE__ */ Mt(e) : e, zt = (e) => y(e) ? /* @__PURE__ */ Pt(e) : e;
// @__NO_SIDE_EFFECTS__
function V(e) {
	return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function H(e) {
	return Vt(e, !1);
}
// @__NO_SIDE_EFFECTS__
function Bt(e) {
	return Vt(e, !0);
}
function Vt(e, t) {
	return /* @__PURE__ */ V(e) ? e : new Ht(e, t);
}
var Ht = class {
	constructor(e, t) {
		this.dep = new qe(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? e : /* @__PURE__ */ z(e), this._value = t ? e : B(e), this.__v_isShallow = t;
	}
	get value() {
		return this.dep.track(), this._value;
	}
	set value(e) {
		let t = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ R(e) || /* @__PURE__ */ L(e);
		e = n ? e : /* @__PURE__ */ z(e), O(e, t) && (this._rawValue = e, this._value = n ? e : B(e), this.dep.trigger());
	}
};
function Ut(e) {
	return /* @__PURE__ */ V(e) ? e.value : e;
}
var Wt = {
	get: (e, t, n) => t === "__v_raw" ? e : Ut(Reflect.get(e, t, n)),
	set: (e, t, n, r) => {
		let i = e[t];
		return /* @__PURE__ */ V(i) && !/* @__PURE__ */ V(n) ? (i.value = n, !0) : Reflect.set(e, t, n, r);
	}
};
function Gt(e) {
	return /* @__PURE__ */ It(e) ? e : new Proxy(e, Wt);
}
var Kt = class {
	constructor(e, t, n) {
		this.fn = e, this.setter = t, this._value = void 0, this.dep = new qe(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Ge - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = n;
	}
	notify() {
		if (this.flags |= 16, !(this.flags & 8) && M !== this) return Me(this, !0), !0;
	}
	get value() {
		let e = this.dep.track();
		return Re(this), e && (e.version = this.dep.version), this._value;
	}
	set value(e) {
		this.setter && this.setter(e);
	}
};
// @__NO_SIDE_EFFECTS__
function qt(e, t, n = !1) {
	let r, i;
	return g(e) ? r = e : (r = e.get, i = e.set), new Kt(r, i, n);
}
var Jt = {}, Yt = /* @__PURE__ */ new WeakMap(), Xt = void 0;
function Zt(e, t = !1, n = Xt) {
	if (n) {
		let t = Yt.get(n);
		t || Yt.set(n, t = []), t.push(e);
	}
}
function Qt(e, t, r = n) {
	let { immediate: a, deep: o, once: s, scheduler: c, augmentJob: u, call: d } = r, p = (e) => o ? e : /* @__PURE__ */ R(e) || o === !1 || o === 0 ? $t(e, 1) : $t(e), m, h, _, v, y = !1, b = !1;
	if (/* @__PURE__ */ V(e) ? (h = () => e.value, y = /* @__PURE__ */ R(e)) : /* @__PURE__ */ It(e) ? (h = () => p(e), y = !0) : f(e) ? (b = !0, y = e.some((e) => /* @__PURE__ */ It(e) || /* @__PURE__ */ R(e)), h = () => e.map((e) => {
		if (/* @__PURE__ */ V(e)) return e.value;
		if (/* @__PURE__ */ It(e)) return p(e);
		if (g(e)) return d ? d(e, 2) : e();
	})) : h = g(e) ? t ? d ? () => d(e, 2) : e : () => {
		if (_) {
			He();
			try {
				_();
			} finally {
				Ue();
			}
		}
		let t = Xt;
		Xt = m;
		try {
			return d ? d(e, 3, [v]) : e(v);
		} finally {
			Xt = t;
		}
	} : i, t && o) {
		let e = h, t = o === !0 ? 1e400 : o;
		h = () => $t(e(), t);
	}
	let x = Ee(), S = () => {
		m.stop(), x && x.active && l(x.effects, m);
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
	let C = b ? Array(e.length).fill(Jt) : Jt, w = (e) => {
		if (m.flags & 1 && (m.dirty || e)) {
			if (t) {
				let n = m.run();
				if (e || o || y || (b ? n.some((e, t) => O(e, C[t])) : O(n, C))) {
					let e = Xt;
					He();
					try {
						_ && _(), Xt = m;
						let e = [
							n,
							C === Jt ? void 0 : b && C[0] === Jt ? [] : C,
							v
						];
						C = n, d ? d(t, 3, e) : t(...e);
					} finally {
						Xt = e, Ue();
					}
				}
			} else m.run();
		}
	};
	return u && u(w), m = new Oe(h), m.scheduler = c ? () => c(w, !1) : w, v = (e) => Zt(e, !1, m), _ = m.onStop = () => {
		let e = Yt.get(m);
		if (e) {
			if (d) d(e, 4);
			else for (let t of e) t();
			Yt.delete(m);
		}
	}, t ? a ? w(!0) : C = m.run() : c ? c(w.bind(null, !0), !0) : m.run(), S.pause = m.pause.bind(m), S.resume = m.resume.bind(m), S.stop = S, S;
}
function $t(e, t = 1e400, n) {
	if (t <= 0 || !y(e) || e.__v_skip || (n ||= /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t)) return e;
	if (n.set(e, t), t--, /* @__PURE__ */ V(e)) $t(e.value, t, n);
	else if (f(e)) for (let r = 0; r < e.length; r++) $t(e[r], t, n);
	else if (m(e) || p(e)) e.forEach((e) => {
		$t(e, t, n);
	});
	else if (w(e)) {
		for (let r in e) $t(e[r], t, n);
		for (let r of Object.getOwnPropertySymbols(e)) Object.prototype.propertyIsEnumerable.call(e, r) && $t(e[r], t, n);
	}
	return e;
}
// node_modules/@vue/runtime-core/dist/runtime-core.esm-bundler.js
function en(e, t, n, r) {
	try {
		return r ? e(...r) : e();
	} catch (e) {
		nn(e, t, n);
	}
}
function tn(e, t, n, r) {
	if (g(e)) {
		let i = en(e, t, n, r);
		return i && b(i) && i.catch((e) => {
			nn(e, t, n, void 0, !0);
		}), i;
	}
	if (f(e)) {
		let i = [];
		for (let a = 0; a < e.length; a++) i.push(tn(e[a], t, n, r));
		return i;
	}
}
function nn(e, t, r, i = !0, a = !1) {
	let o = t ? t.vnode : null, { errorHandler: s, throwUnhandledErrorInProduction: c } = t && t.appContext.config || n;
	if (t) {
		let n = t.parent, i = t.proxy, o = `https://vuejs.org/error-reference/#runtime-${r}`;
		for (; n;) {
			let t = n.ec;
			if (t && !n.isUnmounted && (!a || n.scope.active)) {
				for (let n = 0; n < t.length; n++) if (t[n](e, i, o) === !1) return;
			}
			n = n.parent;
		}
		if (s) {
			He(), en(s, null, 10, [
				e,
				i,
				o
			]), Ue();
			return;
		}
	}
	rn(e, r, o, i, c);
}
function rn(e, t, n, r = !0, i = !1) {
	if (i) throw e;
	console.error(e);
}
var U = [], W = -1, G = [], an = null, on = 0, sn = /* @__PURE__ */ Promise.resolve(), cn = null;
function ln(e) {
	let t = cn || sn;
	return e ? t.then(this ? e.bind(this) : e) : t;
}
function un(e) {
	let t = W + 1, n = U.length;
	for (; t < n;) {
		let r = t + n >>> 1, i = U[r], a = vn(i);
		a < e || a === e && i.flags & 2 ? t = r + 1 : n = r;
	}
	return t;
}
function dn(e) {
	if (!(e.flags & 1)) {
		let t = vn(e), n = U[U.length - 1];
		!n || !(e.flags & 2) && t >= vn(n) ? U.push(e) : U.splice(un(t), 0, e), e.flags |= 1, fn();
	}
}
function fn() {
	cn ||= sn.then(yn);
}
function pn(e) {
	if (!f(e)) an && e.id === -1 ? an.splice(on + 1, 0, e) : e.flags & 1 || (G.push(e), e.flags |= 1);
	else for (let t = 0; t < e.length; t++) G.push(e[t]);
	fn();
}
function mn(e, t, n, r = W + 1) {
	for (; r < U.length; r++) {
		let n = U[r];
		if (n && n.flags & 2) {
			if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t)) continue;
			U.splice(r, 1), r = e ? r - 1 : W, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
		}
	}
}
function hn(e, t, n = 0) {
	if (G.length) {
		let e = G, r = 0;
		if (t) {
			e = [];
			for (let i = 0; i < G.length; i++) {
				let a = G[i];
				(a.i === void 0 ? t.has(a) : !a.i || a.i.uid < n) ? G[r++] = a : e.push(a);
			}
		}
		let i = [...new Set(e)].sort((e, t) => vn(e) - vn(t));
		if (G.length = r, an) {
			for (let e = 0; e < i.length; e++) an.push(i[e]);
			return;
		}
		for (an = i, on = 0; on < an.length; on++) {
			let e = an[on];
			e.flags & 4 && (e.flags &= -2), e.flags & 8 || e(), e.flags &= -2;
		}
		an = null, on = 0;
	}
}
var gn = !1;
function _n(e, t) {
	if (gn) {
		e();
		return;
	}
	let n = t === void 0 ? void 0 : new Set(G);
	e(), gn = !0;
	try {
		mn(void 0, t), hn(void 0, n, t);
	} finally {
		gn = !1;
	}
}
var vn = (e) => e.id == null ? e.flags & 2 ? -1 : 1e400 : e.id;
function yn(e) {
	try {
		for (W = 0; W < U.length; W++) {
			let e = U[W];
			e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), en(e, e.i, e.i ? 15 : 14), e.flags & 4 || (e.flags &= -2));
		}
	} finally {
		for (; W < U.length; W++) {
			let e = U[W];
			e && (e.flags &= -2);
		}
		W = -1, U.length = 0, hn(e), cn = null, (U.length || G.length) && yn(e);
	}
}
var K = null, bn = null;
function xn(e) {
	let t = K;
	return K = e, bn = e && e.type.__scopeId || null, t;
}
function Sn(e, t = K, n) {
	if (!t || e._n) return e;
	let r = (...n) => {
		r._d && qr(-1);
		let i = xn(t), a = Ur.length, o;
		try {
			o = e(...n);
		} finally {
			for (let e = Ur.length; e > a; e--) Gr();
			xn(i), r._d && qr(1);
		}
		return o;
	};
	return r._n = !0, r._c = !0, r._d = !0, r;
}
function Cn(e, t, n, r) {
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
		let l = a[s];
		o ? l.oldValue = o[s].value : r === "mounted" && l.oldValue !== void 0 && (l = c({}, l, { oldValue: void 0 }));
		let u = l.dir[r];
		u && (He(), tn(u, n, 8, [
			e.el,
			l,
			i,
			t
		]), Ue());
	}
}
function wn(e, t, n = !1) {
	let r = di();
	if (r || Zn) {
		let i = Zn ? Zn._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
		if (i && e in i) return i[e];
		if (arguments.length > 1) return n && g(t) ? t.call(r && r.proxy) : t;
	}
}
var Tn = /* @__PURE__ */ Symbol.for("v-scx"), En = () => wn(Tn);
function Dn(e, t, n) {
	return On(e, t, n);
}
function On(e, t, r = n) {
	let { immediate: a, deep: o, flush: s, once: l } = r, u = c({}, r), d = t && a || !t && s !== "post", f;
	if (_i) {
		if (s === "sync") {
			let e = En();
			f = e.__watcherHandles ||= [];
		} else if (!d) {
			let e = () => {};
			return e.stop = i, e.resume = i, e.pause = i, e;
		}
	}
	let p = ui;
	u.call = (e, t, n) => tn(e, p, t, n);
	let m = !1;
	s === "post" ? u.scheduler = (e) => {
		e.i = p, q(e, p && p.suspense);
	} : s !== "sync" && (m = !0, u.scheduler = (e, t) => {
		t ? e() : dn(e);
	}), u.augmentJob = (e) => {
		t && (e.flags |= 4), m && (e.flags |= 2, p && (e.id = p.uid, e.i = p));
	};
	let h = Qt(e, t, u);
	return _i && (f ? f.push(h) : d && h()), h;
}
var kn = /* @__PURE__ */ Symbol("_vte"), An = (e) => e.__isTeleport, jn = /* @__PURE__ */ Symbol("_leaveCb");
function Mn(e) {
	let t = e[0];
	if (e.length > 1) {
		for (let n of e) if (n.type !== Vr) {
			t = n;
			break;
		}
	}
	return t;
}
function Nn(e) {
	if (!Hn(e)) return An(e.type) && e.children ? Mn(e.children) : e;
	if (e.component) return e.component.subTree;
	let { shapeFlag: t, children: n } = e;
	if (n) {
		if (t & 16) return n[0];
		if (t & 32 && g(n.default)) return n.default();
	}
}
function Pn(e, t) {
	if (e.shapeFlag & 6 && e.component) {
		e.transition = t;
		let n = e.component.subTree;
		Pn(An(n.type) && Nn(n) || n, t);
	} else if (e.shapeFlag & 128) {
		let n = e.suspense;
		if (n) {
			let e = n.isHydrating ? n.pendingBranch : n.activeBranch;
			e && Pn(e, t.clone(e));
		} else e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
	} else if (e.transition = t, e.type === J && f(e.children)) {
		let n = rr(e.children, !1);
		n && Pn(n, t);
	}
}
function Fn(e) {
	if (e.component) return Fn(e.component.subTree);
	if (e.type === J) {
		let t = f(e.children) && rr(e.children, !1);
		return t ? Fn(t) : void 0;
	}
	if (e.type !== Vr) return e;
}
function In(e) {
	e.ids = [
		e.ids[0] + e.ids[2]++ + "-",
		0,
		0
	];
}
function Ln(e, t) {
	let n;
	return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
var Rn = /* @__PURE__ */ new WeakMap();
function zn(e, t, r, i, o = !1) {
	if (f(e)) {
		e.forEach((e, n) => zn(e, t && (f(t) ? t[n] : t), r, i, o));
		return;
	}
	if (Vn(i) && !o) {
		i.shapeFlag & 512 && i.type.__asyncResolved && i.component.subTree.component && zn(e, t, r, i.component.subTree);
		return;
	}
	let s = i.shapeFlag & 4 ? Ti(i.component) : i.el, c = o ? null : s, { i: u, r: p } = e, m = t && t.r, h = u.refs === n ? u.refs = {} : u.refs, v = u.setupState, y = /* @__PURE__ */ z(v), b = v === n ? a : (e) => !Ln(h, e) && d(y, e), x = (e, t) => !(t && Ln(h, t));
	if (m != null && m !== p) {
		if (Bn(t), _(m)) h[m] = null, b(m) && (v[m] = null);
		else if (/* @__PURE__ */ V(m)) {
			let e = t;
			x(m, e.k) && (m.value = null), e.k && (h[e.k] = null);
		}
	}
	if (g(p)) en(p, u, 12, [c, h]);
	else {
		let t = _(p), n = /* @__PURE__ */ V(p);
		if (t || n) {
			let i = () => {
				if (e.f) {
					let n = t ? b(p) ? v[p] : h[p] : x(p) || !e.k ? p.value : h[e.k];
					if (o) f(n) && l(n, s);
					else if (f(n)) n.includes(s) || n.push(s);
					else if (t) h[p] = [s], b(p) && (v[p] = h[p]);
					else {
						let t = [s];
						x(p, e.k) && (p.value = t), e.k && (h[e.k] = t);
					}
				} else t ? (h[p] = c, b(p) && (v[p] = c)) : n && (x(p, e.k) && (p.value = c), e.k && (h[e.k] = c));
			};
			if (c) {
				let t = () => {
					i(), Rn.delete(e);
				};
				t.id = -1, Rn.set(e, t), q(t, r);
			} else Bn(e), i();
		}
	}
}
function Bn(e) {
	let t = Rn.get(e);
	t && (t.flags |= 8, Rn.delete(e));
}
de().requestIdleCallback, de().cancelIdleCallback;
var Vn = (e) => !!e.type.__asyncLoader, Hn = (e) => e.type.__isKeepAlive, Un = /* @__PURE__ */ Symbol.for("v-ndc"), Wn = (e) => e ? gi(e) ? Ti(e) : Wn(e.parent) : null, Gn = /* @__PURE__ */ c(/* @__PURE__ */ Object.create(null), {
	$: (e) => e,
	$el: (e) => e.vnode.el,
	$data: (e) => e.data,
	$props: (e) => e.props,
	$attrs: (e) => e.attrs,
	$slots: (e) => e.slots,
	$refs: (e) => e.refs,
	$parent: (e) => Wn(e.parent),
	$root: (e) => Wn(e.root),
	$host: (e) => e.ce,
	$emit: (e) => e.emit,
	$options: (e) => e.type,
	$forceUpdate: (e) => e.f ||= () => {
		dn(e.update);
	},
	$nextTick: (e) => e.n ||= ln.bind(e.proxy),
	$watch: (e) => i
}), Kn = (e, t) => e !== n && !e.__isScriptSetup && d(e, t), qn = {
	get({ _: e }, t) {
		if (t === "__v_skip") return !0;
		let { ctx: r, setupState: i, data: a, props: o, accessCache: s, type: c, appContext: l } = e;
		if (t[0] !== "$") {
			let e = s[t];
			if (e !== void 0) switch (e) {
				case 1: return i[t];
				case 2: return a[t];
				case 4: return r[t];
				case 3: return o[t];
			}
			else if (Kn(i, t)) return s[t] = 1, i[t];
			else if (d(o, t)) return s[t] = 3, o[t];
			else if (r !== n && d(r, t)) return s[t] = 4, r[t];
			else s[t] = 0;
		}
		let u = Gn[t], f, p;
		if (u) return t === "$attrs" && P(e.attrs, "get", ""), u(e);
		if ((f = c.__cssModules) && (f = f[t])) return f;
		if (r !== n && d(r, t)) return s[t] = 4, r[t];
		if (p = l.config.globalProperties, d(p, t)) return p[t];
	},
	set({ _: e }, t, n) {
		let { data: r, setupState: i, ctx: a } = e;
		return Kn(i, t) ? (i[t] = n, !0) : d(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (a[t] = n, !0);
	},
	has({ _: { data: e, setupState: t, accessCache: n, ctx: r, appContext: i, props: a, type: o } }, s) {
		let c;
		return !!(n[s] || Kn(t, s) || d(a, s) || d(r, s) || d(Gn, s) || d(i.config.globalProperties, s) || (c = o.__cssModules) && c[s]);
	},
	defineProperty(e, t, n) {
		return n.get == null ? d(n, "value") && this.set(e, t, n.value, null) : e._.accessCache[t] = 0, Reflect.defineProperty(e, t, n);
	}
};
function Jn() {
	return {
		app: null,
		config: {
			isNativeTag: a,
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
var Yn = 0;
function Xn(e, t) {
	return function(n, r = null) {
		g(n) || (n = c({}, n)), r != null && !y(r) && (r = null);
		let i = Jn(), a = /* @__PURE__ */ new WeakSet(), o = [], s = !1, l = i.app = {
			_uid: Yn++,
			_component: n,
			_props: r,
			_container: null,
			_context: i,
			_instance: null,
			version: Oi,
			get config() {
				return i.config;
			},
			set config(e) {},
			use(e, ...t) {
				return a.has(e) || (e && g(e.install) ? (a.add(e), e.install(l, ...t)) : g(e) && (a.add(e), e(l, ...t))), l;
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
			mount(a, o, c) {
				if (!s) {
					let u = l._ceVNode || Y(n, r);
					return u.appContext = i, c === !0 ? c = "svg" : c === !1 && (c = void 0), o && t ? t(u, a) : e(u, a, c), s = !0, l._container = a, a.__vue_app__ = l, Ti(u.component);
				}
			},
			onUnmount(e) {
				o.push(e);
			},
			unmount() {
				s && (tn(o, l._instance, 16), e(null, l._container), delete l._container.__vue_app__);
			},
			provide(e, t) {
				return i.provides[e] = t, l;
			},
			runWithContext(e) {
				let t = Zn;
				Zn = l;
				try {
					return e();
				} finally {
					Zn = t;
				}
			}
		};
		return l;
	};
}
var Zn = null, Qn = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${E(t)}Modifiers`] || e[`${D(t)}Modifiers`];
function $n(e, t, ...r) {
	if (e.isUnmounted) return;
	let i = e.vnode.props || n, a = r, o = t.startsWith("update:"), s = o && Qn(i, t.slice(7));
	s && (s.trim && (a = r.map((e) => _(e) ? e.trim() : e)), s.number && (a = a.map(le)));
	let c, l = i[c = oe(t)] || i[c = oe(E(t))];
	!l && o && (l = i[c = oe(D(t))]), l && tn(l, e, 6, a);
	let u = i[c + "Once"];
	if (u) {
		if (!e.emitted) e.emitted = {};
		else if (e.emitted[c]) return;
		e.emitted[c] = !0, tn(u, e, 6, a);
	}
}
function er(e, t, n = !1) {
	let r = t.emitsCache, i = r.get(e);
	if (i !== void 0) return i;
	let a = e.emits, o = {};
	return a ? (f(a) ? a.forEach((e) => o[e] = null) : c(o, a), y(e) && r.set(e, o), o) : (y(e) && r.set(e, null), null);
}
function tr(e, t) {
	return !e || !o(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), d(e, t[0].toLowerCase() + t.slice(1)) || d(e, D(t)) || d(e, t));
}
function nr(e) {
	let { type: t, vnode: n, proxy: r, withProxy: i, propsOptions: [a], slots: o, attrs: c, emit: l, render: u, renderCache: d, props: f, data: p, setupState: m, ctx: h, inheritAttrs: g } = e, _ = xn(e), v, y;
	try {
		if (n.shapeFlag & 4) {
			let e = i || r, t = e;
			v = X(u.call(t, e, d, f, m, p, h)), y = c;
		} else {
			let e = t;
			v = X(e.length > 1 ? e(f, {
				attrs: c,
				slots: o,
				emit: l
			}) : e(f, null)), y = t.props ? c : ir(c);
		}
	} catch (t) {
		Ur.length = 0, nn(t, e, 1), v = Y(Vr);
	}
	let b = v;
	if (y && g !== !1) {
		let e = Object.keys(y), { shapeFlag: t } = b;
		e.length && t & 7 && (a && e.some(s) && (y = ar(y, a)), b = ti(b, y, !1, !0));
	}
	return n.dirs && (b = ti(b, null, !1, !0), b.dirs = b.dirs ? b.dirs.concat(n.dirs) : n.dirs), n.transition && Pn(An(b.type) && Nn(b) || b, n.transition), v = b, xn(_), v;
}
function rr(e, t = !0) {
	let n;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (Jr(r)) {
			if (r.type !== Vr || r.children === "v-if") {
				if (n) return;
				n = r;
			}
		} else return;
	}
	return n;
}
var ir = (e) => {
	let t;
	for (let n in e) (n === "class" || n === "style" || o(n)) && ((t ||= {})[n] = e[n]);
	return t;
}, ar = (e, t) => {
	let n = {};
	for (let r in e) s(r) && r.slice(9) in t || (n[r] = e[r]);
	return n;
};
function or(e, t, n) {
	let { props: r, children: i, component: a } = e, { props: o, children: s, patchFlag: c } = t, l = a.emitsOptions;
	if (t.dirs || t.transition) return !0;
	if (n && c >= 0) {
		if (c & 1024) return !0;
		if (c & 16) return r ? sr(r, o, l) : !!o;
		if (c & 8) {
			let e = t.dynamicProps;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				if (cr(o, r, n) && !tr(l, n)) return !0;
			}
		}
	} else return (i || s) && (!s || !s.$stable) ? !0 : r === o ? !1 : r ? !o || sr(r, o, l) : !!o;
	return !1;
}
function sr(e, t, n) {
	let r = Object.keys(t);
	if (r.length !== Object.keys(e).length) return !0;
	for (let i = 0; i < r.length; i++) {
		let a = r[i];
		if (!d(e, a) || cr(t, e, a) && !tr(n, a)) return !0;
	}
	return !1;
}
function cr(e, t, n) {
	let r = e[n], i = t[n];
	return n === "style" && y(r) && y(i) ? !Ce(r, i) : r !== i;
}
function lr({ vnode: e, parent: t, suspense: n }, r) {
	for (; t;) {
		let n = t.subTree;
		if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = r, e = n), n === e) (e = t.vnode).el = r, t = t.parent;
		else break;
	}
	n && n.activeBranch === e && (n.vnode.el = r);
}
var ur = {}, dr = () => Object.create(ur), fr = (e) => Object.getPrototypeOf(e) === ur;
function pr(e, t, n, r = !1) {
	let i = {}, a = dr();
	e.propsDefaults = /* @__PURE__ */ Object.create(null), hr(e, t, i, a);
	for (let t in e.propsOptions[0]) t in i || (i[t] = void 0);
	e.props = n ? r ? i : /* @__PURE__ */ Nt(i) : e.type.props ? i : a, e.attrs = a;
}
function mr(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ z(i), [c] = e.propsOptions, l = !1;
	if ((r || o > 0) && !(o & 16)) {
		if (o & 8) {
			let n = e.vnode.dynamicProps;
			for (let r = 0; r < n.length; r++) {
				let o = n[r];
				if (tr(e.emitsOptions, o)) continue;
				let u = t[o];
				if (c) {
					if (d(a, o)) u !== a[o] && (a[o] = u, l = !0);
					else {
						let t = E(o);
						i[t] = gr(c, s, t, u, e, !1);
					}
				} else u !== a[o] && (a[o] = u, l = !0);
			}
		}
	} else {
		hr(e, t, i, a) && (l = !0);
		let r;
		for (let a in s) t && (d(t, a) || (r = D(a)) !== a && d(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = gr(c, s, a, void 0, e, !0)) : delete i[a]);
		if (a !== s) for (let e in a) t && d(t, e) || (delete a[e], l = !0);
	}
	l && $e(e.attrs, "set", "");
}
function hr(e, t, r, i) {
	let [a, o] = e.propsOptions, s = !1, c;
	if (t) for (let n in t) {
		if (te(n)) continue;
		let l = t[n], u;
		a && d(a, u = E(n)) ? !o || !o.includes(u) ? r[u] = l : (c ||= {})[u] = l : tr(e.emitsOptions, n) || n in i && l === i[n] || (i[n] = l, s = !0);
	}
	if (o) {
		let t = /* @__PURE__ */ z(r), i = c || n;
		for (let n = 0; n < o.length; n++) {
			let s = o[n];
			r[s] = gr(a, t, s, i[s], e, !d(i, s));
		}
	}
	return s;
}
function gr(e, t, n, r, i, a) {
	let o = e[n];
	if (o != null) {
		let e = d(o, "default");
		if (e && r === void 0) {
			let e = o.default;
			if (o.type !== Function && !o.skipFactory && g(e)) {
				let { propsDefaults: a } = i;
				if (n in a) r = a[n];
				else {
					let o = mi(i);
					r = a[n] = e.call(null, t), o();
				}
			} else r = e;
			i.ce && i.ce._setProp(n, r);
		}
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === D(n)) && (r = !0));
	}
	return r;
}
function _r(e, t, i = !1) {
	let a = t.propsCache, o = a.get(e);
	if (o) return o;
	let s = e.props, l = {}, u = [];
	if (!s) return y(e) && a.set(e, r), r;
	if (f(s)) for (let e = 0; e < s.length; e++) {
		let t = E(s[e]);
		vr(t) && (l[t] = n);
	}
	else if (s) for (let e in s) {
		let t = E(e);
		if (vr(t)) {
			let n = s[e], r = l[t] = f(n) || g(n) ? { type: n } : c({}, n), i = r.type, a = !1, o = !0;
			if (f(i)) for (let e = 0; e < i.length; ++e) {
				let t = i[e], n = g(t) && t.name;
				if (n === "Boolean") {
					a = !0;
					break;
				}
				n === "String" && (o = !1);
			}
			else a = g(i) && i.name === "Boolean";
			r[0] = a, r[1] = o, (a || d(r, "default")) && u.push(t);
		}
	}
	let p = [l, u];
	return y(e) && a.set(e, p), p;
}
function vr(e) {
	return e[0] !== "$" && !te(e);
}
var yr = (e) => e === "_" || e === "_ctx" || e === "$stable", br = (e) => f(e) ? e.map(X) : [X(e)], xr = (e, t, n) => {
	if (t._n) return t;
	let r = Sn((...e) => br(t(...e)), n);
	return r._c = !1, r;
}, Sr = (e, t, n) => {
	let r = e._ctx;
	for (let n in e) {
		if (yr(n)) continue;
		let i = e[n];
		if (g(i)) t[n] = xr(n, i, r);
		else if (i != null) {
			let e = br(i);
			t[n] = () => e;
		}
	}
}, Cr = (e, t) => {
	let n = br(t);
	e.slots.default = () => n;
}, wr = (e, t, n) => {
	for (let r in t) (n || !yr(r)) && (e[r] = t[r]);
}, Tr = (e, t, n) => {
	let r = e.slots = dr();
	if (e.vnode.shapeFlag & 32) {
		let e = t._;
		e ? (wr(r, t, n), n && ce(r, "_", e, !0)) : Sr(t, r);
	} else t && Cr(e, t);
}, Er = (e, t, r) => {
	let { vnode: i, slots: a } = e, o = !0, s = n;
	if (i.shapeFlag & 32) {
		let e = t._;
		e ? r && e === 1 ? o = !1 : wr(a, t, r) : (o = !t.$stable, Sr(t, a)), s = t;
	} else t && (Cr(e, t), s = { default: 1 });
	if (o) for (let e in a) !yr(e) && s[e] == null && delete a[e];
}, q = zr;
function Dr(e) {
	return Or(e);
}
function Or(e, t) {
	let a = de();
	a.__VUE__ = !0;
	let { insert: o, remove: s, patchProp: c, createElement: l, createText: u, createComment: d, setText: f, setElementText: p, parentNode: m, nextSibling: h, setScopeId: g = i, insertStaticContent: _ } = e, v = (e, t, n, i = null, a = null, o = null, s = void 0, c = null, l = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !Yr(e, t) && (i = ve(e), k(e, a, o, !0), e = null), t.patchFlag === -2 && (l = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === r && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
		let { type: u, ref: d, shapeFlag: f } = t;
		switch (u) {
			case Br:
				y(e, t, n, i);
				break;
			case Vr:
				b(e, t, n, i);
				break;
			case Hr:
				e ?? x(t, n, i, s);
				break;
			case J:
				D(e, t, n, i, a, o, s, c, l);
				break;
			default: f & 1 ? w(e, t, n, i, a, o, s, c, l) : f & 6 ? ae(e, t, n, i, a, o, s, c, l) : (f & 64 || f & 128) && u.process(e, t, n, i, a, o, s, c, l, be);
		}
		d != null && a ? zn(d, e && e.ref, o, t || e, !t) : d == null && e && e.ref != null && zn(e.ref, null, o, e, !0);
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
				n && n._beginPatch(), re(e, t, i, a, o, s, c);
			} finally {
				n && n._endPatch();
			}
		}
	}, ee = (e, t, n, r, i, a, s, u) => {
		let d, f, { props: m, shapeFlag: h, transition: g, dirs: _ } = e;
		if (d = e.el = l(e.type, a, m && m.is, m), h & 8 ? p(d, e.children) : h & 16 && T(e.children, d, null, r, i, kr(e, a), s, u), _ && Cn(e, null, r, "created"), ne(d, e, e.scopeId, s, r), m) {
			for (let e in m) e !== "value" && !te(e) && c(d, e, null, m[e], a, r);
			"value" in m && c(d, "value", null, m.value, a), (f = m.onVnodeBeforeMount) && Z(f, r, e);
		}
		_ && Cn(e, null, r, "beforeMount");
		let v = jr(i, g);
		v ? g.beforeEnter(d) : g && !g.persisted && (d[Rr] = !0), o(d, t, n), ((f = m && m.onVnodeMounted) || v || _) && q(() => {
			try {
				f && Z(f, r, e), v && g.enter(d), _ && Cn(e, null, r, "mounted");
			} finally {}
		}, i);
	}, ne = (e, t, n, r, i) => {
		if (n && g(e, n), r) for (let t = 0; t < r.length; t++) g(e, r[t]);
		if (i) {
			let n = i.subTree;
			if (t === n || Lr(n.type) && (n.ssContent === t || n.ssFallback === t)) {
				let t = i.vnode;
				ne(e, t, t.scopeId, t.slotScopeIds, i.parent);
			}
		}
	}, T = (e, t, n, r, i, a, o, s, c = 0) => {
		for (let l = c; l < e.length; l++) {
			let c = e[l] = s ? ri(e[l]) : X(e[l]);
			v(null, c, t, n, r, i, a, o, s);
		}
	}, re = (e, t, r, i, a, o, s) => {
		let l = t.el = e.el, { patchFlag: u, dynamicChildren: d, dirs: f } = t;
		u |= e.patchFlag & 16;
		let m = e.props || n, h = t.props || n, g;
		if (r && Ar(r, !1), (g = h.onVnodeBeforeUpdate) && Z(g, r, t, e), f && Cn(t, e, r, "beforeUpdate"), r && Ar(r, !0), d && (!e.dynamicChildren || e.dynamicChildren.length !== d.length) && (u = 0, s = !1, d = null), (m.innerHTML && h.innerHTML == null || m.textContent && h.textContent == null) && p(l, ""), d ? E(e.dynamicChildren, d, l, r, i, kr(t, a), o) : s || ue(e, t, l, null, r, i, kr(t, a), o, !1), u > 0) {
			if (u & 16) ie(l, m, h, r, a);
			else if (u & 2 && m.class !== h.class && c(l, "class", null, h.class, a), u & 4 && c(l, "style", m.style, h.style, a), u & 8) {
				let e = t.dynamicProps;
				for (let t = 0; t < e.length; t++) {
					let n = e[t], i = m[n], o = h[n];
					(o !== i || n === "value") && c(l, n, i, o, a, r);
				}
			}
			u & 1 && e.children !== t.children && p(l, t.children);
		} else !s && d == null && ie(l, m, h, r, a);
		((g = h.onVnodeUpdated) || f) && q(() => {
			g && Z(g, r, t, e), f && Cn(t, e, r, "updated");
		}, i);
	}, E = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || Ir(c), d = u && (c.type === J || !Yr(c, l) || c.shapeFlag & 198) ? m(u) : n;
			v(c, l, d, null, r, i, a, o, !0);
		}
	}, ie = (e, t, r, i, a) => {
		if (t !== r) {
			if (t !== n) for (let n in t) !te(n) && !(n in r) && c(e, n, t[n], null, a, i);
			for (let n in r) {
				if (te(n)) continue;
				let o = r[n], s = t[n];
				o !== s && n !== "value" && c(e, n, s, o, a, i);
			}
			"value" in r && c(e, "value", t.value, r.value, a);
		}
	}, D = (e, t, n, r, i, a, s, c, l) => {
		let d = t.el = e ? e.el : u(""), f = t.anchor = e ? e.anchor : u(""), { patchFlag: p, dynamicChildren: m, slotScopeIds: h } = t;
		h && (c = c ? c.concat(h) : h), e == null ? (o(d, n, r), o(f, n, r), T(t.children || [], n, f, i, a, s, c, l)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (E(e.dynamicChildren, m, n, i, a, s, c), (t.key != null || i && t === i.subTree) && Mr(e, t, !0)) : ue(e, t, n, f, i, a, s, c, l);
	}, ae = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : oe(t, n, r, i, a, o, c) : O(e, t, c);
	}, oe = (e, t, n, r, i, a, o) => {
		let s = e.component = li(e, r, i);
		if (Hn(e) && (s.ctx.renderer = be), vi(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, ce, o, a), !e.el) {
				let r = s.subTree = Y(Vr);
				b(null, r, t, n), e.placeholder = r.el;
			}
		} else ce(s, e, t, n, i, a, o);
	}, O = (e, t, n) => {
		let r = t.component = e.component;
		if (or(e, t, n)) {
			if (r.asyncDep && !r.asyncResolved) {
				t.el = e.el, t.placeholder = e.placeholder, le(r, t, n);
				return;
			}
			r.next = t, r.update();
		} else t.el = e.el, t.placeholder = e.placeholder, r.vnode = t;
	}, ce = (e, t, n, r, i, a, o) => {
		let s = () => {
			if (e.isMounted) {
				let { next: t, bu: n, u: r, parent: s, vnode: c } = e;
				{
					let n = Pr(e);
					if (n) {
						t && (t.el = c.el, le(e, t, o)), n.asyncDep.then(() => {
							let t = () => {
								e.job.flags & 8 || (i && i.pendingBranch ? q(t, i) : l());
							};
							t.flags = 48, q(t, i);
						});
						return;
					}
				}
				let u = t, d;
				Ar(e, !1), t ? (t.el = c.el, le(e, t, o)) : t = c, n && se(n), (d = t.props && t.props.onVnodeBeforeUpdate) && Z(d, s, t, c), Ar(e, !0);
				let f = nr(e), p = e.subTree;
				e.subTree = f, v(p, f, m(p.el || Ir(p)), ve(p), e, i, a), t.el = f.el, u === null && lr(e, f.el), r && q(r, i), (d = t.props && t.props.onVnodeUpdated) && q(() => Z(d, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = Vn(t);
				if (Ar(e, !1), l && se(l), !m && (o = c && c.onVnodeBeforeMount) && Z(o, d, t), Ar(e, !0), s && Se) {
					let t = () => {
						e.subTree = nr(e), Se(s, e.subTree, e, i, null);
					};
					m && p.__asyncHydrate ? p.__asyncHydrate(s, e, t) : t();
				} else {
					f.ce && f.ce._hasShadowRoot() && f.ce._injectChildStyle(p, e.parent ? e.parent.type : void 0);
					let o = e.subTree = nr(e);
					v(null, o, n, r, e, i, a), t.el = o.el;
				}
				if (u && q(u, i), !m && (o = c && c.onVnodeMounted)) {
					let e = t;
					q(() => Z(o, d, e), i);
				}
				(t.shapeFlag & 256 || d && Vn(d.vnode) && d.vnode.shapeFlag & 256) && e.a && q(e.a, i), e.isMounted = !0, t = n = r = null;
			}
		};
		e.scope.on();
		let c = e.effect = new Oe(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => dn(u), Ar(e, !0), l();
	}, le = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, mr(e, t.props, r, n), Er(e, t.children, n), He(), mn(e), Ue();
	}, ue = (e, t, n, r, i, a, o, s, c = !1) => {
		let l = e && e.children, u = e ? e.shapeFlag : 0, d = t.children, { patchFlag: f, shapeFlag: m } = t;
		if (f > 0) {
			if (f & 128) {
				pe(l, d, n, r, i, a, o, s, c);
				return;
			}
			if (f & 256) {
				fe(l, d, n, r, i, a, o, s, c);
				return;
			}
		}
		m & 8 ? (u & 16 && _e(l, i, a), d !== l && p(n, d)) : u & 16 ? m & 16 ? pe(l, d, n, r, i, a, o, s, c) : _e(l, i, a, !0) : (u & 8 && p(n, ""), m & 16 && T(d, n, r, i, a, o, s, c));
	}, fe = (e, t, n, i, a, o, s, c, l) => {
		e ||= r, t ||= r;
		let u = e.length, d = t.length, f = Math.min(u, d), p = 0;
		for (; p < f; p++) {
			let r = t[p] = l ? ri(t[p]) : X(t[p]);
			v(e[p], r, n, null, a, o, s, c, l);
		}
		u > d ? _e(e, a, o, !0, !1, f) : T(t, n, i, a, o, s, c, l, f);
	}, pe = (e, t, n, i, a, o, s, c, l) => {
		let u = 0, d = t.length, f = e.length - 1, p = d - 1;
		for (; u <= f && u <= p;) {
			let r = e[u], i = t[u] = l ? ri(t[u]) : X(t[u]);
			if (Yr(r, i)) v(r, i, n, null, a, o, s, c, l);
			else break;
			u++;
		}
		for (; u <= f && u <= p;) {
			let r = e[f], i = t[p] = l ? ri(t[p]) : X(t[p]);
			if (Yr(r, i)) v(r, i, n, null, a, o, s, c, l);
			else break;
			f--, p--;
		}
		if (u > f) {
			if (u <= p) {
				let e = p + 1, r = e < d ? t[e].el : i;
				for (; u <= p;) v(null, t[u] = l ? ri(t[u]) : X(t[u]), n, r, a, o, s, c, l), u++;
			}
		} else if (u > p) for (; u <= f;) k(e[u], a, o, !0), u++;
		else {
			let m = u, h = u, g = /* @__PURE__ */ new Map();
			for (u = h; u <= p; u++) {
				let e = t[u] = l ? ri(t[u]) : X(t[u]);
				e.key != null && g.set(e.key, u);
			}
			let _, y = 0, b = p - h + 1, x = !1, S = 0, C = Array(b);
			for (u = 0; u < b; u++) C[u] = 0;
			for (u = m; u <= f; u++) {
				let r = e[u];
				if (y >= b) {
					k(r, a, o, !0);
					continue;
				}
				let i;
				if (r.key != null) i = g.get(r.key);
				else for (_ = h; _ <= p; _++) if (C[_ - h] === 0 && Yr(r, t[_])) {
					i = _;
					break;
				}
				i === void 0 ? k(r, a, o, !0) : (C[i - h] = u + 1, i >= S ? S = i : x = !0, v(r, t[i], n, null, a, o, s, c, l), y++);
			}
			let w = x ? Nr(C) : r;
			for (_ = w.length - 1, u = b - 1; u >= 0; u--) {
				let e = h + u, r = t[e], f = t[e + 1], p = e + 1 < d ? f.el || Ir(f) : i;
				C[u] === 0 ? v(null, r, n, p, a, o, s, c, l) : x && (_ < 0 || u !== w[_] ? me(r, n, p, 2) : _--);
			}
		}
	}, me = (e, t, n, r, i = null) => {
		let { el: a, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) me(e.component.subTree, t, n, r);
		else if (d & 128) e.suspense.move(t, n, r);
		else if (d & 64) c.move(e, t, n, be);
		else if (c === J) {
			o(a, t, n);
			for (let e = 0; e < u.length; e++) me(u[e], t, n, r);
			o(e.anchor, t, n);
		} else if (c === Hr) S(e, t, n);
		else if (r !== 2 && d & 1 && l) {
			if (r === 0) l.persisted && !a[jn] ? o(a, t, n) : (l.beforeEnter(a), o(a, t, n), q(() => l.enter(a), i));
			else {
				let { leave: r, delayLeave: i, afterLeave: c } = l, u = () => {
					e.ctx.isUnmounted ? s(a) : o(a, t, n);
				}, d = () => {
					let e = a._isLeaving || !!a[jn];
					a._isLeaving && a[jn](!0), l.persisted && !e ? u() : r(a, () => {
						u(), c && c();
					});
				};
				i ? i(a, u, d) : d();
			}
		} else o(a, t, n);
	}, k = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (He(), zn(s, null, n, e, !0), Ue()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256 && t.ctx.deactivate(e)) return;
		let h = u & 1 && f, g = !Vn(e), _;
		if (g && (_ = o && o.onVnodeBeforeUnmount) && Z(_, t, e), u & 6) ge(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && Cn(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, be, r) : l && !l.hasOnce && (a !== J || d > 0 && d & 64) ? _e(l, t, n, !1, !0) : (a === J && d & 384 || !i && u & 16) && _e(c, t, n), r && he(e);
		}
		let v = m != null && p == null;
		(g && (_ = o && o.onVnodeUnmounted) || h || v) && q(() => {
			_ && Z(_, t, e), h && Cn(e, null, t, "unmounted"), v && (e.el = null);
		}, n);
	}, he = (e) => {
		let { type: t, el: n, anchor: r, transition: i } = e, a = t === J;
		if (a && !i) {
			A(n, r);
			return;
		}
		if (t === Hr) {
			C(e), i && !i.persisted && i.afterLeave && i.afterLeave();
			return;
		}
		let o = a ? Fn(e) : e, c = () => {
			a ? m(n) && A(n, r) : s(n), i && !i.persisted && i.afterLeave && i.afterLeave();
		};
		if (o && o.shapeFlag & 1 && i && !i.persisted) {
			let { leave: e, delayLeave: t } = i, n = o.el, r = () => e(n, c);
			t ? t(n, c, r) : r();
		} else c();
	}, A = (e, t) => {
		let n;
		for (; e !== t;) n = h(e), s(e), e = n;
		s(t);
	}, ge = (e, t, n) => {
		let { bum: r, scope: i, job: a, subTree: o, um: s, m: c, a: l } = e;
		Fr(c), Fr(l), r && se(r), i.stop(), a ? (a.flags |= 8, k(o, e, t, n)) : o && (o.transition = e.vnode.transition, k(o, e, t, n)), s && q(s, t);
		let u = () => {
			e.isUnmounted = !0;
		};
		u.flags = 16, q(u, t);
	}, _e = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) k(e[o], t, n, r, i);
	}, ve = (e) => {
		if (e.shapeFlag & 6) return ve(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = h(e.anchor || e.el), n = t && t[kn];
		return n ? h(n) : t;
	}, ye = (e, t, n) => {
		_n(() => {
			e == null ? t._vnode && k(t._vnode, null, null, !0) : v(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : ci());
	}, be = {
		p: v,
		um: k,
		m: me,
		r: he,
		mt: oe,
		mc: T,
		pc: ue,
		pbc: E,
		n: ve,
		o: e
	}, xe, Se;
	return t && ([xe, Se] = t(be)), {
		render: ye,
		hydrate: xe,
		createApp: Xn(ye, xe)
	};
}
function kr({ type: e, props: t }, n) {
	return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function Ar({ effect: e, job: t }, n) {
	n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function jr(e, t) {
	return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Mr(e, t, n = !1) {
	let r = e.children, i = t.children;
	if (f(r) && f(i)) for (let e = 0; e < r.length; e++) {
		let t = r[e], a = i[e];
		a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[e] = ri(i[e]), a.el = t.el), !n && a.patchFlag !== -2 && Mr(t, a)), a.type === Br && (a.patchFlag === -1 && (a = i[e] = ri(a)), a.el = t.el), a.type === Vr && !a.el && (a.el = t.el);
	}
}
function Nr(e) {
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
function Pr(e) {
	let t = e.subTree.component;
	if (t) return t.asyncDep && !t.asyncResolved ? t : Pr(t);
}
function Fr(e) {
	if (e) for (let t = 0; t < e.length; t++) e[t].flags |= 8;
}
function Ir(e) {
	if (e.placeholder) return e.placeholder;
	let t = e.component;
	if (t) return Ir(t.subTree);
	let n = e.suspense;
	return n && n.activeBranch ? Ir(n.activeBranch) : null;
}
var Lr = (e) => e.__isSuspense, Rr = /* @__PURE__ */ Symbol("_deferredEnter");
function zr(e, t) {
	t && t.pendingBranch ? f(e) ? t.effects.push(...e) : t.effects.push(e) : pn(e);
}
var J = /* @__PURE__ */ Symbol.for("v-fgt"), Br = /* @__PURE__ */ Symbol.for("v-txt"), Vr = /* @__PURE__ */ Symbol.for("v-cmt"), Hr = /* @__PURE__ */ Symbol.for("v-stc"), Ur = [], Wr = null;
function Gr() {
	Ur.pop(), Wr = Ur[Ur.length - 1] || null;
}
var Kr = 1;
function qr(e, t = !1) {
	Kr += e, e < 0 && Wr && t && (Wr.hasOnce = !0);
}
function Jr(e) {
	return e ? e.__v_isVNode === !0 : !1;
}
function Yr(e, t) {
	return e.type === t.type && e.key === t.key;
}
var Xr = ({ key: e }) => e ?? null, Zr = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : _(e) || /* @__PURE__ */ V(e) || g(e) ? {
	i: K,
	r: e,
	k: t,
	f: !!n
} : e);
function Qr(e, t = null, n = null, r = 0, i = null, a = e === J ? 0 : 1, o = !1, s = !1) {
	let c = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e,
		props: t,
		key: t && Xr(t),
		ref: t && Zr(t),
		scopeId: bn,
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
	return s ? (ii(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= _(n) ? 8 : 16), Kr > 0 && !o && Wr && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && Wr.push(c), c;
}
var Y = $r;
function $r(e, t = null, n = null, r = 0, i = null, a = !1) {
	if (e && e !== Un || (e = Vr), Jr(e)) {
		let r = ti(e, t, !0);
		return n && ii(r, n), Kr > 0 && !a && Wr && (r.shapeFlag & 6 ? Wr[Wr.indexOf(e)] = r : Wr.push(r)), r.patchFlag = -2, r;
	}
	if (Ei(e) && (e = e.__vccOpts), t) {
		t = ei(t);
		let { class: e, style: n } = t;
		e && !_(e) && (t.class = A(e)), y(n) && (/* @__PURE__ */ Lt(n) && !f(n) && (n = c({}, n)), t.style = fe(n));
	}
	let o = _(e) ? 1 : Lr(e) ? 128 : An(e) ? 64 : y(e) ? 4 : g(e) ? 2 : 0;
	return Qr(e, t, n, r, i, o, a, !0);
}
function ei(e) {
	return e ? /* @__PURE__ */ Lt(e) ? c({}, e) : fr(e) ? c({}, e[Si] || e) : e : null;
}
function ti(e, t, n = !1, r = !1) {
	let { props: i, ref: a, patchFlag: o, children: s, transition: c } = e, l = t ? ai(i || {}, t) : i, u = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e.type,
		props: l,
		key: l && Xr(l),
		ref: t && t.ref ? n && a ? f(a) ? a.concat(Zr(t)) : [a, Zr(t)] : Zr(t) : a,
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
		ssContent: e.ssContent && ti(e.ssContent),
		ssFallback: e.ssFallback && ti(e.ssFallback),
		placeholder: e.placeholder,
		el: e.el,
		anchor: e.anchor,
		ctx: e.ctx,
		ce: e.ce,
		cacheIndex: e.cacheIndex
	};
	return c && r && Pn(u, c.clone(u)), u;
}
function ni(e = " ", t = 0) {
	return Y(Br, null, e, t);
}
function X(e) {
	return e == null || typeof e == "boolean" ? Y(Vr) : f(e) ? Y(J, null, e.slice()) : Jr(e) ? ri(e) : Y(Br, null, String(e));
}
function ri(e) {
	return e.el === null && e.patchFlag !== -1 || e.memo ? e : ti(e);
}
function ii(e, t) {
	let n = 0, { shapeFlag: r } = e;
	if (t == null) t = null;
	else if (f(t)) n = 16;
	else if (typeof t == "object") {
		if (r & 65) {
			let n = t.default;
			n && (n._c && (n._d = !1), ii(e, n()), n._c && (n._d = !0));
			return;
		}
		{
			n = 32;
			let r = t._;
			!r && !fr(t) ? t._ctx = K : r === 3 && K && (K.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
		}
	} else if (g(t)) {
		if (r & 65) {
			ii(e, { default: t });
			return;
		}
		t = {
			default: t,
			_ctx: K
		}, n = 32;
	} else t = String(t), r & 64 ? (n = 16, t = [ni(t)]) : n = 8;
	e.children = t, e.shapeFlag |= n;
}
function ai(...e) {
	let t = {};
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (let e in r) if (e === "class") t.class !== r.class && (t.class = A([t.class, r.class]));
		else if (e === "style") t.style = fe([t.style, r.style]);
		else if (o(e)) {
			let n = t[e], i = r[e];
			i && n !== i && !(f(n) && n.includes(i)) ? t[e] = n ? [].concat(n, i) : i : i == null && n == null && !s(e) && (t[e] = i);
		} else e !== "" && (t[e] = r[e]);
	}
	return t;
}
function Z(e, t, n, r = null) {
	tn(e, t, 7, [n, r]);
}
var oi = /* @__PURE__ */ Jn(), si = 0;
function ci() {
	return si;
}
function li(e, t, r) {
	let i = e.type, a = (t ? t.appContext : e.appContext) || oi, o = {
		uid: si++,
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
		scope: new Te(!0),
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
		propsOptions: _r(i, a),
		emitsOptions: er(i, a),
		emit: null,
		emitted: null,
		propsDefaults: n,
		inheritAttrs: i.inheritAttrs,
		ctx: n,
		data: n,
		props: n,
		attrs: n,
		slots: n,
		refs: n,
		setupState: n,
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
	return o.ctx = { _: o }, o.root = t ? t.root : o, o.emit = $n.bind(null, o), e.ce && e.ce(o), o;
}
var ui = null, di = () => ui || K, fi, pi;
{
	let e = de(), t = (t, n) => {
		let r;
		return (r = e[t]) || (r = e[t] = []), r.push(n), (e) => {
			r.length > 1 ? r.forEach((t) => t(e)) : r[0](e);
		};
	};
	fi = t("__VUE_INSTANCE_SETTERS__", (e) => ui = e), pi = t("__VUE_SSR_SETTERS__", (e) => _i = e);
}
var mi = (e) => {
	let t = ui;
	return fi(e), e.scope.on(), () => {
		e.scope.off(), fi(t);
	};
}, hi = () => {
	ui && ui.scope.off(), fi(null);
};
function gi(e) {
	return e.vnode.shapeFlag & 4;
}
var _i = !1;
function vi(e, t = !1, n = !1) {
	t && pi(t);
	let { props: r, children: i } = e.vnode, a = gi(e);
	pr(e, r, a, t), Tr(e, i, n || t);
	let o = a ? yi(e, t) : void 0;
	return t && pi(!1), o;
}
function yi(e, t) {
	let n = e.type;
	e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, qn);
	let { setup: r } = n;
	if (r) {
		He();
		let n = e.setupContext = r.length > 1 ? wi(e) : null, i = mi(e), a = en(r, e, 0, [e.props, n]), o = b(a);
		if (Ue(), i(), (o || e.sp) && !Vn(e) && In(e), o) {
			if (a.then(hi, hi), t) return a.then((n) => {
				pi(!0);
				try {
					bi(e, n, t);
				} finally {
					pi(!1);
				}
			}).catch((t) => {
				nn(t, e, 0, void 0, !0), e.ssrRender = (e, t) => t("<!---->");
			});
			e.asyncDep = a;
		} else bi(e, a, t);
	} else xi(e, t);
}
function bi(e, t, n) {
	g(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : y(t) && (e.setupState = Gt(t)), xi(e, n);
}
function xi(e, t, n) {
	let r = e.type;
	e.render ||= r.render || i;
}
var Si = /* @__PURE__ */ Symbol(), Ci = { get(e, t) {
	return P(e, "get", ""), t === Si ? e : e[t];
} };
function wi(e) {
	return {
		attrs: new Proxy(e.attrs, Ci),
		slots: e.slots,
		emit: e.emit,
		expose: (t) => {
			e.exposed = t || {};
		}
	};
}
function Ti(e) {
	return e.exposed ? e.exposeProxy ||= new Proxy(Gt(Rt(e.exposed)), {
		get(t, n) {
			if (n in t) return t[n];
			if (n in Gn) return Gn[n](e);
		},
		has(e, t) {
			return t in e || t in Gn;
		}
	}) : e.proxy;
}
function Ei(e) {
	return g(e) && "__vccOpts" in e;
}
var Di = (e, t) => /* @__PURE__ */ qt(e, t, _i);
function Q(e, t, n) {
	try {
		qr(-1);
		let r = arguments.length;
		return r === 2 ? y(t) && !f(t) ? Jr(t) ? Y(e, null, [t]) : Y(e, t) : Y(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && Jr(n) && (n = [n]), Y(e, t, n));
	} finally {
		qr(1);
	}
}
var Oi = "3.5.46", ki = void 0, Ai = typeof window < "u" && window.trustedTypes;
if (Ai) try {
	ki = /* @__PURE__ */ Ai.createPolicy("vue", { createHTML: (e) => e });
} catch {}
var ji = ki ? (e) => ki.createHTML(e) : (e) => e, Mi = "http://www.w3.org/2000/svg", Ni = "http://www.w3.org/1998/Math/MathML", Pi = typeof document < "u" ? document : null, Fi = Pi && /* @__PURE__ */ Pi.createElement("template"), Ii = {
	insert: (e, t, n) => {
		t.insertBefore(e, n || null);
	},
	remove: (e) => {
		let t = e.parentNode;
		t && t.removeChild(e);
	},
	createElement: (e, t, n, r) => {
		let i = t === "svg" ? Pi.createElementNS(Mi, e) : t === "mathml" ? Pi.createElementNS(Ni, e) : n ? Pi.createElement(e, { is: n }) : Pi.createElement(e);
		return e === "select" && r && r.multiple != null && i.setAttribute("multiple", r.multiple), i;
	},
	createText: (e) => Pi.createTextNode(e),
	createComment: (e) => Pi.createComment(e),
	setText: (e, t) => {
		e.nodeValue = t;
	},
	setElementText: (e, t) => {
		e.textContent = t;
	},
	parentNode: (e) => e.parentNode,
	nextSibling: (e) => e.nextSibling,
	querySelector: (e) => Pi.querySelector(e),
	setScopeId(e, t) {
		e.setAttribute(t, "");
	},
	insertStaticContent(e, t, n, r, i, a) {
		let o = n ? n.previousSibling : t.lastChild;
		if (i && (i === a || i.nextSibling)) for (; t.insertBefore(i.cloneNode(!0), n), i !== a && (i = i.nextSibling););
		else {
			Fi.innerHTML = ji(r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e);
			let i = Fi.content;
			if (r === "svg" || r === "mathml") {
				let e = i.firstChild;
				for (; e.firstChild;) i.appendChild(e.firstChild);
				i.removeChild(e);
			}
			t.insertBefore(i, n);
		}
		return [o ? o.nextSibling : t.firstChild, n ? n.previousSibling : t.lastChild];
	}
}, Li = /* @__PURE__ */ Symbol("_vtc");
function Ri(e, t, n) {
	let r = e[Li];
	r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
var zi = /* @__PURE__ */ Symbol("_vod"), Bi = /* @__PURE__ */ Symbol("_vsh"), Vi = /* @__PURE__ */ Symbol(""), Hi = /(?:^|;)\s*display\s*:/;
function Ui(e, t, n) {
	let r = e.style, i = _(n), a = !1;
	if (n && !i) {
		if (t) {
			if (_(t)) for (let e of t.split(";")) {
				let t = e.slice(0, e.indexOf(":")).trim();
				n[t] ?? Gi(r, t, "");
			}
			else for (let e in t) n[e] ?? Gi(r, e, "");
		}
		for (let i in n) {
			i === "display" && (a = !0);
			let o = n[i];
			o == null ? Gi(r, i, "") : Yi(e, i, !_(t) && t ? t[i] : void 0, o) || Gi(r, i, o);
		}
	} else if (i) {
		if (t !== n) {
			let e = r[Vi];
			e && (n += ";" + e), r.cssText = n, a = Hi.test(n);
		}
	} else t && e.removeAttribute("style");
	zi in e && (i && t === n || (e[zi] = a ? r.display : ""), e[Bi] && (r.display = "none"));
}
var Wi = /\s*!important$/;
function Gi(e, t, n) {
	if (f(n)) n.forEach((n) => Gi(e, t, n));
	else if (n ??= "", t.startsWith("--")) Wi.test(n) ? e.setProperty(t, n.replace(Wi, ""), "important") : e.setProperty(t, n);
	else {
		let r = Ji(e, t);
		Wi.test(n) ? e.setProperty(D(r), n.replace(Wi, ""), "important") : e[r] = n;
	}
}
var Ki = [
	"Webkit",
	"Moz",
	"ms"
], qi = {};
function Ji(e, t) {
	let n = qi[t];
	if (n) return n;
	let r = E(t);
	if (r !== "filter" && r in e) return qi[t] = r;
	r = ae(r);
	for (let n = 0; n < Ki.length; n++) {
		let i = Ki[n] + r;
		if (i in e) return qi[t] = i;
	}
	return t;
}
function Yi(e, t, n, r) {
	return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && _(r) && n === r;
}
var Xi = "http://www.w3.org/1999/xlink";
function Zi(e, t, n, r, i, a = _e(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Xi, t.slice(6, t.length)) : e.setAttributeNS(Xi, t, n) : n == null || a && !ve(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : v(n) ? String(n) : n);
}
function Qi(e, t, n, r, i) {
	if (t === "innerHTML" || t === "textContent") {
		n != null && (e[t] = t === "innerHTML" ? ji(n) : n);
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
		r === "boolean" ? n = ve(n) : n == null && r === "string" ? (n = "", o = !0) : r === "number" && (n = 0, o = !0);
	}
	try {
		e[t] = n;
	} catch {}
	o && e.removeAttribute(i || t);
}
function $i(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function ea(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
var ta = /* @__PURE__ */ Symbol("_vei");
function na(e, t, n, r, i = null) {
	let a = e[ta] || (e[ta] = {}), o = a[t];
	if (r && o) o.value = r;
	else {
		let [n, s] = aa(t);
		r ? $i(e, n, a[t] = la(r, i), s) : o && (ea(e, n, o, s), a[t] = void 0);
	}
}
var ra = /(Once|Passive|Capture)$/, ia = /^on:?(?:Once|Passive|Capture)$/;
function aa(e) {
	let t, n;
	for (; (n = e.match(ra)) && !ia.test(e);) t ||= {}, e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
	return [e[2] === ":" ? e.slice(3) : D(e.slice(2)), t];
}
var oa = 0, sa = /* @__PURE__ */ Promise.resolve(), ca = () => oa ||= (sa.then(() => oa = 0), Date.now());
function la(e, t) {
	let n = (e) => {
		if (!e._vts) e._vts = Date.now();
		else if (e._vts <= n.attached) return;
		let r = n.value;
		if (f(r)) {
			let n = e.stopImmediatePropagation;
			e.stopImmediatePropagation = () => {
				n.call(e), e._stopped = !0;
			};
			let i = r.slice(), a = [e];
			for (let n = 0; n < i.length && !e._stopped; n++) {
				let e = i[n];
				e && tn(e, t, 5, a);
			}
		} else tn(r, t, 5, [e]);
	};
	return n.value = e, n.attached = ca(), n;
}
var ua = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, da = (e, t, n, r, i, a) => {
	let c = i === "svg";
	t === "class" ? Ri(e, r, c) : t === "style" ? Ui(e, n, r) : o(t) ? s(t) || na(e, t, n, r, a) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : fa(e, t, r, c)) ? (Qi(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || Zi(e, t, r, c, a, t !== "value")) : e._isVueCE && (pa(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !_(r))) ? Qi(e, E(t), r, a, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), Zi(e, t, r, c));
};
function fa(e, t, n, r) {
	if (r) return !!(t === "innerHTML" || t === "textContent" || t in e && ua(t) && g(n));
	if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA") return !1;
	if (t === "width" || t === "height") {
		let t = e.tagName;
		if (t === "IMG" || t === "VIDEO" || t === "CANVAS" || t === "SOURCE") return !1;
	}
	return ua(t) && _(n) ? !1 : t in e;
}
function pa(e, t) {
	let n = e._def.props;
	if (!n) return !1;
	let r = E(t);
	return Array.isArray(n) ? n.some((e) => E(e) === r) : Object.keys(n).some((e) => E(e) === r);
}
var ma = /* @__PURE__ */ c({ patchProp: da }, Ii), ha;
function ga() {
	return ha ||= Dr(ma);
}
var $ = ((...e) => {
	ga().render(...e);
}), _a = ((...e) => {
	let t = ga().createApp(...e), { mount: n } = t;
	return t.mount = (e) => {
		let r = ya(e);
		if (!r) return;
		let i = t._component;
		g(i) || i.render || i.template || (i.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
		let a = n(r, !1, va(r));
		return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), a;
	}, t;
});
function va(e) {
	if (e instanceof SVGElement) return "svg";
	if (typeof MathMLElement == "function" && e instanceof MathMLElement) return "mathml";
}
function ya(e) {
	return _(e) ? document.querySelector(e) : e;
}
// admin-src/builder/autosave.ts
function ba(e, t, n, r, i, a) {
	let o = e.elements.namedItem("version"), s = e.elements.namedItem("csrf"), c = /* @__PURE__ */ H("");
	Dn(c, (e) => {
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
function xa(e, t, n) {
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
function Sa(e, t, n) {
	let r = /* @__PURE__ */ Bt([]), i, a;
	function o(e) {
		return i !== e && (i = e, a = e, r.value = []), a ?? e;
	}
	function s(i, s) {
		let c = o(i);
		r.value.length >= t || (r.value = [...r.value, c], a = s, n(), ln(() => e.querySelector("button")?.focus()));
	}
	function c() {
		a = r.value.at(-1), r.value = r.value.slice(0, -1), n(), ln(() => (e.querySelector("button") ?? e.closest("section")?.querySelector("[data-add-row]"))?.focus());
	}
	return _a({ setup: () => () => r.value.length === 0 ? null : Q("button", {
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
var Ca = [
	["", "Show everywhere"],
	["phone", "Hide on phone"],
	["tablet", "Hide on tablet"],
	["desktop", "Hide on desktop"]
], wa = [
	["phone", "Phone"],
	["tablet", "Tablet"],
	["never", "Never"]
];
function Ta(e) {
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
			return n("Device visibility", Ca, e.hiddenOn ?? "", (t) => {
				t === "" ? delete e.hiddenOn : e.hiddenOn = t;
			});
		},
		stacking(e) {
			return n("Stack columns at", wa, e.stackAt ?? "phone", (t) => {
				e.stackAt = t;
			});
		},
		clear() {
			for (let e of t.splice(0)) $(null, e);
		}
	};
}
// admin-src/builder/structure-controls.ts
function Ea(e, t, n, r) {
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
function Da(e, t) {
	let n = [];
	return {
		mount(r, i, a) {
			let o = document.createElement("div");
			o.className = "widget-inserter";
			let s = /* @__PURE__ */ H(""), c = /* @__PURE__ */ H(!1), l = /* @__PURE__ */ H(""), u = /* @__PURE__ */ H(null), d = /* @__PURE__ */ H(a[0]?.id ?? ""), f = /* @__PURE__ */ H(!1), p = /* @__PURE__ */ H(""), m = r.length >= 50, h = Di(() => {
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
			}), g = Di(() => Array.from(h.value.values()).flat()), _ = Di(() => g.value.find(([e]) => e === l.value) ?? g.value[0]);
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
function Oa(e, t, n) {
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
var ka = {
	"image-url": "image",
	"media-file": "document",
	"audio-url": "audio",
	"video-url": "video"
}, Aa = /* @__PURE__ */ new Set([
	...Object.keys(ka),
	"url",
	"site-path",
	"osm-embed",
	"google-map-embed"
]);
function ja(e, t, n) {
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
					inputmode: Aa.has(s.type) ? "url" : void 0
				}
			}), m = i(r, s.label, p);
			c.set(o, m);
			let h = Object.hasOwn(ka, s.type) ? ka[s.type] : void 0, g = h ? e.filter((e) => e.kind === h) : [];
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
function Ma(e) {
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
function Na(e) {
	return typeof e == "object" && !!e && "rows" in e && Array.isArray(e.rows);
}
function Pa(e, t) {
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
					if (!r.ok || !Na(i.layout)) throw Error(i.error || "The layout is unavailable.");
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
var Fa = (e) => ({
	id: "layout-" + e.id,
	tabindex: -1
}), Ia = (e) => Q("span", {
	class: "layout-grip " + e,
	"aria-hidden": "true"
}, "⠿"), La = () => Q("div", { "data-canvas-controls": "" });
function Ra(e, t, n) {
	$(null, e), $(Q(J, t.map((e, t) => Q("fieldset", Fa(e), [
		Q("legend", ["Row " + (t + 1), Ia("row-grip")]),
		La(),
		...e.columns.map((e, t) => Q("fieldset", Fa(e), [
			Q("legend", "Column " + (t + 1)),
			La(),
			Q("div", { "data-column-id": e.id }, e.blocks.map((e) => Q("fieldset", Fa(e), [Q("legend", [n.widgetTitle(e), Ia("widget-grip")]), La()]))),
			La()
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
function za(e, t) {
	return typeof e == "object" && !!e && !Array.isArray(e) && Object.keys(e).every((e) => t.includes(e));
}
function Ba(t) {
	return Array.isArray(t) && t.every((t) => za(t, [
		"text",
		"format",
		"link",
		"image",
		"alt",
		"underline",
		"strike",
		"color"
	]) && [t.underline, t.strike].every((e) => e === void 0 || e === "yes" || e === "no") && (t.color === void 0 || t.color === "default" || e(t.color)) && (!t.image || t.underline !== "yes" && t.strike !== "yes" && !e(t.color)));
}
function Va(e) {
	return e === void 0 || e === "start" || e === "center" || e === "end";
}
function Ha(e) {
	return Array.isArray(e) && e.every((e) => {
		if (!za(e, [
			"type",
			"segments",
			"rows",
			"align"
		]) || !Ba(e.segments ?? []) || !Va(e.align)) return !1;
		let t = e.rows ?? [];
		return Array.isArray(t) && ((e.type ?? "paragraph") === "table" || t.length === 0) && t.every((e) => za(e, ["cells"]) && Array.isArray(e.cells ?? []) && (e.cells ?? []).every((e) => za(e, [
			"header",
			"segments",
			"align",
			"colspan",
			"rowspan",
			"paragraphs"
		]) && Va(e.align) && Ba(e.segments ?? []) && Array.isArray(e.paragraphs ?? []) && (e.paragraphs ?? []).every((e) => za(e, ["align", "segments"]) && Va(e.align) && Ba(e.segments ?? []))));
	});
}
function Ua(e, t, n, r) {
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
				if (!Ha(i)) {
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
var Wa = class {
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
function Ga(e, t, n) {
	let r = new Wa(t), i = /* @__PURE__ */ Bt(0);
	function a(t) {
		let a = r.step(t);
		a !== null && (i.value++, n(a), ln(() => {
			let n = e.querySelector(t < 0 ? "[data-undo]" : "[data-redo]"), r = e.querySelector(t < 0 ? "[data-redo]" : "[data-undo]");
			(n?.disabled ? r : n)?.focus();
		}));
	}
	return _a({ setup() {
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
function Ka(e) {
	return JSON.parse(e);
}
function qa(e, t) {
	return e instanceof Error && !(e instanceof SyntaxError) ? e.message : t;
}
(() => {
	let e = document.querySelector("#layout-editor");
	if (!e) return;
	let t = e.closest("form");
	if (!t) return;
	let n = t.elements.namedItem("csrf"), r = t.getAttribute("action") || window.location.href, i = Ka(e.dataset.layout), a = Number(e.dataset.maxEmbeddedDepth), o = JSON.stringify(i), s = Ka(e.dataset.widgets), c = Ka(e.dataset.media), l = Ka(e.dataset.presets || "[]"), u = Object.entries(s).filter(([, e]) => !e.disabled), d = e.querySelector("[data-add-row]"), f = e.querySelector("[data-rows]"), p = document.createElement("input");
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
	let _ = Ga(e.querySelector("[data-builder-history]"), o, (e) => {
		i = Ka(e), A();
	}), v = ba(t, e.querySelector("[data-autosave]"), e.querySelector("[data-layout-status]"), p, o, r), y = xa(e, t, r);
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
					i = o.layout, x(), A(), S.value = "", w.textContent = "Layout replaced. Save your draft to keep it, or enable autosave.";
				} catch (e) {
					w.textContent = qa(e, "The server could not validate the layout.");
				} finally {
					S.disabled = !1, C.disabled = (S.files?.length ?? 0) === 0;
				}
			}
		}
	});
	let ee = e.querySelector("[data-reusable-layout]"), te = e.querySelector("[data-apply-reusable]"), ne = e.querySelector("[data-reusable-status]");
	te && ee && ne && te.addEventListener("click", async () => {
		let e = JSON.stringify(i);
		te.disabled = !0, ne.textContent = "";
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
			i = c.layout, x(), A(), ne.textContent = "Layout replaced. Save the draft to keep it.";
		} catch (e) {
			ne.textContent = qa(e, "The server could not load the layout.");
		} finally {
			te.disabled = !1;
		}
	}), e.querySelector("[data-export-layout]").addEventListener("click", () => {
		let t = new Blob([JSON.stringify(i, null, 2)], { type: "application/json" }), n = URL.createObjectURL(t), r = document.createElement("a");
		r.href = n, r.download = "structura-layout.json", e.append(r), r.click(), r.remove(), setTimeout(() => URL.revokeObjectURL(n), 1e3);
	});
	function T(e, t) {
		let n = document.createElement("label");
		return n.append(e, t), n;
	}
	function re(e) {
		let t = document.createElement("select");
		for (let [n, r] of e) t.add(new Option(r, String(n)));
		return t;
	}
	let E = /* @__PURE__ */ new Set([
		"core/layout-slider",
		"core/global-block",
		"core/contact-form"
	]), ie = /* @__PURE__ */ new Set([
		"core/layout-builder",
		"core/layout-slider",
		"core/post-loop",
		"core/anything-carousel"
	]), D = document.createElement("div");
	f.before(D);
	let ae = Sa(D, a, A), oe = Ta(() => {
		x(), b();
	}), O = Da(m, (e) => {
		x(), A(e);
	});
	function se(e) {
		let t = ae.depth, n = u.filter(([e]) => !(t && E.has(e)) && !(e === "core/layout-builder" && t >= a));
		return O.mount(e.blocks, n, t === 0 ? l : []);
	}
	let ce = ja(c, x, b), le = Ma((e) => {
		x(), A(e);
	}), ue = Pa(() => JSON.stringify(i), (e) => {
		x(), A(e);
	}), de = Array.from(ee?.options ?? [], (e) => ({
		value: e.value,
		label: e.label
	}));
	function fe(e, t, n, r, o) {
		let s = /* @__PURE__ */ new Map();
		for (let [c, l] of Object.entries(n)) if (!(l.when && (t[l.when.field] ?? n[l.when.field].default) !== l.when.equals)) {
			if (l.type === "layout") {
				let n = ae.depth, s = n < a && (o === "core/layout-builder" || n === 0 && ie.has(o)) ? (e) => {
					t[c] === void 0 && (t[c] = e, x()), ae.enter(i, e);
				} : void 0;
				e.append(ue.mount(t, c, l, r, n === 0 ? de : [], s));
			} else l.type === "repeater" ? e.append(le.mount(t, c, l, r, (e, t, n) => {
				fe(e, t, l.fields, n, o);
			})) : ce.append(e, t, c, l, s, () => {
				Object.values(n).some((e) => e.when?.field === c) ? A(r) : b();
			});
		}
	}
	let pe = Oa(window.Sortable, k, A), me = Ua(() => import(
		/* @vite-ignore */
		"./tiptap-editor.js"
), c.filter((e) => e.kind === "image"), x, b);
	function k(e) {
		x(), queueMicrotask(() => A(e));
	}
	let he = Ea(m, (e) => {
		x(), A(e);
	}, (e) => {
		x(e), b();
	}, (e) => s[e]?.disabled === !0);
	function A(e) {
		he.clear(), O.clear(), ce.clear(), ue.clear(), le.clear(), oe.clear(), me.clear(), pe.clear(), b();
		let t = ae.current(i), n = t.rows.flatMap((e) => e.columns), r = (e) => Object.hasOwn(s, e.type) ? s[e.type] : null;
		Ra(f, t.rows, {
			row(e, n, r) {
				e.append(he.row(t.rows, r, g), oe.stacking(n));
			},
			column(e, t, n) {
				e.append(he.column(t, n), oe.visibility(t.columns[n]));
			},
			widgetTitle(e) {
				let t = r(e);
				return t?.version === e.version ? t.title : "Unavailable widget: " + e.type;
			},
			widget(e, t, i) {
				let a = t.blocks[i], o = r(a);
				if (e.append(oe.visibility(a)), o?.version === a.version) {
					if (Array.isArray(a.attributes) && (a.attributes = { ...a.attributes }), a.type === "core/editor") {
						let t = document.createElement("div");
						fe(t, a.attributes, o.fields, a.id, a.type), e.append(me.mount(a.attributes, t, () => A(a.id)), t);
					} else fe(e, a.attributes, o.fields, a.id, a.type);
				}
				e.append(he.widget(n, t, i));
			},
			widgetList(e, t, r) {
				e.append(se(r)), pe.widgets(t, r, n);
			}
		}), pe.rows(f, t.rows), d.disabled = t.rows.length >= 50, e && document.getElementById("layout-" + e)?.focus();
	}
	let ge = re(h.map((e, t) => [t, e.join("% / ") + "%"]));
	d.before(T("New row columns", ge)), d.addEventListener("click", () => {
		let e = h[Number(ge.value)].map((e) => ({
			id: m(),
			width: e,
			blocks: []
		})), t = {
			id: m(),
			columns: e
		};
		ae.current(i).rows.push(t), x(), A(t.id);
	}), A(), e.hidden = !1;
})();
