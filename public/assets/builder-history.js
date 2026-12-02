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
}, l = Object.prototype.hasOwnProperty, u = (e, t) => l.call(e, t), d = Array.isArray, f = (e) => x(e) === "[object Map]", p = (e) => x(e) === "[object Set]", m = (e) => x(e) === "[object Date]", h = (e) => typeof e == "function", g = (e) => typeof e == "string", _ = (e) => typeof e == "symbol", v = (e) => typeof e == "object" && !!e, y = (e) => (v(e) || h(e)) && h(e.then) && h(e.catch), b = Object.prototype.toString, x = (e) => b.call(e), S = (e) => x(e).slice(8, -1), C = (e) => x(e) === "[object Object]", w = (e) => g(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, ee = /* @__PURE__ */ e(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), te = 1e4, ne = (e) => {
	let t = /* @__PURE__ */ Object.create(null), n = 0;
	return ((r) => {
		let i = t[r];
		return i === void 0 ? (++n > te && (t = /* @__PURE__ */ Object.create(null), n = 1), t[r] = e(r)) : i;
	});
}, re = /-\w/g, T = /* @__PURE__ */ ne((e) => e.replace(re, (e) => e.slice(1).toUpperCase())), ie = /\B([A-Z])/g, ae = /* @__PURE__ */ ne((e) => e.replace(ie, "-$1").toLowerCase()), oe = /* @__PURE__ */ ne((e) => e.charAt(0).toUpperCase() + e.slice(1)), se = /* @__PURE__ */ ne((e) => e ? `on${oe(e)}` : ""), E = (e, t) => !Object.is(e, t), ce = (e, ...t) => {
	for (let n = 0; n < e.length; n++) e[n](...t);
}, le = (e, t, n, r = !1) => {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		writable: r,
		value: n
	});
}, ue = (e) => {
	let t = parseFloat(e);
	return isNaN(t) ? e : t;
}, de, fe = () => de ||= typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {};
function pe(e) {
	if (d(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = g(r) ? D(r) : pe(r);
			if (i) for (let e in i) t[e] = i[e];
		}
		return t;
	}
	if (g(e) || v(e)) return e;
}
var me = /;(?![^(]*\))/g, he = /:([^]+)/, ge = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function D(e) {
	let t = {};
	return e.replace(ge, (e) => e.startsWith("/*") ? "" : e).split(me).forEach((e) => {
		if (e) {
			let n = e.split(he);
			n.length > 1 && (t[n[0].trim()] = n[1].trim());
		}
	}), t;
}
function _e(e) {
	let t = "";
	if (g(e)) t = e;
	else if (d(e)) for (let n = 0; n < e.length; n++) {
		let r = _e(e[n]);
		r && (t += r + " ");
	}
	else if (v(e)) for (let n in e) e[n] && (t += n + " ");
	return t.trim();
}
var ve = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", ye = /* @__PURE__ */ e(ve);
ve + "";
function be(e) {
	return !!e || e === "";
}
function xe(e, t, n) {
	if (e.length !== t.length) return !1;
	let r = !0;
	for (let i = 0; r && i < e.length; i++) r = Te(e[i], t[i], n);
	return r;
}
function Se(e, t, n) {
	if (e.size !== t.size) return !1;
	let r = Array.from(t), i = new Uint8Array(r.length);
	for (let t of e) {
		let e = -1;
		for (let a = 0; a < r.length; a++) if (!i[a] && Te(t, r[a], n)) {
			e = a;
			break;
		}
		if (e < 0) return !1;
		i[e] = 1;
	}
	return !0;
}
function Ce(e, t, n) {
	let r = f(e), i = f(t);
	if (r || i || (r = p(e), i = p(t), r || i)) return r && i ? Se(e, t, n) : !1;
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (let r in e) {
		let i = u(e, r), a = u(t, r);
		if (i && !a || !i && a || !Te(e[r], t[r], n)) return !1;
	}
	return Ee(e) === Ee(t);
}
function we(e, t, n, r) {
	n ||= [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
	let [i, a] = n;
	if (i.has(e) || a.has(t)) return i.get(e) === t && a.get(t) === e;
	i.set(e, t), a.set(t, e);
	let o = r(e, t, n);
	return i.delete(e), a.delete(t), o;
}
function Te(e, t, n) {
	if (e === t) return !0;
	let r = m(e), i = m(t);
	return r || i ? r && i ? e.getTime() === t.getTime() : !1 : (r = _(e), i = _(t), r || i ? e === t : (r = d(e), i = d(t), r || i ? r && i ? we(e, t, n, xe) : !1 : (r = v(e), i = v(t), r || i ? !r || !i ? !1 : we(e, t, n, Ce) : String(e) === String(t))));
}
function Ee(e) {
	return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? x(e) : String(e);
}
// node_modules/@vue/reactivity/dist/reactivity.esm-bundler.js
var O, De = class {
	constructor(e = !1) {
		this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && O && (O.active ? (this.parent = O, this.index = (O.scopes || (O.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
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
			let t = O;
			try {
				return O = this, e();
			} finally {
				O = t;
			}
		}
	}
	on() {
		++this._on === 1 && (this.prevScope = O, O = this);
	}
	off() {
		if (this._on > 0 && --this._on === 0) {
			if (O === this) O = this.prevScope;
			else {
				let e = O;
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
function Oe() {
	return O;
}
var k, ke = /* @__PURE__ */ new WeakSet(), Ae = class {
	constructor(e) {
		this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, O && (O.active ? O.effects.push(this) : this.flags &= -2);
	}
	pause() {
		this.flags |= 64;
	}
	resume() {
		this.flags & 64 && (this.flags &= -65, ke.has(this) && (ke.delete(this), this.trigger()));
	}
	notify() {
		this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Pe(this);
	}
	run() {
		if (!(this.flags & 1)) return this.fn();
		this.flags |= 2, Ke(this), Le(this);
		let e = k, t = A;
		k = this, A = !0;
		try {
			return this.fn();
		} finally {
			Re(this), k = e, A = t, this.flags &= -3;
		}
	}
	stop() {
		if (this.flags & 1) {
			for (let e = this.deps; e; e = e.nextDep) Ve(e);
			this.deps = this.depsTail = void 0, Ke(this), this.onStop && this.onStop(), this.flags &= -2;
		}
	}
	trigger() {
		this.flags & 64 ? ke.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
	}
	runIfDirty() {
		ze(this) && this.run();
	}
	get dirty() {
		return ze(this);
	}
}, je = 0, Me, Ne;
function Pe(e, t = !1) {
	e.flags |= 8, t ? (e.next = Ne, Ne = e) : (e.next = Me, Me = e);
}
function Fe() {
	je++;
}
function Ie() {
	if (--je > 0) return;
	if (Ne) {
		let e = Ne;
		for (Ne = void 0; e;) {
			let t = e.next;
			e.next = void 0, e.flags &= -9, e = t;
		}
	}
	let e;
	for (; Me;) {
		let t = Me;
		for (Me = void 0; t;) {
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
function Le(e) {
	for (let t = e.deps; t; t = t.nextDep) t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Re(e) {
	let t, n = e.depsTail, r = n;
	for (; r;) {
		let e = r.prevDep;
		r.version === -1 ? (r === n && (n = e), Ve(r), He(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = e;
	}
	e.deps = t, e.depsTail = n;
}
function ze(e) {
	for (let t = e.deps; t; t = t.nextDep) if (t.dep.version !== t.version || t.dep.computed && (Be(t.dep.computed) || t.dep.version !== t.version)) return !0;
	return !!e._dirty;
}
function Be(e) {
	if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === qe) || (e.globalVersion = qe, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !ze(e)))) return;
	e.flags |= 2;
	let t = e.dep, n = k, r = A;
	k = e, A = !0;
	try {
		Le(e);
		let n = e.fn(e._value);
		(t.version === 0 || E(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
	} catch (e) {
		throw t.version++, e;
	} finally {
		k = n, A = r, Re(e), e.flags &= -3;
	}
}
function Ve(e, t = !1) {
	let { dep: n, prevSub: r, nextSub: i } = e;
	if (r && (r.nextSub = i, e.prevSub = void 0), i && (i.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
		n.computed.flags &= -5;
		for (let e = n.computed.deps; e; e = e.nextDep) Ve(e, !0);
	}
	!t && !--n.sc && n.map && n.map.delete(n.key);
}
function He(e) {
	let { prevDep: t, nextDep: n } = e;
	t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
var A = !0, Ue = [];
function We() {
	Ue.push(A), A = !1;
}
function Ge() {
	let e = Ue.pop();
	A = e === void 0 || e;
}
function Ke(e) {
	let { cleanup: t } = e;
	if (e.cleanup = void 0, t) {
		let e = k;
		k = void 0;
		try {
			t();
		} finally {
			k = e;
		}
	}
}
var qe = 0, Je = class {
	constructor(e, t) {
		this.sub = e, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
	}
}, Ye = class {
	constructor(e) {
		this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
	}
	track(e) {
		if (!k || !A || k === this.computed) return;
		let t = this.activeLink;
		if (t === void 0 || t.sub !== k) t = this.activeLink = new Je(k, this), k.deps ? (t.prevDep = k.depsTail, k.depsTail.nextDep = t, k.depsTail = t) : k.deps = k.depsTail = t, Xe(t);
		else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
			let e = t.nextDep;
			e.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = e), t.prevDep = k.depsTail, t.nextDep = void 0, k.depsTail.nextDep = t, k.depsTail = t, k.deps === t && (k.deps = e);
		}
		return t;
	}
	trigger(e) {
		this.version++, qe++, this.notify(e);
	}
	notify(e) {
		Fe();
		try {
			for (let e = this.subs; e; e = e.prevSub) e.sub.notify() && e.sub.dep.notify();
		} finally {
			Ie();
		}
	}
};
function Xe(e) {
	if (e.dep.sc++, e.sub.flags & 4) {
		let t = e.dep.computed;
		if (t && !e.dep.subs) {
			t.flags |= 20;
			for (let e = t.deps; e; e = e.nextDep) Xe(e);
		}
		let n = e.dep.subs;
		n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
	}
}
var Ze = /* @__PURE__ */ new WeakMap(), Qe = /* @__PURE__ */ Symbol(""), $e = /* @__PURE__ */ Symbol(""), et = /* @__PURE__ */ Symbol("");
function j(e, t, n) {
	if (A && k) {
		let t = Ze.get(e);
		t || Ze.set(e, t = /* @__PURE__ */ new Map());
		let r = t.get(n);
		r || (t.set(n, r = new Ye()), r.map = t, r.key = n), r.track();
	}
}
function M(e, t, n, r, i, a) {
	let o = Ze.get(e);
	if (!o) {
		qe++;
		return;
	}
	let s = (e) => {
		e && e.trigger();
	};
	if (Fe(), t === "clear") o.forEach(s);
	else {
		let i = d(e), a = i && w(n);
		if (i && n === "length") {
			let e = Number(r);
			o.forEach((t, n) => {
				(n === "length" || n === et || !_(n) && n >= e) && s(t);
			});
		} else switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), a && s(o.get(et)), t) {
			case "add":
				i ? a && s(o.get("length")) : (s(o.get(Qe)), f(e) && s(o.get($e)));
				break;
			case "delete":
				i || (s(o.get(Qe)), f(e) && s(o.get($e)));
				break;
			case "set": f(e) && s(o.get(Qe));
		}
	}
	Ie();
}
function tt(e) {
	let t = /* @__PURE__ */ L(e);
	return t === e || (j(t, "iterate", et), /* @__PURE__ */ I(e)) ? t : /* @__PURE__ */ F(e) ? /* @__PURE__ */ Lt(e) ? t.map((e) => Bt(R(e))) : t.map(Bt) : t.map(R);
}
function nt(e) {
	return j(e = /* @__PURE__ */ L(e), "iterate", et), e;
}
function N(e, t) {
	return /* @__PURE__ */ F(e) ? Bt(/* @__PURE__ */ Lt(e) ? R(t) : t) : R(t);
}
var rt = {
	__proto__: null,
	[Symbol.iterator]() {
		return it(this, Symbol.iterator, (e) => N(this, e));
	},
	concat(...e) {
		return tt(this).concat(...e.map((e) => d(e) ? tt(e) : e));
	},
	entries() {
		return it(this, "entries", (e) => (e[1] = N(this, e[1]), e));
	},
	every(e, t) {
		return P(this, "every", e, t, void 0, arguments);
	},
	filter(e, t) {
		return P(this, "filter", e, t, (e) => e.map((e) => N(this, e)), arguments);
	},
	find(e, t) {
		return P(this, "find", e, t, (e) => N(this, e), arguments);
	},
	findIndex(e, t) {
		return P(this, "findIndex", e, t, void 0, arguments);
	},
	findLast(e, t) {
		return P(this, "findLast", e, t, (e) => N(this, e), arguments);
	},
	findLastIndex(e, t) {
		return P(this, "findLastIndex", e, t, void 0, arguments);
	},
	forEach(e, t) {
		return P(this, "forEach", e, t, void 0, arguments);
	},
	includes(...e) {
		return ct(this, "includes", e);
	},
	indexOf(...e) {
		return ct(this, "indexOf", e);
	},
	join(e) {
		return tt(this).join(e);
	},
	lastIndexOf(...e) {
		return ct(this, "lastIndexOf", e);
	},
	map(e, t) {
		return P(this, "map", e, t, void 0, arguments);
	},
	pop() {
		return lt(this, "pop");
	},
	push(...e) {
		return lt(this, "push", e);
	},
	reduce(e, ...t) {
		return st(this, "reduce", e, t);
	},
	reduceRight(e, ...t) {
		return st(this, "reduceRight", e, t);
	},
	shift() {
		return lt(this, "shift");
	},
	some(e, t) {
		return P(this, "some", e, t, void 0, arguments);
	},
	splice(...e) {
		return lt(this, "splice", e);
	},
	toReversed() {
		return tt(this).toReversed();
	},
	toSorted(e) {
		return tt(this).toSorted(e);
	},
	toSpliced(...e) {
		return tt(this).toSpliced(...e);
	},
	unshift(...e) {
		return lt(this, "unshift", e);
	},
	values() {
		return it(this, "values", (e) => N(this, e));
	}
};
function it(e, t, n) {
	let r = nt(e), i = r[t], a = i.call(r);
	if (r !== e && !/* @__PURE__ */ I(e)) {
		if (a[Symbol.toStringTag] === "Array Iterator") {
			let e = Object.create(Object.getPrototypeOf(a));
			return e.next = () => at(a.next(), n), i !== ot[t] && Object.defineProperties(e, {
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
		a._next = a.next, a.next = () => at(a._next(), n);
	}
	return a;
}
function at(e, t) {
	return e.done || (e.value = t(e.value)), e;
}
var ot = Array.prototype;
function P(e, t, n, r, i, a) {
	let o = nt(e), s = o !== e && !/* @__PURE__ */ I(e), c = o[t];
	if (c !== ot[t]) {
		let t = c.apply(e, a);
		return s ? R(t) : t;
	}
	let l = n;
	o !== e && (s ? l = function(t, r) {
		return n.call(this, N(e, t), r, e);
	} : n.length > 2 && (l = function(t, r) {
		return n.call(this, t, r, e);
	}));
	let u = c.call(o, l, r);
	return s && i ? i(u) : u;
}
function st(e, t, n, r) {
	let i = nt(e), a = i !== e && !/* @__PURE__ */ I(e), o = n, s = !1;
	i !== e && (a ? (s = r.length === 0, o = function(t, r, i) {
		return s && (s = !1, t = N(e, t)), n.call(this, t, N(e, r), i, e);
	}) : n.length > 3 && (o = function(t, r, i) {
		return n.call(this, t, r, i, e);
	}));
	let c = i[t](o, ...r);
	return s ? N(e, c) : c;
}
function ct(e, t, n) {
	let r = /* @__PURE__ */ L(e);
	j(r, "iterate", et);
	let i = r[t](...n);
	return (i === -1 || i === !1) && /* @__PURE__ */ Rt(n[0]) ? (n[0] = /* @__PURE__ */ L(n[0]), r[t](...n)) : i;
}
function lt(e, t, n = []) {
	We(), Fe();
	let r = (/* @__PURE__ */ L(e))[t].apply(e, n);
	return Ie(), Ge(), r;
}
var ut = /* @__PURE__ */ e("__proto__,__v_isRef,__isVue"), dt = /* @__PURE__ */ new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(_));
function ft(e) {
	_(e) || (e = String(e));
	let t = /* @__PURE__ */ L(this);
	return j(t, "has", e), t.hasOwnProperty(e);
}
var pt = class {
	constructor(e = !1, t = !1) {
		this._isReadonly = e, this._isShallow = t;
	}
	get(e, t, n) {
		if (t === "__v_skip") return e.__v_skip;
		let r = this._isReadonly, i = this._isShallow;
		if (t === "__v_isReactive") return !r;
		if (t === "__v_isReadonly") return r;
		if (t === "__v_isShallow") return i;
		if (t === "__v_raw") return n === (r ? i ? jt : At : i ? kt : Ot).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(n) ? e : void 0;
		let a = d(e);
		if (!r) {
			let e;
			if (a && (e = rt[t])) return e;
			if (t === "hasOwnProperty") return ft;
		}
		let o = Reflect.get(e, t, /* @__PURE__ */ z(e) ? e : n);
		if ((_(t) ? dt.has(t) : ut(t)) || (r || j(e, "get", t), i)) return o;
		if (/* @__PURE__ */ z(o)) {
			let e = a && w(t) ? o : o.value;
			return r && v(e) ? /* @__PURE__ */ Ft(e) : e;
		}
		return v(o) ? r ? /* @__PURE__ */ Ft(o) : /* @__PURE__ */ Nt(o) : o;
	}
}, mt = class extends pt {
	constructor(e = !1) {
		super(!1, e);
	}
	set(e, t, n, r) {
		let i = e[t], a = d(e) && w(t);
		if (!this._isShallow) {
			let e = /* @__PURE__ */ F(i);
			if (!/* @__PURE__ */ I(n) && !/* @__PURE__ */ F(n) && (i = /* @__PURE__ */ L(i), n = /* @__PURE__ */ L(n)), !a && /* @__PURE__ */ z(i) && !/* @__PURE__ */ z(n)) return e || (i.value = n), !0;
		}
		let o = a ? Number(t) < e.length : u(e, t), s = Reflect.set(e, t, n, /* @__PURE__ */ z(e) ? e : r);
		return e === /* @__PURE__ */ L(r) && s && (o ? E(n, i) && M(e, "set", t, n, i) : M(e, "add", t, n)), s;
	}
	deleteProperty(e, t) {
		let n = u(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
		return i && n && M(e, "delete", t, void 0, r), i;
	}
	has(e, t) {
		let n = Reflect.has(e, t);
		return _(t) && dt.has(t) || j(e, "has", t), n;
	}
	ownKeys(e) {
		return j(e, "iterate", d(e) ? "length" : Qe), Reflect.ownKeys(e);
	}
}, ht = class extends pt {
	constructor(e = !1) {
		super(!0, e);
	}
	set(e, t) {
		return !0;
	}
	deleteProperty(e, t) {
		return !0;
	}
}, gt = /* @__PURE__ */ new mt(), _t = /* @__PURE__ */ new ht(), vt = /* @__PURE__ */ new mt(!0), yt = (e) => e, bt = (e) => Reflect.getPrototypeOf(e);
function xt(e, t, n) {
	return function(...r) {
		let i = this.__v_raw, a = /* @__PURE__ */ L(i), o = f(a), c = e === "entries" || e === Symbol.iterator && o, l = e === "keys" && o, u = i[e](...r), d = n ? yt : t ? Bt : R;
		return !t && j(a, "iterate", l ? $e : Qe), s(Object.create(u), { next() {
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
function St(e) {
	return function(...t) {
		return e === "delete" ? !1 : e === "clear" ? void 0 : this;
	};
}
function Ct(e, t) {
	let n = {
		get(n) {
			let r = this.__v_raw, i = /* @__PURE__ */ L(r), a = /* @__PURE__ */ L(n);
			e || (E(n, a) && j(i, "get", n), j(i, "get", a));
			let { has: o } = bt(i), s = t ? yt : e ? Bt : R;
			if (o.call(i, n)) return s(r.get(n));
			if (o.call(i, a)) return s(r.get(a));
			r !== i && r.get(n);
		},
		get size() {
			let t = this.__v_raw;
			return !e && j(/* @__PURE__ */ L(t), "iterate", Qe), t.size;
		},
		has(t) {
			let n = this.__v_raw, r = /* @__PURE__ */ L(n), i = /* @__PURE__ */ L(t);
			return e || (E(t, i) && j(r, "has", t), j(r, "has", i)), t === i ? n.has(t) : n.has(t) || n.has(i);
		},
		forEach(n, r) {
			let i = this, a = i.__v_raw, o = /* @__PURE__ */ L(a), s = t ? yt : e ? Bt : R;
			return !e && j(o, "iterate", Qe), a.forEach((e, t) => n.call(r, s(e), s(t), i));
		}
	};
	return s(n, e ? {
		add: St("add"),
		set: St("set"),
		delete: St("delete"),
		clear: St("clear")
	} : {
		add(e) {
			let n = /* @__PURE__ */ L(this), r = bt(n), i = /* @__PURE__ */ L(e), a = !t && !/* @__PURE__ */ I(e) && !/* @__PURE__ */ F(e) ? i : e;
			return r.has.call(n, a) || E(e, a) && r.has.call(n, e) || E(i, a) && r.has.call(n, i) || (n.add(a), M(n, "add", a, a)), this;
		},
		set(e, n) {
			t || /* @__PURE__ */ I(n) || /* @__PURE__ */ F(n) || (n = /* @__PURE__ */ L(n));
			let r = /* @__PURE__ */ L(this), { has: i, get: a } = bt(r), o = i.call(r, e);
			o ||= (e = /* @__PURE__ */ L(e), i.call(r, e));
			let s = a.call(r, e);
			return r.set(e, n), o ? E(n, s) && M(r, "set", e, n, s) : M(r, "add", e, n), this;
		},
		delete(e) {
			let t = /* @__PURE__ */ L(this), { has: n, get: r } = bt(t), i = n.call(t, e);
			i ||= (e = /* @__PURE__ */ L(e), n.call(t, e));
			let a = r ? r.call(t, e) : void 0, o = t.delete(e);
			return i && M(t, "delete", e, void 0, a), o;
		},
		clear() {
			let e = /* @__PURE__ */ L(this), t = e.size !== 0, n = e.clear();
			return t && M(e, "clear", void 0, void 0, void 0), n;
		}
	}), [
		"keys",
		"values",
		"entries",
		Symbol.iterator
	].forEach((r) => {
		n[r] = xt(r, e, t);
	}), n;
}
function wt(e, t) {
	let n = Ct(e, t);
	return (r, i, a) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? r : Reflect.get(u(n, i) && i in r ? n : r, i, a);
}
var Tt = { get: /* @__PURE__ */ wt(!1, !1) }, Et = { get: /* @__PURE__ */ wt(!1, !0) }, Dt = { get: /* @__PURE__ */ wt(!0, !1) }, Ot = /* @__PURE__ */ new WeakMap(), kt = /* @__PURE__ */ new WeakMap(), At = /* @__PURE__ */ new WeakMap(), jt = /* @__PURE__ */ new WeakMap();
function Mt(e) {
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
function Nt(e) {
	return /* @__PURE__ */ F(e) ? e : It(e, !1, gt, Tt, Ot);
}
// @__NO_SIDE_EFFECTS__
function Pt(e) {
	return It(e, !1, vt, Et, kt);
}
// @__NO_SIDE_EFFECTS__
function Ft(e) {
	return It(e, !0, _t, Dt, At);
}
function It(e, t, n, r, i) {
	if (!v(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
	let a = i.get(e);
	if (a) return a;
	let o = Mt(S(e));
	if (o === 0) return e;
	let s = new Proxy(e, o === 2 ? r : n);
	return i.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function Lt(e) {
	return /* @__PURE__ */ F(e) ? /* @__PURE__ */ Lt(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function F(e) {
	return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function I(e) {
	return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Rt(e) {
	return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function L(e) {
	let t = e && e.__v_raw;
	return t ? /* @__PURE__ */ L(t) : e;
}
function zt(e) {
	return !u(e, "__v_skip") && Object.isExtensible(e) && le(e, "__v_skip", !0), e;
}
var R = (e) => v(e) ? /* @__PURE__ */ Nt(e) : e, Bt = (e) => v(e) ? /* @__PURE__ */ Ft(e) : e;
// @__NO_SIDE_EFFECTS__
function z(e) {
	return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function B(e) {
	return Ht(e, !1);
}
// @__NO_SIDE_EFFECTS__
function Vt(e) {
	return Ht(e, !0);
}
function Ht(e, t) {
	return /* @__PURE__ */ z(e) ? e : new Ut(e, t);
}
var Ut = class {
	constructor(e, t) {
		this.dep = new Ye(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? e : /* @__PURE__ */ L(e), this._value = t ? e : R(e), this.__v_isShallow = t;
	}
	get value() {
		return this.dep.track(), this._value;
	}
	set value(e) {
		let t = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ I(e) || /* @__PURE__ */ F(e);
		e = n ? e : /* @__PURE__ */ L(e), E(e, t) && (this._rawValue = e, this._value = n ? e : R(e), this.dep.trigger());
	}
};
function Wt(e) {
	return /* @__PURE__ */ z(e) ? e.value : e;
}
var Gt = {
	get: (e, t, n) => t === "__v_raw" ? e : Wt(Reflect.get(e, t, n)),
	set: (e, t, n, r) => {
		let i = e[t];
		return /* @__PURE__ */ z(i) && !/* @__PURE__ */ z(n) ? (i.value = n, !0) : Reflect.set(e, t, n, r);
	}
};
function Kt(e) {
	return /* @__PURE__ */ Lt(e) ? e : new Proxy(e, Gt);
}
var qt = class {
	constructor(e, t, n) {
		this.fn = e, this.setter = t, this._value = void 0, this.dep = new Ye(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = qe - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = n;
	}
	notify() {
		if (this.flags |= 16, !(this.flags & 8) && k !== this) return Pe(this, !0), !0;
	}
	get value() {
		let e = this.dep.track();
		return Be(this), e && (e.version = this.dep.version), this._value;
	}
	set value(e) {
		this.setter && this.setter(e);
	}
};
// @__NO_SIDE_EFFECTS__
function Jt(e, t, n = !1) {
	let r, i;
	return h(e) ? r = e : (r = e.get, i = e.set), new qt(r, i, n);
}
var Yt = {}, Xt = /* @__PURE__ */ new WeakMap(), Zt = void 0;
function Qt(e, t = !1, n = Zt) {
	if (n) {
		let t = Xt.get(n);
		t || Xt.set(n, t = []), t.push(e);
	}
}
function $t(e, n, i = t) {
	let { immediate: a, deep: o, once: s, scheduler: l, augmentJob: u, call: f } = i, p = (e) => o ? e : /* @__PURE__ */ I(e) || o === !1 || o === 0 ? en(e, 1) : en(e), m, g, _, v, y = !1, b = !1;
	if (/* @__PURE__ */ z(e) ? (g = () => e.value, y = /* @__PURE__ */ I(e)) : /* @__PURE__ */ Lt(e) ? (g = () => p(e), y = !0) : d(e) ? (b = !0, y = e.some((e) => /* @__PURE__ */ Lt(e) || /* @__PURE__ */ I(e)), g = () => e.map((e) => {
		if (/* @__PURE__ */ z(e)) return e.value;
		if (/* @__PURE__ */ Lt(e)) return p(e);
		if (h(e)) return f ? f(e, 2) : e();
	})) : g = h(e) ? n ? f ? () => f(e, 2) : e : () => {
		if (_) {
			We();
			try {
				_();
			} finally {
				Ge();
			}
		}
		let t = Zt;
		Zt = m;
		try {
			return f ? f(e, 3, [v]) : e(v);
		} finally {
			Zt = t;
		}
	} : r, n && o) {
		let e = g, t = o === !0 ? 1e400 : o;
		g = () => en(e(), t);
	}
	let x = Oe(), S = () => {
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
	let C = b ? Array(e.length).fill(Yt) : Yt, w = (e) => {
		if (m.flags & 1 && (m.dirty || e)) {
			if (n) {
				let t = m.run();
				if (e || o || y || (b ? t.some((e, t) => E(e, C[t])) : E(t, C))) {
					let e = Zt;
					We();
					try {
						_ && _(), Zt = m;
						let e = [
							t,
							C === Yt ? void 0 : b && C[0] === Yt ? [] : C,
							v
						];
						C = t, f ? f(n, 3, e) : n(...e);
					} finally {
						Zt = e, Ge();
					}
				}
			} else m.run();
		}
	};
	return u && u(w), m = new Ae(g), m.scheduler = l ? () => l(w, !1) : w, v = (e) => Qt(e, !1, m), _ = m.onStop = () => {
		let e = Xt.get(m);
		if (e) {
			if (f) f(e, 4);
			else for (let t of e) t();
			Xt.delete(m);
		}
	}, n ? a ? w(!0) : C = m.run() : l ? l(w.bind(null, !0), !0) : m.run(), S.pause = m.pause.bind(m), S.resume = m.resume.bind(m), S.stop = S, S;
}
function en(e, t = 1e400, n) {
	if (t <= 0 || !v(e) || e.__v_skip || (n ||= /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t)) return e;
	if (n.set(e, t), t--, /* @__PURE__ */ z(e)) en(e.value, t, n);
	else if (d(e)) for (let r = 0; r < e.length; r++) en(e[r], t, n);
	else if (p(e) || f(e)) e.forEach((e) => {
		en(e, t, n);
	});
	else if (C(e)) {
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
		nn(e, t, n);
	}
}
function V(e, t, n, r) {
	if (h(e)) {
		let i = tn(e, t, n, r);
		return i && y(i) && i.catch((e) => {
			nn(e, t, n, void 0, !0);
		}), i;
	}
	if (d(e)) {
		let i = [];
		for (let a = 0; a < e.length; a++) i.push(V(e[a], t, n, r));
		return i;
	}
}
function nn(e, n, r, i = !0, a = !1) {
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
			We(), tn(s, null, 10, [
				e,
				i,
				o
			]), Ge();
			return;
		}
	}
	rn(e, r, o, i, c);
}
function rn(e, t, n, r = !0, i = !1) {
	if (i) throw e;
	console.error(e);
}
var H = [], U = -1, W = [], an = null, on = 0, sn = /* @__PURE__ */ Promise.resolve(), cn = null;
function ln(e) {
	let t = cn || sn;
	return e ? t.then(this ? e.bind(this) : e) : t;
}
function un(e) {
	let t = U + 1, n = H.length;
	for (; t < n;) {
		let r = t + n >>> 1, i = H[r], a = vn(i);
		a < e || a === e && i.flags & 2 ? t = r + 1 : n = r;
	}
	return t;
}
function dn(e) {
	if (!(e.flags & 1)) {
		let t = vn(e), n = H[H.length - 1];
		!n || !(e.flags & 2) && t >= vn(n) ? H.push(e) : H.splice(un(t), 0, e), e.flags |= 1, fn();
	}
}
function fn() {
	cn ||= sn.then(yn);
}
function pn(e) {
	if (!d(e)) an && e.id === -1 ? an.splice(on + 1, 0, e) : e.flags & 1 || (W.push(e), e.flags |= 1);
	else for (let t = 0; t < e.length; t++) W.push(e[t]);
	fn();
}
function mn(e, t, n, r = U + 1) {
	for (; r < H.length; r++) {
		let n = H[r];
		if (n && n.flags & 2) {
			if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t)) continue;
			H.splice(r, 1), r = e ? r - 1 : U, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
		}
	}
}
function hn(e, t, n = 0) {
	if (W.length) {
		let e = W, r = 0;
		if (t) {
			e = [];
			for (let i = 0; i < W.length; i++) {
				let a = W[i];
				(a.i === void 0 ? t.has(a) : !a.i || a.i.uid < n) ? W[r++] = a : e.push(a);
			}
		}
		let i = [...new Set(e)].sort((e, t) => vn(e) - vn(t));
		if (W.length = r, an) {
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
	let n = t === void 0 ? void 0 : new Set(W);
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
		for (U = 0; U < H.length; U++) {
			let e = H[U];
			e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), tn(e, e.i, e.i ? 15 : 14), e.flags & 4 || (e.flags &= -2));
		}
	} finally {
		for (; U < H.length; U++) {
			let e = H[U];
			e && (e.flags &= -2);
		}
		U = -1, H.length = 0, hn(e), cn = null, (H.length || W.length) && yn(e);
	}
}
var G = null, bn = null;
function xn(e) {
	let t = G;
	return G = e, bn = e && e.type.__scopeId || null, t;
}
function Sn(e, t = G, n) {
	if (!t || e._n) return e;
	let r = (...n) => {
		r._d && Kr(-1);
		let i = xn(t), a = Hr.length, o;
		try {
			o = e(...n);
		} finally {
			for (let e = Hr.length; e > a; e--) Wr();
			xn(i), r._d && Kr(1);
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
	for (let c = 0; c < a.length; c++) {
		let l = a[c];
		o ? l.oldValue = o[c].value : r === "mounted" && l.oldValue !== void 0 && (l = s({}, l, { oldValue: void 0 }));
		let u = l.dir[r];
		u && (We(), V(u, n, 8, [
			e.el,
			l,
			i,
			t
		]), Ge());
	}
}
function wn(e, t, n = !1) {
	let r = ui();
	if (r || Zn) {
		let i = Zn ? Zn._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
		if (i && e in i) return i[e];
		if (arguments.length > 1) return n && h(t) ? t.call(r && r.proxy) : t;
	}
}
var Tn = /* @__PURE__ */ Symbol.for("v-scx"), En = () => wn(Tn);
function Dn(e, t, n) {
	return On(e, t, n);
}
function On(e, n, i = t) {
	let { immediate: a, deep: o, flush: c, once: l } = i, u = s({}, i), d = n && a || !n && c !== "post", f;
	if (gi) {
		if (c === "sync") {
			let e = En();
			f = e.__watcherHandles ||= [];
		} else if (!d) {
			let e = () => {};
			return e.stop = r, e.resume = r, e.pause = r, e;
		}
	}
	let p = li;
	u.call = (e, t, n) => V(e, p, t, n);
	let m = !1;
	c === "post" ? u.scheduler = (e) => {
		e.i = p, K(e, p && p.suspense);
	} : c !== "sync" && (m = !0, u.scheduler = (e, t) => {
		t ? e() : dn(e);
	}), u.augmentJob = (e) => {
		n && (e.flags |= 4), m && (e.flags |= 2, p && (e.id = p.uid, e.i = p));
	};
	let h = $t(e, n, u);
	return gi && (f ? f.push(h) : d && h()), h;
}
var kn = /* @__PURE__ */ Symbol("_vte"), An = (e) => e.__isTeleport, jn = /* @__PURE__ */ Symbol("_leaveCb");
function Mn(e) {
	let t = e[0];
	if (e.length > 1) {
		for (let n of e) if (n.type !== J) {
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
		if (t & 32 && h(n.default)) return n.default();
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
	} else if (e.transition = t, e.type === q && d(e.children)) {
		let n = rr(e.children, !1);
		n && Pn(n, t);
	}
}
function Fn(e) {
	if (e.component) return Fn(e.component.subTree);
	if (e.type === q) {
		let t = d(e.children) && rr(e.children, !1);
		return t ? Fn(t) : void 0;
	}
	if (e.type !== J) return e;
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
function zn(e, n, r, a, o = !1) {
	if (d(e)) {
		e.forEach((e, t) => zn(e, n && (d(n) ? n[t] : n), r, a, o));
		return;
	}
	if (Vn(a) && !o) {
		a.shapeFlag & 512 && a.type.__asyncResolved && a.component.subTree.component && zn(e, n, r, a.component.subTree);
		return;
	}
	let s = a.shapeFlag & 4 ? wi(a.component) : a.el, l = o ? null : s, { i: f, r: p } = e, m = n && n.r, _ = f.refs === t ? f.refs = {} : f.refs, v = f.setupState, y = /* @__PURE__ */ L(v), b = v === t ? i : (e) => !Ln(_, e) && u(y, e), x = (e, t) => !(t && Ln(_, t));
	if (m != null && m !== p) {
		if (Bn(n), g(m)) _[m] = null, b(m) && (v[m] = null);
		else if (/* @__PURE__ */ z(m)) {
			let e = n;
			x(m, e.k) && (m.value = null), e.k && (_[e.k] = null);
		}
	}
	if (h(p)) tn(p, f, 12, [l, _]);
	else {
		let t = g(p), n = /* @__PURE__ */ z(p);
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
					i(), Rn.delete(e);
				};
				t.id = -1, Rn.set(e, t), K(t, r);
			} else Bn(e), i();
		}
	}
}
function Bn(e) {
	let t = Rn.get(e);
	t && (t.flags |= 8, Rn.delete(e));
}
fe().requestIdleCallback, fe().cancelIdleCallback;
var Vn = (e) => !!e.type.__asyncLoader, Hn = (e) => e.type.__isKeepAlive, Un = /* @__PURE__ */ Symbol.for("v-ndc"), Wn = (e) => e ? hi(e) ? wi(e) : Wn(e.parent) : null, Gn = /* @__PURE__ */ s(/* @__PURE__ */ Object.create(null), {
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
	$watch: (e) => r
}), Kn = (e, n) => e !== t && !e.__isScriptSetup && u(e, n), qn = {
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
			else if (Kn(i, n)) return s[n] = 1, i[n];
			else if (u(o, n)) return s[n] = 3, o[n];
			else if (r !== t && u(r, n)) return s[n] = 4, r[n];
			else s[n] = 0;
		}
		let d = Gn[n], f, p;
		if (d) return n === "$attrs" && j(e.attrs, "get", ""), d(e);
		if ((f = c.__cssModules) && (f = f[n])) return f;
		if (r !== t && u(r, n)) return s[n] = 4, r[n];
		if (p = l.config.globalProperties, u(p, n)) return p[n];
	},
	set({ _: e }, t, n) {
		let { data: r, setupState: i, ctx: a } = e;
		return Kn(i, t) ? (i[t] = n, !0) : u(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (a[t] = n, !0);
	},
	has({ _: { data: e, setupState: t, accessCache: n, ctx: r, appContext: i, props: a, type: o } }, s) {
		let c;
		return !!(n[s] || Kn(t, s) || u(a, s) || u(r, s) || u(Gn, s) || u(i.config.globalProperties, s) || (c = o.__cssModules) && c[s]);
	},
	defineProperty(e, t, n) {
		return n.get == null ? u(n, "value") && this.set(e, t, n.value, null) : e._.accessCache[t] = 0, Reflect.defineProperty(e, t, n);
	}
};
function Jn() {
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
var Yn = 0;
function Xn(e, t) {
	return function(n, r = null) {
		h(n) || (n = s({}, n)), r != null && !v(r) && (r = null);
		let i = Jn(), a = /* @__PURE__ */ new WeakSet(), o = [], c = !1, l = i.app = {
			_uid: Yn++,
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
				c && (V(o, l._instance, 16), e(null, l._container), delete l._container.__vue_app__);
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
var Zn = null, Qn = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${T(t)}Modifiers`] || e[`${ae(t)}Modifiers`];
function $n(e, n, ...r) {
	if (e.isUnmounted) return;
	let i = e.vnode.props || t, a = r, o = n.startsWith("update:"), s = o && Qn(i, n.slice(7));
	s && (s.trim && (a = r.map((e) => g(e) ? e.trim() : e)), s.number && (a = a.map(ue)));
	let c, l = i[c = se(n)] || i[c = se(T(n))];
	!l && o && (l = i[c = se(ae(n))]), l && V(l, e, 6, a);
	let u = i[c + "Once"];
	if (u) {
		if (!e.emitted) e.emitted = {};
		else if (e.emitted[c]) return;
		e.emitted[c] = !0, V(u, e, 6, a);
	}
}
function er(e, t, n = !1) {
	let r = t.emitsCache, i = r.get(e);
	if (i !== void 0) return i;
	let a = e.emits, o = {};
	return a ? (d(a) ? a.forEach((e) => o[e] = null) : s(o, a), v(e) && r.set(e, o), o) : (v(e) && r.set(e, null), null);
}
function tr(e, t) {
	return !e || !a(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), u(e, t[0].toLowerCase() + t.slice(1)) || u(e, ae(t)) || u(e, t));
}
function nr(e) {
	let { type: t, vnode: n, proxy: r, withProxy: i, propsOptions: [a], slots: s, attrs: c, emit: l, render: u, renderCache: d, props: f, data: p, setupState: m, ctx: h, inheritAttrs: g } = e, _ = xn(e), v, y;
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
			}) : e(f, null)), y = t.props ? c : ir(c);
		}
	} catch (t) {
		Hr.length = 0, nn(t, e, 1), v = Y(J);
	}
	let b = v;
	if (y && g !== !1) {
		let e = Object.keys(y), { shapeFlag: t } = b;
		e.length && t & 7 && (a && e.some(o) && (y = ar(y, a)), b = ei(b, y, !1, !0));
	}
	return n.dirs && (b = ei(b, null, !1, !0), b.dirs = b.dirs ? b.dirs.concat(n.dirs) : n.dirs), n.transition && Pn(An(b.type) && Nn(b) || b, n.transition), v = b, xn(_), v;
}
function rr(e, t = !0) {
	let n;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (qr(r)) {
			if (r.type !== J || r.children === "v-if") {
				if (n) return;
				n = r;
			}
		} else return;
	}
	return n;
}
var ir = (e) => {
	let t;
	for (let n in e) (n === "class" || n === "style" || a(n)) && ((t ||= {})[n] = e[n]);
	return t;
}, ar = (e, t) => {
	let n = {};
	for (let r in e) o(r) && r.slice(9) in t || (n[r] = e[r]);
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
		if (!u(e, a) || cr(t, e, a) && !tr(n, a)) return !0;
	}
	return !1;
}
function cr(e, t, n) {
	let r = e[n], i = t[n];
	return n === "style" && v(r) && v(i) ? !Te(r, i) : r !== i;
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
	e.props = n ? r ? i : /* @__PURE__ */ Pt(i) : e.type.props ? i : a, e.attrs = a;
}
function mr(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ L(i), [c] = e.propsOptions, l = !1;
	if ((r || o > 0) && !(o & 16)) {
		if (o & 8) {
			let n = e.vnode.dynamicProps;
			for (let r = 0; r < n.length; r++) {
				let o = n[r];
				if (tr(e.emitsOptions, o)) continue;
				let d = t[o];
				if (c) {
					if (u(a, o)) d !== a[o] && (a[o] = d, l = !0);
					else {
						let t = T(o);
						i[t] = gr(c, s, t, d, e, !1);
					}
				} else d !== a[o] && (a[o] = d, l = !0);
			}
		}
	} else {
		hr(e, t, i, a) && (l = !0);
		let r;
		for (let a in s) t && (u(t, a) || (r = ae(a)) !== a && u(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = gr(c, s, a, void 0, e, !0)) : delete i[a]);
		if (a !== s) for (let e in a) t && u(t, e) || (delete a[e], l = !0);
	}
	l && M(e.attrs, "set", "");
}
function hr(e, n, r, i) {
	let [a, o] = e.propsOptions, s = !1, c;
	if (n) for (let t in n) {
		if (ee(t)) continue;
		let l = n[t], d;
		a && u(a, d = T(t)) ? !o || !o.includes(d) ? r[d] = l : (c ||= {})[d] = l : tr(e.emitsOptions, t) || t in i && l === i[t] || (i[t] = l, s = !0);
	}
	if (o) {
		let n = /* @__PURE__ */ L(r), i = c || t;
		for (let t = 0; t < o.length; t++) {
			let s = o[t];
			r[s] = gr(a, n, s, i[s], e, !u(i, s));
		}
	}
	return s;
}
function gr(e, t, n, r, i, a) {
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
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === ae(n)) && (r = !0));
	}
	return r;
}
function _r(e, r, i = !1) {
	let a = r.propsCache, o = a.get(e);
	if (o) return o;
	let c = e.props, l = {}, f = [];
	if (!c) return v(e) && a.set(e, n), n;
	if (d(c)) for (let e = 0; e < c.length; e++) {
		let n = T(c[e]);
		vr(n) && (l[n] = t);
	}
	else if (c) for (let e in c) {
		let t = T(e);
		if (vr(t)) {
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
function vr(e) {
	return e[0] !== "$" && !ee(e);
}
var yr = (e) => e === "_" || e === "_ctx" || e === "$stable", br = (e) => d(e) ? e.map(X) : [X(e)], xr = (e, t, n) => {
	if (t._n) return t;
	let r = Sn((...e) => br(t(...e)), n);
	return r._c = !1, r;
}, Sr = (e, t, n) => {
	let r = e._ctx;
	for (let n in e) {
		if (yr(n)) continue;
		let i = e[n];
		if (h(i)) t[n] = xr(n, i, r);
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
		e ? (wr(r, t, n), n && le(r, "_", e, !0)) : Sr(t, r);
	} else t && Cr(e, t);
}, Er = (e, n, r) => {
	let { vnode: i, slots: a } = e, o = !0, s = t;
	if (i.shapeFlag & 32) {
		let e = n._;
		e ? r && e === 1 ? o = !1 : wr(a, n, r) : (o = !n.$stable, Sr(n, a)), s = n;
	} else n && (Cr(e, n), s = { default: 1 });
	if (o) for (let e in a) !yr(e) && s[e] == null && delete a[e];
}, K = zr;
function Dr(e) {
	return Or(e);
}
function Or(e, i) {
	let a = fe();
	a.__VUE__ = !0;
	let { insert: o, remove: s, patchProp: c, createElement: l, createText: u, createComment: d, setText: f, setElementText: p, parentNode: m, nextSibling: h, setScopeId: g = r, insertStaticContent: _ } = e, v = (e, t, r, i = null, a = null, o = null, s = void 0, c = null, l = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !Jr(e, t) && (i = xe(e), D(e, a, o, !0), e = null), t.patchFlag === -2 && (l = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === n && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
		let { type: u, ref: d, shapeFlag: f } = t;
		switch (u) {
			case Br:
				y(e, t, r, i);
				break;
			case J:
				b(e, t, r, i);
				break;
			case Vr:
				e ?? x(t, r, i, s);
				break;
			case q:
				oe(e, t, r, i, a, o, s, c, l);
				break;
			default: f & 1 ? w(e, t, r, i, a, o, s, c, l) : f & 6 ? se(e, t, r, i, a, o, s, c, l) : (f & 64 || f & 128) && u.process(e, t, r, i, a, o, s, c, l, Ce);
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
		if (t.type === "svg" ? o = "svg" : t.type === "math" && (o = "mathml"), e == null) te(t, n, r, i, a, o, s, c);
		else {
			let n = e.el && e.el._isVueCE ? e.el : null;
			try {
				n && n._beginPatch(), T(e, t, i, a, o, s, c);
			} finally {
				n && n._endPatch();
			}
		}
	}, te = (e, t, n, r, i, a, s, u) => {
		let d, f, { props: m, shapeFlag: h, transition: g, dirs: _ } = e;
		if (d = e.el = l(e.type, a, m && m.is, m), h & 8 ? p(d, e.children) : h & 16 && re(e.children, d, null, r, i, kr(e, a), s, u), _ && Cn(e, null, r, "created"), ne(d, e, e.scopeId, s, r), m) {
			for (let e in m) e !== "value" && !ee(e) && c(d, e, null, m[e], a, r);
			"value" in m && c(d, "value", null, m.value, a), (f = m.onVnodeBeforeMount) && Z(f, r, e);
		}
		_ && Cn(e, null, r, "beforeMount");
		let v = jr(i, g);
		v ? g.beforeEnter(d) : g && !g.persisted && (d[Rr] = !0), o(d, t, n), ((f = m && m.onVnodeMounted) || v || _) && K(() => {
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
	}, re = (e, t, n, r, i, a, o, s, c = 0) => {
		for (let l = c; l < e.length; l++) {
			let c = e[l] = s ? ni(e[l]) : X(e[l]);
			v(null, c, t, n, r, i, a, o, s);
		}
	}, T = (e, n, r, i, a, o, s) => {
		let l = n.el = e.el, { patchFlag: u, dynamicChildren: d, dirs: f } = n;
		u |= e.patchFlag & 16;
		let m = e.props || t, h = n.props || t, g;
		if (r && Ar(r, !1), (g = h.onVnodeBeforeUpdate) && Z(g, r, n, e), f && Cn(n, e, r, "beforeUpdate"), r && Ar(r, !0), d && (!e.dynamicChildren || e.dynamicChildren.length !== d.length) && (u = 0, s = !1, d = null), (m.innerHTML && h.innerHTML == null || m.textContent && h.textContent == null) && p(l, ""), d ? ie(e.dynamicChildren, d, l, r, i, kr(n, a), o) : s || pe(e, n, l, null, r, i, kr(n, a), o, !1), u > 0) {
			if (u & 16) ae(l, m, h, r, a);
			else if (u & 2 && m.class !== h.class && c(l, "class", null, h.class, a), u & 4 && c(l, "style", m.style, h.style, a), u & 8) {
				let e = n.dynamicProps;
				for (let t = 0; t < e.length; t++) {
					let n = e[t], i = m[n], o = h[n];
					(o !== i || n === "value") && c(l, n, i, o, a, r);
				}
			}
			u & 1 && e.children !== n.children && p(l, n.children);
		} else !s && d == null && ae(l, m, h, r, a);
		((g = h.onVnodeUpdated) || f) && K(() => {
			g && Z(g, r, n, e), f && Cn(n, e, r, "updated");
		}, i);
	}, ie = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || Ir(c), d = u && (c.type === q || !Jr(c, l) || c.shapeFlag & 198) ? m(u) : n;
			v(c, l, d, null, r, i, a, o, !0);
		}
	}, ae = (e, n, r, i, a) => {
		if (n !== r) {
			if (n !== t) for (let t in n) !ee(t) && !(t in r) && c(e, t, n[t], null, a, i);
			for (let t in r) {
				if (ee(t)) continue;
				let o = r[t], s = n[t];
				o !== s && t !== "value" && c(e, t, s, o, a, i);
			}
			"value" in r && c(e, "value", n.value, r.value, a);
		}
	}, oe = (e, t, n, r, i, a, s, c, l) => {
		let d = t.el = e ? e.el : u(""), f = t.anchor = e ? e.anchor : u(""), { patchFlag: p, dynamicChildren: m, slotScopeIds: h } = t;
		h && (c = c ? c.concat(h) : h), e == null ? (o(d, n, r), o(f, n, r), re(t.children || [], n, f, i, a, s, c, l)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (ie(e.dynamicChildren, m, n, i, a, s, c), (t.key != null || i && t === i.subTree) && Mr(e, t, !0)) : pe(e, t, n, f, i, a, s, c, l);
	}, se = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : E(t, n, r, i, a, o, c) : le(e, t, c);
	}, E = (e, t, n, r, i, a, o) => {
		let s = e.component = ci(e, r, i);
		if (Hn(e) && (s.ctx.renderer = Ce), _i(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, ue, o, a), !e.el) {
				let r = s.subTree = Y(J);
				b(null, r, t, n), e.placeholder = r.el;
			}
		} else ue(s, e, t, n, i, a, o);
	}, le = (e, t, n) => {
		let r = t.component = e.component;
		if (or(e, t, n)) {
			if (r.asyncDep && !r.asyncResolved) {
				t.el = e.el, t.placeholder = e.placeholder, de(r, t, n);
				return;
			}
			r.next = t, r.update();
		} else t.el = e.el, t.placeholder = e.placeholder, r.vnode = t;
	}, ue = (e, t, n, r, i, a, o) => {
		let s = () => {
			if (e.isMounted) {
				let { next: t, bu: n, u: r, parent: s, vnode: c } = e;
				{
					let n = Pr(e);
					if (n) {
						t && (t.el = c.el, de(e, t, o)), n.asyncDep.then(() => {
							let t = () => {
								e.job.flags & 8 || (i && i.pendingBranch ? K(t, i) : l());
							};
							t.flags = 48, K(t, i);
						});
						return;
					}
				}
				let u = t, d;
				Ar(e, !1), t ? (t.el = c.el, de(e, t, o)) : t = c, n && ce(n), (d = t.props && t.props.onVnodeBeforeUpdate) && Z(d, s, t, c), Ar(e, !0);
				let f = nr(e), p = e.subTree;
				e.subTree = f, v(p, f, m(p.el || Ir(p)), xe(p), e, i, a), t.el = f.el, u === null && lr(e, f.el), r && K(r, i), (d = t.props && t.props.onVnodeUpdated) && K(() => Z(d, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = Vn(t);
				if (Ar(e, !1), l && ce(l), !m && (o = c && c.onVnodeBeforeMount) && Z(o, d, t), Ar(e, !0), s && Te) {
					let t = () => {
						e.subTree = nr(e), Te(s, e.subTree, e, i, null);
					};
					m && p.__asyncHydrate ? p.__asyncHydrate(s, e, t) : t();
				} else {
					f.ce && f.ce._hasShadowRoot() && f.ce._injectChildStyle(p, e.parent ? e.parent.type : void 0);
					let o = e.subTree = nr(e);
					v(null, o, n, r, e, i, a), t.el = o.el;
				}
				if (u && K(u, i), !m && (o = c && c.onVnodeMounted)) {
					let e = t;
					K(() => Z(o, d, e), i);
				}
				(t.shapeFlag & 256 || d && Vn(d.vnode) && d.vnode.shapeFlag & 256) && e.a && K(e.a, i), e.isMounted = !0, t = n = r = null;
			}
		};
		e.scope.on();
		let c = e.effect = new Ae(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => dn(u), Ar(e, !0), l();
	}, de = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, mr(e, t.props, r, n), Er(e, t.children, n), We(), mn(e), Ge();
	}, pe = (e, t, n, r, i, a, o, s, c = !1) => {
		let l = e && e.children, u = e ? e.shapeFlag : 0, d = t.children, { patchFlag: f, shapeFlag: m } = t;
		if (f > 0) {
			if (f & 128) {
				he(l, d, n, r, i, a, o, s, c);
				return;
			}
			if (f & 256) {
				me(l, d, n, r, i, a, o, s, c);
				return;
			}
		}
		m & 8 ? (u & 16 && be(l, i, a), d !== l && p(n, d)) : u & 16 ? m & 16 ? he(l, d, n, r, i, a, o, s, c) : be(l, i, a, !0) : (u & 8 && p(n, ""), m & 16 && re(d, n, r, i, a, o, s, c));
	}, me = (e, t, r, i, a, o, s, c, l) => {
		e ||= n, t ||= n;
		let u = e.length, d = t.length, f = Math.min(u, d), p = 0;
		for (; p < f; p++) {
			let n = t[p] = l ? ni(t[p]) : X(t[p]);
			v(e[p], n, r, null, a, o, s, c, l);
		}
		u > d ? be(e, a, o, !0, !1, f) : re(t, r, i, a, o, s, c, l, f);
	}, he = (e, t, r, i, a, o, s, c, l) => {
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
		} else if (u > p) for (; u <= f;) D(e[u], a, o, !0), u++;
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
					D(n, a, o, !0);
					continue;
				}
				let i;
				if (n.key != null) i = g.get(n.key);
				else for (_ = h; _ <= p; _++) if (C[_ - h] === 0 && Jr(n, t[_])) {
					i = _;
					break;
				}
				i === void 0 ? D(n, a, o, !0) : (C[i - h] = u + 1, i >= S ? S = i : x = !0, v(n, t[i], r, null, a, o, s, c, l), y++);
			}
			let w = x ? Nr(C) : n;
			for (_ = w.length - 1, u = b - 1; u >= 0; u--) {
				let e = h + u, n = t[e], f = t[e + 1], p = e + 1 < d ? f.el || Ir(f) : i;
				C[u] === 0 ? v(null, n, r, p, a, o, s, c, l) : x && (_ < 0 || u !== w[_] ? ge(n, r, p, 2) : _--);
			}
		}
	}, ge = (e, t, n, r, i = null) => {
		let { el: a, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) ge(e.component.subTree, t, n, r);
		else if (d & 128) e.suspense.move(t, n, r);
		else if (d & 64) c.move(e, t, n, Ce);
		else if (c === q) {
			o(a, t, n);
			for (let e = 0; e < u.length; e++) ge(u[e], t, n, r);
			o(e.anchor, t, n);
		} else if (c === Vr) S(e, t, n);
		else if (r !== 2 && d & 1 && l) {
			if (r === 0) l.persisted && !a[jn] ? o(a, t, n) : (l.beforeEnter(a), o(a, t, n), K(() => l.enter(a), i));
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
	}, D = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (We(), zn(s, null, n, e, !0), Ge()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256 && t.ctx.deactivate(e)) return;
		let h = u & 1 && f, g = !Vn(e), _;
		if (g && (_ = o && o.onVnodeBeforeUnmount) && Z(_, t, e), u & 6) ye(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && Cn(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, Ce, r) : l && !l.hasOnce && (a !== q || d > 0 && d & 64) ? be(l, t, n, !1, !0) : (a === q && d & 384 || !i && u & 16) && be(c, t, n), r && _e(e);
		}
		let v = m != null && p == null;
		(g && (_ = o && o.onVnodeUnmounted) || h || v) && K(() => {
			_ && Z(_, t, e), h && Cn(e, null, t, "unmounted"), v && (e.el = null);
		}, n);
	}, _e = (e) => {
		let { type: t, el: n, anchor: r, transition: i } = e, a = t === q;
		if (a && !i) {
			ve(n, r);
			return;
		}
		if (t === Vr) {
			C(e), i && !i.persisted && i.afterLeave && i.afterLeave();
			return;
		}
		let o = a ? Fn(e) : e, c = () => {
			a ? m(n) && ve(n, r) : s(n), i && !i.persisted && i.afterLeave && i.afterLeave();
		};
		if (o && o.shapeFlag & 1 && i && !i.persisted) {
			let { leave: e, delayLeave: t } = i, n = o.el, r = () => e(n, c);
			t ? t(n, c, r) : r();
		} else c();
	}, ve = (e, t) => {
		let n;
		for (; e !== t;) n = h(e), s(e), e = n;
		s(t);
	}, ye = (e, t, n) => {
		let { bum: r, scope: i, job: a, subTree: o, um: s, m: c, a: l } = e;
		Fr(c), Fr(l), r && ce(r), i.stop(), a ? (a.flags |= 8, D(o, e, t, n)) : o && (o.transition = e.vnode.transition, D(o, e, t, n)), s && K(s, t);
		let u = () => {
			e.isUnmounted = !0;
		};
		u.flags = 16, K(u, t);
	}, be = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) D(e[o], t, n, r, i);
	}, xe = (e) => {
		if (e.shapeFlag & 6) return xe(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = h(e.anchor || e.el), n = t && t[kn];
		return n ? h(n) : t;
	}, Se = (e, t, n) => {
		_n(() => {
			e == null ? t._vnode && D(t._vnode, null, null, !0) : v(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : si());
	}, Ce = {
		p: v,
		um: D,
		m: ge,
		r: _e,
		mt: E,
		mc: re,
		pc: pe,
		pbc: ie,
		n: xe,
		o: e
	}, we, Te;
	return i && ([we, Te] = i(Ce)), {
		render: Se,
		hydrate: we,
		createApp: Xn(Se, we)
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
	if (d(r) && d(i)) for (let e = 0; e < r.length; e++) {
		let t = r[e], a = i[e];
		a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[e] = ni(i[e]), a.el = t.el), !n && a.patchFlag !== -2 && Mr(t, a)), a.type === Br && (a.patchFlag === -1 && (a = i[e] = ni(a)), a.el = t.el), a.type === J && !a.el && (a.el = t.el);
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
	t && t.pendingBranch ? d(e) ? t.effects.push(...e) : t.effects.push(e) : pn(e);
}
var q = /* @__PURE__ */ Symbol.for("v-fgt"), Br = /* @__PURE__ */ Symbol.for("v-txt"), J = /* @__PURE__ */ Symbol.for("v-cmt"), Vr = /* @__PURE__ */ Symbol.for("v-stc"), Hr = [], Ur = null;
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
var Yr = ({ key: e }) => e ?? null, Xr = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : g(e) || /* @__PURE__ */ z(e) || h(e) ? {
	i: G,
	r: e,
	k: t,
	f: !!n
} : e);
function Zr(e, t = null, n = null, r = 0, i = null, a = e === q ? 0 : 1, o = !1, s = !1) {
	let c = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e,
		props: t,
		key: t && Yr(t),
		ref: t && Xr(t),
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
		ctx: G
	};
	return s ? (ri(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= g(n) ? 8 : 16), Gr > 0 && !o && Ur && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && Ur.push(c), c;
}
var Y = Qr;
function Qr(e, t = null, n = null, r = 0, i = null, a = !1) {
	if (e && e !== Un || (e = J), qr(e)) {
		let r = ei(e, t, !0);
		return n && ri(r, n), Gr > 0 && !a && Ur && (r.shapeFlag & 6 ? Ur[Ur.indexOf(e)] = r : Ur.push(r)), r.patchFlag = -2, r;
	}
	if (Ti(e) && (e = e.__vccOpts), t) {
		t = $r(t);
		let { class: e, style: n } = t;
		e && !g(e) && (t.class = _e(e)), v(n) && (/* @__PURE__ */ Rt(n) && !d(n) && (n = s({}, n)), t.style = pe(n));
	}
	let o = g(e) ? 1 : Lr(e) ? 128 : An(e) ? 64 : v(e) ? 4 : h(e) ? 2 : 0;
	return Zr(e, t, n, r, i, o, a, !0);
}
function $r(e) {
	return e ? /* @__PURE__ */ Rt(e) ? s({}, e) : fr(e) ? s({}, e[xi] || e) : e : null;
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
		patchFlag: t && e.type !== q ? o === -1 ? 16 : o | 16 : o,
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
	return c && r && Pn(u, c.clone(u)), u;
}
function ti(e = " ", t = 0) {
	return Y(Br, null, e, t);
}
function X(e) {
	return e == null || typeof e == "boolean" ? Y(J) : d(e) ? Y(q, null, e.slice()) : qr(e) ? ni(e) : Y(Br, null, String(e));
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
			!r && !fr(t) ? t._ctx = G : r === 3 && G && (G.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
		}
	} else if (h(t)) {
		if (r & 65) {
			ri(e, { default: t });
			return;
		}
		t = {
			default: t,
			_ctx: G
		}, n = 32;
	} else t = String(t), r & 64 ? (n = 16, t = [ti(t)]) : n = 8;
	e.children = t, e.shapeFlag |= n;
}
function ii(...e) {
	let t = {};
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (let e in r) if (e === "class") t.class !== r.class && (t.class = _e([t.class, r.class]));
		else if (e === "style") t.style = pe([t.style, r.style]);
		else if (a(e)) {
			let n = t[e], i = r[e];
			i && n !== i && !(d(n) && n.includes(i)) ? t[e] = n ? [].concat(n, i) : i : i == null && n == null && !o(e) && (t[e] = i);
		} else e !== "" && (t[e] = r[e]);
	}
	return t;
}
function Z(e, t, n, r = null) {
	V(e, t, 7, [n, r]);
}
var ai = /* @__PURE__ */ Jn(), oi = 0;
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
		scope: new De(!0),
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
		propsOptions: _r(i, a),
		emitsOptions: er(i, a),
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
	return o.ctx = { _: o }, o.root = n ? n.root : o, o.emit = $n.bind(null, o), e.ce && e.ce(o), o;
}
var li = null, ui = () => li || G, di, fi;
{
	let e = fe(), t = (t, n) => {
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
	pr(e, r, a, t), Tr(e, i, n || t);
	let o = a ? vi(e, t) : void 0;
	return t && fi(!1), o;
}
function vi(e, t) {
	let n = e.type;
	e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, qn);
	let { setup: r } = n;
	if (r) {
		We();
		let n = e.setupContext = r.length > 1 ? Ci(e) : null, i = pi(e), a = tn(r, e, 0, [e.props, n]), o = y(a);
		if (Ge(), i(), (o || e.sp) && !Vn(e) && In(e), o) {
			if (a.then(mi, mi), t) return a.then((n) => {
				fi(!0);
				try {
					yi(e, n, t);
				} finally {
					fi(!1);
				}
			}).catch((t) => {
				nn(t, e, 0, void 0, !0), e.ssrRender = (e, t) => t("<!---->");
			});
			e.asyncDep = a;
		} else yi(e, a, t);
	} else bi(e, t);
}
function yi(e, t, n) {
	h(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : v(t) && (e.setupState = Kt(t)), bi(e, n);
}
function bi(e, t, n) {
	let i = e.type;
	e.render ||= i.render || r;
}
var xi = /* @__PURE__ */ Symbol(), Si = { get(e, t) {
	return j(e, "get", ""), t === xi ? e : e[t];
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
	return e.exposed ? e.exposeProxy ||= new Proxy(Kt(zt(e.exposed)), {
		get(t, n) {
			if (n in t) return t[n];
			if (n in Gn) return Gn[n](e);
		},
		has(e, t) {
			return t in e || t in Gn;
		}
	}) : e.proxy;
}
function Ti(e) {
	return h(e) && "__vccOpts" in e;
}
var Ei = (e, t) => /* @__PURE__ */ Jt(e, t, gi);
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
		Ui.test(n) ? e.setProperty(ae(r), n.replace(Ui, ""), "important") : e[r] = n;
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
	let r = T(t);
	if (r !== "filter" && r in e) return Ki[t] = r;
	r = oe(r);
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
function Xi(e, t, n, r, i, a = ye(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Yi, t.slice(6, t.length)) : e.setAttributeNS(Yi, t, n) : n == null || a && !be(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : _(n) ? String(n) : n);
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
		r === "boolean" ? n = be(n) : n == null && r === "string" ? (n = "", o = !0) : r === "number" && (n = 0, o = !0);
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
	return [e[2] === ":" ? e.slice(3) : ae(e.slice(2)), t];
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
				e && V(e, t, 5, a);
			}
		} else V(r, t, 5, [e]);
	};
	return n.value = e, n.attached = sa(), n;
}
var la = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, ua = (e, t, n, r, i, s) => {
	let c = i === "svg";
	t === "class" ? Li(e, r, c) : t === "style" ? Hi(e, n, r) : a(t) ? o(t) || ta(e, t, n, r, s) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : da(e, t, r, c)) ? (Zi(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || Xi(e, t, r, c, s, t !== "value")) : e._isVueCE && (fa(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !g(r))) ? Zi(e, T(t), r, s, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), Xi(e, t, r, c));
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
	let r = T(t);
	return Array.isArray(n) ? n.some((e) => T(e) === r) : Object.keys(n).some((e) => T(e) === r);
}
var pa = /* @__PURE__ */ s({ patchProp: ua }, Fi), ma;
function ha() {
	return ma ||= Dr(pa);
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
// admin-src/builder/history.ts
var ya = class {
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
// admin-src/builder/autosave.ts
function ba(e, t, n, r, i, a) {
	let o = e.elements.namedItem("version"), s = e.elements.namedItem("csrf"), c = /* @__PURE__ */ B("");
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
	let r = /* @__PURE__ */ Vt([]), i, a;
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
			let s = /* @__PURE__ */ B(""), c = /* @__PURE__ */ B(!1), l = /* @__PURE__ */ B(""), u = /* @__PURE__ */ B(null), d = /* @__PURE__ */ B(a[0]?.id ?? ""), f = /* @__PURE__ */ B(!1), p = /* @__PURE__ */ B(""), m = r.length >= 50, h = Ei(() => {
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
			let l = document.createElement("div"), u = r[i] ?? structuredClone(a.default), d = /* @__PURE__ */ B(s[0]?.value ?? ""), f = /* @__PURE__ */ B(!1), p = /* @__PURE__ */ B("");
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
	$(null, e), $(Q(q, t.map((e, t) => Q("fieldset", Fa(e), [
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
function Ba(e) {
	return Array.isArray(e) && e.every((e) => za(e, [
		"text",
		"format",
		"link",
		"image",
		"alt"
	]));
}
function Va(e) {
	return Array.isArray(e) && e.every((e) => {
		if (!za(e, [
			"type",
			"segments",
			"rows"
		]) || !Ba(e.segments ?? [])) return !1;
		let t = e.rows ?? [];
		return Array.isArray(t) && ((e.type ?? "paragraph") === "table" || t.length === 0) && t.every((e) => za(e, ["cells"]) && Array.isArray(e.cells ?? []) && (e.cells ?? []).every((e) => za(e, ["header", "segments"]) && Ba(e.segments ?? [])));
	});
}
function Ha(e, t, n, r) {
	let i = [];
	return {
		mount(a, o, s) {
			let c = document.createElement("div"), l = /* @__PURE__ */ B(null), u = /* @__PURE__ */ B(!1), d = /* @__PURE__ */ B(!1), f = /* @__PURE__ */ B(""), p, m = !1;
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
// admin-src/builder/history-controls.ts
function Ua(e, t, n) {
	let r = new ya(t), i = /* @__PURE__ */ Vt(0);
	function a(t) {
		let a = r.step(t);
		a !== null && (i.value++, n(a), ln(() => {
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
export { ba as createBuilderAutosave, Ua as createBuilderHistory, Oa as createCanvasDrag, Sa as createCanvasNavigation, Pa as createEmbeddedFields, xa as createLivePreview, Ta as createResponsiveControls, Ea as createStructureControls, Ha as createVisualEditors, ja as createWidgetFields, Da as createWidgetInserters, Ma as createWidgetRepeaters, Ra as renderLayoutCanvas };
