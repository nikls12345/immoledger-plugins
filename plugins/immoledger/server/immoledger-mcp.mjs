// ImmoLedger-MCP - gebaut aus lokal/mcp.mts. Nur lesend.
import { existsSync, readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { parseArgs } from "node:util";

// ../Portal-ki/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/util.js
function getEnumValues(entries) {
	const numericValues = Object.values(entries).filter((v) => typeof v === "number");
	return Object.entries(entries).filter(([k, _]) => numericValues.indexOf(+k) === -1).map(([_, v]) => v);
}
function joinValues(array, separator = "|") {
	return array.map((val) => stringifyPrimitive(val)).join(separator);
}
function jsonStringifyReplacer(_, value) {
	if (typeof value === "bigint") return value.toString();
	return value;
}
var Cached = class {
	constructor(getter) {
		this._getter = getter;
		this._value = void 0;
	}
	get value() {
		const getter = this._getter;
		if (getter !== void 0) {
			this._value = getter();
			this._getter = void 0;
		}
		return this._value;
	}
};
function cached(getter) {
	return new Cached(getter);
}
function nullish(input) {
	return input === null || input === void 0;
}
function cleanRegex(source) {
	const start = source.startsWith("^") ? 1 : 0;
	const end = source.endsWith("$") ? source.length - 1 : source.length;
	return source.slice(start, end);
}
function floatSafeRemainder(val, step) {
	const ratio = val / step;
	const roundedRatio = Math.round(ratio);
	const tolerance = 4 * Number.EPSILON * Math.max(Math.abs(ratio), 1);
	if (Math.abs(ratio - roundedRatio) < tolerance) return 0;
	return ratio - roundedRatio;
}
function assignProp(target, prop, value) {
	Object.defineProperty(target, prop, {
		value,
		writable: true,
		enumerable: true,
		configurable: true
	});
}
/**
* Whichever object a def's `shape` currently answers from: the one the caller passed until the first read, the frozen copy after it.
*
* Its keys and descriptors read without invoking anything, which is what lets a discriminated union check its discriminator, and the cycle walk read a shape, without resolving a getter that references the schema being constructed. A def that answers `shape` from an accessor of its own has none.
*/
function rawShape(def) {
	const desc = Object.getOwnPropertyDescriptor(def, "shape");
	return desc?.get ? desc.get.raw : desc?.value;
}
function sourceShape(schema) {
	return rawShape(schema._zod.def) ?? schema._zod.def.shape;
}
function deferProp(target, key, getter) {
	Object.defineProperty(target, key, {
		get() {
			const value = getter();
			assignProp(this, key, value);
			return value;
		},
		enumerable: true,
		configurable: true
	});
}
function putProp(target, key, value) {
	if (key in target) assignProp(target, key, value);
	else target[key] = value;
}
/**
* Copies `keys` of `source`'s shape onto `target`, each value passed through `wrap`.
*
* A key the source has resolved is copied through now, so the derived shape states it outright and nothing has to resolve it to learn what it holds. A key the source still defers stays deferred, and reads back through the source's own `shape`, so it resolves once and both shapes get that one schema.
*/
function mirrorShape(target, source, keys, wrap) {
	const raw = sourceShape(source);
	for (const key of keys) {
		const desc = Object.getOwnPropertyDescriptor(raw, key);
		if (!desc.enumerable) continue;
		if (desc.get) deferProp(target, key, () => {
			const value = source._zod.def.shape[key];
			return wrap ? wrap(value, key) : value;
		});
		else putProp(target, key, wrap ? wrap(desc.value, key) : desc.value);
	}
}
function mirrorProps(target, source) {
	for (const key of Reflect.ownKeys(source)) {
		const desc = Object.getOwnPropertyDescriptor(source, key);
		if (!desc.enumerable) continue;
		if (desc.get) deferProp(target, key, () => source[key]);
		else putProp(target, key, desc.value);
	}
}
function mergeDefs(...defs) {
	const mergedDescriptors = {};
	for (const def of defs) {
		const descriptors = Object.getOwnPropertyDescriptors(def);
		Object.assign(mergedDescriptors, descriptors);
	}
	return Object.defineProperties({}, mergedDescriptors);
}
function esc(str) {
	return JSON.stringify(str);
}
function slugify(input) {
	return input.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
const captureStackTrace = "captureStackTrace" in Error ? Error.captureStackTrace : (..._args) => {};
function isObject(data) {
	return typeof data === "object" && data !== null && !Array.isArray(data);
}
const allowsEval = /* @__PURE__*/ cached(() => {
	if (globalConfig.jitless) return false;
	if (typeof navigator !== "undefined" && navigator?.userAgent?.includes("Cloudflare")) return false;
	try {
		new Function("");
		return true;
	} catch (_) {
		return false;
	}
});
function isPlainObject(o) {
	if (isObject(o) === false) return false;
	const ctor = o.constructor;
	if (ctor === void 0) return true;
	if (typeof ctor !== "function") return true;
	const prot = ctor.prototype;
	if (isObject(prot) === false) return false;
	if (Object.prototype.hasOwnProperty.call(prot, "isPrototypeOf") === false) return false;
	return true;
}
function shallowClone(o) {
	if (isPlainObject(o)) return { ...o };
	if (Array.isArray(o)) return [...o];
	if (o instanceof Map) return new Map(o);
	if (o instanceof Set) return new Set(o);
	return o;
}
const propertyKeyTypes = /* @__PURE__*/ new Set([
	"string",
	"number",
	"symbol"
]);
function escapeRegex(str) {
	return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function clone(inst, def, params) {
	const cl = new inst._zod.constr(def ?? inst._zod.def);
	if (!def || params?.parent) cl._zod.parent = inst;
	return cl;
}
function normalizeParams(_params) {
	const params = _params;
	if (!params) return {};
	if (typeof params === "string") return { error: () => params };
	if (params?.message !== void 0) {
		if (params?.error !== void 0) throw new Error("Cannot specify both `message` and `error` params");
		params.error = params.message;
	}
	delete params.message;
	if (typeof params.error === "string") return {
		...params,
		error: () => params.error
	};
	return params;
}
function stringifyPrimitive(value) {
	if (typeof value === "bigint") return value.toString() + "n";
	if (typeof value === "string") return `"${value}"`;
	return `${value}`;
}
function optionalKeys(shape) {
	return Object.keys(shape).filter((k) => {
		return shape[k]._zod.optin !== void 0 && shape[k]._zod.optout === "optional";
	});
}
const NUMBER_FORMAT_RANGES = /*@__PURE__*/ (() => ({
	safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
	int32: [-0x80000000, 0x7fffffff],
	uint32: [0, 0xffffffff],
	float32: [-34028234663852886e22, 34028234663852886e22],
	float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}))();
const BIGINT_FORMAT_RANGES = {
	int64: [/* @__PURE__*/ BigInt("-9223372036854775808"), /* @__PURE__*/ BigInt("9223372036854775807")],
	uint64: [/* @__PURE__*/ BigInt(0), /* @__PURE__*/ BigInt("18446744073709551615")]
};
function pick(schema, mask) {
	const currDef = schema._zod.def;
	const checks = currDef.checks;
	if (checks && checks.length > 0) throw new Error(".pick() cannot be used on object schemas containing refinements");
	const newShape = {};
	mirrorShape(newShape, schema, maskedKeys(schema, mask));
	return clone(schema, mergeDefs(currDef, {
		shape: newShape,
		checks: []
	}));
}
function maskedKeys(schema, mask) {
	const raw = sourceShape(schema);
	const keys = [];
	for (const key of Reflect.ownKeys(mask)) {
		if (!Object.getOwnPropertyDescriptor(raw, key)?.enumerable) throw new Error(`Unrecognized key: "${String(key)}"`);
		if (mask[key]) keys.push(key);
	}
	return keys;
}
function omit(schema, mask) {
	const currDef = schema._zod.def;
	const checks = currDef.checks;
	if (checks && checks.length > 0) throw new Error(".omit() cannot be used on object schemas containing refinements");
	const omitted = new Set(maskedKeys(schema, mask));
	const newShape = {};
	mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)).filter((key) => !omitted.has(key)));
	return clone(schema, mergeDefs(currDef, {
		shape: newShape,
		checks: []
	}));
}
function extend(schema, shape) {
	if (!isPlainObject(shape)) throw new Error("Invalid input to extend: expected a plain object");
	const checks = schema._zod.def.checks;
	if (checks && checks.length > 0) {
		const existingShape = sourceShape(schema);
		for (const key of Reflect.ownKeys(shape)) if (Object.getOwnPropertyDescriptor(existingShape, key) !== void 0) throw new Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
	}
	return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function extended(schema, shape) {
	const newShape = {};
	mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)));
	mirrorProps(newShape, shape);
	return newShape;
}
function safeExtend(schema, shape) {
	if (!isPlainObject(shape)) throw new Error("Invalid input to safeExtend: expected a plain object");
	return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function merge(a, b) {
	if (!b?._zod?.def) throw new Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
	if (a._zod.def.checks?.length) throw new Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
	const newShape = {};
	mirrorShape(newShape, a, Reflect.ownKeys(sourceShape(a)));
	mirrorShape(newShape, b, Reflect.ownKeys(sourceShape(b)));
	return clone(a, mergeDefs(a._zod.def, {
		shape: newShape,
		get catchall() {
			return b._zod.def.catchall;
		},
		checks: b._zod.def.checks ?? []
	}));
}
function partial(Class, schema, mask, name = "partial") {
	const checks = schema._zod.def.checks;
	if (checks && checks.length > 0) throw new Error(`.${name}() cannot be used on object schemas containing refinements`);
	const selected = mask ? new Set(maskedKeys(schema, mask)) : void 0;
	const newShape = {};
	mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), Class && ((value, key) => selected && !selected.has(key) ? value : new Class({
		type: "optional",
		innerType: value
	})));
	return clone(schema, mergeDefs(schema._zod.def, {
		shape: newShape,
		checks: []
	}));
}
function required(Class, schema, mask) {
	const selected = mask ? new Set(maskedKeys(schema, mask)) : void 0;
	const newShape = {};
	mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), (value, key) => selected && !selected.has(key) ? value : new Class({
		type: "nonoptional",
		innerType: value
	}));
	return clone(schema, mergeDefs(schema._zod.def, { shape: newShape }));
}
function aborted(x, startIndex = 0) {
	if (x.aborted === true) return true;
	for (let i = startIndex; i < x.issues.length; i++) if (x.issues[i]?.continue !== true) return true;
	return false;
}
function explicitlyAborted(x, startIndex = 0) {
	if (x.aborted === true) return true;
	for (let i = startIndex; i < x.issues.length; i++) if (x.issues[i]?.continue === false) return true;
	return false;
}
function prefixIssues(path, issues) {
	return issues.map((iss) => {
		var _a;
		(_a = iss).path ?? (_a.path = []);
		iss.path.unshift(path);
		return iss;
	});
}
function unwrapMessage(message) {
	return typeof message === "string" ? message : message?.message;
}
/** The leading size checks of `defChecks` that set an upper bound, each paired with it. */
function sizeCaps(defChecks) {
	const caps = [];
	for (const ch of defChecks ?? []) {
		const d = ch._zod.def;
		if (!/_(length|size)$|_equals$/.test(d.check)) break;
		const max = d.maximum ?? d.length ?? d.size;
		if (max >= 0) caps.push([max, ch]);
	}
	return caps;
}
function attachSchema(issues, start, inst) {
	var _a;
	for (let i = start; i < issues.length; i++) (_a = issues[i]).schema ?? (_a.schema = inst);
}
function finalizeIssue(iss, ctx, config) {
	var _a;
	const traits = iss.inst?._zod?.traits;
	if (traits?.has("$ZodType")) {
		if (traits.has("$ZodCheck")) (_a = iss).schema ?? (_a.schema = iss.inst);
		else iss.schema = iss.inst;
	}
	const schemaError = iss.schema !== iss.inst ? iss.schema?._zod.def?.error : void 0;
	const message = iss.message ? iss.message : unwrapMessage(iss.inst?._zod.def?.error?.(iss)) ?? unwrapMessage(schemaError?.(iss)) ?? unwrapMessage(ctx?.error?.(iss)) ?? unwrapMessage(config.customError?.(iss)) ?? unwrapMessage(config.localeError?.(iss)) ?? "Invalid input";
	const full = {};
	for (const k of Object.keys(iss)) {
		if (k === "inst" || k === "schema" || k === "continue" || k === "input" || k === "__proto__") continue;
		full[k] = iss[k];
	}
	full.path ?? (full.path = []);
	full.message = message;
	if (ctx?.reportInput) full.input = iss.input;
	return full;
}
const highSurrogate = /[\uD800-\uDBFF]/;
function codePointLength(str) {
	const units = str.length;
	if (!highSurrogate.test(str)) return units;
	let count = units;
	for (let i = 0; i < units - 1; i++) if ((str.charCodeAt(i) & 64512) === 55296 && (str.charCodeAt(i + 1) & 64512) === 56320) {
		count--;
		i++;
	}
	return count;
}
function getLengthableOrigin(input) {
	if (Array.isArray(input)) return "array";
	if (typeof input === "string") return "string";
	return "unknown";
}
function parsedType(data) {
	const t = typeof data;
	switch (t) {
		case "number": return Number.isNaN(data) ? "nan" : "number";
		case "object": {
			if (data === null) return "null";
			if (Array.isArray(data)) return "array";
			const obj = data;
			if (obj && Object.getPrototypeOf(obj) !== Object.prototype && "constructor" in obj && obj.constructor) return obj.constructor.name;
		}
	}
	return t;
}
function issue(...args) {
	const [iss, input, inst] = args;
	if (typeof iss === "string") return {
		message: iss,
		code: "custom",
		input,
		inst
	};
	return { ...iss };
}
/**
* Installs a trait's members on its prototype. Each value builds that member for the instance on first read; the built value shadows the accessor as an own property, so a detached `const { parse } = schema` keeps working.
*
* Call this from a `proto` initializer, which runs once per prototype — never per instance.
*/
function members(proto, table) {
	for (const key in table) {
		const desc = Object.getOwnPropertyDescriptor(table, key);
		if (desc.get) Object.defineProperty(proto, key, {
			...desc,
			enumerable: false
		});
		else defineBound(proto, key, desc.value);
	}
}
/** Shadows a prototype member with an own value, so a getter that builds from the instance runs once. */
function own(inst, key, value, enumerable = true) {
	Object.defineProperty(inst, key, {
		configurable: true,
		writable: true,
		enumerable,
		value
	});
	return value;
}
/** Like {@link own}, for a member that was never an own data property and has to stay out of `Object.keys`. */
function hide(inst, key, value) {
	return own(inst, key, value, false);
}
/** Adds members a table derives from the instance: each builds on first read and shadows as own data, and assignment shadows the same way, as when these were own properties. */
/* @__NO_SIDE_EFFECTS__ */
function derived(computes, table) {
	for (const key in computes) {
		const compute = computes[key];
		Object.defineProperty(table, key, {
			configurable: true,
			enumerable: true,
			get() {
				return own(this, key, compute(this));
			},
			set(value) {
				own(this, key, value);
			}
		});
	}
	return table;
}
function defineBound(proto, key, fn) {
	Object.defineProperty(proto, key, {
		configurable: true,
		get() {
			return this == null ? fn : own(this, key, fn.bind(this));
		},
		set(value) {
			own(this, key, value);
		}
	});
}
/** Returns the prototype to install on, or `undefined` if this group is already installed on it. */
function claim(inst, sentinel) {
	const proto = Object.getPrototypeOf(inst);
	return sentinel in proto ? void 0 : proto;
}
let installing;
let broke = false;
const breaker = {
	configurable: true,
	get() {
		broke = true;
	}
};
/**
* Installs a lazily-derived internal on the `_zod` prototype of `inst`'s
* constructor, computed from the internals object itself and cached there on
* first read. One accessor per constructor rather than one per instance.
*/
function defineLazyInternal(inst, key, compute) {
	const proto = Object.getPrototypeOf(inst._zod);
	if (key in proto && installing !== inst._zod) {
		installing = void 0;
		return;
	}
	installing = inst._zod;
	Object.defineProperty(proto, key, {
		configurable: true,
		get() {
			Object.defineProperty(this, key, breaker);
			const outer = broke;
			broke = false;
			try {
				const value = compute(this);
				if (broke) delete this[key];
				else Object.defineProperty(this, key, {
					configurable: true,
					writable: true,
					value
				});
				broke = broke || outer;
				return value;
			} catch (err) {
				delete this[key];
				broke = broke || outer;
				throw err;
			}
		},
		set(value) {
			Object.defineProperty(this, key, {
				configurable: true,
				writable: true,
				value
			});
		}
	});
}
/**
* Installs `key` on `inst`'s prototype, computed by `make` on first read and cached there as an own
* data property. One accessor per constructor rather than one per instance, because an own accessor
* puts every instance after the first into v8 dictionary mode. The key doubles as the sentinel.
*/
function installLazyProp(inst, key, make, enumerable) {
	const proto = claim(inst, key);
	if (!proto) return;
	Object.defineProperty(proto, key, {
		configurable: true,
		get() {
			const desc = {
				configurable: true,
				writable: true,
				enumerable,
				value: void 0
			};
			Object.defineProperty(this, key, desc);
			desc.value = make(this);
			Object.defineProperty(this, key, desc);
			return desc.value;
		},
		set(value) {
			Object.defineProperty(this, key, {
				configurable: true,
				writable: true,
				enumerable,
				value
			});
		}
	});
}
/** Marks the thunk `_catch` synthesises for a constant catch value. `Function.length` cannot tell that thunk from a user callback — rest and defaulted parameters both report arity 0 — and a user callback reads `ctx.error`, whose issues only finalize correctly against the caller's per-parse error map. Provenance can say what arity cannot. A plain string key rather than `Symbol.for`, whose call at module scope no bundler can prove pure — the same shape that anchored `urlCanParse` into every build. */
const CONSTANT_CATCH = "~constantCatch";
/** Wraps a constant catch value in a thunk tagged with {@link CONSTANT_CATCH}. */
function constantCatch(value) {
	const fn = () => value;
	fn[CONSTANT_CATCH] = true;
	return fn;
}

// ../Portal-ki/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/core.js
var _a$1;
const _zodDesc = {
	value: void 0,
	enumerable: false
};
let _E = "captureStackTrace" in Error ? Error : null;
function newError(Definition) {
	const E = _E;
	if (E) {
		const saved = E.stackTraceLimit;
		if (typeof saved === "number") {
			try {
				E.stackTraceLimit = 0;
			} catch {
				_E = null;
				return new Definition();
			}
			try {
				return new Definition();
			} finally {
				E.stackTraceLimit = saved;
			}
		}
	}
	return new Definition();
}
/* @__NO_SIDE_EFFECTS__ */
function $constructor(name, initializer, proto, params) {
	const zodProto = {};
	function Internals(def) {
		this.def = def;
		this.constr = _;
		this.traits = /* @__PURE__ */ new Set();
	}
	Internals.prototype = zodProto;
	const protoMembers = proto;
	const initialized = protoMembers && /* @__PURE__ */ new WeakSet();
	function init(inst, def) {
		if (!inst._zod) {
			_zodDesc.value = new Internals(def);
			try {
				Object.defineProperty(inst, "_zod", _zodDesc);
			} finally {
				_zodDesc.value = void 0;
			}
		} else if (inst._zod.traits.has(name)) return;
		inst._zod.traits.add(name);
		initializer(inst, def);
		if (initialized) {
			const own = Object.getPrototypeOf(inst);
			const ctorProto = inst._zod.constr.prototype;
			let up = own;
			while (up && up !== ctorProto) up = Object.getPrototypeOf(up);
			const target = up ?? own;
			if (!initialized.has(target)) {
				initialized.add(target);
				members(target, protoMembers);
			}
		}
		const proto = _.prototype;
		for (const k in proto) {
			if (!Object.prototype.hasOwnProperty.call(proto, k)) continue;
			if (!(k in inst)) inst[k] = proto[k].bind(inst);
		}
	}
	const Parent = params?.Parent ?? Object;
	class Definition extends Parent {}
	Object.defineProperty(Definition, "name", { value: name });
	function _(def) {
		const inst = params?.Parent ? newError(Definition) : this;
		init(inst, def);
		const deferred = inst._zod.deferred;
		if (deferred) {
			for (const fn of deferred) fn();
			inst._zod.deferred = void 0;
		}
		const pp = globalThis.__zod_globalConfig?.postProcessor;
		if (pp) pp(inst);
		return inst;
	}
	Object.defineProperty(_, "init", { value: init });
	Object.defineProperty(_, Symbol.hasInstance, { value: (inst) => {
		if (params?.Parent && inst instanceof params.Parent) return true;
		return inst?._zod?.traits?.has(name);
	} });
	Object.defineProperty(_, "name", { value: name });
	return _;
}
var $ZodAsyncError = class extends Error {
	constructor() {
		super(`Encountered Promise during synchronous parse. Use .parseAsync() instead.`);
	}
};
var $ZodEncodeError = class extends Error {
	constructor(name) {
		super(`Encountered unidirectional transform during encode: ${name}`);
		this.name = "ZodEncodeError";
	}
};
(_a$1 = globalThis).__zod_globalConfig ?? (_a$1.__zod_globalConfig = {});
const globalConfig = globalThis.__zod_globalConfig;
function config(newConfig) {
	if (newConfig) Object.assign(globalConfig, newConfig);
	return globalConfig;
}

// ../Portal-ki/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/errors.js
function _getMessage() {
	const internals = this._zod;
	internals.message ?? (internals.message = JSON.stringify(internals.def, jsonStringifyReplacer, 2));
	return internals.message;
}
function _setMessage(value) {
	this._zod.message = value;
}
const _messageDesc = {
	get: _getMessage,
	set: _setMessage,
	enumerable: true,
	configurable: true
};
const _issuesDesc = {
	value: void 0,
	enumerable: false
};
const _installedToString = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
const initializer$1 = (inst, def) => {
	inst.name = "$ZodError";
	_issuesDesc.value = def;
	Object.defineProperty(inst, "issues", _issuesDesc);
	_issuesDesc.value = void 0;
	Object.defineProperty(inst, "message", _messageDesc);
	const proto = Object.getPrototypeOf(inst);
	if (!_installedToString.has(proto)) {
		_installedToString.add(proto);
		Object.defineProperty(proto, "toString", {
			configurable: true,
			enumerable: false,
			get() {
				const value = () => this.message;
				Object.defineProperty(this, "toString", {
					value,
					configurable: true,
					writable: true
				});
				return value;
			},
			set(value) {
				Object.defineProperty(this, "toString", {
					value,
					configurable: true,
					writable: true
				});
			}
		});
	}
};
const $ZodError = /* @__PURE__ */ $constructor("$ZodError", initializer$1);
/** Get-or-create `obj[key]` as an own data property. A path segment naming an inherited member
* ("toString", "constructor") would otherwise read through to the prototype, and assigning
* "__proto__" would hit the setter instead of creating a key. */
function node(obj, key, make) {
	if (!Object.prototype.hasOwnProperty.call(obj, key)) {
		if (key === "__proto__") Object.defineProperty(obj, key, {
			value: make(),
			writable: true,
			enumerable: true,
			configurable: true
		});
		else obj[key] = make();
	}
	return obj[key];
}
function flattenError(error, mapper = (issue) => issue.message) {
	const fieldErrors = {};
	const formErrors = [];
	for (const sub of error.issues) if (sub.path.length > 0) node(fieldErrors, sub.path[0], () => []).push(mapper(sub));
	else formErrors.push(mapper(sub));
	return {
		formErrors,
		fieldErrors
	};
}
function formatError(error, mapper = (issue) => issue.message) {
	const fieldErrors = { _errors: [] };
	const processError = (error, path = []) => {
		for (const issue of error.issues) if (issue.code === "invalid_union" && issue.errors.length) issue.errors.map((issues) => processError({ issues }, [...path, ...issue.path]));
		else if (issue.code === "invalid_key") processError({ issues: issue.issues }, [...path, ...issue.path]);
		else if (issue.code === "invalid_element") processError({ issues: issue.issues }, [...path, ...issue.path]);
		else {
			const fullpath = [...path, ...issue.path];
			if (fullpath.length === 0) fieldErrors._errors.push(mapper(issue));
			else {
				let curr = fieldErrors;
				let i = 0;
				while (i < fullpath.length) {
					const el = fullpath[i];
					const terminal = i === fullpath.length - 1;
					if (el === "_errors") {
						if (terminal) curr._errors.push(mapper(issue));
						i++;
						continue;
					}
					if (!Object.prototype.hasOwnProperty.call(curr, el)) Object.defineProperty(curr, el, {
						value: { _errors: [] },
						enumerable: true,
						writable: true,
						configurable: true
					});
					const node = curr[el];
					if (terminal) node._errors.push(mapper(issue));
					curr = node;
					i++;
				}
			}
		}
	};
	processError(error);
	return fieldErrors;
}

// ../Portal-ki/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/parse.js
function finalizeParams(callee, params) {
	return {
		callee: params?.callee ?? callee,
		Err: params?.Err
	};
}
const _parse = (_Err) => {
	const fn = (schema, value, _ctx, _params) => {
		const ctx = _ctx ? {
			..._ctx,
			async: false
		} : { async: false };
		const result = schema._zod.run({
			value,
			issues: []
		}, ctx);
		if (result instanceof Promise) throw new $ZodAsyncError();
		if (result.issues.length) {
			const e = new ((_params?.Err) ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
			captureStackTrace(e, _params?.callee ?? fn);
			throw e;
		}
		return result.value;
	};
	return fn;
};
const _parseAsync = (_Err) => {
	const fn = async (schema, value, _ctx, params) => {
		const ctx = _ctx ? {
			..._ctx,
			async: true
		} : { async: true };
		let result = schema._zod.run({
			value,
			issues: []
		}, ctx);
		if (result instanceof Promise) result = await result;
		if (result.issues.length) {
			const e = new ((params?.Err) ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
			captureStackTrace(e, params?.callee ?? fn);
			throw e;
		}
		return result.value;
	};
	return fn;
};
const _safeParse = (_Err) => (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		async: false
	} : { async: false };
	const result = schema._zod.run({
		value,
		issues: []
	}, ctx);
	if (result instanceof Promise) throw new $ZodAsyncError();
	return result.issues.length ? failure(_Err, result.issues, ctx) : {
		success: true,
		data: result.value
	};
};
function failure(Err, issues, ctx) {
	let error;
	return {
		success: false,
		get error() {
			if (!error) {
				error = new Err(issues.map((iss) => finalizeIssue(iss, ctx, config())));
				issues = void 0;
				ctx = void 0;
			}
			return error;
		},
		set error(e) {
			error = e;
			issues = void 0;
			ctx = void 0;
		}
	};
}
const _safeParseAsync = (_Err) => async (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		async: true
	} : { async: true };
	let result = schema._zod.run({
		value,
		issues: []
	}, ctx);
	if (result instanceof Promise) result = await result;
	return result.issues.length ? failure(_Err, result.issues, ctx) : {
		success: true,
		data: result.value
	};
};
const COMPILE_INVALID = /* @__PURE__ */ Symbol.for("zod.compile.invalid");
const COMPILE_FALLBACK = /* @__PURE__ */ Symbol.for("zod.compile.fallback");
const validate = ((schema, value, _ctx) => {
	const validator = schema._zod.bag.validator;
	if (validator !== void 0) {
		if (validator(value) !== COMPILE_INVALID) return true;
		if (validator.definite === true && _ctx === void 0) return false;
	}
	return validateFallback(schema, value, _ctx);
});
function validateFallback(schema, value, _ctx) {
	const ctx = _ctx ? {
		..._ctx,
		async: false,
		abortEarly: true
	} : {
		async: false,
		abortEarly: true
	};
	const fallbackRun = schema._zod.bag.fallbackRun;
	let result;
	if (fallbackRun) {
		ctx[COMPILE_FALLBACK] = true;
		result = fallbackRun({
			value,
			issues: []
		}, ctx);
	} else result = schema._zod.run({
		value,
		issues: []
	}, ctx);
	if (result instanceof Promise) throw new $ZodAsyncError();
	return result.issues.length === 0;
}
const validateAsync$1 = async (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		async: true,
		abortEarly: true
	} : {
		async: true,
		abortEarly: true
	};
	let result = schema._zod.run({
		value,
		issues: []
	}, ctx);
	if (result instanceof Promise) result = await result;
	return result.issues.length === 0;
};
const _encode = (_Err) => {
	const parse = _parse(_Err);
	const fn = (schema, value, _ctx, _params) => {
		const ctx = _ctx ? {
			..._ctx,
			direction: "backward"
		} : { direction: "backward" };
		return parse(schema, value, ctx, finalizeParams(fn, _params));
	};
	return fn;
};
const _decode = (_Err) => {
	const parse = _parse(_Err);
	const fn = (schema, value, _ctx, _params) => {
		return parse(schema, value, _ctx, finalizeParams(fn, _params));
	};
	return fn;
};
const _encodeAsync = (_Err) => {
	const parseAsync = _parseAsync(_Err);
	const fn = async (schema, value, _ctx, _params) => {
		const ctx = _ctx ? {
			..._ctx,
			direction: "backward"
		} : { direction: "backward" };
		return await parseAsync(schema, value, ctx, finalizeParams(fn, _params));
	};
	return fn;
};
const _decodeAsync = (_Err) => {
	const parseAsync = _parseAsync(_Err);
	const fn = async (schema, value, _ctx, _params) => {
		return await parseAsync(schema, value, _ctx, finalizeParams(fn, _params));
	};
	return fn;
};
const _safeEncode = (_Err) => (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		direction: "backward"
	} : { direction: "backward" };
	return _safeParse(_Err)(schema, value, ctx);
};
const _safeDecode = (_Err) => (schema, value, _ctx) => {
	return _safeParse(_Err)(schema, value, _ctx);
};
const _safeEncodeAsync = (_Err) => async (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		direction: "backward"
	} : { direction: "backward" };
	return _safeParseAsync(_Err)(schema, value, ctx);
};
const _safeDecodeAsync = (_Err) => async (schema, value, _ctx) => {
	return _safeParseAsync(_Err)(schema, value, _ctx);
};

// ../Portal-ki/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/regexes.js
/**
* @deprecated CUID v1 is deprecated by its authors due to information leakage
* (timestamps embedded in the id). Use {@link cuid2} instead.
* See https://github.com/paralleldrive/cuid.
*/
const cuid = /^[cC][0-9a-z]{6,}$/;
const cuid2 = /^[0-9a-z]+$/;
const ulid = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/;
const xid = /^[0-9a-vA-V]{20}$/;
const ksuid = /^[A-Za-z0-9]{27}$/;
const nanoid = /^[a-zA-Z0-9_-]{21}$/;
function nanoidOfLength(length) {
	return new RegExp(`^[a-zA-Z0-9_-]{${length}}$`);
}
/** ISO 8601-1 duration regex. Does not support the 8601-2 extensions like negative durations or fractional/negative components. */
const duration = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/;
/** A regex for any UUID-like identifier: 8-4-4-4-12 hex pattern */
const guid = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/;
/** Returns a regex for validating an RFC 9562/4122 UUID.
*
* @param version Optionally specify a version 1-8. If no version is specified, all versions are supported. */
const uuid = (version) => {
	if (!version) return /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/;
	return new RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${version}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`);
};
/** Practical email validation */
const email = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;
const _emoji$1 = `^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$`;
function emoji() {
	return new RegExp(_emoji$1, "u");
}
const ipv4 = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
const ipv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;
const cidrv4 = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/;
const cidrv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
const base64 = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/;
const base64url = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/;
const httpProtocol = /^https?$/;
const e164 = /^\+[1-9]\d{6,14}$/;
const dateSource = `(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))`;
/** Anchors a pattern source. The interpolation lives here rather than at the call site because
* esbuild will not drop a `@__PURE__` call whose own argument interpolates a variable, but it
* will drop `anchor(dateSource)`. Keeping it inline pinned `date` into every bundle. */
function anchor(source) {
	return new RegExp(`^${source}$`);
}
const date = /*@__PURE__*/ anchor(dateSource);
function timeSource(args) {
	const hhmm = `(?:[01]\\d|2[0-3]):[0-5]\\d`;
	return typeof args.precision === "number" ? args.precision === -1 ? `${hhmm}` : args.precision === 0 ? `${hhmm}:[0-5]\\d` : `${hhmm}:[0-5]\\d\\.\\d{${args.precision}}` : args.seconds ? `${hhmm}:[0-5]\\d(?:\\.\\d+)?` : `${hhmm}(?::[0-5]\\d(?:\\.\\d+)?)?`;
}
function time(args) {
	return new RegExp(`^${timeSource(args)}$`);
}
function datetime(args) {
	const opts = ["Z"];
	if (args.offset) opts.push(`([+-](?:[01]\\d|2[0-3]):[0-5]\\d)`);
	const qualified = `${timeSource({
		precision: args.precision,
		seconds: true
	})}(?:${opts.join("|")})`;
	const timeRegex = args.local ? `${qualified}|${timeSource({ precision: args.precision })}` : qualified;
	return new RegExp(`^${dateSource}T(?:${timeRegex})$`);
}
const anyString = /^[\s\S]{0,}$/;
const integer = /^-?\d+$/;
const number$1 = /^-?\d+(?:\.\d+)?$/;
const boolean$1 = /^(?:true|false)$/i;
const lowercase = /^[^A-Z]*$/;
const uppercase = /^[^a-z]*$/;

// ../Portal-ki/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/checks.js
const $ZodCheck = /*@__PURE__*/ $constructor("$ZodCheck", (inst, def) => {
	var _a;
	inst._zod ?? (inst._zod = {});
	inst._zod.def = def;
	(_a = inst._zod).onattach ?? (_a.onattach = []);
});
/** Default `when` for length-based checks: run only on non-nullish values with a `length`. */
const _whenHasLength = (payload) => {
	const val = payload.value;
	return !nullish(val) && val.length !== void 0;
};
const numericOriginMap = {
	number: "number",
	bigint: "bigint",
	object: "date"
};
const $ZodCheckLessThan = /*@__PURE__*/ $constructor("$ZodCheckLessThan", (inst, def) => {
	$ZodCheck.init(inst, def);
	const origin = numericOriginMap[typeof def.value];
	inst._zod.check = (payload) => {
		if (def.inclusive ? payload.value <= def.value : payload.value < def.value) return;
		payload.issues.push({
			origin: numericOriginMap[typeof payload.value] ?? origin,
			code: "too_big",
			maximum: typeof def.value === "object" ? def.value.getTime() : def.value,
			input: payload.value,
			inclusive: def.inclusive,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckGreaterThan = /*@__PURE__*/ $constructor("$ZodCheckGreaterThan", (inst, def) => {
	$ZodCheck.init(inst, def);
	const origin = numericOriginMap[typeof def.value];
	inst._zod.check = (payload) => {
		if (def.inclusive ? payload.value >= def.value : payload.value > def.value) return;
		payload.issues.push({
			origin: numericOriginMap[typeof payload.value] ?? origin,
			code: "too_small",
			minimum: typeof def.value === "object" ? def.value.getTime() : def.value,
			input: payload.value,
			inclusive: def.inclusive,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckMultipleOf = /*@__PURE__*/ $constructor("$ZodCheckMultipleOf", (inst, def) => {
	$ZodCheck.init(inst, def);
	inst._zod.check = (payload) => {
		if (typeof payload.value !== typeof def.value) throw new Error("Cannot mix number and bigint in multiple_of check.");
		if (typeof payload.value === "bigint" ? def.value !== BigInt(0) && payload.value % def.value === BigInt(0) : floatSafeRemainder(payload.value, def.value) === 0) return;
		payload.issues.push({
			origin: typeof payload.value,
			code: "not_multiple_of",
			divisor: def.value,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckNumberFormat = /*@__PURE__*/ $constructor("$ZodCheckNumberFormat", (inst, def) => {
	$ZodCheck.init(inst, def);
	def.format = def.format || "float64";
	const isInt = def.format?.includes("int");
	const origin = isInt ? "int" : "number";
	const [minimum, maximum] = NUMBER_FORMAT_RANGES[def.format];
	inst._zod.check = (payload) => {
		const input = payload.value;
		if (isInt) {
			if (!Number.isInteger(input)) {
				payload.issues.push({
					expected: origin,
					format: def.format,
					code: "invalid_type",
					continue: false,
					input,
					inst
				});
				return;
			}
			if (!Number.isSafeInteger(input)) {
				if (input > 0) payload.issues.push({
					input,
					code: "too_big",
					maximum: Number.MAX_SAFE_INTEGER,
					note: "Integers must be within the safe integer range.",
					inst,
					origin,
					inclusive: true,
					continue: !def.abort
				});
				else payload.issues.push({
					input,
					code: "too_small",
					minimum: Number.MIN_SAFE_INTEGER,
					note: "Integers must be within the safe integer range.",
					inst,
					origin,
					inclusive: true,
					continue: !def.abort
				});
				return;
			}
		}
		if (input < minimum) payload.issues.push({
			origin: "number",
			input,
			code: "too_small",
			minimum,
			inclusive: true,
			inst,
			continue: !def.abort
		});
		if (input > maximum) payload.issues.push({
			origin: "number",
			input,
			code: "too_big",
			maximum,
			inclusive: true,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckMaxLength = /*@__PURE__*/ $constructor("$ZodCheckMaxLength", (inst, def) => {
	var _a;
	$ZodCheck.init(inst, def);
	(_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
	inst._zod.check = (payload) => {
		const input = payload.value;
		const units = input.length;
		if ((typeof input === "string" && units > def.maximum ? codePointLength(input) : units) <= def.maximum) return;
		const origin = getLengthableOrigin(input);
		payload.issues.push({
			origin,
			code: "too_big",
			maximum: def.maximum,
			inclusive: true,
			input,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckMinLength = /*@__PURE__*/ $constructor("$ZodCheckMinLength", (inst, def) => {
	var _a;
	$ZodCheck.init(inst, def);
	(_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
	inst._zod.check = (payload) => {
		const input = payload.value;
		const units = input.length;
		if ((typeof input === "string" && units >= def.minimum && units < def.minimum * 2 ? codePointLength(input) : units) >= def.minimum) return;
		const origin = getLengthableOrigin(input);
		payload.issues.push({
			origin,
			code: "too_small",
			minimum: def.minimum,
			inclusive: true,
			input,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckLengthEquals = /*@__PURE__*/ $constructor("$ZodCheckLengthEquals", (inst, def) => {
	var _a;
	$ZodCheck.init(inst, def);
	(_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
	inst._zod.check = (payload) => {
		const input = payload.value;
		const units = input.length;
		const length = typeof input === "string" && units >= def.length && units <= def.length * 2 ? codePointLength(input) : units;
		if (length === def.length) return;
		const origin = getLengthableOrigin(input);
		const tooBig = length > def.length;
		payload.issues.push({
			origin,
			...tooBig ? {
				code: "too_big",
				maximum: def.length
			} : {
				code: "too_small",
				minimum: def.length
			},
			inclusive: true,
			exact: true,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckStringFormat = /*@__PURE__*/ $constructor("$ZodCheckStringFormat", (inst, def) => {
	var _a, _b;
	$ZodCheck.init(inst, def);
	if (def.pattern) (_a = inst._zod).check ?? (_a.check = (payload) => {
		def.pattern.lastIndex = 0;
		if (def.pattern.test(payload.value)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: def.format,
			input: payload.value,
			...def.pattern ? { pattern: def.pattern.toString() } : {},
			inst,
			continue: !def.abort
		});
	});
	else (_b = inst._zod).check ?? (_b.check = () => {});
});
const $ZodCheckRegex = /*@__PURE__*/ $constructor("$ZodCheckRegex", (inst, def) => {
	$ZodCheckStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		def.pattern.lastIndex = 0;
		if (def.pattern.test(payload.value)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "regex",
			input: payload.value,
			pattern: def.pattern.toString(),
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckLowerCase = /*@__PURE__*/ $constructor("$ZodCheckLowerCase", (inst, def) => {
	def.pattern ?? (def.pattern = lowercase);
	$ZodCheckStringFormat.init(inst, def);
});
const $ZodCheckUpperCase = /*@__PURE__*/ $constructor("$ZodCheckUpperCase", (inst, def) => {
	def.pattern ?? (def.pattern = uppercase);
	$ZodCheckStringFormat.init(inst, def);
});
const $ZodCheckIncludes = /*@__PURE__*/ $constructor("$ZodCheckIncludes", (inst, def) => {
	$ZodCheck.init(inst, def);
	const escapedRegex = escapeRegex(def.includes);
	def.pattern = new RegExp(typeof def.position === "number" ? `^.{${def.position},}${escapedRegex}` : escapedRegex);
	inst._zod.check = (payload) => {
		if (payload.value.includes(def.includes, def.position)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "includes",
			includes: def.includes,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckStartsWith = /*@__PURE__*/ $constructor("$ZodCheckStartsWith", (inst, def) => {
	$ZodCheck.init(inst, def);
	const pattern = new RegExp(`^${escapeRegex(def.prefix)}.*`);
	def.pattern ?? (def.pattern = pattern);
	inst._zod.check = (payload) => {
		if (payload.value.startsWith(def.prefix)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "starts_with",
			prefix: def.prefix,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckEndsWith = /*@__PURE__*/ $constructor("$ZodCheckEndsWith", (inst, def) => {
	$ZodCheck.init(inst, def);
	const pattern = new RegExp(`.*${escapeRegex(def.suffix)}$`);
	def.pattern ?? (def.pattern = pattern);
	inst._zod.check = (payload) => {
		if (payload.value.endsWith(def.suffix)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "ends_with",
			suffix: def.suffix,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCheckOverwrite = /*@__PURE__*/ $constructor("$ZodCheckOverwrite", (inst, def) => {
	$ZodCheck.init(inst, def);
	inst._zod.check = (payload) => {
		payload.value = def.tx(payload.value);
	};
});

// ../Portal-ki/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/doc.js
var Doc = class {
	constructor(args = [], closed = {}) {
		this.content = [];
		this.indent = 0;
		this.args = args;
		this.closed = closed;
	}
	indented(fn) {
		this.indent += 1;
		try {
			fn(this);
		} finally {
			this.indent -= 1;
		}
	}
	write(arg) {
		if (typeof arg === "function") {
			arg(this, { execution: "sync" });
			arg(this, { execution: "async" });
			return;
		}
		const lines = arg.split("\n").filter((x) => x);
		const minIndent = Math.min(...lines.map((x) => x.length - x.trimStart().length));
		const dedented = lines.map((x) => x.slice(minIndent)).map((x) => " ".repeat(this.indent * 2) + x);
		for (const line of dedented) this.content.push(line);
	}
	compile() {
		const F = Function;
		const content = this?.content ?? [``];
		return new F(...Object.keys(this.closed), `return function (${this.args.join(", ")}) {\n${content.join("\n")}\n};`)(...Object.values(this.closed));
	}
};

// ../Portal-ki/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/versions.js
const version = {
	major: 4,
	minor: 6,
	patch: 7
};

// ../Portal-ki/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/schemas.js
const $ZodType = /*@__PURE__*/ $constructor("$ZodType", (inst, def) => {
	var _a;
	inst ?? (inst = {});
	inst._zod.def = def;
	inst._zod.bag = inst._zod.bag || {};
	inst._zod.version = version;
	const defChecks = inst._zod.def.checks;
	const checks = inst._zod.traits.has("$ZodCheck") ? [inst, ...defChecks ?? []] : defChecks?.length ? [...defChecks] : [];
	for (const ch of checks) for (const fn of ch._zod.onattach) fn(inst);
	if (checks.length === 0) {
		(_a = inst._zod).deferred ?? (_a.deferred = []);
		inst._zod.deferred?.push(() => {
			inst._zod.run = inst._zod.parse;
		});
	} else {
		const runChecks = (payload, checks, ctx) => {
			if (payload.memo) return payload;
			let isAborted = aborted(payload);
			let asyncResult;
			for (const ch of checks) {
				if (ch._zod.def.when) {
					if (explicitlyAborted(payload)) continue;
					if (!ch._zod.def.when(payload)) continue;
				} else if (isAborted) continue;
				const currLen = payload.issues.length;
				const _ = ch._zod.check(payload);
				if (_ instanceof Promise && ctx?.async === false) throw new $ZodAsyncError();
				if (asyncResult || _ instanceof Promise) asyncResult = (asyncResult ?? Promise.resolve()).then(async () => {
					await _;
					if (payload.issues.length === currLen) return;
					attachSchema(payload.issues, currLen, inst);
					if (!isAborted) isAborted = aborted(payload, currLen);
				});
				else {
					if (payload.issues.length === currLen) continue;
					attachSchema(payload.issues, currLen, inst);
					if (!isAborted) isAborted = aborted(payload, currLen);
				}
			}
			if (asyncResult) return asyncResult.then(() => {
				return payload;
			});
			return payload;
		};
		const handleCanaryResult = (canary, payload, ctx) => {
			if (aborted(canary)) {
				canary.aborted = true;
				return canary;
			}
			const checkResult = runChecks(payload, checks, ctx);
			if (checkResult instanceof Promise) {
				if (ctx.async === false) throw new $ZodAsyncError();
				return checkResult.then((checkResult) => inst._zod.parse(checkResult, ctx));
			}
			return inst._zod.parse(checkResult, ctx);
		};
		inst._zod.run = (payload, ctx) => {
			if (ctx.skipChecks) return inst._zod.parse(payload, ctx);
			if (ctx.direction === "backward") {
				const canary = inst._zod.parse({
					value: payload.value,
					issues: []
				}, {
					...ctx,
					skipChecks: true
				});
				if (canary instanceof Promise) return canary.then((canary) => {
					return handleCanaryResult(canary, payload, ctx);
				});
				return handleCanaryResult(canary, payload, ctx);
			}
			const result = inst._zod.parse(payload, ctx);
			if (result instanceof Promise) {
				if (ctx.async === false) throw new $ZodAsyncError();
				return result.then((result) => runChecks(result, checks, ctx));
			}
			return runChecks(result, checks, ctx);
		};
	}
}, {
	get "~standard"() {
		return hide(this, "~standard", standardProps(this));
	},
	set "~standard"(value) {
		own(this, "~standard", value);
	}
});
/** The Standard Schema surface for `inst`. Shared so wrappers can extend it without forcing it. */
const toStandardResult = (r, ctx) => r.issues.length ? { issues: r.issues.map((iss) => finalizeIssue(iss, ctx, config())) } : { value: r.value };
async function validateAsync(inst, value) {
	const ctx = { async: true };
	return toStandardResult(await inst._zod.run({
		value,
		issues: []
	}, ctx), ctx);
}
function standardProps(inst) {
	return {
		validate: (value) => {
			const ctx = { async: false };
			try {
				const r = inst._zod.run({
					value,
					issues: []
				}, ctx);
				if (!(r instanceof Promise)) return toStandardResult(r, ctx);
			} catch (_) {}
			return validateAsync(inst, value);
		},
		vendor: "zod",
		version: 1
	};
}
const $ZodString = /*@__PURE__*/ $constructor("$ZodString", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.pattern = def.pattern ?? anyString;
	inst._zod.parse = (payload, _) => {
		if (def.coerce) try {
			payload.value = String(payload.value);
		} catch (_) {}
		if (typeof payload.value === "string") return payload;
		payload.issues.push({
			expected: "string",
			code: "invalid_type",
			input: payload.value,
			inst
		});
		return payload;
	};
});
const $ZodStringFormat = /*@__PURE__*/ $constructor("$ZodStringFormat", (inst, def) => {
	$ZodCheckStringFormat.init(inst, def);
	$ZodString.init(inst, def);
});
const $ZodGUID = /*@__PURE__*/ $constructor("$ZodGUID", (inst, def) => {
	def.pattern ?? (def.pattern = guid);
	$ZodStringFormat.init(inst, def);
});
const $ZodUUID = /*@__PURE__*/ $constructor("$ZodUUID", (inst, def) => {
	if (def.version) {
		const v = {
			v1: 1,
			v2: 2,
			v3: 3,
			v4: 4,
			v5: 5,
			v6: 6,
			v7: 7,
			v8: 8
		}[def.version];
		if (v === void 0) throw new Error(`Invalid UUID version: "${def.version}"`);
		def.pattern ?? (def.pattern = uuid(v));
	} else def.pattern ?? (def.pattern = uuid());
	$ZodStringFormat.init(inst, def);
});
const $ZodEmail = /*@__PURE__*/ $constructor("$ZodEmail", (inst, def) => {
	def.pattern ?? (def.pattern = email);
	$ZodStringFormat.init(inst, def);
});
/** The `://` guard rejected the input before the URL constructor saw it. */
const URL_BAD_FORMAT = 1;
/** The URL parser rejected the input. */
const URL_UNPARSEABLE = 2;
function canParseURL(input) {
	try {
		if (typeof URL !== "undefined" && typeof URL.canParse === "function") return URL.canParse(input);
		new URL(input);
		return true;
	} catch {
		return false;
	}
}
function validateURL(trimmed, def) {
	if (!("normalize" in def) && !("hostname" in def) && !("protocol" in def)) return canParseURL(trimmed) || 2;
	return parseURLObject(trimmed, def);
}
/** Parses a URL while preserving the non-normalizing HTTP guard. */
function parseURLObject(trimmed, def) {
	if (!def.normalize && def.protocol?.source === httpProtocol.source && !/^https?:\/\//i.test(trimmed)) return 1;
	try {
		if (typeof URL !== "undefined") {
			const URLStatic = URL;
			if (typeof URLStatic.parse === "function") return URLStatic.parse(trimmed) ?? 2;
		}
		return new URL(trimmed);
	} catch {
		return 2;
	}
}
const asciiTabOrNewline = /[\t\n\r]/g;
/** The URL parser deletes every ASCII tab, LF and CR from its input before it parses, so `new URL("https://exa\nmple.com")` reports on `example.com`. Applying the same deletion to the returned value closes the half of that divergence which can move the host; the parser's other rewrite, stripping C0 controls at the edges, cannot. */
function stripTabAndNewline(value) {
	return value.replace(asciiTabOrNewline, "");
}
function urlHostnameOk(url, hostname) {
	hostname.lastIndex = 0;
	return hostname.test(url.hostname);
}
function urlProtocolOk(url, protocol) {
	protocol.lastIndex = 0;
	return protocol.test(url.protocol.endsWith(":") ? url.protocol.slice(0, -1) : url.protocol);
}
const $ZodURL = /*@__PURE__*/ $constructor("$ZodURL", (inst, def) => {
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		try {
			const trimmed = payload.value.trim();
			const url = validateURL(trimmed, def);
			if (url === 1) {
				payload.issues.push({
					code: "invalid_format",
					format: "url",
					note: "Invalid URL format",
					input: payload.value,
					inst,
					continue: !def.abort
				});
				return;
			}
			if (url === 2) {
				payload.issues.push({
					code: "invalid_format",
					format: "url",
					input: payload.value,
					inst,
					continue: !def.abort
				});
				return;
			}
			if (url === true) {
				payload.value = stripTabAndNewline(trimmed);
				return;
			}
			if (def.hostname && !urlHostnameOk(url, def.hostname)) payload.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid hostname",
				pattern: def.hostname.source,
				input: payload.value,
				inst,
				continue: !def.abort
			});
			if (def.protocol && !urlProtocolOk(url, def.protocol)) payload.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid protocol",
				pattern: def.protocol.source,
				input: payload.value,
				inst,
				continue: !def.abort
			});
			payload.value = def.normalize ? url.href : stripTabAndNewline(trimmed);
			return;
		} catch (_) {
			payload.issues.push({
				code: "invalid_format",
				format: "url",
				input: payload.value,
				inst,
				continue: !def.abort
			});
		}
	};
});
const $ZodEmoji = /*@__PURE__*/ $constructor("$ZodEmoji", (inst, def) => {
	def.pattern ?? (def.pattern = emoji());
	$ZodStringFormat.init(inst, def);
});
const $ZodNanoID = /*@__PURE__*/ $constructor("$ZodNanoID", (inst, def) => {
	if (def.length !== void 0 && (!Number.isInteger(def.length) || def.length < 1)) throw new Error(`Invalid nanoid length: ${def.length}`);
	def.pattern ?? (def.pattern = def.length === void 0 ? nanoid : nanoidOfLength(def.length));
	$ZodStringFormat.init(inst, def);
});
/**
* @deprecated CUID v1 is deprecated by its authors due to information leakage
* (timestamps embedded in the id). Use {@link $ZodCUID2} instead.
* See https://github.com/paralleldrive/cuid.
*/
const $ZodCUID = /*@__PURE__*/ $constructor("$ZodCUID", (inst, def) => {
	def.pattern ?? (def.pattern = cuid);
	$ZodStringFormat.init(inst, def);
});
const $ZodCUID2 = /*@__PURE__*/ $constructor("$ZodCUID2", (inst, def) => {
	def.pattern ?? (def.pattern = cuid2);
	$ZodStringFormat.init(inst, def);
});
const $ZodULID = /*@__PURE__*/ $constructor("$ZodULID", (inst, def) => {
	def.pattern ?? (def.pattern = ulid);
	$ZodStringFormat.init(inst, def);
});
const $ZodXID = /*@__PURE__*/ $constructor("$ZodXID", (inst, def) => {
	def.pattern ?? (def.pattern = xid);
	$ZodStringFormat.init(inst, def);
});
const $ZodKSUID = /*@__PURE__*/ $constructor("$ZodKSUID", (inst, def) => {
	def.pattern ?? (def.pattern = ksuid);
	$ZodStringFormat.init(inst, def);
});
const $ZodISODateTime = /*@__PURE__*/ $constructor("$ZodISODateTime", (inst, def) => {
	def.pattern ?? (def.pattern = datetime(def));
	$ZodStringFormat.init(inst, def);
});
const $ZodISODate = /*@__PURE__*/ $constructor("$ZodISODate", (inst, def) => {
	def.pattern ?? (def.pattern = date);
	$ZodStringFormat.init(inst, def);
});
const $ZodISOTime = /*@__PURE__*/ $constructor("$ZodISOTime", (inst, def) => {
	def.pattern ?? (def.pattern = time(def));
	$ZodStringFormat.init(inst, def);
});
const $ZodISODuration = /*@__PURE__*/ $constructor("$ZodISODuration", (inst, def) => {
	def.pattern ?? (def.pattern = duration);
	$ZodStringFormat.init(inst, def);
});
const $ZodIPv4 = /*@__PURE__*/ $constructor("$ZodIPv4", (inst, def) => {
	def.pattern ?? (def.pattern = ipv4);
	$ZodStringFormat.init(inst, def);
});
/** An IPv6 address is written with hex digits, colons and dots, and nothing else. The guard is what makes the check below an IPv6 check: `new URL("http://[...]")` parses an authority, not an address, so `@` and `\` re-delimit it and `"::@1\\"` validates against the host `0.0.0.1`. The URL parser also deletes ASCII tab, LF and CR rather than failing, which is how `"::1\n"` validated as `::1`. */
const ipv6Alphabet = /^[0-9a-fA-F:.]+$/;
function isValidIPv6(value) {
	if (!ipv6Alphabet.test(value)) return false;
	return canParseURL(`http://[${value}]`);
}
const $ZodIPv6 = /*@__PURE__*/ $constructor("$ZodIPv6", (inst, def) => {
	def.pattern ?? (def.pattern = ipv6);
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (!isValidIPv6(payload.value)) payload.issues.push({
			code: "invalid_format",
			format: "ipv6",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodCIDRv4 = /*@__PURE__*/ $constructor("$ZodCIDRv4", (inst, def) => {
	def.pattern ?? (def.pattern = cidrv4);
	$ZodStringFormat.init(inst, def);
});
function isValidCIDRv6(value) {
	const parts = value.split("/");
	if (parts.length !== 2) return false;
	const [address, prefix] = parts;
	if (!prefix) return false;
	const prefixNum = Number(prefix);
	if (`${prefixNum}` !== prefix) return false;
	if (prefixNum < 0 || prefixNum > 128) return false;
	return isValidIPv6(address);
}
const $ZodCIDRv6 = /*@__PURE__*/ $constructor("$ZodCIDRv6", (inst, def) => {
	def.pattern ?? (def.pattern = cidrv6);
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (!isValidCIDRv6(payload.value)) payload.issues.push({
			code: "invalid_format",
			format: "cidrv6",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
function isValidBase64(data) {
	if (data === "") return true;
	if (/\s/.test(data)) return false;
	if (data.length % 4 !== 0) return false;
	try {
		atob(data);
		return true;
	} catch {
		return false;
	}
}
const base64Charset = /^[0-9a-zA-Z+/]*={0,2}$/;
const $ZodBase64 = /*@__PURE__*/ $constructor("$ZodBase64", (inst, def) => {
	def.pattern ?? (def.pattern = base64Charset);
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (isValidBase64(payload.value)) return;
		payload.issues.push({
			code: "invalid_format",
			format: "base64",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const base64urlCharset = /^[A-Za-z0-9_-]*$/;
function isValidBase64URL(data) {
	if (!base64urlCharset.test(data)) return false;
	const base64 = data.replace(/[-_]/g, (c) => c === "-" ? "+" : "/");
	return isValidBase64(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
}
const $ZodBase64URL = /*@__PURE__*/ $constructor("$ZodBase64URL", (inst, def) => {
	def.pattern ?? (def.pattern = base64urlCharset);
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (isValidBase64URL(payload.value)) return;
		payload.issues.push({
			code: "invalid_format",
			format: "base64url",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodE164 = /*@__PURE__*/ $constructor("$ZodE164", (inst, def) => {
	def.pattern ?? (def.pattern = e164);
	$ZodStringFormat.init(inst, def);
});
function isValidJWT(token, algorithm = null) {
	try {
		const tokensParts = token.split(".");
		if (tokensParts.length !== 3) return false;
		const [header] = tokensParts;
		if (!header) return false;
		const parsedHeader = JSON.parse(atob(header));
		if ("typ" in parsedHeader && parsedHeader?.typ !== "JWT") return false;
		if (!parsedHeader.alg) return false;
		if (algorithm && (!("alg" in parsedHeader) || parsedHeader.alg !== algorithm)) return false;
		return true;
	} catch {
		return false;
	}
}
const $ZodJWT = /*@__PURE__*/ $constructor("$ZodJWT", (inst, def) => {
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (isValidJWT(payload.value, def.alg)) return;
		payload.issues.push({
			code: "invalid_format",
			format: "jwt",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
const $ZodNumber = /*@__PURE__*/ $constructor("$ZodNumber", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.pattern = number$1;
	inst._zod.parse = (payload, _ctx) => {
		if (def.coerce) try {
			payload.value = Number(payload.value);
		} catch (_) {}
		const input = payload.value;
		if (typeof input === "number" && !Number.isNaN(input) && Number.isFinite(input)) return payload;
		const received = typeof input === "number" ? Number.isNaN(input) ? "NaN" : !Number.isFinite(input) ? String(input) : void 0 : void 0;
		payload.issues.push({
			expected: "number",
			code: "invalid_type",
			input,
			inst,
			...received ? { received } : {}
		});
		return payload;
	};
});
const $ZodNumberFormat = /*@__PURE__*/ $constructor("$ZodNumberFormat", (inst, def) => {
	$ZodCheckNumberFormat.init(inst, def);
	$ZodNumber.init(inst, def);
});
const $ZodBoolean = /*@__PURE__*/ $constructor("$ZodBoolean", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.pattern = boolean$1;
	inst._zod.parse = (payload, _ctx) => {
		if (def.coerce) try {
			payload.value = Boolean(payload.value);
		} catch (_) {}
		const input = payload.value;
		if (typeof input === "boolean") return payload;
		payload.issues.push({
			expected: "boolean",
			code: "invalid_type",
			input,
			inst
		});
		return payload;
	};
});
const $ZodUnknown = /*@__PURE__*/ $constructor("$ZodUnknown", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.parse = (payload) => payload;
});
const $ZodNever = /*@__PURE__*/ $constructor("$ZodNever", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.parse = (payload, _ctx) => {
		payload.issues.push({
			expected: "never",
			code: "invalid_type",
			input: payload.value,
			inst
		});
		return payload;
	};
});
function capSize(inst, size) {
	const caps = sizeCaps(inst._zod.def.checks);
	if (!caps.length) return;
	const cap = Math.min(...caps.map((c) => c[0]));
	const parse = inst._zod.parse;
	inst._zod.parse = (payload, ctx) => {
		const n = size(payload.value);
		if (n > cap && !ctx?.skipChecks && ctx?.direction !== "backward") {
			for (const [max, ch] of sizeCaps(inst._zod.def.checks)) if (n > max && ch._zod.def.when(payload)) {
				const start = payload.issues.length;
				ch._zod.check(payload);
				payload.issues[start].continue = false;
				attachSchema(payload.issues, start, inst);
				return payload;
			}
		}
		return parse(payload, ctx);
	};
}
const arraySize = (input) => Array.isArray(input) ? input.length : -1;
function handleArrayResult(result, final, index) {
	if (result.issues.length) final.issues.push(...prefixIssues(index, result.issues));
	final.value[index] = result.value;
}
const $ZodArray = /*@__PURE__*/ $constructor("$ZodArray", (inst, def) => {
	$ZodType.init(inst, def);
	const memo = globalConfig.memoizer;
	memo?.attach(inst);
	inst._zod.parse = (payload, ctx) => {
		const input = payload.value;
		if (!Array.isArray(input)) {
			payload.issues.push({
				expected: "array",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		payload.value = memo ? memo.alloc(inst, payload, Array(input.length), ctx) : Array(input.length);
		const proms = [];
		const abortEarly = ctx?.abortEarly;
		for (let i = 0; i < input.length; i++) {
			const item = input[i];
			const result = def.element._zod.run({
				value: item,
				issues: []
			}, ctx);
			if (result instanceof Promise) proms.push(result.then((result) => handleArrayResult(result, payload, i)));
			else {
				handleArrayResult(result, payload, i);
				if (abortEarly && result.issues.length !== 0 && aborted(result)) break;
			}
		}
		if (proms.length) return Promise.all(proms).then(() => payload);
		return payload;
	};
	capSize(inst, arraySize);
});
function handlePropertyResult(result, final, key, input, optin, optout) {
	const isPresent = key in input;
	const isOptionalOut = optout === "optional";
	if (!isPresent && isOptionalOut && optin === "optional") return;
	if (result.issues.length) {
		if (optin !== void 0 && isOptionalOut && !isPresent) return;
		final.issues.push(...prefixIssues(key, result.issues));
	}
	if (!isPresent && optin === void 0) {
		if (!result.issues.length) final.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [key]
		});
		return;
	}
	if (result.value === void 0) {
		if (isPresent || optin === "defaulted" && !isOptionalOut) final.value[key] = void 0;
	} else final.value[key] = result.value;
}
const NO_SYMBOL_KEYS = [];
function normalizeDef(def) {
	const keys = Object.keys(def.shape);
	const ownSymbols = Object.getOwnPropertySymbols(def.shape);
	const symbolKeys = ownSymbols.length ? ownSymbols : NO_SYMBOL_KEYS;
	const allKeys = symbolKeys.length ? [...keys, ...symbolKeys] : keys;
	for (const k of allKeys) if (!def.shape?.[k]?._zod?.traits?.has("$ZodType")) throw new Error(`Invalid element at key "${String(k)}": expected a Zod schema`);
	const okeys = optionalKeys(def.shape);
	return {
		...def,
		allKeys,
		symbolKeys,
		keySet: new Set(keys),
		numKeys: keys.length,
		optionalKeys: new Set(okeys)
	};
}
function handleCatchall(proms, input, payload, ctx, def, inst, abortEarly) {
	const unrecognized = [];
	const keySet = def.keySet;
	const _catchall = def.catchall._zod;
	const t = _catchall.def.type;
	const optin = _catchall.optin;
	const optout = _catchall.optout;
	let seen = 0;
	for (const key in input) {
		if (abortEarly && payload.issues.length !== seen) {
			if (aborted(payload, seen)) break;
			seen = payload.issues.length;
		}
		if (keySet.has(key)) continue;
		if (key === "__proto__") {
			if (t === "never") unrecognized.push(key);
			continue;
		}
		if (t === "never") {
			unrecognized.push(key);
			continue;
		}
		const r = _catchall.run({
			value: input[key],
			issues: []
		}, ctx);
		if (r instanceof Promise) proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, optin, optout)));
		else handlePropertyResult(r, payload, key, input, optin, optout);
	}
	if (unrecognized.length) payload.issues.push({
		code: "unrecognized_keys",
		keys: unrecognized,
		input,
		inst,
		continue: true
	});
	if (!proms.length) return payload;
	return Promise.all(proms).then(() => {
		return payload;
	});
}
const $ZodObject = /*@__PURE__*/ $constructor("$ZodObject", (inst, def) => {
	$ZodType.init(inst, def);
	const desc = Object.getOwnPropertyDescriptor(def, "shape");
	const sh = desc?.get ? desc.get.raw : def.shape ?? {};
	if (sh) {
		const get = () => {
			const newSh = { ...sh };
			Object.defineProperty(def, "shape", { value: newSh });
			get.raw = newSh;
			return newSh;
		};
		get.raw = sh;
		Object.defineProperty(def, "shape", { get });
	}
	const _normalized = cached(() => normalizeDef(def));
	defineLazyInternal(inst, "propValues", (zod) => {
		const shape = zod.def.shape;
		const propValues = {};
		for (const key in shape) {
			const field = shape[key]._zod;
			if (field.values) {
				if (!Object.prototype.hasOwnProperty.call(propValues, key)) assignProp(propValues, key, /* @__PURE__ */ new Set());
				for (const v of field.values) propValues[key].add(v);
				if (field.optin !== void 0) propValues[key].add(void 0);
			}
		}
		return propValues;
	});
	const isObject$1 = isObject;
	const catchall = def.catchall;
	let value;
	const memo = globalConfig.memoizer;
	memo?.attach(inst);
	inst._zod.parse = (payload, ctx) => {
		value ?? (value = _normalized.value);
		const input = payload.value;
		if (!isObject$1(input)) {
			payload.issues.push({
				expected: "object",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
		const proms = [];
		const shape = value.shape;
		const abortEarly = ctx?.abortEarly;
		let seen = payload.issues.length;
		for (const key of value.allKeys) {
			if (abortEarly && payload.issues.length !== seen) {
				if (aborted(payload, seen)) break;
				seen = payload.issues.length;
			}
			if (key === "__proto__") continue;
			const el = shape[key];
			const optin = el._zod.optin;
			const optout = el._zod.optout;
			const r = el._zod.run({
				value: input[key],
				issues: []
			}, ctx);
			if (r instanceof Promise) proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, optin, optout)));
			else handlePropertyResult(r, payload, key, input, optin, optout);
		}
		if (!catchall) return proms.length ? Promise.all(proms).then(() => payload) : payload;
		return handleCatchall(proms, input, payload, ctx, _normalized.value, inst, abortEarly === true);
	};
});
const $ZodObjectJIT = /*@__PURE__*/ $constructor("$ZodObjectJIT", (inst, def) => {
	$ZodObject.init(inst, def);
	const superParse = inst._zod.parse;
	const _normalized = cached(() => normalizeDef(def));
	const memo = globalConfig.memoizer;
	const generateFastpass = (shape) => {
		const normalized = _normalized.value;
		const syms = normalized.symbolKeys;
		const doc = new Doc(["payload", "ctx"], {
			shape,
			inst,
			memo,
			syms
		});
		const parseStr = (k) => `shape[${k}]._zod.run({ value: input[${k}], issues: [] }, ctx)`;
		const prefixStr = (id, k) => `
          let ${id}_ab = false;
          for (let i = 0; i < ${id}.issues.length; i++) {
            const iss = ${id}.issues[i];
            iss.path = iss.path ? [${k}, ...iss.path] : [${k}];
            payload.issues.push(iss);
            if (iss.continue !== true) ${id}_ab = true;
          }
          if (${id}_ab && ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }`;
		doc.write(`const input = payload.value;`);
		const ids = Object.create(null);
		let counter = 0;
		for (const key of normalized.allKeys) ids[key] = `key_${counter++}`;
		doc.write(memo ? `const newResult = memo.alloc(inst, payload, {}, ctx);` : `const newResult = {};`);
		for (const key of normalized.allKeys) {
			if (key === "__proto__") continue;
			const id = ids[key];
			const k = typeof key === "symbol" ? `syms[${syms.indexOf(key)}]` : esc(key);
			const isPresent = `${k} in input`;
			const schema = shape[key];
			const optin = schema?._zod?.optin;
			const isOptionalIn = optin !== void 0;
			const isOptionalOut = schema?._zod?.optout === "optional";
			doc.write(`const ${id} = ${parseStr(k)};`);
			if (isOptionalIn && isOptionalOut) {
				const assign = optin === "optional" ? `${id}_present` : `${id}.value !== undefined || ${id}_present`;
				doc.write(`
        const ${id}_present = ${isPresent};
        if (!${id}.issues.length || ${id}_present) {
          if (${id}.issues.length) {${prefixStr(id, k)}
          }

          if (${assign}) {
            newResult[${k}] = ${id}.value;
          }
        }

      `);
			} else if (!isOptionalIn) doc.write(`
        const ${id}_present = ${isPresent};
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
        if (!${id}_present && !${id}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${k}]
          });
          if (ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }
        }

        if (${id}_present) {
          newResult[${k}] = ${id}.value;
        }

      `);
			else {
				doc.write(`
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
      `);
				if (optin === "defaulted") doc.write(`newResult[${k}] = ${id}.value;`);
				else doc.write(`
        if (${id}.value !== undefined || ${isPresent}) {
          newResult[${k}] = ${id}.value;
        }
      `);
			}
		}
		doc.write(`payload.value = newResult;`);
		doc.write(`return payload;`);
		return doc.compile();
	};
	let fastpass;
	const isObject$2 = isObject;
	const jit = !globalConfig.jitless;
	const allowsEval$1 = allowsEval;
	const fastEnabled = jit && allowsEval$1.value;
	const catchall = def.catchall;
	let value;
	inst._zod.parse = (payload, ctx) => {
		value ?? (value = _normalized.value);
		const input = payload.value;
		if (!isObject$2(input)) {
			payload.issues.push({
				expected: "object",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		if (jit && fastEnabled && ctx?.async === false && ctx.jitless !== true) {
			if (!fastpass) fastpass = generateFastpass(def.shape);
			payload = fastpass(payload, ctx);
			if (!catchall) return payload;
			return handleCatchall([], input, payload, ctx, value, inst, ctx?.abortEarly === true);
		}
		return superParse(payload, ctx);
	};
});
function handleUnionResults(results, final, inst, ctx) {
	for (const result of results) if (result.issues.length === 0) {
		final.value = result.value;
		return final;
	}
	const nonaborted = results.filter((r) => !aborted(r));
	if (nonaborted.length === 1) {
		final.value = nonaborted[0].value;
		return nonaborted[0];
	}
	final.issues.push({
		code: "invalid_union",
		input: final.value,
		inst,
		errors: results.map((result) => result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
	});
	return final;
}
const $ZodUnion = /*@__PURE__*/ $constructor("$ZodUnion", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.options.some((o) => o._zod.optin === "defaulted") ? "defaulted" : zod.def.options.some((o) => o._zod.optin !== void 0) ? "optional" : void 0);
	defineLazyInternal(inst, "optout", (zod) => zod.def.options.some((o) => o._zod.optout === "optional") ? "optional" : void 0);
	defineLazyInternal(inst, "values", (zod) => {
		if (zod.def.options.every((o) => o._zod.values)) return new Set(zod.def.options.flatMap((option) => Array.from(option._zod.values)));
	});
	defineLazyInternal(inst, "pattern", (zod) => {
		if (zod.def.options.every((o) => o._zod.pattern)) {
			const patterns = zod.def.options.map((o) => o._zod.pattern);
			return new RegExp(`^(${patterns.map((p) => cleanRegex(p.source)).join("|")})$`);
		}
	});
	const first = def.options.length === 1 ? def.options[0]._zod.run : null;
	inst._zod.parse = (payload, ctx) => {
		if (first) return first(payload, ctx);
		let async = false;
		const results = [];
		for (const option of def.options) {
			const result = option._zod.run({
				value: payload.value,
				issues: []
			}, ctx);
			if (result instanceof Promise) {
				results.push(result);
				async = true;
			} else {
				if (result.issues.length === 0) return result;
				results.push(result);
			}
		}
		if (!async) return handleUnionResults(results, payload, inst, ctx);
		return Promise.all(results).then((results) => {
			return handleUnionResults(results, payload, inst, ctx);
		});
	};
});
const $ZodIntersection = /*@__PURE__*/ $constructor("$ZodIntersection", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.parse = (payload, ctx) => {
		const input = payload.value;
		const left = def.left._zod.run({
			value: input,
			issues: []
		}, ctx);
		const right = def.right._zod.run({
			value: input,
			issues: []
		}, ctx);
		if (left instanceof Promise || right instanceof Promise) return Promise.all([left, right]).then(([left, right]) => {
			return handleIntersectionResults(payload, left, right);
		});
		return handleIntersectionResults(payload, left, right);
	};
});
function mergeValues(a, b) {
	if (a === b) return {
		valid: true,
		data: a
	};
	if (a instanceof Date && b instanceof Date && +a === +b) return {
		valid: true,
		data: a
	};
	if (isPlainObject(a) && isPlainObject(b)) {
		const bKeys = Object.keys(b);
		const sharedKeys = Object.keys(a).filter((key) => bKeys.indexOf(key) !== -1);
		const newObj = {
			...a,
			...b
		};
		if (Object.prototype.hasOwnProperty.call(newObj, "__proto__")) delete newObj.__proto__;
		for (const key of sharedKeys) {
			if (key === "__proto__") continue;
			const sharedValue = mergeValues(a[key], b[key]);
			if (!sharedValue.valid) return {
				valid: false,
				mergeErrorPath: [key, ...sharedValue.mergeErrorPath]
			};
			newObj[key] = sharedValue.data;
		}
		return {
			valid: true,
			data: newObj
		};
	}
	if (Array.isArray(a) && Array.isArray(b)) {
		if (a.length !== b.length) return {
			valid: false,
			mergeErrorPath: []
		};
		const newArray = [];
		for (let index = 0; index < a.length; index++) {
			const sharedValue = mergeValues(a[index], b[index]);
			if (!sharedValue.valid) return {
				valid: false,
				mergeErrorPath: [index, ...sharedValue.mergeErrorPath]
			};
			newArray.push(sharedValue.data);
		}
		return {
			valid: true,
			data: newArray
		};
	}
	return {
		valid: false,
		mergeErrorPath: []
	};
}
function handleIntersectionResults(result, left, right) {
	const unrecKeys = /* @__PURE__ */ new Map();
	let unrecIssue;
	const keyIssues = /* @__PURE__ */ new Map();
	const collect = (iss, side) => {
		let keys;
		if (iss.code === "unrecognized_keys" && !iss.path?.length) {
			unrecIssue ?? (unrecIssue = iss);
			keys = iss.keys;
		} else if (iss.code === "invalid_key" && iss.origin === "record" && iss.path?.length === 1) {
			const k = String(iss.path[0]);
			if (!keyIssues.has(k)) keyIssues.set(k, iss);
			keys = [k];
		} else return false;
		for (const k of keys) {
			if (!unrecKeys.has(k)) unrecKeys.set(k, {});
			unrecKeys.get(k)[side] = true;
		}
		return true;
	};
	for (const iss of left.issues) if (!collect(iss, "l")) result.issues.push(iss);
	for (const iss of right.issues) if (!collect(iss, "r")) result.issues.push(iss);
	const bothKeys = [...unrecKeys].filter(([, f]) => f.l && f.r).map(([k]) => k);
	if (bothKeys.length) {
		const aggregated = unrecIssue ? bothKeys.filter((k) => unrecIssue.keys.includes(k)) : [];
		if (aggregated.length) result.issues.push({
			...unrecIssue,
			keys: aggregated
		});
		for (const k of bothKeys) if (!aggregated.includes(k) && keyIssues.has(k)) result.issues.push(keyIssues.get(k));
	}
	const merged = mergeValues(left.value, right.value);
	if (!merged.valid) {
		if (aborted(result)) return result;
		throw new Error(`Unmergable intersection. Error path: ${JSON.stringify(merged.mergeErrorPath)}`);
	}
	result.value = merged.data;
	return result;
}
const $ZodRecord = /*@__PURE__*/ $constructor("$ZodRecord", (inst, def) => {
	$ZodType.init(inst, def);
	const memo = globalConfig.memoizer;
	memo?.attach(inst);
	inst._zod.parse = (payload, ctx) => {
		const input = payload.value;
		if (!isPlainObject(input)) {
			payload.issues.push({
				expected: "record",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		const proms = [];
		const values = def.keyType._zod.values;
		if (values && !def.partial) {
			payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
			const recordKeys = /* @__PURE__ */ new Set();
			for (const key of values) if (typeof key === "string" || typeof key === "number" || typeof key === "symbol") {
				recordKeys.add(typeof key === "number" ? key.toString() : key);
				if (key === "__proto__") continue;
				const keyResult = def.keyType._zod.run({
					value: key,
					issues: []
				}, ctx);
				if (keyResult instanceof Promise) throw new Error("Async schemas not supported in object keys currently");
				if (keyResult.issues.length) {
					payload.issues.push({
						code: "invalid_key",
						origin: "record",
						issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
						input: key,
						path: [key],
						inst
					});
					continue;
				}
				const outKey = keyResult.value;
				if (outKey === "__proto__") continue;
				const result = def.valueType._zod.run({
					value: input[key],
					issues: []
				}, ctx);
				if (result instanceof Promise) proms.push(result.then((result) => {
					if (result.issues.length) payload.issues.push(...prefixIssues(key, result.issues));
					payload.value[outKey] = result.value;
				}));
				else {
					if (result.issues.length) payload.issues.push(...prefixIssues(key, result.issues));
					payload.value[outKey] = result.value;
				}
			}
			let unrecognized;
			for (const key in input) if (!recordKeys.has(key)) {
				if (def.mode === "loose") {
					if (key === "__proto__") continue;
					payload.value[key] = input[key];
				} else {
					unrecognized = unrecognized ?? [];
					unrecognized.push(key);
				}
			}
			if (unrecognized && unrecognized.length > 0) payload.issues.push({
				code: "unrecognized_keys",
				input,
				inst,
				keys: unrecognized,
				continue: true
			});
		} else {
			payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
			let unrecognized;
			for (const key of Reflect.ownKeys(input)) {
				if (key === "__proto__") continue;
				if (!Object.prototype.propertyIsEnumerable.call(input, key)) continue;
				let keyResult = def.keyType._zod.run({
					value: key,
					issues: []
				}, ctx);
				if (keyResult instanceof Promise) throw new Error("Async schemas not supported in object keys currently");
				if (typeof key === "string" && number$1.test(key) && keyResult.issues.length) {
					const retryResult = def.keyType._zod.run({
						value: Number(key),
						issues: []
					}, ctx);
					if (retryResult instanceof Promise) throw new Error("Async schemas not supported in object keys currently");
					if (retryResult.issues.length === 0) keyResult = retryResult;
				}
				if (keyResult.issues.length) {
					if (def.mode === "loose") payload.value[key] = input[key];
					else if (values) {
						unrecognized = unrecognized ?? [];
						unrecognized.push(key);
					} else payload.issues.push({
						code: "invalid_key",
						origin: "record",
						issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
						input: key,
						path: [key],
						inst
					});
					continue;
				}
				const outKey = keyResult.value;
				if (outKey === "__proto__") continue;
				const result = def.valueType._zod.run({
					value: input[key],
					issues: []
				}, ctx);
				if (result instanceof Promise) proms.push(result.then((result) => {
					if (result.issues.length) payload.issues.push(...prefixIssues(key, result.issues));
					payload.value[outKey] = result.value;
				}));
				else {
					if (result.issues.length) payload.issues.push(...prefixIssues(key, result.issues));
					payload.value[outKey] = result.value;
				}
			}
			if (unrecognized && unrecognized.length > 0) payload.issues.push({
				code: "unrecognized_keys",
				input,
				inst,
				keys: unrecognized,
				continue: true
			});
		}
		if (proms.length) return Promise.all(proms).then(() => payload);
		return payload;
	};
});
const $ZodEnum = /*@__PURE__*/ $constructor("$ZodEnum", (inst, def) => {
	$ZodType.init(inst, def);
	const values = getEnumValues(def.entries);
	const valuesSet = new Set(values);
	inst._zod.values = valuesSet;
	defineLazyInternal(inst, "pattern", (zod) => {
		const patternValues = getEnumValues(zod.def.entries).filter((k) => propertyKeyTypes.has(typeof k));
		return new RegExp(patternValues.length ? `^(${patternValues.map((o) => escapeRegex(o.toString())).join("|")})$` : "^[^\\s\\S]$");
	});
	inst._zod.parse = (payload, _ctx) => {
		const input = payload.value;
		if (valuesSet.has(input)) return payload;
		payload.issues.push({
			code: "invalid_value",
			values,
			input,
			inst
		});
		return payload;
	};
});
const $ZodLiteral = /*@__PURE__*/ $constructor("$ZodLiteral", (inst, def) => {
	$ZodType.init(inst, def);
	const values = new Set(def.values);
	inst._zod.values = values;
	defineLazyInternal(inst, "pattern", (zod) => {
		const vals = zod.def.values;
		return new RegExp(vals.length ? `^(${vals.map((o) => typeof o === "string" ? escapeRegex(o) : o ? escapeRegex(o.toString()) : String(o)).join("|")})$` : "^[^\\s\\S]$");
	});
	inst._zod.parse = (payload, _ctx) => {
		const input = payload.value;
		if (values.has(input)) return payload;
		payload.issues.push({
			code: "invalid_value",
			values: def.values,
			input,
			inst
		});
		return payload;
	};
});
const $ZodTransform = /*@__PURE__*/ $constructor("$ZodTransform", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.optin = "optional";
	globalConfig.memoizer?.guard(inst);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") throw new $ZodEncodeError(inst.constructor.name);
		const _out = def.transform(payload.value, payload);
		if (ctx.async) return (_out instanceof Promise ? _out : Promise.resolve(_out)).then((output) => {
			payload.value = output;
			return payload;
		});
		if (_out instanceof Promise) throw new $ZodAsyncError();
		payload.value = _out;
		return payload;
	};
});
function handleOptionalResult(payload, result) {
	payload.value = result.issues.length ? void 0 : result.value;
	return payload;
}
const $ZodOptional = /*@__PURE__*/ $constructor("$ZodOptional", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
	inst._zod.optout = "optional";
	defineLazyInternal(inst, "values", (zod) => {
		const values = zod.def.innerType._zod.values;
		return values ? /* @__PURE__ */ new Set([...values, void 0]) : void 0;
	});
	defineLazyInternal(inst, "pattern", (zod) => {
		const pattern = zod.def.innerType._zod.pattern;
		return pattern ? new RegExp(`^(${cleanRegex(pattern.source)})?$`) : void 0;
	});
	inst._zod.parse = (payload, ctx) => {
		if (payload.value === void 0) {
			if (def.innerType._zod.optin !== "defaulted") return payload;
			const result = def.innerType._zod.run({
				value: payload.value,
				issues: []
			}, ctx);
			if (result instanceof Promise) return result.then((result) => handleOptionalResult(payload, result));
			return handleOptionalResult(payload, result);
		}
		return def.innerType._zod.run(payload, ctx);
	};
});
const $ZodExactOptional = /*@__PURE__*/ $constructor("$ZodExactOptional", (inst, def) => {
	$ZodOptional.init(inst, def);
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	defineLazyInternal(inst, "pattern", (zod) => zod.def.innerType._zod.pattern);
	inst._zod.parse = (payload, ctx) => {
		return def.innerType._zod.run(payload, ctx);
	};
});
const $ZodNullable = /*@__PURE__*/ $constructor("$ZodNullable", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin);
	defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
	defineLazyInternal(inst, "pattern", (zod) => {
		const pattern = zod.def.innerType._zod.pattern;
		return pattern ? new RegExp(`^(${cleanRegex(pattern.source)}|null)$`) : void 0;
	});
	defineLazyInternal(inst, "values", (zod) => {
		return zod.def.innerType._zod.values ? /* @__PURE__ */ new Set([...zod.def.innerType._zod.values, null]) : void 0;
	});
	inst._zod.parse = (payload, ctx) => {
		if (payload.value === null) return payload;
		return def.innerType._zod.run(payload, ctx);
	};
});
const $ZodDefault = /*@__PURE__*/ $constructor("$ZodDefault", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.optin = "defaulted";
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
		if (payload.value === void 0) {
			payload.value = def.defaultValue;
			/**
			* $ZodDefault returns the default value immediately in forward direction.
			* It doesn't pass the default value into the validator ("prefault"). There's no reason to pass the default value through validation. The validity of the default is enforced by TypeScript statically. Otherwise, it's the responsibility of the user to ensure the default is valid. In the case of pipes with divergent in/out types, you can specify the default on the `in` schema of your ZodPipe to set a "prefault" for the pipe.   */
			return payload;
		}
		const result = def.innerType._zod.run(payload, ctx);
		if (result instanceof Promise) return result.then((result) => handleDefaultResult(result, def));
		return handleDefaultResult(result, def);
	};
});
function handleDefaultResult(payload, def) {
	if (payload.value === void 0) payload.value = def.defaultValue;
	return payload;
}
const $ZodPrefault = /*@__PURE__*/ $constructor("$ZodPrefault", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.optin = "defaulted";
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
		if (payload.value === void 0) payload.value = def.defaultValue;
		return def.innerType._zod.run(payload, ctx);
	};
});
const $ZodNonOptional = /*@__PURE__*/ $constructor("$ZodNonOptional", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "values", (zod) => {
		const v = zod.def.innerType._zod.values;
		return v ? new Set([...v].filter((x) => x !== void 0)) : void 0;
	});
	inst._zod.parse = (payload, ctx) => {
		const result = def.innerType._zod.run(payload, ctx);
		if (result instanceof Promise) return result.then((result) => handleNonOptionalResult(result, inst));
		return handleNonOptionalResult(result, inst);
	};
});
function handleNonOptionalResult(payload, inst) {
	if (!payload.issues.length && payload.value === void 0) payload.issues.push({
		code: "invalid_type",
		expected: "nonoptional",
		input: payload.value,
		inst
	});
	return payload;
}
function handleCatchResult(payload, result, def, ctx) {
	if (!result.issues.length) {
		payload.value = result.value;
		if (result.memo) payload.memo = true;
		return payload;
	}
	payload.value = def.catchValue({
		...result,
		value: payload.value,
		error: { issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config())) },
		input: payload.value
	});
	return payload;
}
const $ZodCatch = /*@__PURE__*/ $constructor("$ZodCatch", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
	defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
		const result = def.innerType._zod.run({
			value: payload.value,
			issues: []
		}, ctx);
		if (result instanceof Promise) return result.then((result) => handleCatchResult(payload, result, def, ctx));
		return handleCatchResult(payload, result, def, ctx);
	};
});
const $ZodPipe = /*@__PURE__*/ $constructor("$ZodPipe", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "values", (zod) => zod.def.in._zod.values);
	defineLazyInternal(inst, "optin", (zod) => zod.def.in._zod.optin);
	defineLazyInternal(inst, "optout", (zod) => zod.def.out._zod.optout);
	defineLazyInternal(inst, "propValues", (zod) => zod.def.in._zod.propValues);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") {
			const right = def.out._zod.run(payload, ctx);
			if (right instanceof Promise) return right.then((right) => handlePipeResult(right, def.in, ctx));
			return handlePipeResult(right, def.in, ctx);
		}
		const left = def.in._zod.run(payload, ctx);
		if (left instanceof Promise) return left.then((left) => handlePipeResult(left, def.out, ctx));
		return handlePipeResult(left, def.out, ctx);
	};
});
function handlePipeResult(left, next, ctx) {
	if (left.issues.some((iss) => iss.code !== "unrecognized_keys")) {
		left.aborted = true;
		return left;
	}
	return next._zod.run({
		value: left.value,
		issues: left.issues
	}, ctx);
}
const $ZodReadonly = /*@__PURE__*/ $constructor("$ZodReadonly", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "propValues", (zod) => zod.def.innerType._zod.propValues);
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType?._zod?.optin);
	defineLazyInternal(inst, "optout", (zod) => zod.def.innerType?._zod?.optout);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
		const result = def.innerType._zod.run(payload, ctx);
		if (result instanceof Promise) return result.then(handleReadonlyResult);
		return handleReadonlyResult(result);
	};
});
function handleReadonlyResult(payload) {
	if (!payload.memo) payload.value = Object.freeze(payload.value);
	return payload;
}
const $ZodCustom = /*@__PURE__*/ $constructor("$ZodCustom", (inst, def) => {
	$ZodCheck.init(inst, def);
	$ZodType.init(inst, def);
	inst._zod.parse = (payload, _) => {
		return payload;
	};
	inst._zod.check = (payload) => {
		const input = payload.value;
		const r = def.fn(input);
		if (r instanceof Promise) return r.then((r) => handleRefineResult(r, payload, input, inst));
		handleRefineResult(r, payload, input, inst);
	};
});
function handleRefineResult(result, payload, input, inst) {
	if (!result) {
		const _iss = {
			code: "custom",
			input,
			inst,
			path: [...inst._zod.def.path ?? []],
			continue: !inst._zod.def.abort
		};
		if (inst._zod.def.params) _iss.params = inst._zod.def.params;
		payload.issues.push(issue(_iss));
	}
}

// ../Portal-ki/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/memoizer.js
var $ZodCyclicError = class extends Error {
	constructor() {
		super(`Cannot parse a reference cycle that closes through a transform`);
		this.name = "ZodCyclicError";
	}
};
/** Keyed off the context object every schema in one parse call already shares. */
const STATE = "~memo";
const NO_ISSUES = [];
function isRef(value) {
	return value !== null && typeof value === "object";
}
function cloneIssues(issues) {
	return issues.map((iss) => iss.path ? {
		...iss,
		path: iss.path.slice()
	} : { ...iss });
}
const recursive = /*@__PURE__*/ new WeakMap();
/** What the walk established, in order of certainty: ordered so the strongest answer among children wins. */
const NONE = 0;
const ASSUMED = 1;
const PROVEN = 2;
/** Whether this schema's subtree contains a cycle, so one parse can re-enter it. */
function isRecursive(inst, stack, resolve) {
	const cached = recursive.get(inst);
	if (cached !== void 0) return cached ? PROVEN : NONE;
	if (stack.has(inst)) return PROVEN;
	stack.add(inst);
	let result = NONE;
	const check = (child) => {
		if (result !== PROVEN && child?._zod) {
			const answer = isRecursive(child, stack, resolve);
			if (answer > result) result = answer;
		}
	};
	const shape = (sh, spread) => {
		let answer = NONE;
		for (const key of Reflect.ownKeys(sh)) {
			const desc = Object.getOwnPropertyDescriptor(sh, key);
			if (spread && !desc.enumerable) continue;
			const child = desc.get ? ASSUMED : desc.value?._zod ? isRecursive(desc.value, stack, resolve) : NONE;
			if (child > answer) answer = child;
		}
		return answer;
	};
	const merge = (answer) => {
		if (answer > result) result = answer;
	};
	const def = inst._zod.def;
	switch (def.type) {
		case "object": {
			const raw = rawShape(def);
			merge(raw ? shape(raw, true) : ASSUMED);
			check(def.catchall);
			break;
		}
		case "array":
			check(def.element);
			break;
		case "tuple":
			for (const el of def.items) check(el);
			check(def.rest);
			break;
		case "record":
		case "map":
			check(def.keyType);
			check(def.valueType);
			break;
		case "set":
			check(def.valueType);
			break;
		case "union":
			for (const el of def.options) check(el);
			break;
		case "intersection":
			check(def.left);
			check(def.right);
			break;
		case "optional":
		case "nullable":
		case "default":
		case "prefault":
		case "catch":
		case "readonly":
		case "nonoptional":
		case "promise":
		case "success":
			check(def.innerType);
			break;
		case "pipe":
			check(def.in);
			check(def.out);
			break;
		case "function":
			check(def.input);
			check(def.output);
			break;
		case "lazy": {
			const inner = def._cachedInner ?? (resolve ? inst._zod.innerType : void 0);
			merge(inner ? isRecursive(inner, stack, false) : ASSUMED);
			break;
		}
		case "template_literal":
		case "string":
		case "number":
		case "int":
		case "boolean":
		case "bigint":
		case "symbol":
		case "undefined":
		case "null":
		case "void":
		case "never":
		case "any":
		case "unknown":
		case "date":
		case "nan":
		case "enum":
		case "literal":
		case "file":
		case "transform":
		case "custom": break;
		default: for (const key in def) {
			const desc = Object.getOwnPropertyDescriptor(def, key);
			if (!desc || desc.get) continue;
			const value = desc.value;
			if (!value || typeof value !== "object") continue;
			if (value._zod) check(value);
			else if (Array.isArray(value)) for (const el of value) check(el);
		}
	}
	stack.delete(inst);
	return settle(inst, result);
}
/** An assumed answer must not outlive the resolution that settles it, so only a certain one is cached. */
function settle(inst, answer) {
	if (answer !== ASSUMED) recursive.set(inst, answer === PROVEN);
	return answer;
}
function bucketFor(state, inst) {
	let bucket = state.buckets.get(inst);
	if (!bucket) {
		bucket = /* @__PURE__ */ new WeakMap();
		state.buckets.set(inst, bucket);
	}
	return bucket;
}
let handoff;
const open = [];
const memo = {
	alloc(_inst, payload, empty) {
		const bucket = handoff;
		if (!bucket) return empty;
		handoff = void 0;
		const entry = {
			value: empty,
			issues: null
		};
		bucket.set(payload.value, entry);
		open.push(entry);
		return empty;
	},
	guard(inst) {
		var _a;
		(_a = inst._zod).deferred ?? (_a.deferred = []);
		inst._zod.deferred.push(() => {
			const base = inst._zod.parse;
			const wrapped = (payload, ctx) => {
				if (ctx.direction !== "backward" && isBackEdge(ctx, payload.value)) throw new $ZodCyclicError();
				return base(payload, ctx);
			};
			inst._zod.parse = wrapped;
			if (inst._zod.run === base) inst._zod.run = wrapped;
		});
	},
	attach(inst) {
		var _a;
		let isRecursiveInst;
		let rechecked = false;
		let lastCtx;
		let lastBucket;
		(_a = inst._zod).deferred ?? (_a.deferred = []);
		inst._zod.deferred.push(() => {
			const base = inst._zod.parse;
			const wrapped = (payload, ctx) => {
				if (isRecursiveInst === void 0) {
					const walked = isRecursive(inst, /* @__PURE__ */ new Set(), false);
					if (walked === NONE) {
						inst._zod.parse = base;
						if (inst._zod.run === wrapped) inst._zod.run = base;
						return base(payload, ctx);
					}
					if (walked === PROVEN || rechecked) isRecursiveInst = true;
					else rechecked = true;
				}
				const input = payload.value;
				if (!isRef(input)) return base(payload, ctx);
				let state = ctx[STATE];
				if (!state) {
					state = {
						buckets: /* @__PURE__ */ new WeakMap(),
						backEdges: void 0
					};
					ctx[STATE] = state;
				}
				let bucket;
				if (lastCtx === ctx) bucket = lastBucket;
				else {
					bucket = bucketFor(state, inst);
					lastCtx = ctx;
					lastBucket = bucket;
				}
				const hit = bucket.get(input);
				if (hit) {
					payload.value = hit.value;
					if (hit.issues) {
						if (hit.issues.length) payload.issues.push(...cloneIssues(hit.issues));
					} else {
						payload.memo = true;
						state.backEdges ?? (state.backEdges = /* @__PURE__ */ new WeakSet());
						state.backEdges.add(hit.value);
					}
					return payload;
				}
				handoff = bucket;
				const depth = open.length;
				const result = base(payload, ctx);
				handoff = void 0;
				const entry = open.length > depth ? open.pop() : void 0;
				if (result instanceof Promise) return result.then((r) => {
					if (entry) entry.issues = r.issues.length ? cloneIssues(r.issues) : NO_ISSUES;
					return r;
				});
				if (entry) entry.issues = result.issues.length ? cloneIssues(result.issues) : NO_ISSUES;
				return result;
			};
			inst._zod.parse = wrapped;
			if (inst._zod.run === base) inst._zod.run = wrapped;
		});
	}
};
/** The memoizer that gives containers cycle support. `zod` installs it by default; `zod/mini` opts in with `config({ memoizer: memoizer() })`. */
function memoizer() {
	return memo;
}
/** Whether this value is a node a back-edge resolved to before it finished. */
function isBackEdge(ctx, value) {
	const backEdges = ctx[STATE]?.backEdges;
	return backEdges !== void 0 && isRef(value) && backEdges.has(value);
}

// ../Portal-ki/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/locales/en.js
const error = () => {
	const Sizable = {
		string: {
			unit: "characters",
			verb: "to have"
		},
		file: {
			unit: "bytes",
			verb: "to have"
		},
		array: {
			unit: "items",
			verb: "to have"
		},
		set: {
			unit: "items",
			verb: "to have"
		},
		map: {
			unit: "entries",
			verb: "to have"
		}
	};
	function getSizing(origin) {
		return Sizable[origin] ?? null;
	}
	const FormatDictionary = {
		regex: "input",
		email: "email address",
		url: "URL",
		emoji: "emoji",
		uuid: "UUID",
		uuidv4: "UUIDv4",
		uuidv6: "UUIDv6",
		nanoid: "nanoid",
		guid: "GUID",
		cuid: "cuid",
		cuid2: "cuid2",
		ulid: "ULID",
		xid: "XID",
		ksuid: "KSUID",
		datetime: "ISO datetime",
		date: "ISO date",
		time: "ISO time",
		duration: "ISO duration",
		ipv4: "IPv4 address",
		ipv6: "IPv6 address",
		mac: "MAC address",
		cidrv4: "IPv4 range",
		cidrv6: "IPv6 range",
		base64: "base64-encoded string",
		base64url: "base64url-encoded string",
		json_string: "JSON string",
		e164: "E.164 number",
		currency_code: "currency code",
		credit_card: "credit card number",
		iban: "IBAN",
		jwt: "JWT",
		template_literal: "input"
	};
	const TypeDictionary = { nan: "NaN" };
	function getTypeName(type, input) {
		if (type === "number" && typeof input === "number" && !Number.isFinite(input)) return String(input);
		return TypeDictionary[type] ?? type;
	}
	return (issue) => {
		switch (issue.code) {
			case "invalid_type": return `Invalid input: expected ${getTypeName(issue.expected)}, received ${getTypeName(parsedType(issue.input), issue.input)}`;
			case "invalid_value":
				if (issue.values.length === 1) return `Invalid input: expected ${stringifyPrimitive(issue.values[0])}`;
				return `Invalid option: expected one of ${joinValues(issue.values, "|")}`;
			case "too_big": {
				const adj = issue.exact ? "exactly " : issue.inclusive ? "<=" : "<";
				const sizing = getSizing(issue.origin);
				if (sizing) return `Too big: expected ${issue.origin ?? "value"} to have ${adj}${issue.maximum.toString()} ${sizing.unit ?? "elements"}`;
				return `Too big: expected ${issue.origin ?? "value"} to be ${adj}${issue.maximum.toString()}`;
			}
			case "too_small": {
				const adj = issue.exact ? "exactly " : issue.inclusive ? ">=" : ">";
				const sizing = getSizing(issue.origin);
				if (sizing) return `Too small: expected ${issue.origin} to have ${adj}${issue.minimum.toString()} ${sizing.unit}`;
				return `Too small: expected ${issue.origin} to be ${adj}${issue.minimum.toString()}`;
			}
			case "invalid_format": {
				const _issue = issue;
				if (_issue.format === "starts_with") return `Invalid string: must start with "${_issue.prefix}"`;
				if (_issue.format === "ends_with") return `Invalid string: must end with "${_issue.suffix}"`;
				if (_issue.format === "includes") return `Invalid string: must include "${_issue.includes}"`;
				if (_issue.format === "regex") return `Invalid string: must match pattern ${_issue.pattern}`;
				return `Invalid ${FormatDictionary[_issue.format] ?? issue.format}`;
			}
			case "not_multiple_of": return `Invalid number: must be a multiple of ${issue.divisor}`;
			case "unrecognized_keys": return `Unrecognized key${issue.keys.length > 1 ? "s" : ""}: ${joinValues(issue.keys, ", ")}`;
			case "invalid_key": return `Invalid key in ${issue.origin}`;
			case "invalid_union":
				if (issue.options && Array.isArray(issue.options) && issue.options.length > 0) return `Invalid discriminator value. Expected ${issue.options.map((o) => `'${o}'`).join(" | ")}`;
				if (issue.inclusive === false) return "Invalid input: more than one option matched";
				return "Invalid input";
			case "invalid_element": return `Invalid value in ${issue.origin}`;
			default: return `Invalid input`;
		}
	};
};
function en_default() {
	return { localeError: error() };
}

// ../Portal-ki/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/registries.js
var _a;
var $ZodRegistry = class {
	constructor() {
		this._map = /* @__PURE__ */ new WeakMap();
		this._idmap = /* @__PURE__ */ new Map();
	}
	add(schema, ..._meta) {
		const meta = _meta[0];
		this._map.set(schema, meta);
		if (meta && typeof meta === "object" && "id" in meta) this._idmap.set(meta.id, schema);
		return this;
	}
	clear() {
		this._map = /* @__PURE__ */ new WeakMap();
		this._idmap = /* @__PURE__ */ new Map();
		return this;
	}
	remove(schema) {
		const meta = this._map.get(schema);
		if (meta && typeof meta === "object" && "id" in meta) this._idmap.delete(meta.id);
		this._map.delete(schema);
		return this;
	}
	get(schema) {
		const p = schema._zod.parent;
		if (p) {
			const pm = { ...this.get(p) ?? {} };
			delete pm.id;
			const f = {
				...pm,
				...this._map.get(schema)
			};
			return Object.keys(f).length ? f : void 0;
		}
		return this._map.get(schema);
	}
	has(schema) {
		return this._map.has(schema);
	}
};
function registry() {
	return new $ZodRegistry();
}
(_a = globalThis).__zod_globalRegistry ?? (_a.__zod_globalRegistry = registry());
const globalRegistry = globalThis.__zod_globalRegistry;

// ../Portal-ki/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/api.js
function snapshotChecks(def) {
	if (def.checks) def.checks = [...def.checks];
	return def;
}
// @__NO_SIDE_EFFECTS__
function _string(Class, params) {
	return new Class(snapshotChecks({
		type: "string",
		...normalizeParams(params)
	}));
}
// @__NO_SIDE_EFFECTS__
function _email(Class, params) {
	return new Class({
		type: "string",
		format: "email",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _guid(Class, params) {
	return new Class({
		type: "string",
		format: "guid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _uuid(Class, params) {
	return new Class({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _uuidv4(Class, params) {
	return new Class({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: false,
		version: "v4",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _uuidv6(Class, params) {
	return new Class({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: false,
		version: "v6",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _uuidv7(Class, params) {
	return new Class({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: false,
		version: "v7",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _url(Class, params) {
	return new Class({
		type: "string",
		format: "url",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _emoji(Class, params) {
	return new Class({
		type: "string",
		format: "emoji",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _nanoid(Class, params) {
	return new Class({
		type: "string",
		format: "nanoid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/**
* @deprecated CUID v1 is deprecated by its authors due to information leakage
* (timestamps embedded in the id). Use {@link _cuid2} instead.
* See https://github.com/paralleldrive/cuid.
*/
// @__NO_SIDE_EFFECTS__
function _cuid(Class, params) {
	return new Class({
		type: "string",
		format: "cuid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _cuid2(Class, params) {
	return new Class({
		type: "string",
		format: "cuid2",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _ulid(Class, params) {
	return new Class({
		type: "string",
		format: "ulid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _xid(Class, params) {
	return new Class({
		type: "string",
		format: "xid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _ksuid(Class, params) {
	return new Class({
		type: "string",
		format: "ksuid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _ipv4(Class, params) {
	return new Class({
		type: "string",
		format: "ipv4",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _ipv6(Class, params) {
	return new Class({
		type: "string",
		format: "ipv6",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _cidrv4(Class, params) {
	return new Class({
		type: "string",
		format: "cidrv4",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _cidrv6(Class, params) {
	return new Class({
		type: "string",
		format: "cidrv6",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _base64(Class, params) {
	return new Class({
		type: "string",
		format: "base64",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _base64url(Class, params) {
	return new Class({
		type: "string",
		format: "base64url",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _e164(Class, params) {
	return new Class({
		type: "string",
		format: "e164",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _jwt(Class, params) {
	return new Class({
		type: "string",
		format: "jwt",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _isoDateTime(Class, params) {
	return new Class({
		type: "string",
		format: "datetime",
		check: "string_format",
		offset: false,
		local: false,
		precision: null,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _isoDate(Class, params) {
	return new Class({
		type: "string",
		format: "date",
		check: "string_format",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _isoTime(Class, params) {
	return new Class({
		type: "string",
		format: "time",
		check: "string_format",
		precision: null,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _isoDuration(Class, params) {
	return new Class({
		type: "string",
		format: "duration",
		check: "string_format",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _number(Class, params) {
	return new Class(snapshotChecks({
		type: "number",
		checks: [],
		...normalizeParams(params)
	}));
}
// @__NO_SIDE_EFFECTS__
function _int(Class, params) {
	return new Class({
		type: "number",
		check: "number_format",
		abort: false,
		format: "safeint",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _boolean(Class, params) {
	return new Class({
		type: "boolean",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _unknown(Class) {
	return new Class({ type: "unknown" });
}
// @__NO_SIDE_EFFECTS__
function _never(Class, params) {
	return new Class({
		type: "never",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _lt(value, params) {
	return new $ZodCheckLessThan({
		check: "less_than",
		...normalizeParams(params),
		value,
		inclusive: false
	});
}
// @__NO_SIDE_EFFECTS__
function _lte(value, params) {
	return new $ZodCheckLessThan({
		check: "less_than",
		...normalizeParams(params),
		value,
		inclusive: true
	});
}
// @__NO_SIDE_EFFECTS__
function _gt(value, params) {
	return new $ZodCheckGreaterThan({
		check: "greater_than",
		...normalizeParams(params),
		value,
		inclusive: false
	});
}
// @__NO_SIDE_EFFECTS__
function _gte(value, params) {
	return new $ZodCheckGreaterThan({
		check: "greater_than",
		...normalizeParams(params),
		value,
		inclusive: true
	});
}
// @__NO_SIDE_EFFECTS__
function _multipleOf(value, params) {
	return new $ZodCheckMultipleOf({
		check: "multiple_of",
		...normalizeParams(params),
		value
	});
}
// @__NO_SIDE_EFFECTS__
function _maxLength(maximum, params) {
	return new $ZodCheckMaxLength({
		check: "max_length",
		...normalizeParams(params),
		maximum
	});
}
// @__NO_SIDE_EFFECTS__
function _minLength(minimum, params) {
	return new $ZodCheckMinLength({
		check: "min_length",
		...normalizeParams(params),
		minimum
	});
}
// @__NO_SIDE_EFFECTS__
function _length(length, params) {
	return new $ZodCheckLengthEquals({
		check: "length_equals",
		...normalizeParams(params),
		length
	});
}
// @__NO_SIDE_EFFECTS__
function _regex(pattern, params) {
	return new $ZodCheckRegex({
		check: "string_format",
		format: "regex",
		...normalizeParams(params),
		pattern
	});
}
// @__NO_SIDE_EFFECTS__
function _lowercase(params) {
	return new $ZodCheckLowerCase({
		check: "string_format",
		format: "lowercase",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _uppercase(params) {
	return new $ZodCheckUpperCase({
		check: "string_format",
		format: "uppercase",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _includes(includes, params) {
	return new $ZodCheckIncludes({
		check: "string_format",
		format: "includes",
		...normalizeParams(params),
		includes
	});
}
// @__NO_SIDE_EFFECTS__
function _startsWith(prefix, params) {
	return new $ZodCheckStartsWith({
		check: "string_format",
		format: "starts_with",
		...normalizeParams(params),
		prefix
	});
}
// @__NO_SIDE_EFFECTS__
function _endsWith(suffix, params) {
	return new $ZodCheckEndsWith({
		check: "string_format",
		format: "ends_with",
		...normalizeParams(params),
		suffix
	});
}
// @__NO_SIDE_EFFECTS__
function _overwrite(tx) {
	return new $ZodCheckOverwrite({
		check: "overwrite",
		tx
	});
}
// @__NO_SIDE_EFFECTS__
function _normalize(form) {
	return /* @__PURE__ */ _overwrite((input) => input.normalize(form));
}
// @__NO_SIDE_EFFECTS__
function _trim() {
	return /* @__PURE__ */ _overwrite((input) => input.trim());
}
// @__NO_SIDE_EFFECTS__
function _toLowerCase() {
	return /* @__PURE__ */ _overwrite((input) => input.toLowerCase());
}
// @__NO_SIDE_EFFECTS__
function _toUpperCase() {
	return /* @__PURE__ */ _overwrite((input) => input.toUpperCase());
}
// @__NO_SIDE_EFFECTS__
function _slugify() {
	return /* @__PURE__ */ _overwrite((input) => slugify(input));
}
// @__NO_SIDE_EFFECTS__
function _array(Class, element, params) {
	return new Class({
		type: "array",
		element,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _refine(Class, fn, _params) {
	return new Class({
		type: "custom",
		check: "custom",
		fn,
		...normalizeParams(_params)
	});
}
// @__NO_SIDE_EFFECTS__
function _superRefine(fn, params) {
	const ch = /* @__PURE__ */ _check((payload) => {
		payload.addIssue = (issue$2) => {
			if (typeof issue$2 === "string") payload.issues.push(issue(issue$2, payload.value, ch._zod.def));
			else {
				const _issue = issue$2;
				if (_issue.fatal) _issue.continue = false;
				_issue.code ?? (_issue.code = "custom");
				if (!("input" in _issue)) _issue.input = payload.value;
				_issue.inst ?? (_issue.inst = ch);
				_issue.continue ?? (_issue.continue = !ch._zod.def.abort);
				payload.issues.push(issue(_issue));
			}
		};
		return fn(payload.value, payload);
	}, params);
	return ch;
}
// @__NO_SIDE_EFFECTS__
function _check(fn, params) {
	const ch = new $ZodCheck({
		check: "custom",
		...normalizeParams(params)
	});
	ch._zod.check = fn;
	return ch;
}

// ../Portal-ki/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/to-json-schema.js
function assignProps(target, ...sources) {
	for (const source of sources) for (const key of Reflect.ownKeys(source)) if (Object.prototype.propertyIsEnumerable.call(source, key)) assignProp(target, key, source[key]);
	return target;
}
function initializeContext(params) {
	let target = params?.target ?? "draft-2020-12";
	if (target === "draft-4") target = "draft-04";
	if (target === "draft-7") target = "draft-07";
	return {
		processors: params.processors ?? {},
		metadataRegistry: params?.metadata ?? globalRegistry,
		target,
		unrepresentable: params?.unrepresentable ?? "throw",
		override: params?.override ?? (() => {}),
		io: params?.io ?? "output",
		counter: 0,
		seen: /* @__PURE__ */ new Map(),
		sharedDefsExtractedFor: void 0,
		sharedEmitDoneFor: void 0,
		cycles: params?.cycles ?? "ref",
		reused: params?.reused ?? "inline",
		intersections: [],
		deferred: [],
		external: params?.external ?? void 0
	};
}
/**
* Applies the `unrepresentable` setting at a site that has no JSON Schema equivalent. Throws
* `message` unless the setting (or the handler's return value) says otherwise. Returns `true` if a
* custom JSON Schema was written into `json`, in which case the caller must not write its own.
*/
function handleUnrepresentable(schema, ctx, json, params, message) {
	const result = typeof ctx.unrepresentable === "function" ? ctx.unrepresentable({
		zodSchema: schema,
		path: params.path,
		message
	}) : ctx.unrepresentable;
	if (result === "any") return false;
	if (result === void 0 || result === "throw") throw new Error(message);
	Object.assign(json, result);
	return true;
}
function processSchema(schema, ctx, _params = {
	path: [],
	schemaPath: []
}) {
	var _a;
	const def = schema._zod.def;
	const seen = ctx.seen.get(schema);
	if (seen) {
		seen.count++;
		if (_params.schemaPath.includes(schema)) seen.cycle = _params.path;
		return seen.schema;
	}
	const result = {
		schema: {},
		count: 1,
		cycle: void 0,
		path: _params.path
	};
	ctx.seen.set(schema, result);
	ctx.sharedDefsExtractedFor = void 0;
	ctx.sharedEmitDoneFor = void 0;
	const overrideSchema = schema._zod.toJSONSchema?.();
	if (overrideSchema) result.schema = overrideSchema;
	else {
		const params = {
			..._params,
			schemaPath: [..._params.schemaPath, schema],
			path: _params.path
		};
		if (schema._zod.processJSONSchema) schema._zod.processJSONSchema(ctx, result.schema, params);
		else {
			const _json = result.schema;
			const processor = ctx.processors[def.type];
			if (!processor) throw new Error(`[toJSONSchema]: Non-representable type encountered: ${def.type}`);
			processor(schema, ctx, _json, params);
		}
		const parent = schema._zod.parent;
		if (parent) {
			if (!result.ref) result.ref = parent;
			processSchema(parent, ctx, params);
			ctx.seen.get(parent).isParent = true;
		}
	}
	const meta = ctx.metadataRegistry.get(schema);
	if (meta) assignProps(result.schema, meta);
	if (ctx.io === "input" && isTransforming(schema)) {
		delete result.schema.examples;
		delete result.schema.default;
	}
	if (ctx.io === "input" && "_prefault" in result.schema) (_a = result.schema).default ?? (_a.default = result.schema._prefault);
	delete result.schema._prefault;
	return ctx.seen.get(schema).schema;
}
function encodeJSONPointerSegment(segment) {
	return segment.replace(/~/g, "~0").replace(/\//g, "~1");
}
function extractDefs(ctx, schema) {
	const root = ctx.seen.get(schema);
	if (!root) throw new Error("Unprocessed schema. This is a bug in Zod.");
	if (ctx.external && ctx.sharedDefsExtractedFor === ctx.external) return;
	const idToSchema = /* @__PURE__ */ new Map();
	for (const entry of ctx.seen.entries()) {
		const id = ctx.metadataRegistry.get(entry[0])?.id;
		if (id) {
			const existing = idToSchema.get(id);
			if (existing && existing !== entry[0]) throw new Error(`Duplicate schema id "${id}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
			idToSchema.set(id, entry[0]);
		}
	}
	const makeURI = (entry) => {
		const defsSegment = ctx.target === "draft-2020-12" ? "$defs" : "definitions";
		if (ctx.external) {
			const externalId = ctx.external.registry.get(entry[0])?.id;
			const uriGenerator = ctx.external.uri ?? ((id) => id);
			if (externalId) return { ref: uriGenerator(externalId) };
			const id = entry[1].defId ?? entry[1].schema.id ?? `schema${ctx.counter++}`;
			entry[1].defId = id;
			return {
				defId: id,
				ref: `${uriGenerator("__shared")}#/${defsSegment}/${encodeJSONPointerSegment(id)}`
			};
		}
		const uriPrefix = `#`;
		const defUriPrefix = `${uriPrefix}/${defsSegment}/`;
		if (entry[1] === root && !entry[1].schema.id) return { ref: uriPrefix };
		const defId = entry[1].schema.id ?? `__schema${ctx.counter++}`;
		return {
			defId,
			ref: defUriPrefix + encodeJSONPointerSegment(defId)
		};
	};
	const extractToDef = (entry) => {
		if (entry[1].schema.$ref) return;
		const seen = entry[1];
		const { ref, defId } = makeURI(entry);
		seen.def = { ...seen.schema };
		if (defId) seen.defId = defId;
		const schema = seen.schema;
		for (const key in schema) delete schema[key];
		schema.$ref = ref;
	};
	if (ctx.cycles === "throw") for (const entry of ctx.seen.entries()) {
		const seen = entry[1];
		if (seen.cycle) throw new Error(`Cycle detected: #/${seen.cycle?.join("/")}/<root>

Set the \`cycles\` parameter to \`"ref"\` to resolve cyclical schemas with defs.`);
	}
	for (const entry of ctx.seen.entries()) {
		const seen = entry[1];
		if (schema === entry[0]) {
			extractToDef(entry);
			continue;
		}
		if (ctx.external) {
			const ext = ctx.external.registry.get(entry[0])?.id;
			if (schema !== entry[0] && ext) {
				extractToDef(entry);
				continue;
			}
		}
		if (ctx.metadataRegistry.get(entry[0])?.id) {
			extractToDef(entry);
			continue;
		}
		if (seen.cycle) {
			extractToDef(entry);
			continue;
		}
		if (seen.count > 1) {
			if (ctx.reused === "ref") extractToDef(entry);
		}
	}
	if (ctx.external) ctx.sharedDefsExtractedFor = ctx.external;
}
/** Rewrites `anyOf: [{type: "a"}, {type: "b"}]` to `type: ["a", "b"]`, which every JSON Schema draft treats as equivalent and most consumers render far better for the nullable case. Only branches that are a bare type assertion qualify — anything carrying a constraint, `$ref`, `const` or metadata is left alone. Runs after `flattenRef`, so a branch an override decorated or `$defs` extraction turned into a `$ref` is no longer bare and correctly stays in `anyOf`. `oneOf` is excluded: `integer` and `number` overlap, so "exactly one" and "at least one" are not the same there. OpenAPI 3.0 is excluded: its `type` must be a single string. */
function compactTypeUnion(schema) {
	const options = schema.anyOf;
	if (!Array.isArray(options) || options.length === 0 || schema.type !== void 0) return;
	const types = [];
	for (const option of options) {
		if (!option || typeof option !== "object") return;
		compactTypeUnion(option);
		const keys = Object.keys(option);
		if (keys.length !== 1 || keys[0] !== "type") return;
		const type = option.type;
		for (const member of Array.isArray(type) ? type : [type]) {
			if (typeof member !== "string") return;
			if (!types.includes(member)) types.push(member);
		}
	}
	delete schema.anyOf;
	schema.type = types.length === 1 ? types[0] : types;
}
/** Keywords `foldIntersection` knows how to combine. Anything else — `$ref`, `patternProperties`,
* an annotation like `description` — makes a member unfoldable, so a constraint this does not
* understand leaves the `allOf` alone instead of being silently dropped or misattributed. */
const FOLDABLE_KEYS = /* @__PURE__ */ new Set([
	"type",
	"properties",
	"required",
	"additionalProperties"
]);
const UNION_KEYS = ["oneOf", "anyOf"];
/** A member's constraint on a key it does not declare itself. A `catchall` states one; `false`, an absent `additionalProperties`, and the empty schema a loose object emits state nothing. */
function undeclaredConstraint(member) {
	const extra = member.additionalProperties;
	if (extra === void 0 || extra === false || typeof extra !== "object" || extra === null) return null;
	return Object.keys(extra).length ? extra : null;
}
/** Combines object members into the single object they describe together, or returns `null` if any of them carries a keyword outside {@link FOLDABLE_KEYS}. */
function foldObjects(members) {
	const objects = [];
	for (const member of members) {
		if (typeof member !== "object" || member.type !== "object") return null;
		for (const key in member) if (!FOLDABLE_KEYS.has(key)) return null;
		objects.push(member);
	}
	const properties = {};
	const required = /* @__PURE__ */ new Set();
	for (const object of objects) {
		for (const key in object.properties) {
			if (Object.prototype.hasOwnProperty.call(properties, key)) continue;
			const parts = [];
			for (const other of objects) {
				const part = other.properties?.[key] ?? undeclaredConstraint(other);
				if (part === null || part === void 0) continue;
				if (!parts.some((seen) => JSON.stringify(seen) === JSON.stringify(part))) parts.push(part);
			}
			const merged = parts.length === 1 ? parts[0] : foldObjects(parts) ?? { allOf: parts };
			assignProp(properties, key, merged);
		}
		for (const key of object.required ?? []) required.add(key);
	}
	const folded = {
		type: "object",
		properties
	};
	if (required.size) folded.required = [...required];
	if (objects.every((object) => object.additionalProperties === false)) folded.additionalProperties = false;
	else {
		const constraints = [];
		for (const object of objects) {
			const constraint = undeclaredConstraint(object);
			if (constraint && !constraints.some((seen) => JSON.stringify(seen) === JSON.stringify(constraint))) constraints.push(constraint);
		}
		if (constraints.length === 1) folded.additionalProperties = constraints[0];
		else if (constraints.length > 1) folded.additionalProperties = { allOf: constraints };
	}
	return folded;
}
/** `additionalProperties` in an `allOf` member sees only that member's own `properties`, so two
* closed object members reject each other's keys and the schema validates nothing. Zod's parser
* pools the key sets instead — `handleIntersectionResults` reports a key as unrecognized only when
* *every* side rejects it — so the emitted schema has to pool them too, and folding the members
* into one object is the encoding that says so on every target.
*
* This runs from `finalize`, after `extractDefs`, which is what keeps it clear of the `$ref`
* machinery: a member extracted into `$defs` is already a `$ref` by now and declines to fold, so it
* keeps its reference and its own closedness rather than being inlined as a stale copy. */
function foldIntersection(json) {
	const allOf = json.allOf;
	if (!Array.isArray(allOf) || allOf.length < 2) return;
	for (const key of FOLDABLE_KEYS) if (key in json) return;
	const unions = allOf.filter((m) => UNION_KEYS.some((k) => Array.isArray(m[k])));
	let folded = null;
	if (!unions.length) folded = foldObjects(allOf);
	else {
		const union = unions[0];
		const keyword = UNION_KEYS.find((k) => Array.isArray(union[k]));
		if (Object.keys(union).length !== 1) return;
		const rest = allOf.filter((m) => m !== union);
		const branches = union[keyword].map((branch) => foldObjects([...rest, branch]));
		if (branches.some((b) => !b)) return;
		folded = { [keyword]: branches };
	}
	if (!folded) return;
	delete json.allOf;
	assignProps(json, folded);
}
function finalize(ctx, schema) {
	const root = ctx.seen.get(schema);
	if (!root) throw new Error("Unprocessed schema. This is a bug in Zod.");
	const flattenRef = (zodSchema) => {
		const seen = ctx.seen.get(zodSchema);
		if (seen.ref === null) return;
		const schema = seen.def ?? seen.schema;
		const _cached = { ...schema };
		const ref = seen.ref;
		seen.ref = null;
		if (ref) {
			flattenRef(ref);
			const refSeen = ctx.seen.get(ref);
			const refSchema = refSeen.schema;
			if (refSchema.$ref && (ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0")) {
				schema.allOf = schema.allOf ?? [];
				schema.allOf.push(refSchema);
			} else assignProps(schema, refSchema);
			assignProps(schema, _cached);
			if (zodSchema._zod.parent === ref) for (const key in schema) {
				if (key === "$ref" || key === "allOf") continue;
				if (!(key in _cached)) delete schema[key];
			}
			if (refSchema.$ref && refSeen.def) for (const key in schema) {
				if (key === "$ref" || key === "allOf") continue;
				if (key in refSeen.def && JSON.stringify(schema[key]) === JSON.stringify(refSeen.def[key])) delete schema[key];
			}
		}
		const parent = zodSchema._zod.parent;
		if (parent && parent !== ref) {
			flattenRef(parent);
			const parentSeen = ctx.seen.get(parent);
			if (parentSeen?.schema.$ref) {
				schema.$ref = parentSeen.schema.$ref;
				if (parentSeen.def) for (const key in schema) {
					if (key === "$ref" || key === "allOf") continue;
					if (key in parentSeen.def && JSON.stringify(schema[key]) === JSON.stringify(parentSeen.def[key])) delete schema[key];
				}
			}
		}
		ctx.override({
			zodSchema,
			jsonSchema: schema,
			path: seen.path ?? []
		});
	};
	if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) {
		for (const entry of [...ctx.seen.entries()].reverse()) flattenRef(entry[0]);
		if (ctx.target !== "openapi-3.0") for (const entry of ctx.seen.entries()) compactTypeUnion(entry[1].def ?? entry[1].schema);
		for (const rewrite of ctx.deferred) rewrite();
		if (ctx.intersections.length) {
			const carriers = /* @__PURE__ */ new Map();
			for (const seen of ctx.seen.values()) for (const json of [seen.schema, seen.def]) {
				const allOf = json?.allOf;
				if (!Array.isArray(allOf)) continue;
				const existing = carriers.get(allOf);
				if (existing) existing.push(json);
				else carriers.set(allOf, [json]);
			}
			for (const allOf of ctx.intersections) for (const json of carriers.get(allOf) ?? []) foldIntersection(json);
		}
	}
	const result = {};
	if (ctx.target === "draft-2020-12") result.$schema = "https://json-schema.org/draft/2020-12/schema";
	else if (ctx.target === "draft-07") result.$schema = "http://json-schema.org/draft-07/schema#";
	else if (ctx.target === "draft-04") result.$schema = "http://json-schema.org/draft-04/schema#";
	else if (ctx.target === "openapi-3.0") {}
	if (ctx.external?.uri) {
		const id = ctx.external.registry.get(schema)?.id;
		if (!id) throw new Error("Schema is missing an `id` property");
		result.$id = ctx.external.uri(id);
	}
	assignProps(result, root.defId ? root.schema : root.def ?? root.schema);
	const rootMetaId = ctx.metadataRegistry.get(schema)?.id;
	if (rootMetaId !== void 0 && result.id === rootMetaId) delete result.id;
	const defs = ctx.external?.defs ?? {};
	if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) for (const entry of ctx.seen.entries()) {
		const seen = entry[1];
		if (seen.def && seen.defId) {
			if (seen.def.id === seen.defId) delete seen.def.id;
			assignProp(defs, seen.defId, seen.def);
		}
	}
	if (ctx.external) ctx.sharedEmitDoneFor = ctx.external;
	if (ctx.external) {} else if (Object.keys(defs).length > 0) {
		if (ctx.target === "draft-2020-12") result.$defs = defs;
		else result.definitions = defs;
	}
	try {
		const finalized = JSON.parse(JSON.stringify(result));
		Object.defineProperty(finalized, "~standard", {
			value: {
				...schema["~standard"],
				jsonSchema: {
					input: createStandardJSONSchemaMethod(schema, "input", ctx.processors),
					output: createStandardJSONSchemaMethod(schema, "output", ctx.processors)
				}
			},
			enumerable: false,
			writable: false
		});
		return finalized;
	} catch (_err) {
		throw new Error("Error converting schema to JSON.");
	}
}
function isTransforming(_schema, _ctx) {
	const ctx = _ctx ?? { seen: /* @__PURE__ */ new Set() };
	if (ctx.seen.has(_schema)) return false;
	ctx.seen.add(_schema);
	const def = _schema._zod.def;
	if (def.type === "transform") return true;
	if (def.type === "array") return isTransforming(def.element, ctx);
	if (def.type === "set") return isTransforming(def.valueType, ctx);
	if (def.type === "lazy") return isTransforming(def.getter(), ctx);
	if (def.type === "promise" || def.type === "optional" || def.type === "nonoptional" || def.type === "nullable" || def.type === "readonly" || def.type === "default" || def.type === "prefault" || def.type === "catch") return isTransforming(def.innerType, ctx);
	if (def.type === "intersection") return isTransforming(def.left, ctx) || isTransforming(def.right, ctx);
	if (def.type === "record" || def.type === "map") return isTransforming(def.keyType, ctx) || isTransforming(def.valueType, ctx);
	if (def.type === "pipe") {
		if (_schema._zod.traits.has("$ZodCodec")) return true;
		return isTransforming(def.in, ctx) || isTransforming(def.out, ctx);
	}
	if (def.type === "object") {
		for (const key in def.shape) if (isTransforming(def.shape[key], ctx)) return true;
		return false;
	}
	if (def.type === "union") {
		for (const option of def.options) if (isTransforming(option, ctx)) return true;
		return false;
	}
	if (def.type === "tuple") {
		for (const item of def.items) if (isTransforming(item, ctx)) return true;
		if (def.rest && isTransforming(def.rest, ctx)) return true;
		return false;
	}
	return false;
}
/**
* Creates a toJSONSchema method for a schema instance.
* This encapsulates the logic of initializing context, processing, extracting defs, and finalizing.
*/
const createToJSONSchemaMethod = (schema, processors = {}) => (params) => {
	const ctx = initializeContext({
		...params,
		processors
	});
	processSchema(schema, ctx);
	extractDefs(ctx, schema);
	return finalize(ctx, schema);
};
const createStandardJSONSchemaMethod = (schema, io, processors = {}) => (params) => {
	const { libraryOptions, target } = params ?? {};
	const ctx = initializeContext({
		...libraryOptions ?? {},
		target,
		io,
		processors
	});
	processSchema(schema, ctx);
	extractDefs(ctx, schema);
	return finalize(ctx, schema);
};

// ../Portal-ki/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/core/json-schema-processors.js
const narrowMin = (agg, key, value) => {
	if (agg[key] === void 0 || value > agg[key]) agg[key] = value;
};
const narrowMax = (agg, key, value) => {
	if (agg[key] === void 0 || value < agg[key]) agg[key] = value;
};
const narrowBoth = (agg, value) => {
	narrowMin(agg, "minimum", value);
	narrowMax(agg, "maximum", value);
};
const addDivisor = (agg, value) => {
	agg.multipleOf ?? (agg.multipleOf = []);
	if (!agg.multipleOf.includes(value)) agg.multipleOf.push(value);
};
const addPattern = (agg, pattern) => {
	agg.patterns ?? (agg.patterns = /* @__PURE__ */ new Set());
	agg.patterns.add(pattern);
};
const intersectMime = (agg, mime) => {
	agg.mime = agg.mime ? agg.mime.filter((m) => mime.includes(m)) : [...mime];
};
const setFormat = (agg, format) => {
	agg.format = format;
	if (format.includes("int")) agg.isInt = true;
};
const minContributor = (agg, def) => narrowMin(agg, "minimum", def.minimum);
const maxContributor = (agg, def) => narrowMax(agg, "maximum", def.maximum);
const formatContributor = (ranges) => (agg, def) => {
	setFormat(agg, def.format);
	const [minimum, maximum] = ranges[def.format];
	narrowMin(agg, "minimum", minimum);
	narrowMax(agg, "maximum", maximum);
};
const contributors = {
	greater_than: (agg, def) => narrowMin(agg, def.inclusive ? "minimum" : "exclusiveMinimum", def.value),
	less_than: (agg, def) => narrowMax(agg, def.inclusive ? "maximum" : "exclusiveMaximum", def.value),
	multiple_of: (agg, def) => addDivisor(agg, def.value),
	number_format: formatContributor(NUMBER_FORMAT_RANGES),
	bigint_format: formatContributor(BIGINT_FORMAT_RANGES),
	min_length: minContributor,
	max_length: maxContributor,
	length_equals: (agg, def) => narrowBoth(agg, def.length),
	min_size: minContributor,
	max_size: maxContributor,
	size_equals: (agg, def) => narrowBoth(agg, def.size),
	string_format: (agg, def) => {
		setFormat(agg, def.format);
		if (def.pattern) addPattern(agg, def.pattern);
		if (def.format === "base64" || def.format === "base64url") agg.contentEncoding = def.format;
		if (def.local || def.precision === -1) agg.laxFormat = true;
	},
	mime_type: (agg, def) => intersectMime(agg, def.mime)
};
function aggregateChecks(schema) {
	const agg = {};
	const def = schema._zod.def;
	const list = schema._zod.traits.has("$ZodCheck") ? [schema, ...def.checks ?? []] : def.checks ?? [];
	for (const ch of list) contributors[ch._zod.def.check]?.(agg, ch._zod.def);
	const bag = schema._zod.bag;
	if (bag.minimum !== void 0) narrowMin(agg, "minimum", bag.minimum);
	if (bag.exclusiveMinimum !== void 0) narrowMin(agg, "exclusiveMinimum", bag.exclusiveMinimum);
	if (bag.maximum !== void 0) narrowMax(agg, "maximum", bag.maximum);
	if (bag.exclusiveMaximum !== void 0) narrowMax(agg, "exclusiveMaximum", bag.exclusiveMaximum);
	if (bag.multipleOf !== void 0) addDivisor(agg, bag.multipleOf);
	if (bag.format !== void 0) {
		agg.format ?? (agg.format = bag.format);
		if (bag.format.includes("int")) agg.isInt = true;
	}
	if (bag.mime) intersectMime(agg, bag.mime);
	for (const pattern of bag.patterns ?? []) addPattern(agg, pattern);
	return agg;
}
const formatMap = {
	guid: "uuid",
	url: "uri",
	datetime: "date-time",
	json_string: "json-string",
	regex: ""
};
const exactPatterns = /* @__PURE__ */ new Map([[base64Charset, base64], [base64urlCharset, base64url]]);
const exactPattern = (p) => exactPatterns.get(p) ?? p;
const stringProcessor = (schema, ctx, _json, _params) => {
	const json = _json;
	json.type = "string";
	const { minimum, maximum, format, patterns, contentEncoding, laxFormat } = aggregateChecks(schema);
	if (typeof minimum === "number") json.minLength = minimum;
	if (typeof maximum === "number") json.maxLength = maximum;
	if (format) {
		json.format = formatMap[format] ?? format;
		if (json.format === "") delete json.format;
		if (format === "time" || laxFormat) delete json.format;
	}
	if (contentEncoding) json.contentEncoding = contentEncoding;
	if (patterns && patterns.size > 0) {
		const patternList = [...patterns].map(exactPattern);
		if (patternList.length === 1) json.pattern = patternList[0].source;
		else if (patternList.length > 1) json.allOf = [...patternList.map((regex) => ({
			...ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0" ? { type: "string" } : {},
			pattern: regex.source
		}))];
	}
};
const numberProcessor = (schema, ctx, _json, params) => {
	const json = _json;
	const { minimum, maximum, multipleOf, exclusiveMaximum, exclusiveMinimum, isInt } = aggregateChecks(schema);
	json.type = isInt ? "integer" : "number";
	const exMin = typeof exclusiveMinimum === "number" && exclusiveMinimum >= (minimum ?? Number.NEGATIVE_INFINITY);
	const exMax = typeof exclusiveMaximum === "number" && exclusiveMaximum <= (maximum ?? Number.POSITIVE_INFINITY);
	const legacy = ctx.target === "draft-04" || ctx.target === "openapi-3.0";
	if (exMin) {
		if (legacy) {
			json.minimum = exclusiveMinimum;
			json.exclusiveMinimum = true;
		} else json.exclusiveMinimum = exclusiveMinimum;
	} else if (typeof minimum === "number") json.minimum = minimum;
	if (exMax) {
		if (legacy) {
			json.maximum = exclusiveMaximum;
			json.exclusiveMaximum = true;
		} else json.exclusiveMaximum = exclusiveMaximum;
	} else if (typeof maximum === "number") json.maximum = maximum;
	if (multipleOf) {
		const divisors = /* @__PURE__ */ new Set();
		for (const divisor of multipleOf) if (Number.isFinite(divisor) && divisor !== 0) divisors.add(Math.abs(divisor));
		else handleUnrepresentable(schema, ctx, json, params, `A multipleOf divisor of ${divisor} cannot be represented in JSON Schema`);
		const [first, ...rest] = divisors;
		if (first !== void 0) json.multipleOf = first;
		if (rest.length) json.allOf = [...json.allOf ?? [], ...rest.map((m) => ({ multipleOf: m }))];
	}
};
const booleanProcessor = (_schema, _ctx, json, _params) => {
	json.type = "boolean";
};
const bigintProcessor = (schema, ctx, json, params) => {
	handleUnrepresentable(schema, ctx, json, params, "BigInt cannot be represented in JSON Schema");
};
const symbolProcessor = (schema, ctx, json, params) => {
	handleUnrepresentable(schema, ctx, json, params, "Symbols cannot be represented in JSON Schema");
};
const nullProcessor = (_schema, ctx, json, _params) => {
	if (ctx.target === "openapi-3.0") {
		json.type = "string";
		json.nullable = true;
		json.enum = [null];
	} else json.type = "null";
};
const undefinedProcessor = (schema, ctx, json, params) => {
	handleUnrepresentable(schema, ctx, json, params, "Undefined cannot be represented in JSON Schema");
};
const voidProcessor = (schema, ctx, json, params) => {
	handleUnrepresentable(schema, ctx, json, params, "Void cannot be represented in JSON Schema");
};
const neverProcessor = (_schema, _ctx, json, _params) => {
	json.not = {};
};
const anyProcessor = (_schema, _ctx, _json, _params) => {};
const unknownProcessor = (_schema, _ctx, _json, _params) => {};
const dateProcessor = (schema, ctx, json, params) => {
	handleUnrepresentable(schema, ctx, json, params, "Date cannot be represented in JSON Schema");
};
const enumProcessor = (schema, _ctx, json, _params) => {
	const def = schema._zod.def;
	const values = getEnumValues(def.entries);
	if (values.length === 0) {
		json.not = {};
		return;
	}
	if (values.every((v) => typeof v === "number")) json.type = "number";
	if (values.every((v) => typeof v === "string")) json.type = "string";
	json.enum = values;
};
const literalProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	if (def.values.length === 0) {
		json.not = {};
		return;
	}
	const vals = [];
	for (const val of def.values) if (val === void 0) {
		if (handleUnrepresentable(schema, ctx, json, params, "Literal `undefined` cannot be represented in JSON Schema")) return;
	} else if (typeof val === "bigint") {
		if (handleUnrepresentable(schema, ctx, json, params, "BigInt literals cannot be represented in JSON Schema")) return;
		vals.push(Number(val));
	} else vals.push(val);
	if (vals.length === 0) {} else if (vals.length === 1) {
		const val = vals[0];
		json.type = val === null ? "null" : typeof val;
		if (ctx.target === "draft-04" || ctx.target === "openapi-3.0") json.enum = [val];
		else json.const = val;
	} else {
		if (vals.every((v) => typeof v === "number")) json.type = "number";
		if (vals.every((v) => typeof v === "string")) json.type = "string";
		if (vals.every((v) => typeof v === "boolean")) json.type = "boolean";
		if (vals.every((v) => v === null)) json.type = "null";
		json.enum = vals;
	}
};
const nanProcessor = (schema, ctx, json, params) => {
	handleUnrepresentable(schema, ctx, json, params, "NaN cannot be represented in JSON Schema");
};
const templateLiteralProcessor = (schema, _ctx, json, _params) => {
	const _json = json;
	const pattern = schema._zod.pattern;
	if (!pattern) throw new Error("Pattern not found in template literal");
	_json.type = "string";
	_json.pattern = pattern.source;
};
const fileProcessor = (schema, _ctx, json, _params) => {
	const _json = json;
	_json.type = "string";
	_json.format = "binary";
	_json.contentEncoding = "binary";
	const { minimum, maximum, mime } = aggregateChecks(schema);
	if (minimum !== void 0) _json.minLength = minimum;
	if (maximum !== void 0) _json.maxLength = maximum;
	if (!mime) return;
	if (mime.length === 0) _json.not = {};
	else if (mime.length === 1) _json.contentMediaType = mime[0];
	else _json.anyOf = mime.map((m) => ({ contentMediaType: m }));
};
const successProcessor = (_schema, _ctx, json, _params) => {
	json.type = "boolean";
};
const customProcessor = (schema, ctx, json, params) => {
	handleUnrepresentable(schema, ctx, json, params, "Custom types cannot be represented in JSON Schema");
};
const functionProcessor = (schema, ctx, json, params) => {
	handleUnrepresentable(schema, ctx, json, params, "Function types cannot be represented in JSON Schema");
};
const transformProcessor = (schema, ctx, json, params) => {
	handleUnrepresentable(schema, ctx, json, params, "Transforms cannot be represented in JSON Schema");
};
const mapProcessor = (schema, ctx, json, params) => {
	handleUnrepresentable(schema, ctx, json, params, "Map cannot be represented in JSON Schema");
};
const setProcessor = (schema, ctx, json, params) => {
	handleUnrepresentable(schema, ctx, json, params, "Set cannot be represented in JSON Schema");
};
const arrayProcessor = (schema, ctx, _json, params) => {
	const json = _json;
	const def = schema._zod.def;
	const { minimum, maximum } = aggregateChecks(schema);
	if (typeof minimum === "number") json.minItems = minimum;
	if (typeof maximum === "number") json.maxItems = maximum;
	json.type = "array";
	json.items = processSchema(def.element, ctx, {
		...params,
		path: [...params.path, "items"]
	});
};
function inputOptin(schema) {
	const def = schema._zod.def;
	if (def.type === "pipe" && def.in._zod.traits.has("$ZodTransform")) return inputOptin(def.out);
	if (def.type === "catch") return inputOptin(def.innerType);
	return schema._zod.optin;
}
const objectProcessor = (schema, ctx, _json, params) => {
	const json = _json;
	const def = schema._zod.def;
	const shape = def.shape;
	if (Object.getOwnPropertySymbols(shape).length && handleUnrepresentable(schema, ctx, json, params, "Symbol keys cannot be represented in JSON Schema")) return;
	json.type = "object";
	json.properties = {};
	for (const key in shape) assignProp(json.properties, key, processSchema(shape[key], ctx, {
		...params,
		path: [
			...params.path,
			"properties",
			key
		]
	}));
	const requiredKeys = [];
	for (const key of Object.keys(shape)) {
		const field = def.shape[key];
		if (ctx.io === "input" ? inputOptin(field) === void 0 : field._zod.optout === void 0) requiredKeys.push(key);
	}
	if (requiredKeys.length > 0) json.required = requiredKeys;
	if (def.catchall?._zod.def.type === "never") json.additionalProperties = false;
	else if (!def.catchall) {
		if (ctx.io === "output") json.additionalProperties = false;
	} else if (def.catchall) json.additionalProperties = processSchema(def.catchall, ctx, {
		...params,
		path: [...params.path, "additionalProperties"]
	});
};
const unionProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	const isExclusive = def.inclusive === false;
	const options = def.options.map((x, i) => processSchema(x, ctx, {
		...params,
		path: [
			...params.path,
			isExclusive ? "oneOf" : "anyOf",
			i
		]
	}));
	if (isExclusive) json.oneOf = options;
	else json.anyOf = options;
};
const intersectionProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	const a = processSchema(def.left, ctx, {
		...params,
		path: [
			...params.path,
			"allOf",
			0
		]
	});
	const b = processSchema(def.right, ctx, {
		...params,
		path: [
			...params.path,
			"allOf",
			1
		]
	});
	const isSimpleIntersection = (val) => "allOf" in val && Object.keys(val).length === 1;
	const allOf = [...isSimpleIntersection(a) ? a.allOf : [a], ...isSimpleIntersection(b) ? b.allOf : [b]];
	json.allOf = allOf;
	ctx.intersections.push(allOf);
};
const tupleProcessor = (schema, ctx, _json, params) => {
	const json = _json;
	const def = schema._zod.def;
	json.type = "array";
	const prefixPath = ctx.target === "draft-2020-12" ? "prefixItems" : "items";
	const restPath = ctx.target === "draft-2020-12" ? "items" : ctx.target === "openapi-3.0" ? "items" : "additionalItems";
	const prefixItems = def.items.map((x, i) => processSchema(x, ctx, {
		...params,
		path: [
			...params.path,
			prefixPath,
			i
		]
	}));
	const rest = def.rest ? processSchema(def.rest, ctx, {
		...params,
		path: [
			...params.path,
			restPath,
			...ctx.target === "openapi-3.0" ? [def.items.length] : []
		]
	}) : null;
	let minItems = def.items.length;
	while (minItems > 0) {
		const item = def.items[minItems - 1];
		if (!(ctx.io === "input" ? inputOptin(item) !== void 0 : item._zod.optout === "optional")) break;
		minItems--;
	}
	const maxItems = def.items.length;
	const isClosed = !def.rest;
	if (ctx.target === "draft-2020-12") {
		json.prefixItems = prefixItems;
		if (isClosed) json.items = false;
		else if (rest) json.items = rest;
		if (minItems > 0) json.minItems = minItems;
		if (isClosed) json.maxItems = maxItems;
	} else if (ctx.target === "openapi-3.0") {
		json.items = { anyOf: prefixItems };
		if (rest) json.items.anyOf.push(rest);
		if (minItems > 0) json.minItems = minItems;
		if (isClosed) json.maxItems = maxItems;
	} else {
		json.items = prefixItems;
		if (isClosed) json.additionalItems = false;
		else if (rest) json.additionalItems = rest;
		if (minItems > 0) json.minItems = minItems;
		if (isClosed) json.maxItems = maxItems;
	}
	const { minimum, maximum } = aggregateChecks(schema);
	if (typeof minimum === "number") json.minItems = minimum;
	if (typeof maximum === "number") json.maxItems = maximum;
};
/** JSON object keys are always strings, so a numeric record key schema is re-expressed over the
* numeric-string form the record parser matches. Deferred to `finalize`, after the flatten: a key
* behind a wrapper only carries its own `type` before then, and a union key only has its branches.
*
* A numeric bound cannot apply to a property name, so `minimum` and its siblings are dropped rather
* than carried over: keeping them beside `type: "string"` reproduces the match-nothing schema this
* exists to fix. A key that carries one therefore emits wider than the record parses — `z.record(z.number().min(5), V)`
* accepts `"3"` — which is the deliberate trade, since throwing on it would reject an ordinary schema
* outright. */
function stringifyKeyNames(bySchema, json, visited) {
	if (json.$ref) {
		if (visited.has(json)) return json;
		visited.add(json);
		const def = bySchema.get(json)?.def;
		if (!def) return json;
		const inlined = stringifyKeyNames(bySchema, def, visited);
		return inlined === def ? json : inlined;
	}
	for (const keyword of ["anyOf", "oneOf"]) {
		const branches = json[keyword];
		if (!Array.isArray(branches)) continue;
		const mapped = branches.map((branch) => stringifyKeyNames(bySchema, branch, visited));
		if (mapped.some((branch, i) => branch !== branches[i])) json = {
			...json,
			[keyword]: mapped
		};
	}
	const types = Array.isArray(json.type) ? json.type : [json.type];
	const numericType = !types.includes("string") && types.some((t) => t === "number" || t === "integer");
	const values = json.enum ?? (json.const !== void 0 ? [json.const] : void 0);
	if (!numericType && !values?.some((v) => typeof v === "number")) return json;
	const { minimum, maximum, exclusiveMinimum, exclusiveMaximum, multipleOf, format, id, ...rest } = json;
	if (rest.enum) rest.enum = rest.enum.map((v) => typeof v === "number" ? String(v) : v);
	else if (typeof rest.const === "number") rest.const = String(rest.const);
	if (!numericType) return rest;
	rest.type = "string";
	if (!values) rest.pattern = (types.includes("number") ? number$1 : integer).source;
	return rest;
}
/** Every record of one conversion, so the carriers are found in a single pass rather than once per record. */
const pendingRecords = /* @__PURE__ */ new WeakMap();
function rewriteKeyNames(ctx) {
	const bySchema = /* @__PURE__ */ new Map();
	for (const entry of ctx.seen.values()) if (entry.def && !bySchema.has(entry.schema)) bySchema.set(entry.schema, entry);
	const rewrites = /* @__PURE__ */ new Map();
	for (const record of pendingRecords.get(ctx) ?? []) {
		const seen = ctx.seen.get(record);
		const names = (seen?.def ?? seen?.schema)?.propertyNames;
		if (!names || names === true || rewrites.has(names)) continue;
		const rewritten = stringifyKeyNames(bySchema, names, /* @__PURE__ */ new Set());
		if (rewritten !== names) rewrites.set(names, rewritten);
	}
	if (!rewrites.size) return;
	for (const entry of ctx.seen.values()) for (const carrier of [entry.schema, entry.def]) {
		const rewritten = carrier && rewrites.get(carrier.propertyNames);
		if (rewritten) carrier.propertyNames = rewritten;
	}
}
const recordProcessor = (schema, ctx, _json, params) => {
	const json = _json;
	const def = schema._zod.def;
	json.type = "object";
	const keyType = def.keyType;
	const patterns = aggregateChecks(keyType).patterns;
	if (def.mode === "loose" && patterns && patterns.size > 0) {
		const valueSchema = processSchema(def.valueType, ctx, {
			...params,
			path: [
				...params.path,
				"patternProperties",
				"*"
			]
		});
		json.patternProperties = {};
		for (const pattern of patterns) assignProp(json.patternProperties, exactPattern(pattern).source, valueSchema);
	} else {
		if (ctx.target === "draft-07" || ctx.target === "draft-2020-12") {
			json.propertyNames = processSchema(def.keyType, ctx, {
				...params,
				path: [...params.path, "propertyNames"]
			});
			let pending = pendingRecords.get(ctx);
			if (!pending) {
				pending = [];
				pendingRecords.set(ctx, pending);
				ctx.deferred.push(() => rewriteKeyNames(ctx));
			}
			pending.push(schema);
		}
		json.additionalProperties = processSchema(def.valueType, ctx, {
			...params,
			path: [...params.path, "additionalProperties"]
		});
	}
	const keyValues = keyType._zod.values;
	const omittableOnInput = ctx.io === "input" && inputOptin(def.valueType) !== void 0;
	if (keyValues && !def.partial && !omittableOnInput) {
		const validKeyValues = [...keyValues].filter((v) => typeof v === "string" || typeof v === "number");
		if (validKeyValues.length > 0) json.required = validKeyValues.map(String);
	}
};
const nullableProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	const inner = processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	if (ctx.target === "openapi-3.0") {
		seen.ref = def.innerType;
		json.nullable = true;
	} else json.anyOf = [inner, { type: "null" }];
};
const nonoptionalProcessor = (schema, ctx, _json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
};
/** Round-trips a default value through JSON so the emitted schema is guaranteed to be valid JSON.
* A BigInt has no reliable encoding, so it goes through `unrepresentable` like any other
* unrepresentable value. Returns a sentinel when the caller must not write a default of its own. */
const UNREPRESENTABLE_DEFAULT = Symbol();
function serializeDefaultValue(value, schema, ctx, json, params) {
	let unrepresentable = false;
	const serialized = JSON.stringify(value, (_, val) => {
		if (typeof val !== "bigint") return val;
		unrepresentable = true;
		return null;
	});
	if (!unrepresentable) return JSON.parse(serialized);
	handleUnrepresentable(schema, ctx, json, params, "BigInt defaults cannot be represented in JSON Schema");
	return UNREPRESENTABLE_DEFAULT;
}
const defaultProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
	const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
	if (value !== UNREPRESENTABLE_DEFAULT) json.default = value;
};
const prefaultProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
	if (ctx.io !== "input") return;
	const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
	if (value !== UNREPRESENTABLE_DEFAULT) json._prefault = value;
};
const catchProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
	let catchValue;
	try {
		catchValue = def.catchValue(void 0);
	} catch {
		handleUnrepresentable(schema, ctx, json, params, "Dynamic catch values are not supported in JSON Schema");
		return;
	}
	json.default = catchValue;
};
const pipeProcessor = (schema, ctx, _json, params) => {
	const def = schema._zod.def;
	const inIsTransform = def.in._zod.traits.has("$ZodTransform");
	const innerType = ctx.io === "input" ? inIsTransform ? def.out : def.in : def.out;
	processSchema(innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = innerType;
};
const readonlyProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
	json.readOnly = true;
};
const promiseProcessor = (schema, ctx, _json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
};
const optionalProcessor = (schema, ctx, _json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
};
const lazyProcessor = (schema, ctx, _json, params) => {
	const innerType = schema._zod.innerType;
	processSchema(innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = innerType;
};
const allProcessors = {
	string: stringProcessor,
	number: numberProcessor,
	boolean: booleanProcessor,
	bigint: bigintProcessor,
	symbol: symbolProcessor,
	null: nullProcessor,
	undefined: undefinedProcessor,
	void: voidProcessor,
	never: neverProcessor,
	any: anyProcessor,
	unknown: unknownProcessor,
	date: dateProcessor,
	enum: enumProcessor,
	literal: literalProcessor,
	nan: nanProcessor,
	template_literal: templateLiteralProcessor,
	file: fileProcessor,
	success: successProcessor,
	custom: customProcessor,
	function: functionProcessor,
	transform: transformProcessor,
	map: mapProcessor,
	set: setProcessor,
	array: arrayProcessor,
	object: objectProcessor,
	union: unionProcessor,
	intersection: intersectionProcessor,
	tuple: tupleProcessor,
	record: recordProcessor,
	nullable: nullableProcessor,
	nonoptional: nonoptionalProcessor,
	default: defaultProcessor,
	prefault: prefaultProcessor,
	catch: catchProcessor,
	pipe: pipeProcessor,
	readonly: readonlyProcessor,
	promise: promiseProcessor,
	optional: optionalProcessor,
	lazy: lazyProcessor
};
function toJSONSchema(input, params) {
	if ("_idmap" in input) {
		const registry = input;
		const ctx = initializeContext({
			...params,
			processors: allProcessors
		});
		const defs = {};
		for (const entry of registry._idmap.entries()) {
			const [_, schema] = entry;
			processSchema(schema, ctx);
		}
		const schemas = {};
		ctx.external = {
			registry,
			uri: params?.uri,
			defs
		};
		for (const entry of registry._idmap.entries()) {
			const [key, schema] = entry;
			extractDefs(ctx, schema);
			assignProp(schemas, key, finalize(ctx, schema));
		}
		if (Object.keys(defs).length > 0) schemas.__shared = { [ctx.target === "draft-2020-12" ? "$defs" : "definitions"]: defs };
		return { schemas };
	}
	const ctx = initializeContext({
		...params,
		processors: allProcessors
	});
	processSchema(input, ctx);
	extractDefs(ctx, input);
	return finalize(ctx, input);
}

// ../Portal-ki/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/errors.js
const _installedErrorProtos = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function _lazyMethod(proto, key, make) {
	Object.defineProperty(proto, key, {
		configurable: true,
		enumerable: false,
		get() {
			const value = make(this);
			Object.defineProperty(this, key, {
				value,
				configurable: true,
				writable: true
			});
			return value;
		},
		set(value) {
			Object.defineProperty(this, key, {
				value,
				configurable: true,
				writable: true
			});
		}
	});
}
const initializer = (inst, issues) => {
	$ZodError.init(inst, issues);
	inst.name = "ZodError";
	const proto = Object.getPrototypeOf(inst);
	if (_installedErrorProtos.has(proto)) return;
	_installedErrorProtos.add(proto);
	_lazyMethod(proto, "format", (self) => (mapper) => formatError(self, mapper));
	_lazyMethod(proto, "flatten", (self) => (mapper) => flattenError(self, mapper));
	_lazyMethod(proto, "addIssue", (self) => (issue) => {
		self.issues.push(issue);
		self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
	});
	_lazyMethod(proto, "addIssues", (self) => (issues) => {
		self.issues.push(...issues);
		self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
	});
	Object.defineProperty(proto, "isEmpty", {
		configurable: true,
		enumerable: false,
		get() {
			return this.issues.length === 0;
		}
	});
};
const ZodRealError = /*@__PURE__*/ $constructor("ZodError", initializer, void 0, { Parent: Error });

// ../Portal-ki/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/parse.js
const parse = /* @__PURE__ */ _parse(ZodRealError);
const parseAsync = /* @__PURE__ */ _parseAsync(ZodRealError);
const safeParse = /* @__PURE__ */ _safeParse(ZodRealError);
const safeParseAsync = /* @__PURE__ */ _safeParseAsync(ZodRealError);
const encode = /* @__PURE__ */ _encode(ZodRealError);
const decode = /* @__PURE__ */ _decode(ZodRealError);
const encodeAsync = /* @__PURE__ */ _encodeAsync(ZodRealError);
const decodeAsync = /* @__PURE__ */ _decodeAsync(ZodRealError);
const safeEncode = /* @__PURE__ */ _safeEncode(ZodRealError);
const safeDecode = /* @__PURE__ */ _safeDecode(ZodRealError);
const safeEncodeAsync = /* @__PURE__ */ _safeEncodeAsync(ZodRealError);
const safeDecodeAsync = /* @__PURE__ */ _safeDecodeAsync(ZodRealError);

// ../Portal-ki/node_modules/.pnpm/zod@4.6.7/node_modules/zod/v4/classic/schemas.js
function _ensureDefaultLocale() {
	if (!globalConfig.localeError) config(en_default());
}
function _ensureDefaultMemoizer() {
	if (!globalConfig.memoizer) config({ memoizer: memoizer() });
}
const ZodType = /*@__PURE__*/ $constructor("ZodType", (inst, def) => {
	_ensureDefaultLocale();
	$ZodType.init(inst, def);
	inst.def = def;
	inst.type = def.type;
	return inst;
}, {
	check(...chks) {
		const def = this.def;
		return this.clone(mergeDefs(def, { checks: [...def.checks ?? [], ...chks.map((ch) => typeof ch === "function" ? { _zod: {
			check: ch,
			def: { check: "custom" },
			onattach: []
		} } : ch)] }), { parent: true });
	},
	with(...chks) {
		return this.check(...chks);
	},
	clone(def, params) {
		return clone(this, def, params);
	},
	brand() {
		return this;
	},
	register(reg, meta) {
		reg.add(this, meta);
		return this;
	},
	refine(check, params) {
		return this.check(refine(check, params));
	},
	superRefine(refinement, params) {
		return this.check(superRefine(refinement, params));
	},
	overwrite(fn) {
		return this.check(_overwrite(fn));
	},
	optional() {
		return optional$1(this);
	},
	exactOptional() {
		return exactOptional(this);
	},
	nullable() {
		return nullable(this);
	},
	nullish() {
		return optional$1(nullable(this));
	},
	nonoptional(params) {
		return nonoptional(this, params);
	},
	array() {
		return array(this);
	},
	or(arg) {
		return union([this, arg]);
	},
	and(arg) {
		return intersection(this, arg);
	},
	transform(tx) {
		return pipe(this, transform(tx));
	},
	default(d) {
		return _default(this, d);
	},
	prefault(d) {
		return prefault(this, d);
	},
	catch(params) {
		return _catch(this, params);
	},
	pipe(target) {
		return pipe(this, target);
	},
	readonly() {
		return readonly(this);
	},
	describe(description) {
		const cl = this.clone();
		globalRegistry.add(cl, { description });
		return cl;
	},
	meta(...args) {
		if (args.length === 0) return globalRegistry.get(this);
		const cl = this.clone();
		globalRegistry.add(cl, args[0]);
		return cl;
	},
	isOptional() {
		return this.safeParse(void 0).success;
	},
	isNullable() {
		return this.safeParse(null).success;
	},
	apply(fn, ...args) {
		return args.length === 0 ? fn(this) : fn(this, ...args);
	},
	get "~standard"() {
		return hide(this, "~standard", {
			...standardProps(this),
			jsonSchema: {
				input: createStandardJSONSchemaMethod(this, "input"),
				output: createStandardJSONSchemaMethod(this, "output")
			}
		});
	},
	set "~standard"(value) {
		own(this, "~standard", value);
	},
	parse: function _parse(data, params) {
		return parse(this, data, params, { callee: _parse });
	},
	parseAsync: async function _parseAsync(data, params) {
		return await parseAsync(this, data, params, { callee: _parseAsync });
	},
	safeParse(data, params) {
		return safeParse(this, data, params);
	},
	async safeParseAsync(data, params) {
		return safeParseAsync(this, data, params);
	},
	get spa() {
		return this?.safeParseAsync;
	},
	set spa(value) {
		own(this, "spa", value);
	},
	validate(data, params) {
		return validate(this, data, params);
	},
	validateAsync(data, params) {
		return validateAsync$1(this, data, params);
	},
	encode: function _encode(data, params) {
		return encode(this, data, params, { callee: _encode });
	},
	decode: function _decode(data, params) {
		return decode(this, data, params, { callee: _decode });
	},
	encodeAsync: async function _encodeAsync(data, params) {
		return await encodeAsync(this, data, params, { callee: _encodeAsync });
	},
	decodeAsync: async function _decodeAsync(data, params) {
		return await decodeAsync(this, data, params, { callee: _decodeAsync });
	},
	safeEncode(data, params) {
		return safeEncode(this, data, params);
	},
	safeDecode(data, params) {
		return safeDecode(this, data, params);
	},
	async safeEncodeAsync(data, params) {
		return safeEncodeAsync(this, data, params);
	},
	async safeDecodeAsync(data, params) {
		return safeDecodeAsync(this, data, params);
	},
	toJSONSchema(params) {
		return createToJSONSchemaMethod(this, {})(params);
	},
	get description() {
		return globalRegistry.get(this)?.description;
	},
	get _def() {
		return this._zod.def;
	}
});
/** @internal */
const _ZodString = /*@__PURE__*/ $constructor("_ZodString", (inst, def) => {
	$ZodString.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => stringProcessor(inst, ctx, json, params);
}, /*@__PURE__*/ derived({
	format: (inst) => aggregateChecks(inst).format ?? null,
	minLength: (inst) => aggregateChecks(inst).minimum ?? null,
	maxLength: (inst) => aggregateChecks(inst).maximum ?? null
}, {
	regex(...args) {
		return this.check(_regex(...args));
	},
	includes(...args) {
		return this.check(_includes(...args));
	},
	startsWith(...args) {
		return this.check(_startsWith(...args));
	},
	endsWith(...args) {
		return this.check(_endsWith(...args));
	},
	min(...args) {
		return this.check(_minLength(...args));
	},
	max(...args) {
		return this.check(_maxLength(...args));
	},
	length(...args) {
		return this.check(_length(...args));
	},
	nonempty(...args) {
		return this.check(_minLength(1, ...args));
	},
	lowercase(params) {
		return this.check(_lowercase(params));
	},
	uppercase(params) {
		return this.check(_uppercase(params));
	},
	trim() {
		return this.check(_trim());
	},
	normalize(...args) {
		return this.check(_normalize(...args));
	},
	toLowerCase() {
		return this.check(_toLowerCase());
	},
	toUpperCase() {
		return this.check(_toUpperCase());
	},
	slugify() {
		return this.check(_slugify());
	}
}));
const ZodString = /*@__PURE__*/ $constructor("ZodString", (inst, def) => {
	$ZodString.init(inst, def);
	_ZodString.init(inst, def);
}, {
	email(params) {
		return this.check(_email(ZodEmail, params));
	},
	url(params) {
		return this.check(_url(ZodURL, params));
	},
	jwt(params) {
		return this.check(_jwt(ZodJWT, params));
	},
	emoji(params) {
		return this.check(_emoji(ZodEmoji, params));
	},
	guid(params) {
		return this.check(_guid(ZodGUID, params));
	},
	uuid(params) {
		return this.check(_uuid(ZodUUID, params));
	},
	uuidv4(params) {
		return this.check(_uuidv4(ZodUUID, params));
	},
	uuidv6(params) {
		return this.check(_uuidv6(ZodUUID, params));
	},
	uuidv7(params) {
		return this.check(_uuidv7(ZodUUID, params));
	},
	nanoid(params) {
		return this.check(_nanoid(ZodNanoID, params));
	},
	cuid(params) {
		return this.check(_cuid(ZodCUID, params));
	},
	cuid2(params) {
		return this.check(_cuid2(ZodCUID2, params));
	},
	ulid(params) {
		return this.check(_ulid(ZodULID, params));
	},
	base64(params) {
		return this.check(_base64(ZodBase64, params));
	},
	base64url(params) {
		return this.check(_base64url(ZodBase64URL, params));
	},
	xid(params) {
		return this.check(_xid(ZodXID, params));
	},
	ksuid(params) {
		return this.check(_ksuid(ZodKSUID, params));
	},
	ipv4(params) {
		return this.check(_ipv4(ZodIPv4, params));
	},
	ipv6(params) {
		return this.check(_ipv6(ZodIPv6, params));
	},
	cidrv4(params) {
		return this.check(_cidrv4(ZodCIDRv4, params));
	},
	cidrv6(params) {
		return this.check(_cidrv6(ZodCIDRv6, params));
	},
	e164(params) {
		return this.check(_e164(ZodE164, params));
	},
	datetime(params) {
		return this.check(_isoDateTime(ZodISODateTime, params));
	},
	date(params) {
		return this.check(_isoDate(ZodISODate, params));
	},
	time(params) {
		return this.check(_isoTime(ZodISOTime, params));
	},
	duration(params) {
		return this.check(_isoDuration(ZodISODuration, params));
	}
});
function string(params) {
	return _string(ZodString, params);
}
const ZodStringFormat = /*@__PURE__*/ $constructor("ZodStringFormat", (inst, def) => {
	$ZodStringFormat.init(inst, def);
	_ZodString.init(inst, def);
});
const ZodISODateTime = /*@__PURE__*/ $constructor("ZodISODateTime", (inst, def) => {
	$ZodISODateTime.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodISODate = /*@__PURE__*/ $constructor("ZodISODate", (inst, def) => {
	$ZodISODate.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodISOTime = /*@__PURE__*/ $constructor("ZodISOTime", (inst, def) => {
	$ZodISOTime.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodISODuration = /*@__PURE__*/ $constructor("ZodISODuration", (inst, def) => {
	$ZodISODuration.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodEmail = /*@__PURE__*/ $constructor("ZodEmail", (inst, def) => {
	$ZodEmail.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodGUID = /*@__PURE__*/ $constructor("ZodGUID", (inst, def) => {
	$ZodGUID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodUUID = /*@__PURE__*/ $constructor("ZodUUID", (inst, def) => {
	$ZodUUID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodURL = /*@__PURE__*/ $constructor("ZodURL", (inst, def) => {
	$ZodURL.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodEmoji = /*@__PURE__*/ $constructor("ZodEmoji", (inst, def) => {
	$ZodEmoji.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodNanoID = /*@__PURE__*/ $constructor("ZodNanoID", (inst, def) => {
	$ZodNanoID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
/**
* @deprecated CUID v1 is deprecated by its authors due to information leakage
* (timestamps embedded in the id). Use {@link ZodCUID2} instead.
* See https://github.com/paralleldrive/cuid.
*/
const ZodCUID = /*@__PURE__*/ $constructor("ZodCUID", (inst, def) => {
	$ZodCUID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodCUID2 = /*@__PURE__*/ $constructor("ZodCUID2", (inst, def) => {
	$ZodCUID2.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodULID = /*@__PURE__*/ $constructor("ZodULID", (inst, def) => {
	$ZodULID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodXID = /*@__PURE__*/ $constructor("ZodXID", (inst, def) => {
	$ZodXID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodKSUID = /*@__PURE__*/ $constructor("ZodKSUID", (inst, def) => {
	$ZodKSUID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodIPv4 = /*@__PURE__*/ $constructor("ZodIPv4", (inst, def) => {
	$ZodIPv4.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodIPv6 = /*@__PURE__*/ $constructor("ZodIPv6", (inst, def) => {
	$ZodIPv6.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodCIDRv4 = /*@__PURE__*/ $constructor("ZodCIDRv4", (inst, def) => {
	$ZodCIDRv4.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodCIDRv6 = /*@__PURE__*/ $constructor("ZodCIDRv6", (inst, def) => {
	$ZodCIDRv6.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodBase64 = /*@__PURE__*/ $constructor("ZodBase64", (inst, def) => {
	$ZodBase64.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodBase64URL = /*@__PURE__*/ $constructor("ZodBase64URL", (inst, def) => {
	$ZodBase64URL.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodE164 = /*@__PURE__*/ $constructor("ZodE164", (inst, def) => {
	$ZodE164.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodJWT = /*@__PURE__*/ $constructor("ZodJWT", (inst, def) => {
	$ZodJWT.init(inst, def);
	ZodStringFormat.init(inst, def);
});
const ZodNumber = /*@__PURE__*/ $constructor("ZodNumber", (inst, def) => {
	$ZodNumber.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => numberProcessor(inst, ctx, json, params);
	inst.isFinite = true;
}, /*@__PURE__*/ derived({
	minValue: (inst) => {
		const { minimum, exclusiveMinimum } = aggregateChecks(inst);
		return Math.max(minimum ?? Number.NEGATIVE_INFINITY, exclusiveMinimum ?? Number.NEGATIVE_INFINITY);
	},
	maxValue: (inst) => {
		const { maximum, exclusiveMaximum } = aggregateChecks(inst);
		return Math.min(maximum ?? Number.POSITIVE_INFINITY, exclusiveMaximum ?? Number.POSITIVE_INFINITY);
	},
	isInt: (inst) => {
		const { isInt, multipleOf } = aggregateChecks(inst);
		return !!isInt || !!multipleOf?.some(Number.isSafeInteger);
	},
	format: (inst) => aggregateChecks(inst).format ?? null
}, {
	gt(value, params) {
		return this.check(_gt(value, params));
	},
	gte(value, params) {
		return this.check(_gte(value, params));
	},
	min(value, params) {
		return this.check(_gte(value, params));
	},
	lt(value, params) {
		return this.check(_lt(value, params));
	},
	lte(value, params) {
		return this.check(_lte(value, params));
	},
	max(value, params) {
		return this.check(_lte(value, params));
	},
	int(params) {
		return this.check(int(params));
	},
	safe(params) {
		return this.check(int(params));
	},
	positive(params) {
		return this.check(_gt(0, params));
	},
	nonnegative(params) {
		return this.check(_gte(0, params));
	},
	negative(params) {
		return this.check(_lt(0, params));
	},
	nonpositive(params) {
		return this.check(_lte(0, params));
	},
	multipleOf(value, params) {
		return this.check(_multipleOf(value, params));
	},
	step(value, params) {
		return this.check(_multipleOf(value, params));
	},
	finite() {
		return this;
	}
}));
function number(params) {
	return _number(ZodNumber, params);
}
const ZodNumberFormat = /*@__PURE__*/ $constructor("ZodNumberFormat", (inst, def) => {
	$ZodNumberFormat.init(inst, def);
	ZodNumber.init(inst, def);
});
function int(params) {
	return _int(ZodNumberFormat, params);
}
const ZodBoolean = /*@__PURE__*/ $constructor("ZodBoolean", (inst, def) => {
	$ZodBoolean.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => booleanProcessor(inst, ctx, json, params);
});
function boolean(params) {
	return _boolean(ZodBoolean, params);
}
const ZodUnknown = /*@__PURE__*/ $constructor("ZodUnknown", (inst, def) => {
	$ZodUnknown.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => unknownProcessor(inst, ctx, json, params);
});
function unknown() {
	return _unknown(ZodUnknown);
}
const ZodNever = /*@__PURE__*/ $constructor("ZodNever", (inst, def) => {
	$ZodNever.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => neverProcessor(inst, ctx, json, params);
});
function never(params) {
	return _never(ZodNever, params);
}
const ZodArray = /*@__PURE__*/ $constructor("ZodArray", (inst, def) => {
	_ensureDefaultMemoizer();
	$ZodArray.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => arrayProcessor(inst, ctx, json, params);
	inst.element = def.element;
}, {
	min(n, params) {
		return this.check(_minLength(n, params));
	},
	nonempty(params) {
		return this.check(_minLength(1, params));
	},
	max(n, params) {
		return this.check(_maxLength(n, params));
	},
	length(n, params) {
		return this.check(_length(n, params));
	},
	unwrap() {
		return this.element;
	}
});
function array(element, params) {
	return _array(ZodArray, element, params);
}
const ZodObject = /*@__PURE__*/ $constructor("ZodObject", (inst, def) => {
	_ensureDefaultMemoizer();
	$ZodObjectJIT.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => objectProcessor(inst, ctx, json, params);
	installLazyProp(inst, "shape", (self) => self._zod.def.shape, false);
}, {
	keyof() {
		return _enum(Object.keys(this._zod.def.shape));
	},
	catchall(catchall) {
		return this.clone(mergeDefs(this._zod.def, { catchall }));
	},
	passthrough() {
		return this.clone(mergeDefs(this._zod.def, { catchall: unknown() }));
	},
	loose() {
		return this.clone(mergeDefs(this._zod.def, { catchall: unknown() }));
	},
	strict() {
		return this.clone(mergeDefs(this._zod.def, { catchall: never() }));
	},
	strip() {
		return this.clone(mergeDefs(this._zod.def, { catchall: void 0 }));
	},
	extend(incoming) {
		return extend(this, incoming);
	},
	safeExtend(incoming) {
		return safeExtend(this, incoming);
	},
	merge(other) {
		return merge(this, other);
	},
	pick(mask) {
		return pick(this, mask);
	},
	omit(mask) {
		return omit(this, mask);
	},
	partial(...args) {
		return partial(ZodOptional, this, args[0]);
	},
	exactPartial(...args) {
		return partial(ZodExactOptional, this, args[0], "exactPartial");
	},
	required(...args) {
		return required(ZodNonOptional, this, args[0]);
	}
});
function object(shape, params) {
	const def = {
		type: "object",
		shape: shape ?? {},
		...normalizeParams(params)
	};
	return new ZodObject(def);
}
const ZodUnion = /*@__PURE__*/ $constructor("ZodUnion", (inst, def) => {
	$ZodUnion.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => unionProcessor(inst, ctx, json, params);
	inst.options = def.options;
});
function union(options, params) {
	return new ZodUnion({
		type: "union",
		options,
		...normalizeParams(params)
	});
}
const ZodIntersection = /*@__PURE__*/ $constructor("ZodIntersection", (inst, def) => {
	$ZodIntersection.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => intersectionProcessor(inst, ctx, json, params);
});
function intersection(left, right) {
	return new ZodIntersection({
		type: "intersection",
		left,
		right
	});
}
const ZodRecord = /*@__PURE__*/ $constructor("ZodRecord", (inst, def) => {
	_ensureDefaultMemoizer();
	$ZodRecord.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => recordProcessor(inst, ctx, json, params);
	inst.keyType = def.keyType;
	inst.valueType = def.valueType;
});
function record(keyType, valueType, params) {
	if (!valueType || !valueType._zod) return new ZodRecord({
		type: "record",
		keyType: string(),
		valueType: keyType,
		...normalizeParams(valueType)
	});
	return new ZodRecord({
		type: "record",
		keyType,
		valueType,
		...normalizeParams(params)
	});
}
const ZodEnum = /*@__PURE__*/ $constructor("ZodEnum", (inst, def) => {
	$ZodEnum.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => enumProcessor(inst, ctx, json, params);
	inst.enum = def.entries;
	inst.options = [...inst._zod.values];
	const keys = new Set(Object.keys(def.entries));
	inst.extract = (values, params) => {
		const newEntries = {};
		for (const value of values) if (keys.has(value)) newEntries[value] = def.entries[value];
		else throw new Error(`Key ${value} not found in enum`);
		return new ZodEnum({
			...def,
			checks: [],
			...normalizeParams(params),
			entries: newEntries
		});
	};
	inst.exclude = (values, params) => {
		const newEntries = { ...def.entries };
		for (const value of values) if (keys.has(value)) delete newEntries[value];
		else throw new Error(`Key ${value} not found in enum`);
		return new ZodEnum({
			...def,
			checks: [],
			...normalizeParams(params),
			entries: newEntries
		});
	};
});
function _enum(values, params) {
	const entries = Array.isArray(values) ? Object.fromEntries(values.map((v) => [v, v])) : values;
	return new ZodEnum({
		type: "enum",
		entries,
		...normalizeParams(params)
	});
}
const ZodLiteral = /*@__PURE__*/ $constructor("ZodLiteral", (inst, def) => {
	$ZodLiteral.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => literalProcessor(inst, ctx, json, params);
	inst.values = new Set(def.values);
	Object.defineProperty(inst, "value", { get() {
		if (def.values.length > 1) throw new Error("This schema contains multiple valid literal values. Use `.values` instead.");
		return def.values[0];
	} });
});
function literal(value, params) {
	return new ZodLiteral({
		type: "literal",
		values: Array.isArray(value) ? value : [value],
		...normalizeParams(params)
	});
}
const ZodTransform = /*@__PURE__*/ $constructor("ZodTransform", (inst, def) => {
	_ensureDefaultMemoizer();
	$ZodTransform.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => transformProcessor(inst, ctx, json, params);
	inst._zod.parse = (payload, _ctx) => {
		if (_ctx.direction === "backward") throw new $ZodEncodeError(inst.constructor.name);
		payload.addIssue = (issue$1) => {
			if (typeof issue$1 === "string") payload.issues.push(issue(issue$1, payload.value, def));
			else {
				const _issue = issue$1;
				if (_issue.fatal) _issue.continue = false;
				_issue.code ?? (_issue.code = "custom");
				if (!("input" in _issue)) _issue.input = payload.value;
				_issue.inst ?? (_issue.inst = inst);
				payload.issues.push(issue(_issue));
			}
		};
		const output = def.transform(payload.value, payload);
		if (output instanceof Promise) return output.then((output) => {
			payload.value = output;
			return payload;
		});
		payload.value = output;
		return payload;
	};
});
function transform(fn) {
	return new ZodTransform({
		type: "transform",
		transform: fn
	});
}
const ZodOptional = /*@__PURE__*/ $constructor("ZodOptional", (inst, def) => {
	$ZodOptional.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function optional$1(innerType) {
	return new ZodOptional({
		type: "optional",
		innerType
	});
}
const ZodExactOptional = /*@__PURE__*/ $constructor("ZodExactOptional", (inst, def) => {
	$ZodExactOptional.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function exactOptional(innerType) {
	return new ZodExactOptional({
		type: "optional",
		innerType
	});
}
const ZodNullable = /*@__PURE__*/ $constructor("ZodNullable", (inst, def) => {
	$ZodNullable.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => nullableProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function nullable(innerType) {
	return new ZodNullable({
		type: "nullable",
		innerType
	});
}
const ZodDefault = /*@__PURE__*/ $constructor("ZodDefault", (inst, def) => {
	$ZodDefault.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => defaultProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
	inst.removeDefault = inst.unwrap;
});
function _default(innerType, defaultValue) {
	return new ZodDefault({
		type: "default",
		innerType,
		get defaultValue() {
			return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
		}
	});
}
const ZodPrefault = /*@__PURE__*/ $constructor("ZodPrefault", (inst, def) => {
	$ZodPrefault.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => prefaultProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function prefault(innerType, defaultValue) {
	return new ZodPrefault({
		type: "prefault",
		innerType,
		get defaultValue() {
			return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
		}
	});
}
const ZodNonOptional = /*@__PURE__*/ $constructor("ZodNonOptional", (inst, def) => {
	$ZodNonOptional.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => nonoptionalProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function nonoptional(innerType, params) {
	return new ZodNonOptional({
		type: "nonoptional",
		innerType,
		...normalizeParams(params)
	});
}
const ZodCatch = /*@__PURE__*/ $constructor("ZodCatch", (inst, def) => {
	$ZodCatch.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => catchProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
	inst.removeCatch = inst.unwrap;
});
function _catch(innerType, catchValue) {
	return new ZodCatch({
		type: "catch",
		innerType,
		catchValue: typeof catchValue === "function" ? catchValue : constantCatch(catchValue)
	});
}
const ZodPipe = /*@__PURE__*/ $constructor("ZodPipe", (inst, def) => {
	$ZodPipe.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => pipeProcessor(inst, ctx, json, params);
	inst.in = def.in;
	inst.out = def.out;
});
function pipe(in_, out) {
	return new ZodPipe({
		type: "pipe",
		in: in_,
		out
	});
}
const ZodReadonly = /*@__PURE__*/ $constructor("ZodReadonly", (inst, def) => {
	$ZodReadonly.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => readonlyProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function readonly(innerType) {
	return new ZodReadonly({
		type: "readonly",
		innerType
	});
}
const ZodCustom = /*@__PURE__*/ $constructor("ZodCustom", (inst, def) => {
	$ZodCustom.init(inst, def);
	ZodType.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => customProcessor(inst, ctx, json, params);
});
function refine(fn, _params = {}) {
	return _refine(ZodCustom, fn, _params);
}
function superRefine(fn, params) {
	return _superRefine(fn, params);
}

// ../Portal-ki/lib/calc/dates.ts
const EXCEL_EPOCH_UTC = Date.UTC(1899, 11, 30);
const MS_PER_DAY = 864e5;
function parseCellDate(value) {
	if (typeof value === "number") {
		if (!Number.isFinite(value) || value < 1) return null;
		const date = new Date(EXCEL_EPOCH_UTC + Math.floor(value) * MS_PER_DAY);
		return {
			y: date.getUTCFullYear(),
			m: date.getUTCMonth() + 1,
			d: date.getUTCDate()
		};
	}
	if (typeof value !== "string") return null;
	const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
	if (!match) return null;
	return {
		y: Number(match[1]),
		m: Number(match[2]),
		d: Number(match[3])
	};
}
/** Sortierbarer Zahlenwert YYYYMMDD. */
function dateKey(date) {
	return date.y * 1e4 + date.m * 100 + date.d;
}
function daysInMonth(y, m) {
	return new Date(Date.UTC(y, m, 0)).getUTCDate();
}
function daysBetween(from, to) {
	return Math.round((Date.UTC(to.y, to.m - 1, to.d) - Date.UTC(from.y, from.m - 1, from.d)) / MS_PER_DAY);
}
function todayDate(now = /* @__PURE__ */ new Date()) {
	return {
		y: now.getFullYear(),
		m: now.getMonth() + 1,
		d: now.getDate()
	};
}
/** Wie VBA DateAdd("m", n, …): haelt den Tag, faellt bei zu kurzen Monaten auf deren letzten Tag zurueck. */
function addMonths(date, n) {
	const gesamt = date.y * 12 + (date.m - 1) + n;
	const y = Math.floor(gesamt / 12);
	const m = gesamt % 12 + 1;
	return {
		y,
		m,
		d: Math.min(date.d, daysInMonth(y, m))
	};
}
/** "2025-03-15", fuer <input type="date"> und JSON-Felder. */
function toIsoDate(date) {
	const pad = (n) => String(n).padStart(2, "0");
	return `${date.y}-${pad(date.m)}-${pad(date.d)}`;
}

// ../Portal-ki/lib/calc/csvAuszug.ts
/** VBA-Trim: nur Leerzeichen, keine Tabs oder Umbrueche. */
const vbaTrim = (s) => s.replace(/^ +| +$/g, "");
/** TextNormal: Grossbuchstaben, Umlaute ausgeschrieben, doppelte Leerzeichen zusammengezogen. */
function textNormal(value) {
	let t = vbaTrim(String(value ?? "")).toUpperCase();
	t = t.replace(/Ä/g, "AE").replace(/Ö/g, "OE").replace(/Ü/g, "UE").replace(/ß/g, "SS");
	while (t.includes("  ")) t = t.replace(/ {2}/g, " ");
	return t;
}
/** NurAlnum: nur A-Z und 0-9 (Kleinbuchstaben fallen wie im VBA heraus). */
function nurAlnum(value) {
	return value.replace(/[^A-Z0-9]/g, "");
}
/** ZweckSchluessel: der ganze Verwendungszweck, normalisiert. */
function zweckSchluessel(zweck) {
	return vbaTrim(textNormal(zweck));
}
/** IbanNorm: Leerzeichen weg, Grossschreibung. */
function ibanNorm(value) {
	return vbaTrim(String(value ?? "")).toUpperCase().replace(/ /g, "");
}
/**
* CsvFelder: Anfuehrungszeichen schalten um, zwei hintereinander innerhalb
* eines Felds sind ein Zeichen. Genau wie im VBA - auch ein Anfuehrungszeichen
* mitten im Feld schaltet um.
*/
function csvFelder(zeile, trenn) {
	const felder = [];
	let feld = "";
	let inQ = false;
	for (let i = 0; i < zeile.length; i++) {
		const c = zeile[i];
		if (c === "\"") {
			if (inQ && zeile[i + 1] === "\"") {
				feld += "\"";
				i += 1;
			} else inQ = !inQ;
		} else if (c === trenn && !inQ) {
			felder.push(feld);
			feld = "";
		} else feld += c;
	}
	felder.push(feld);
	return felder;
}
/**
* Text in Datensaetze zerlegen. Ein Zeilenumbruch INNERHALB eines gequoteten
* Felds (lange Verwendungszwecke) wird zu einem Leerzeichen - Excel liest
* zeilenweise und liesse so einen Datensatz still durch die Pruefung auf
* zwoelf Felder fallen (Roadmap §7.3).
*/
function logischeZeilen(text) {
	const zeilen = [];
	let akt = "";
	let inQ = false;
	for (let i = 0; i < text.length; i++) {
		const c = text[i];
		if (c === "\"") {
			inQ = !inQ;
			akt += c;
		} else if (c === "\r" || c === "\n") {
			if (c === "\r" && text[i + 1] === "\n") i += 1;
			if (inQ) {
				if (!akt.endsWith(" ")) akt += " ";
			} else {
				zeilen.push(akt);
				akt = "";
			}
		} else akt += c;
	}
	if (akt !== "") zeilen.push(akt);
	return zeilen;
}
/** VBA-Val: liest den fuehrenden Zahlanteil mit Punkt als Dezimaltrenner. */
function vbaVal$1(t) {
	const m = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(t.replace(/ /g, ""));
	return m ? Number(m[0]) : 0;
}
/**
* ZahlAusText: "1.234,56" -> 1234.56. Ohne Komma ist ein Punkt nur dann
* Tausendertrenner, wenn JEDE Gruppe danach exakt drei Ziffern hat
* ("1.500" -> 1500, "1.5" -> 1.5).
*/
function zahlAusText(value) {
	let t = vbaTrim(String(value ?? "")).replace(/ /g, "");
	if (t === "") return 0;
	if (t.includes(",")) t = t.replace(/\./g, "").replace(/,/g, ".");
	else if (t.includes(".")) {
		const teile = t.split(".");
		if (teile.length >= 2 && teile.slice(1).every((g) => g.length === 3 && /^\d+$/.test(g))) t = t.replace(/\./g, "");
	}
	return vbaVal$1(t);
}
/**
* DatumAusText: "TT.MM.JJJJ" (oder "TT.MM.JJ") wie DateSerial - zweistellige
* Jahre 00-29 sind 20xx, 30-99 sind 19xx; ein Ueberlauf (32.01.) rollt weiter.
* null, wenn es kein Datum ist.
*/
function datumAusText(value) {
	const teile = vbaTrim(String(value ?? "")).split(".");
	if (teile.length !== 3) return null;
	const zahlen = teile.map((t) => t.trim());
	if (!zahlen.every((t) => /^\d{1,4}$/.test(t))) return null;
	const [tag, monat] = [Number(zahlen[0]), Number(zahlen[1])];
	let jahr = Number(zahlen[2]);
	if (zahlen[2].length <= 2) jahr += jahr < 30 ? 2e3 : 1900;
	const d = new Date(Date.UTC(jahr, monat - 1, tag));
	if (Number.isNaN(d.getTime())) return null;
	return {
		y: d.getUTCFullYear(),
		m: d.getUTCMonth() + 1,
		d: d.getUTCDate()
	};
}
const pad$1 = (n, len = 2) => String(n).padStart(len, "0");
/** Format(datum, "YYYY-MM-DD") */
function ymd(d) {
	return `${pad$1(d.y, 4)}-${pad$1(d.m)}-${pad$1(d.d)}`;
}
/** "TT.MM.JJJJ" - so steht der Buchungstag im Stammformat. */
function datumDe(d) {
	return `${pad$1(d.d)}.${pad$1(d.m)}.${pad$1(d.y, 4)}`;
}
/**
* Format(betrag, "0.00") auf einem deutschen System: Komma, kein
* Tausenderpunkt, kaufmaennisch gerundet.
*/
function betragSchluessel(betrag) {
	const cent = Math.round(Math.abs(betrag) * 100 + 1e-7);
	const text = `${Math.floor(cent / 100)},${pad$1(cent % 100)}`;
	return betrag < 0 && cent > 0 ? `-${text}` : text;
}
const UNGUELTIGE_BANKREF = /* @__PURE__ */ new Set([
	"NOTPROVIDED",
	"NONE",
	"KEINE",
	"OHNE",
	"NA",
	"N/A",
	"-"
]);
/**
* Extrahiert eine eindeutige Bank-/Transaktionsreferenz aus einem expliziten
* Referenzfeld oder dem Verwendungszweck (z. B. `EREF+...`, `REF:...`, `TST-01`).
* Gibt `null` zurueck, wenn keine eindeutige Bankreferenz vorliegt - normale
* gleichartige Zahlungen ohne Referenz bleiben dadurch unberuehrt.
*/
function bankReferenz(zweck, explizit) {
	const normalisieren = (wert) => {
		const sauber = vbaTrim(wert).toUpperCase().replace(/^[,.;:()[\]]+|[,.;:()[\]]+$/g, "");
		if (!sauber || sauber.length < 3 || UNGUELTIGE_BANKREF.has(sauber)) return null;
		return sauber;
	};
	const direkt = normalisieren(String(explizit ?? ""));
	if (direkt) return direkt;
	const text = String(zweck ?? "");
	if (!text.trim()) return null;
	const eref = /\bEREF\+([^\s+/;,]+)/i.exec(text);
	if (eref) return normalisieren(eref[1]);
	const markiert = /\b(?:END[- ]?TO[- ]?END(?:[- ]?ID|[- ]?REF(?:ERENZ)?)?|BANKREF(?:ERENZ)?|TRANSAKTIONS?[- ]?ID|TX[- ]?ID|REF(?:ERENZ)?)\s*[:=#+]\s*([A-Z0-9][A-Z0-9._/-]{2,})/i.exec(text);
	if (markiert) return normalisieren(markiert[1]);
	const token = /\b(?:REF|EREF|E2E|TX|TXID|TRN|TRX|TST|BANKREF)[-_][A-Z0-9]*\d+[A-Z0-9-]*\b/i.exec(text);
	if (token) return normalisieren(token[0]);
	return null;
}
/** KONTOAUSZUEGE, Spalte "Schluessel" - der neue Schluessel mit vollem Zweck. */
function archivSchluessel(f) {
	return `${vbaTrim(f.konto)}|${ymd(f.datum)}|${betragSchluessel(f.betrag)}|${zweckSchluessel(f.zweck)}`.replace(/ +$/, "");
}
/** Der Altschluessel mit auf 40 Zeichen gekuerztem Zweck - ~2.700 Bestandszeilen tragen nur ihn. */
function archivSchluesselAlt(f) {
	return `${vbaTrim(f.konto)}|${ymd(f.datum)}|${betragSchluessel(f.betrag)}|${textNormal(f.zweck).slice(0, 40)}`.replace(/ +$/, "");
}
/** Schluessel eines Zahlungseingangs im IMPORT-Protokoll (ProtokollZaehlung, ohne Konto). */
function protokollSchluessel(datum, betrag, zweck) {
	return `${ymd(datum)}|${betragSchluessel(betrag)}|${textNormal(zweck).slice(0, 60)}`;
}
/** ProtokollKey MIT Konto - so werden Abbuchungen gezaehlt. */
function protokollSchluesselKonto(datum, betrag, zweck, konto) {
	const k = vbaTrim(konto).toUpperCase().replace(/ /g, "");
	return `${k ? `${k}|` : ""}${protokollSchluessel(datum, betrag, zweck)}`;
}
/** ZahlerSuffix: unterscheidet zwei Zahler mit gleichem Tag, Betrag und Zweck. */
function zahlerSuffix(iban, name) {
	let s = nurAlnum(vbaTrim(iban).toUpperCase());
	if (!s) s = nurAlnum(textNormal(name)).slice(0, 20);
	return s || "OHNE";
}
/**
* Eine Zeile im Stammformat lesen, mit denselben Kriterien wie Excel: mindestens
* zwoelf Felder, ein gueltiger Buchungstag und ein Betrag ungleich null. Alles
* andere (Kopf-, Leer-, Fusszeilen) faellt heraus.
*/
function leseStammZeile(roh, nr) {
	const felder = csvFelder(roh, ";");
	if (felder.length < 12) return null;
	const datum = datumAusText(felder[4]);
	const betrag = zahlAusText(felder[11]);
	if (!datum || Math.abs(betrag) <= .001) return null;
	return {
		nr,
		roh,
		felder,
		konto: vbaTrim(felder[1]),
		datum,
		betrag,
		name: vbaTrim(felder[6]),
		iban: vbaTrim(felder[7]),
		buchungstext: vbaTrim(felder[9]),
		zweck: felder[10]
	};
}

// ../Portal-ki/lib/calc/numbers.ts
/**
* Excel-Zellwert -> Zahl. Akzeptiert Zahlen sowie Text wie "1234.5",
* "1234,5" oder "1.234,50"; alles andere (leer, "JA", "OFFEN") zaehlt als 0.
*/
function toNumber(value) {
	if (typeof value === "number") return Number.isFinite(value) ? value : 0;
	if (typeof value !== "string") return 0;
	let s = value.trim().replace(/\s|€/g, "");
	if (s.includes(",") && s.includes(".")) s = s.replace(/\./g, "").replace(",", ".");
	else s = s.replace(",", ".");
	const n = Number(s);
	return Number.isFinite(n) && s !== "" ? n : 0;
}
/**
* Eine Zahl aus der Datei als Vorbelegung eines Formularfelds - mit Komma.
* Die Kern-Laeufe lesen Formularwerte deutsch (vbaZahl: Punkt = Tausender);
* String(13.8) = "13.8" kaeme dort als 138 an.
*/
function alsEingabe(value) {
	if (value === void 0 || value === null || value === "") return "";
	if (typeof value === "number") return Number.isFinite(value) ? String(value).replace(".", ",") : "";
	return String(value).trim();
}
/**
* Eine Zahl aus einem Formularfeld; leer oder keine Zahl: null.
*
* Mit Komma deutsch ("1.234,56", "0,5"). Ohne Komma gilt ein Punkt nur in der
* Form "1.234" oder "1.234.567" als Tausenderpunkt, sonst als Dezimalpunkt -
* wer "7594.67" eintippt oder einfuegt, meint keine 759.467 €. Vorbelegt wird
* trotzdem mit Komma (`alsEingabe`, `betragAlsEingabe`), weil "123.456" als
* Zaehlerstand sonst nicht eindeutig waere.
*/
function eingabeZahl(t) {
	let s = (t ?? "").trim().replace(/\s|€/g, "");
	if (s === "") return null;
	if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
	else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
	const n = Number(s);
	return Number.isFinite(n) ? n : null;
}
/** Excel-Zellwert -> getrimmter Text ("" fuer leer). */
function toText(value) {
	if (value === void 0 || value === null) return "";
	return String(value).trim();
}

// ../Portal-ki/lib/calc/auszugDubletten.ts
/**
* Dublettenpruefung fuer einen hochgeladenen Kontoauszug - Nachbau der
* zaehlenden Pruefung aus Mod_Import (Roadmap §1.2).
*
* Zaehlend, nicht boolesch: eine Buchung ist neu, solange sie in der Datei
* oefter vorkommt, als sie im Bestand steht. Zwei echte gleiche Zahlungen am
* selben Tag bleiben so beide erhalten, derselbe Auszug zweimal nicht.
*
* Zwei Ebenen, die Excel getrennt prueft:
*   Archiv   - KONTOAUSZUEGE, Spalte "Schluessel", neuer UND Altschluessel
*              (AuszugArchivieren). Entscheidet, ob die Zeile ins Belegblatt geht.
*   Buchung  - das IMPORT-Protokoll, ersatzweise IMPORT_LOG
*              (KontoauszugImportieren). Entscheidet, ob gebucht wird.
*
* Das Ergebnis ist eine ANZEIGE. Verbindlich prueft Excel beim Ausfuehren -
* aber die eigenen, noch nicht ausgefuehrten Vorgaenge kennt nur das Portal.
* Sie zaehlen hier mit (Roadmap §7.1): sonst liesse sich derselbe Auszug
* zweimal vormerken, und beide Vorgaenge stuenden in der Datei.
*/
const plus = (m, k, n = 1) => m.set(k, (m.get(k) ?? 0) + n);
function referenzSchluessel(datum, betrag, ref) {
	return `${ymd(datum)}|${betragSchluessel(betrag)}|${ref}`;
}
/** Spaltenwert ueber die 1-basierte Spaltennummer - robust gegen zwei Schreibweisen der Koepfe. */
function spaltenWert(table, row, index) {
	const key = table?.columns.find((c) => c.index === index)?.key;
	return key === void 0 ? void 0 : row[key];
}
function leererBestand() {
	return {
		archiv: /* @__PURE__ */ new Map(),
		eingang: /* @__PURE__ */ new Map(),
		abbuchung: /* @__PURE__ */ new Map(),
		log: /* @__PURE__ */ new Set(),
		referenzen: /* @__PURE__ */ new Set()
	};
}
/** Den Bestand aus den Excel-Blaettern der Datei lesen. */
function bestandAusDokument(doc) {
	const bestand = leererBestand();
	for (const row of doc.sheets.KONTOAUSZUEGE?.rows ?? []) {
		const k = toText(row.Schluessel);
		if (k) {
			plus(bestand.archiv, k);
			const teile = k.split("|");
			if (teile.length >= 4) {
				const ref = bankReferenz(teile.slice(3).join("|"));
				if (ref && teile[1] && teile[2]) bestand.referenzen.add(`${teile[1]}|${teile[2]}|${ref}`);
			}
		}
	}
	const imp = doc.sheets.IMPORT;
	for (const row of imp?.rows ?? []) {
		const r = row;
		const datum = parseCellDate(spaltenWert(imp, r, 1));
		if (!datum) continue;
		const betrag = toNumber(spaltenWert(imp, r, 3));
		const zweck = toText(spaltenWert(imp, r, 5));
		plus(bestand.eingang, protokollSchluessel(datum, betrag, zweck));
		const ref = bankReferenz(zweck);
		if (ref) bestand.referenzen.add(referenzSchluessel(datum, betrag, ref));
		if (betrag < -.001) {
			const konto = toText(spaltenWert(imp, r, 2));
			plus(bestand.abbuchung, protokollSchluesselKonto(datum, betrag, zweck, konto).toUpperCase());
		}
	}
	for (const row of doc.sheets.IMPORT_LOG?.rows ?? []) {
		const k = toText(row.Schluessel);
		if (k) bestand.log.add(k);
	}
	return bestand;
}
/**
* Die Buchungen einer Datei gegen einen Bestand pruefen - in Dateireihenfolge,
* genau wie Excel. `nachher` bekommt die neuen Buchungen hinzugezaehlt, damit
* ein folgender Vorgang sie als vorhanden sieht.
*/
function pruefeGegen(buchungen, bestand) {
	const imDateiA = /* @__PURE__ */ new Map();
	const laufA = /* @__PURE__ */ new Map();
	const gesehen = /* @__PURE__ */ new Map();
	const geschrieben = /* @__PURE__ */ new Map();
	const geseheneRef = /* @__PURE__ */ new Set();
	const bestandRef = bestand.referenzen ?? /* @__PURE__ */ new Set();
	return buchungen.map((b) => {
		const ref = bankReferenz(b.zweck, b.referenz);
		const refKey = ref ? referenzSchluessel(b.datum, b.betrag, ref) : null;
		if (refKey && bestandRef.has(refKey)) return {
			archivNeu: false,
			buchungNeu: false,
			grund: "bereits früher importiert (gleiche Bankreferenz)"
		};
		if (refKey && geseheneRef.has(refKey)) return {
			archivNeu: false,
			buchungNeu: false,
			grund: "identische Bankreferenz mehrfach in dieser Datei"
		};
		if (refKey) geseheneRef.add(refKey);
		const schl = archivSchluessel(b);
		const schlAlt = archivSchluesselAlt(b);
		plus(imDateiA, schl);
		let habenA = bestand.archiv.get(schl) ?? 0;
		if (schlAlt !== schl) habenA += bestand.archiv.get(schlAlt) ?? 0;
		habenA += laufA.get(schl) ?? 0;
		const archivNeu = (imDateiA.get(schl) ?? 0) > habenA;
		if (archivNeu) plus(laufA, schl);
		let buchungNeu;
		let grund = "";
		if (b.betrag < -.001) {
			const kKey = protokollSchluesselKonto(b.datum, b.betrag, b.zweck, b.konto);
			plus(gesehen, kKey);
			const vorh = bestand.abbuchung.get(kKey.toUpperCase()) ?? 0;
			buchungNeu = (gesehen.get(kKey) ?? 0) > vorh;
			if (!buchungNeu) grund = "Abbuchung steht bereits im Protokoll";
		} else {
			const s = protokollSchluessel(b.datum, b.betrag, b.zweck);
			const sP = `${s}|${zahlerSuffix(b.iban, b.name)}`;
			plus(gesehen, sP);
			const imLog = bestand.log.has(sP) || bestand.log.has(s) ? 1 : 0;
			let vorhanden = bestand.eingang.get(s) ?? 0;
			if (vorhanden === 0) vorhanden = imLog;
			buchungNeu = (gesehen.get(sP) ?? 0) > vorhanden + (geschrieben.get(sP) ?? 0);
			if (buchungNeu) plus(geschrieben, sP);
			else grund = imLog > 0 ? "bereits früher importiert" : "identische Buchung mehrfach in dieser Datei";
			if (!buchungNeu && imLog === 0 && (bestand.eingang.get(s) ?? 0) > 0) grund = "bereits früher importiert";
		}
		return {
			archivNeu,
			buchungNeu,
			grund
		};
	});
}
/** Einen Vorgang so in den Bestand einrechnen, als haette Excel ihn schon ausgefuehrt. */
function vorgangEinrechnen(bestand, action) {
	const buchungen = action.zeilen.map((z, i) => leseStammZeile(z.roh, i + 1)).filter((b) => b !== null);
	const ergebnis = pruefeGegen(buchungen, bestand);
	buchungen.forEach((b, i) => {
		if (ergebnis[i].archivNeu) plus(bestand.archiv, archivSchluessel(b));
		if (!ergebnis[i].buchungNeu) return;
		plus(bestand.eingang, protokollSchluessel(b.datum, b.betrag, b.zweck));
		const ref = bankReferenz(b.zweck, b.referenz);
		if (ref) bestand.referenzen.add(referenzSchluessel(b.datum, b.betrag, ref));
		if (b.betrag < -.001) plus(bestand.abbuchung, protokollSchluesselKonto(b.datum, b.betrag, b.zweck, b.konto).toUpperCase());
	});
}
/**
* Buchungen gegen die Blaetter UND gegen die eigenen vorgemerkten Vorgaenge
* pruefen. "vorgemerkt" heisst: ohne die Vorgaenge waere die Buchung neu -
* sie steckt schon in einem Auszug, der auf Excel wartet.
*/
function pruefeDubletten(doc, buchungen, vorgemerkt) {
	const nurBlaetter = pruefeGegen(buchungen, bestandAusDokument(doc));
	if (vorgemerkt.length === 0) return nurBlaetter.map((e) => ({
		...e,
		status: e.buchungNeu ? "neu" : "vorhanden"
	}));
	const mitVorgaengen = bestandAusDokument(doc);
	for (const action of vorgemerkt) vorgangEinrechnen(mitVorgaengen, action);
	return pruefeGegen(buchungen, mitVorgaengen).map((e, i) => {
		if (e.buchungNeu) return {
			...e,
			status: "neu"
		};
		if (nurBlaetter[i].buchungNeu) return {
			...e,
			status: "vorgemerkt",
			grund: "steckt in einem Auszug, der schon vorgemerkt ist"
		};
		return {
			...e,
			status: "vorhanden"
		};
	});
}

// ../Portal-ki/lib/calc/vba.ts
/** Cells(r, n).Value: der Wert der Spalte mit dieser Nummer. */
function zelle$1(tab, row, index) {
	const key = tab.columns.find((c) => c.index === index)?.key;
	return key === void 0 ? void 0 : row[key];
}
/**
* IsDate: ein Datum aus einer Datumszelle (im Export "JJJJ-MM-TT") oder ein
* deutscher Datumstext. Zahlen sind in VBA kein Datum.
*/
function vbaDatum(v) {
	if (typeof v !== "string") return null;
	const s = v.trim();
	let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
	if (m) return gueltig(Number(m[1]), Number(m[2]), Number(m[3]));
	m = /^(\d{1,2})\.(\d{1,2})\.(\d{2}|\d{4})$/.exec(s);
	if (m) {
		const j = Number(m[3]);
		return gueltig(j < 100 ? j < 30 ? 2e3 + j : 1900 + j : j, Number(m[2]), Number(m[1]));
	}
	return null;
}
function gueltig(y, m, d) {
	const x = new Date(Date.UTC(y, m - 1, d));
	return x.getUTCFullYear() === y && x.getUTCMonth() === m - 1 && x.getUTCDate() === d ? {
		y,
		m,
		d
	} : null;
}
/** IsNumeric + CDbl in deutschem Excel: Zahl, oder Text mit Komma als Dezimalzeichen. */
function vbaZahl(v) {
	if (typeof v === "number") return Number.isFinite(v) ? v : null;
	if (typeof v !== "string") return null;
	const s = v.trim().replace(/\./g, "").replace(",", ".");
	if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s)) return null;
	return Number(s);
}
/** Val(CStr(x)): die fuehrende Zahl eines Textes, Punkt als Dezimalzeichen, sonst 0. */
function vbaVal(v) {
	if (typeof v === "number") return v;
	const m = /^\s*[+-]?(\d+\.?\d*|\.\d+)/.exec(String(v ?? ""));
	return m ? Number(m[0]) : 0;
}
/** CLng: rundet wie VBA auf die naechste gerade Zahl bei ,5. */
function vbaLng(x) {
	const f = Math.floor(x);
	const r = x - f;
	if (Math.abs(r - .5) < 1e-9) return f % 2 === 0 ? f : f + 1;
	return Math.round(x);
}
const datumsKey = (d) => d.y * 1e4 + d.m * 100 + d.d;
/** Ein Blatt der Sicherung, wenn es als Tabelle vorliegt (fehlende Blaetter kommen als {missing:true}). */
function tabelle$3(doc, name) {
	const t = doc.sheets[name];
	if (!t || typeof t !== "object" || !Array.isArray(t.rows) || !Array.isArray(t.columns)) return void 0;
	return t;
}
/** CStr in deutschem Excel (Zahl mit Komma, Wahr/Falsch). */
function vbaText(v) {
	if (v === void 0 || v === null) return "";
	if (typeof v === "number") return String(v).replace(".", ",");
	if (typeof v === "boolean") return v ? "Wahr" : "Falsch";
	return String(v);
}
/** Round(x, 2) wie VBA: bei genau ,5 zur geraden Zahl - gerechnet auf dem Double, ohne Korrektur. */
function rund$4(x) {
	const r = x * 100;
	const f = Math.floor(r);
	const d = r - f;
	return (d > .5 ? f + 1 : d < .5 ? f : f % 2 === 0 ? f : f + 1) / 100;
}

// ../Portal-ki/lib/calc/importRegeln.ts
/**
* Wie der Kontoauszug-Import Abbuchungen erkennt: interne Umbuchungen und die Kostenkategorie - je
* Bestand einstellbar im Blatt IMPORT_REGELN (nur Portal, die Mappe reicht es durch).
*
* Fest im Code stehen nur allgemeine Woerter wie STROM oder WASSER. Namen (eigenes Konto, Dienstleister)
* kommen ausschliesslich aus dem Blatt des Bestands - nie Namen eines Kunden im Code, denn der Code wird
* ausgeliefert (Online-Portal, MCP, Plugins). Seit 19.12.2026 ist `MAPPE_VORGABE` deshalb leer: Fehlt das
* Blatt, gelten nur die allgemeinen Woerter, und die Oberflaeche bittet, die eigenen Namen einzutragen.
* Ein neuer Bestand bringt das Blatt leer mit (lib/speicher/leererBestand.ts).
*/
const IMPORT_REGELN = "IMPORT_REGELN";
/** Spalten im Blatt IMPORT_REGELN. */
const R$2 = {
	art: 1,
	begriff: 2,
	kategorie: 3,
	notiz: 4
};
/** EIGENES_KONTO: Name, unter dem ein eigenes Konto im Auszug steht. KATEGORIE: Name -> Kostenkategorie. */
const REGEL_ARTEN = ["EIGENES_KONTO", "KATEGORIE"];
/**
* KostenKategorie: je Kategorie die Woerter, die fuer jeden Bestand gelten - Reihenfolge ist Vorrang
* wie in Mod_Import. Instandhaltung hat kein eigenes Wort, laesst sich aber mit einem Namen belegen.
*/
const ALLGEMEINE_WOERTER = [
	["Strom", ["STROM"]],
	["Gas / Heizung", ["GAS", "HEIZ"]],
	["Wasser / Stadtwerke", ["STADTWERKE", "WASSER"]],
	["Müll / Entsorgung", [
		"ENTSORGUNG",
		"ABFALL",
		"MUELL"
	]],
	["Hausmeister", ["HAUSMEISTER"]],
	["Verwaltung", ["VERWALTUNG"]],
	["Schädlingsbekämpfung", ["SCHAEDLING", "RATTEN"]],
	["Reparatur", ["REP.", "REPARATUR"]],
	["Versicherung", ["VERSICHERUNG"]],
	["Steuern / Abgaben", ["GRUNDSTEUER", "STEUER"]],
	["Bankgebühren", [
		"ABSCHLUSS",
		"UMSATZSTEUER",
		"MEHRWERTSTEUERBELAST"
	]],
	["Kautionsrückzahlung", ["KAUTION"]],
	["Instandhaltung", []]
];
/** Die Kategorien, die eine Regel setzen kann - in der Reihenfolge des Vorrangs. */
const REGEL_KATEGORIEN = ALLGEMEINE_WOERTER.map(([k]) => k);
/** Was Mod_Import fest kennt, ohne die allgemeinen Woerter - gilt, solange das Blatt fehlt. */
const MAPPE_VORGABE = [];
const artVon = (v) => {
	const a = toText(v).trim().toUpperCase();
	return REGEL_ARTEN.includes(a) ? a : null;
};
/** Die Regeln des Bestands. Zeilen ohne Suchbegriff oder mit unbekannter Art/Kategorie zaehlen nicht. */
function importRegeln(doc) {
	const tab = tabelle$3(doc, IMPORT_REGELN);
	if (!tab) return {
		regeln: MAPPE_VORGABE.map((r) => ({
			...r,
			zeile: null,
			notiz: ""
		})),
		quelle: "vorgabe"
	};
	const regeln = [];
	for (const row of tab.rows) {
		const art = artVon(zelle$1(tab, row, R$2.art));
		const begriff = toText(zelle$1(tab, row, R$2.begriff)).trim();
		const kategorie = toText(zelle$1(tab, row, R$2.kategorie)).trim();
		if (!art || !begriff) continue;
		if (art === "KATEGORIE" && !REGEL_KATEGORIEN.includes(kategorie)) continue;
		regeln.push({
			zeile: typeof row._row === "number" ? row._row : null,
			art,
			begriff,
			kategorie: art === "KATEGORIE" ? kategorie : "",
			notiz: toText(zelle$1(tab, row, R$2.notiz)).trim()
		});
	}
	return {
		regeln,
		quelle: "blatt"
	};
}
/**
* IstInterneUmbuchung: ein eigenes Konto im Namen oder Zweck, dazu ein Hinweis auf eine Umbuchung.
* Solches Geld ist kein Aufwand, es wechselt nur das Konto. Ohne eigenes Konto in den Regeln wird nichts
* automatisch erkannt - von Hand einordnen geht weiter.
*/
function istInterneUmbuchung(r, name, buchungstext, zweck) {
	const n = `${name.trim()} ${zweck.trim()}`.toUpperCase();
	const t = buchungstext.trim().toUpperCase();
	if (!r.regeln.some((x) => x.art === "EIGENES_KONTO" && n.includes(x.begriff.toUpperCase()))) return false;
	return t.includes("UMBUCHUNG") || n.includes("UMBUCHUNG") || n.includes("SECUREGO PLUS");
}
/**
* KostenKategorie. Eigene Namen gehen den allgemeinen Woertern vor - sie sind genauer: „Müller
* Haustechnik“ enthaelt MUELL, ist aber keine Entsorgung. Passen mehrere, zaehlt die Kategorie, die in
* REGEL_KATEGORIEN weiter vorn steht.
*
* Mod_Import prueft die eingebauten Namen im selben Durchgang wie die allgemeinen Woerter. Steht im
* Text beides, kann die Mappe deshalb anders einordnen (etwa ein Hausmeisterdienst mit „Heizung“ im Text als Gas / Heizung) -
* im Excel-Betrieb ist das nur Vorschau, gebucht wird dort nach der Mappe.
*/
function kostenKategorie(r, txt) {
	const t = textNormal(txt);
	for (const kategorie of REGEL_KATEGORIEN) if (r.regeln.some((x) => x.art === "KATEGORIE" && x.kategorie === kategorie && t.includes(textNormal(x.begriff)))) return kategorie;
	for (const [kategorie, woerter] of ALLGEMEINE_WOERTER) if (woerter.some((w) => t.includes(w))) return kategorie;
	return "Sonstiges";
}
/** Eine Gutschrift von einem bekannten Kostengläubiger (Erstattung) - keine Miete. */
const istKostenGlaeubiger = (r, txt) => kostenKategorie(r, txt) !== "Sonstiges";

// ../Portal-ki/lib/calc/umsatzsteuer.ts
const UST_BLATT = "UST_OPTION";
const U = {
	mv: 1,
	satz: 2,
	ab: 3,
	grund: 4,
	erf: 5
};
/** Kopf der Portal-Spalte in OBJEKTE. */
const SPALTE_NUTZUNGSART = "Nutzungsart";
const NUTZUNGSARTEN = [
	"WOHNEN",
	"GEWERBE",
	"STELLPLATZ"
];
function ustBlatt(doc) {
	const t = doc.sheets[UST_BLATT];
	return t && Array.isArray(t.rows) && Array.isArray(t.columns) ? t : void 0;
}
function buildUstIndex(doc) {
	const index = /* @__PURE__ */ new Map();
	const tab = ustBlatt(doc);
	if (!tab) return index;
	for (const r of tab.rows) {
		const mvId = toText(zelle$1(tab, r, U.mv)).trim();
		const ab = vbaDatum(zelle$1(tab, r, U.ab));
		const satz = vbaZahl(zelle$1(tab, r, U.satz));
		if (!mvId || !ab || satz === null || satz < 0) continue;
		const liste = index.get(mvId.toUpperCase()) ?? [];
		liste.push({
			zeile: r._row,
			mvId,
			satz,
			ab,
			grund: toText(zelle$1(tab, r, U.grund)),
			erfasst: toText(zelle$1(tab, r, U.erf))
		});
		index.set(mvId.toUpperCase(), liste);
	}
	for (const liste of index.values()) liste.sort((a, b) => datumsKey(a.ab) - datumsKey(b.ab));
	return index;
}
/**
* Der Steuersatz eines Vertrags im Monat, in Prozent; 0 ohne Option.
* Stichtag der 15. wie bei Staffel und Vorauszahlung: eine Option zum Ersten
* gilt fuer diesen Monat.
*/
function ustSatz(index, mvId, y, m) {
	const liste = index?.get(toText(mvId).trim().toUpperCase());
	if (!liste) return 0;
	const stich = y * 1e4 + m * 100 + 15;
	let satz = 0;
	for (const s of liste) {
		if (datumsKey(s.ab) > stich) break;
		satz = s.satz;
	}
	return satz;
}
/** Faktor fuer das Soll: 1 ohne Option, 1,19 bei 19 %. */
const ustFaktor = (index, mvId, y, m) => 1 + ustSatz(index, mvId, y, m) / 100;
/**
* Portal-Spalte in NEBENKOSTEN: welcher Umsatzsteuersatz in der Rechnung
* steckt (0, 7, 19). Gebraucht nur, wenn ein Mieter der Einheit optiert hat:
* er traegt die Kosten NETTO und zahlt darauf Umsatzsteuer, die Vorsteuer
* aus den Rechnungen holt sich der Vermieter vom Finanzamt zurueck. Ohne
* Satz waere die Steuer doppelt berechnet.
*/
const SPALTE_RECHNUNG_UST = "USt-Satz Rechnung";
const SPALTE_ABR_UST_SATZ = "USt-Satz";
/** Steueranteil eines Bruttobetrags bei Satz s: brutto - brutto / (1 + s). */
function steuerAusBrutto(brutto, satz) {
	return satz > 0 ? Math.round((brutto - brutto / (1 + satz / 100)) * 100) / 100 : 0;
}

// ../Portal-ki/lib/calc/nebenkosten/blaetter.ts
function nkBlatt(doc, name) {
	const t = doc.sheets[name];
	if (!t || typeof t !== "object" || !Array.isArray(t.rows) || !Array.isArray(t.columns)) return void 0;
	return t;
}

// ../Portal-ki/lib/calc/nebenkosten/vorauszahlung.ts
function buildNkVorausIndex(doc) {
	const index = /* @__PURE__ */ new Map();
	index.ust = buildUstIndex(doc);
	const tab = nkBlatt(doc, "NK_VORAUS");
	if (!tab) return index;
	for (const r of tab.rows) {
		const obj = toText(zelle$1(tab, r, 1)).toUpperCase();
		const ab = vbaDatum(zelle$1(tab, r, 2));
		const betrag = vbaZahl(zelle$1(tab, r, 3));
		if (!obj || !ab || betrag === null || betrag < 0) continue;
		const liste = index.get(obj) ?? [];
		liste.push({
			ab,
			betrag,
			mvId: toText(zelle$1(tab, r, 4)),
			erfasst: toText(zelle$1(tab, r, 5)),
			grund: toText(zelle$1(tab, r, 6))
		});
		index.set(obj, liste);
	}
	for (const liste of index.values()) liste.sort((a, b) => datumsKey(a.ab) - datumsKey(b.ab));
	return index;
}
/**
* NkFuerMonat: die am 15. des Monats gueltige Vorauszahlung, 0 ohne Historie.
* Stichtag wie bei der Staffel: eine Erhoehung zum Ersten gilt ab diesem Monat.
*/
function nkFuerMonat(index, objNr, y, m) {
	const liste = index?.get(toText(objNr).toUpperCase());
	if (!liste) return 0;
	const stich = y * 1e4 + m * 100 + 15;
	let treffer = 0;
	for (const s of liste) {
		if (datumsKey(s.ab) > stich) break;
		treffer = s.betrag;
	}
	return treffer;
}
/** Die Weiche in MieteSollMonat: Historie vor Einzelwert, aber nur ueber null. */
function nkImMonat(index, objNr, einzelwert, y, m) {
	const hist = nkFuerMonat(index, objNr, y, m);
	return hist > 0 ? hist : einzelwert;
}

// ../Portal-ki/lib/calc/tenancy.ts
/**
* Soll-Berechnung je Mietverhaeltnis und Monat. Die Regeln sind am
* Excel-Dashboard (Zeitraum 2025) kalibriert und treffen dessen Werte fuer
* Warmmiete, TG, Belegung und offene TG-Betraege:
*
* - Anteiliger Monat: Beginn am 1. = voller Monat, sonst (30 - Tag) / 30
*   (Einzug am 15. = halber Monat). Ende am Monatsletzten = voller Monat.
* - Kaltmiete aus der Staffel (s1d/s1e … s12d/s12e): die letzte Stufe, deren
*   Datum spaetestens am Monatsersten liegt; sonst DATEN.netto.
* - Warmmiete = Kaltmiete + nk; nk aus der Vorauszahlungs-Historie
*   (NK_VORAUS), wenn fuer den Monat eine erfasst ist. TG = tgkst (enthaelt bei zwei Plaetzen
*   bereits beide; tgkst2 ist der Anteil des zweiten Platzes).
* - Mietminderungen (MINDERUNG) werden vom Soll abgezogen.
*/
function tenancyStart(mv) {
	return parseCellDate(mv.beginn);
}
/** null = unbefristet ("OFFEN" oder leer). */
function tenancyEnd(mv) {
	if (toText(mv.ende).toUpperCase() === "OFFEN") return null;
	return parseCellDate(mv.ende);
}
function isActiveOn(start, end, date) {
	if (!start || dateKey(start) > dateKey(date)) return false;
	return !end || dateKey(end) >= dateKey(date);
}
function monthFraction(start, end, y, m) {
	const first = y * 1e4 + m * 100 + 1;
	const last = y * 1e4 + m * 100 + daysInMonth(y, m);
	if (!start || dateKey(start) > last) return 0;
	if (end && dateKey(end) < first) return 0;
	let fraction = 1;
	if (dateKey(start) > first) fraction = (30 - start.d) / 30;
	if (end && dateKey(end) < last) fraction -= (30 - Math.min(end.d, 30)) / 30;
	return Math.max(0, fraction);
}
/**
* Liest die Staffel (s1d/s1e … s12d/s12e) einmal und liefert die Kaltmiete je
* Monat. Fuer Schleifen ueber viele Monate desselben Vertrags: dort kostete
* das erneute Lesen der zwoelf Staffeldaten je Monat bei grossen Bestaenden
* mehr als die ganze uebrige Verzugsrechnung.
*/
function kaltmieteRechner(mv) {
	const netto = toNumber(mv.netto);
	const staffel = [];
	for (let n = 1; n <= 12; n++) {
		const date = parseCellDate(mv[`s${n}d`]);
		const amount = mv[`s${n}e`];
		if (date && typeof amount === "number") staffel.push({
			key: dateKey(date),
			amount
		});
	}
	return (y, m) => {
		const first = y * 1e4 + m * 100 + 1;
		let value = netto;
		let best = -1;
		for (const s of staffel) if (s.key <= first && s.key > best) {
			best = s.key;
			value = s.amount;
		}
		return value;
	};
}
function tgSpots(mv) {
	const second = toNumber(mv.tgkst2);
	const first = toNumber(mv.tgkst) - second;
	const start = tenancyStart(mv);
	const end = tenancyEnd(mv);
	const spots = [];
	if (first > 0) spots.push({
		nr: toText(mv.tgnr),
		kosten: first,
		start: parseCellDate(mv.tgbeg) ?? start,
		end: parseCellDate(mv.tgend) ?? end,
		mv
	});
	if (second > 0) spots.push({
		nr: toText(mv.tgnr2),
		kosten: second,
		start: parseCellDate(mv.tgbeg2) ?? start,
		end: parseCellDate(mv.tgend2) ?? end,
		mv
	});
	return spots;
}
function buildMinderungIndex(doc) {
	const index = /* @__PURE__ */ new Map();
	for (const row of doc.sheets.MINDERUNG.rows) {
		const key = minderungKey(toText(row["MV-ID"]), toNumber(row.Jahr), toNumber(row.Monat));
		const entry = index.get(key) ?? {
			miete: 0,
			tg: 0
		};
		entry.miete += toNumber(row["Betrag Miete"]);
		entry.tg += toNumber(row["Betrag TG"]);
		index.set(key, entry);
	}
	return index;
}
function minderungKey(mvId, y, m) {
	return `${mvId}|${y}|${m}`;
}
function sollMieteImMonat(mv, y, m, minderung, nkVoraus) {
	return sollMieteRechner(mv, minderung, nkVoraus)(y, m);
}
/** sollMieteImMonat fuer viele Monate desselben Vertrags - Beginn, Ende und Staffel werden einmal gelesen. */
function sollMieteRechner(mv, minderung, nkVoraus) {
	const start = tenancyStart(mv);
	const end = tenancyEnd(mv);
	const kalt = kaltmieteRechner(mv);
	const nk = toNumber(mv.nk);
	return (y, m) => {
		return monthFraction(start, end, y, m) * ((kalt(y, m) + nkImMonat(nkVoraus, mv.obj, nk, y, m)) * ustFaktor(nkVoraus?.ust, mv.id, y, m)) - (minderung.get(minderungKey(mv.id, y, m))?.miete ?? 0);
	};
}
/** `nkVoraus` nur wegen der Umsatzsteuer-Option des Vertrags (siehe NkVorausIndex). */
function sollTgSpotImMonat(spot, y, m, nkVoraus) {
	return monthFraction(spot.start, spot.end, y, m) * spot.kosten * ustFaktor(nkVoraus?.ust, spot.mv.id, y, m);
}

// ../Portal-ki/lib/calc/nebenkosten/vorauszahlungIst.ts
/**
* Die Vorauszahlungen, die der Mieter TATSAECHLICH geleistet hat.
*
* In die Betriebskostenabrechnung gehoeren nach der Rechtsprechung des BGH die
* geleisteten Vorauszahlungen, nicht die vereinbarten. Und sobald die
* Abrechnung faellig ist, kann der Vermieter rueckstaendige Vorauszahlungen
* nicht mehr gesondert verlangen - sie gehen in der Nachzahlung auf. Wer mit
* dem Soll abrechnet, schreibt einem saeumigen Mieter Geld gut, das er nie
* gezahlt hat, und der Rueckstand ist danach nicht mehr einzutreiben.
*
* Gezahlt wird die Bruttomiete in einer Summe (HIST_ZAH je Monat). Welcher
* Teil davon die Vorauszahlung war, entscheidet die Tilgungsreihenfolge nach
* § 366 Abs. 2 BGB: ohne Bestimmung des Mieters zuerst die Forderung, die dem
* Glaeubiger die geringere Sicherheit bietet - das ist die Vorauszahlung, weil
* sie mit der Abrechnungsreife verfaellt. Eine Teilzahlung deckt also zuerst
* die Vorauszahlung, und offen bleibt sie nur, wenn weniger als sie selbst
* gezahlt wurde. Fuer den Mieter ist das die guenstigste Lesart.
*
* Ohne Zeile in HIST_ZAH fuer Vertrag und Jahr (etwa ein Jahr vor Beginn der
* Zahlungsbuchung) ist nichts bekannt; dann bleibt es beim Soll, mit Hinweis.
* Noch nicht faellige Monate zaehlen wie gezahlt.
*/
const MONATE = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"Mai",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Okt",
	"Nov",
	"Dez"
];
function buildHistZahIndex(doc) {
	const index = /* @__PURE__ */ new Map();
	for (const row of doc.sheets.HIST_ZAH?.rows ?? []) index.set(`${toText(row["MV-ID"]).trim().toUpperCase()}|${toNumber(row.Jahr)}`, row);
	return index;
}
/** Zelle aus HIST_ZAH: "JA" = voll bezahlt, sonst der Betrag (wie verzug.istWert). */
function istWert$1(cell, soll) {
	const t = toText(cell).trim();
	if (!t) return 0;
	if (t.toUpperCase() === "JA") return soll;
	return toNumber(cell);
}
/** Wochenende und Feiertage spielen hier keine Rolle: faellig ist ein Monat ab seinem Ersten. */
const monatBegonnen = (y, m, heute) => dateKey({
	y,
	m,
	d: 1
}) <= dateKey(heute);
/**
* Vorauszahlungen eines Vertrags im Abrechnungsjahr.
*
* Soll wie in der Vorschau (NkVorauszahlungJahr, anteilig im angebrochenen
* Monat), `ab` ist der Abrechnungsbeginn der Einheit im Erwerbsjahr.
*/
function vorauszahlungIst(mv, objNr, jahr, ab, heute, idx) {
	const vBeg = vbaDatum(mv.beginn);
	const leer = {
		soll: 0,
		ist: 0,
		offen: 0,
		monate: [],
		ohneHistorie: false
	};
	if (!vBeg) return leer;
	const vEnd = vbaDatum(mv.ende);
	const einzel = vbaZahl(mv.nk) ?? 0;
	const zeile = idx.histZah.get(`${toText(mv.id).trim().toUpperCase()}|${jahr}`);
	const brutto = sollMieteRechner(mv, idx.minderung, idx.voraus);
	let soll = 0;
	let offen = 0;
	const monate = [];
	for (let m = 1; m <= 12; m++) {
		const anteil = monthFraction(vBeg, vEnd, jahr, m);
		const letzter = jahr * 1e4 + m * 100 + new Date(Date.UTC(jahr, m, 0)).getUTCDate();
		if (anteil <= 0 || letzter < ab.y * 1e4 + ab.m * 100 + ab.d) continue;
		const w = nkFuerMonat(idx.voraus, objNr, jahr, m);
		const mSoll = (w <= 0 ? einzel : w) * anteil * ustFaktor(idx.voraus.ust, mv.id, jahr, m);
		soll += mSoll;
		if (!zeile || !monatBegonnen(jahr, m, heute)) continue;
		const bruttoSoll = brutto(jahr, m);
		const gezahlt = istWert$1(zeile[MONATE[m - 1]], bruttoSoll);
		const mOffen = rund$4(mSoll - Math.min(mSoll, Math.max(0, gezahlt)));
		if (mOffen > .004) {
			offen += mOffen;
			monate.push({
				m,
				soll: rund$4(mSoll),
				offen: mOffen
			});
		}
	}
	soll = rund$4(soll);
	offen = rund$4(offen);
	return {
		soll,
		ist: rund$4(soll - offen),
		offen,
		monate,
		ohneHistorie: !zeile && soll > 0
	};
}
/**
* Die offenen Monate als Text fuer NK_ABRECHNUNG ("2025-03=120.00;2025-04=60.00").
* Das Mahnwesen liest sie zurueck: was in die Nachzahlung gewandert ist, wird
* dort nicht noch einmal gefordert.
*/
function offeneMonateText(jahr, monate) {
	return monate.map((x) => `${jahr}-${String(x.m).padStart(2, "0")}=${x.offen.toFixed(2)}`).join(";");
}
function offeneMonateLesen(text) {
	const aus = [];
	for (const teil of toText(text).split(";")) {
		const t = /^\s*(\d{4})-(\d{2})=(-?\d+(?:\.\d+)?)\s*$/.exec(teil);
		if (t) aus.push({
			y: Number(t[1]),
			m: Number(t[2]),
			betrag: Number(t[3])
		});
	}
	return aus;
}
/** Kopf der Spalte in NK_ABRECHNUNG (nur Portal). */
const SPALTE_VZ_SOLL = "VZ Soll";
const SPALTE_VZ_OFFEN = "VZ offen je Monat";
/**
* Alle offenen Monate aus nicht stornierten Abrechnungen - wird eine storniert,
* ist der Monat wieder ein gewoehnlicher Mietrueckstand.
*
* Zahlt der Mieter einen solchen Monat spaeter doch, steht das Geld in
* HIST_ZAH beim Monat. Es gehoert aber zur Nachzahlung: der Monat ist damit
* erledigt, und die Nachzahlung sinkt um denselben Betrag. Nachgezahlt ist,
* was ueber den Teil des Monats-Solls hinaus eingeht, der nicht in der
* Abrechnung steckt - hoechstens der uebernommene Betrag.
*/
function uebernahmen(doc) {
	const tab = nkBlatt(doc, "NK_ABRECHNUNG");
	if (!tab) return [];
	const spalte = tab.columns.find((c) => toText(c.header).trim() === SPALTE_VZ_OFFEN);
	if (!spalte) return [];
	const zeilen = tab.rows.filter((r) => r[spalte.key] && toText(zelle$1(tab, r, 15)).trim().toUpperCase() !== "STORNIERT");
	if (zeilen.length === 0) return [];
	const mvs = /* @__PURE__ */ new Map();
	for (const mv of [...doc.sheets.DATEN?.rows ?? [], ...doc.sheets.ARCHIV?.rows ?? []]) mvs.set(toText(mv.id).trim().toUpperCase(), mv);
	const histZah = buildHistZahIndex(doc);
	const minderung = doc.sheets.MINDERUNG ? buildMinderungIndex(doc) : /* @__PURE__ */ new Map();
	const voraus = buildNkVorausIndex(doc);
	const rechner = /* @__PURE__ */ new Map();
	const aus = [];
	for (const r of zeilen) {
		const abrId = toText(zelle$1(tab, r, 1)).trim();
		const mvId = toText(zelle$1(tab, r, 2)).trim().toUpperCase();
		const mv = mvs.get(mvId);
		for (const x of offeneMonateLesen(r[spalte.key])) {
			let nachgezahlt = 0;
			const hz = histZah.get(`${mvId}|${x.y}`);
			if (mv && hz) {
				let soll = rechner.get(mvId);
				if (!soll) {
					soll = sollMieteRechner(mv, minderung, voraus);
					rechner.set(mvId, soll);
				}
				const s = soll(x.y, x.m);
				const ist = istWert$1(hz[MONATE[x.m - 1]], s);
				nachgezahlt = rund$4(Math.min(x.betrag, Math.max(0, ist - (s - x.betrag))));
			}
			aus.push({
				abrId,
				mvId,
				y: x.y,
				m: x.m,
				betrag: x.betrag,
				nachgezahlt
			});
		}
	}
	return aus;
}
function buildNkUebernommenIndex(doc) {
	const index = /* @__PURE__ */ new Map();
	for (const u of uebernahmen(doc)) {
		const k = `${u.mvId}|${u.y}|${u.m}`;
		index.set(k, (index.get(k) ?? 0) + u.betrag - u.nachgezahlt);
	}
	return index;
}
/** Je Abrechnung (AbrID gross): was von den offenen Monaten spaeter mit der Miete gezahlt wurde. */
function nkNachgezahlt(doc) {
	const aus = /* @__PURE__ */ new Map();
	for (const u of uebernahmen(doc)) {
		if (u.nachgezahlt <= .004) continue;
		const k = u.abrId.toUpperCase();
		aus.set(k, rund$4((aus.get(k) ?? 0) + u.nachgezahlt));
	}
	return aus;
}
/** Der Teil des Monats-Solls, der in der Nebenkostenabrechnung steckt. */
function nkUebernommen(index, mvId, y, m) {
	return index?.get(`${toText(mvId).trim().toUpperCase()}|${y}|${m}`) ?? 0;
}

// ../Portal-ki/lib/calc/objekte.ts
/**
* Eine Wohnung und ihre Mietverhaeltnisse zusammenbringen.
*
* Dieselbe Wohnung steht in drei Schreibweisen in der Mappe:
* `OBJEKTE.col1` "A22EG001", `OBJEKTE.Haus` + `Wohnungs-Nr` "A (Nr. 22)" +
* " EG.001" und `DATEN.obj` "A (22) EG.001". Alles ausser Buchstaben und
* Ziffern faellt weg, das Kuerzel "Nr" vor einer Zahl ebenfalls - danach sind
* alle drei gleich. Genauso vergleicht Excel (NkEinheitFuerObjekt, NkObjZeile).
*
* Ueber die MV-ID zu gehen waere naheliegend, trifft aber nur zwei Drittel der
* Vertraege: aeltere IDs folgen einem anderen Schema als die Objektnummer. In
* der echten Datei sind das 37 von 55 - die uebrigen 18 Wohnungen saehen sonst
* leerstehend aus, obwohl jemand darin wohnt.
*/
function objektSchluessel(wert) {
	return toText(wert).toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/NR(?=\d)/g, "");
}
/** Zusatzschluessel je Haus - mit ":" kollidiert er nie mit einem Objektschluessel (nur A-Z, 0-9). */
const hausSchluessel = (haus) => `HAUS:${objektSchluessel(haus)}`;
/** Mietverhaeltnisse je Objektschluessel - einmal bauen, nicht je Objekt suchen. */
function objektMvIndex(alle) {
	const index = /* @__PURE__ */ new Map();
	const dazu = (key, mv) => {
		const liste = index.get(key);
		if (liste) liste.push(mv);
		else index.set(key, [mv]);
	};
	for (const mv of alle) {
		const key = objektSchluessel(mv.obj);
		if (!key) continue;
		dazu(key, mv);
		if (objektSchluessel(mv.haus)) dazu(hausSchluessel(mv.haus), mv);
	}
	return index;
}
/**
* Passt der Objektverweis eines Vertrags zu dieser Wohnungs-Nr? Er endet mit
* ihr: "A (19) EG. 01 (L)" -> "A19EG01L" endet auf "EG01L". Die Wohnungs-Nr
* muss Buchstaben und Ziffern tragen, sonst traefe "001" jede Wohnung 001.
*/
function endetMitWohnung(objVerweis, wohnungsNr) {
	const wn = objektSchluessel(wohnungsNr);
	if (!/[A-Z]/.test(wn) || !/\d/.test(wn)) return false;
	return objektSchluessel(objVerweis).endsWith(wn);
}
/**
* Erst ueber die Objektnummer, dann ueber Haus + Wohnungs-Nr - und zuletzt
* ueber das Haus, das der Vertrag selbst nennt, plus die Wohnungs-Nr am Ende
* seines Objektverweises.
*
* Der letzte Weg ist fuer umbenannte Haeuser: "Haus bearbeiten" zieht die
* Bezeichnung in OBJEKTE und im Vertrag (DATEN.haus) mit, der Objektverweis
* (DATEN.obj) bleibt aber "A (19) EG. 01 (L)" - an ihm haengen Vorauszahlung,
* Historie und Minderungen. Ohne diesen Weg stuende jede Wohnung eines
* umbenannten Hauses leer, dessen Objektnummer nicht zufaellig gleich lautet.
*/
function mvsFuerObjekt(index, objekt) {
	const direkt = index.get(objektSchluessel(objekt.col1));
	if (direkt) return direkt;
	const ueberHaus = index.get(objektSchluessel(`${toText(objekt.Haus)}${toText(objekt["Wohnungs-Nr"])}`));
	if (ueberHaus) return ueberHaus;
	return (index.get(hausSchluessel(objekt.Haus)) ?? []).filter((mv) => endetMitWohnung(mv.obj, objekt["Wohnungs-Nr"]));
}
/** Das Mietverhaeltnis, das an diesem Tag laeuft - keines heisst Leerstand. */
function mvAmTag(mvs, tag) {
	return mvs.find((mv) => isActiveOn(tenancyStart(mv), tenancyEnd(mv), tag));
}
/**
* Die Wohnungen der Datei mit ihren Mietverhaeltnissen. Zeilen ohne
* Objektnummer sind Leerzeilen des Blattes und fallen weg.
*/
function objekteMitMv(doc, stichtag = todayDate()) {
	const index = objektMvIndex([...doc.sheets.DATEN.rows, ...doc.sheets.ARCHIV.rows]);
	return doc.sheets.OBJEKTE.rows.filter((o) => toText(o.col1)).map((objekt) => {
		const historie = mvsFuerObjekt(index, objekt);
		return {
			objekt,
			objNr: toText(objekt.col1),
			aktuell: mvAmTag(historie, stichtag),
			historie
		};
	});
}
/**
* Die Geschosse von unten nach oben - in dieser Reihenfolge nummeriert das
* Anlegen eines Hauses fortlaufend durch. EG, 1./2. OG und DG schreiben sich
* wie Mod_Hausanlegen.HausAnlegen; die uebrigen folgen demselben Muster.
* Obergeschosse bis zum neunten: die Objektnummer traegt nur eine Ziffer
* dafuer, sonst liesse sie sich nicht mehr eindeutig zerlegen (A151OG12).
*/
const ETAGEN = [
	{
		id: "ug",
		kuerzel: "UG",
		lage: "Souterrain",
		wPraefix: "UG."
	},
	{
		id: "eg",
		kuerzel: "EG",
		lage: "Erdgeschoss",
		wPraefix: " EG."
	},
	...Array.from({ length: 9 }, (_, i) => ({
		id: `og${i + 1}`,
		kuerzel: `${i + 1}OG`,
		lage: `${i + 1}. Obergeschoss`,
		wPraefix: `${i + 1} OG.`
	})),
	{
		id: "sg",
		kuerzel: "SG",
		lage: "Staffelgeschoss",
		wPraefix: "SG."
	},
	{
		id: "dg",
		kuerzel: "DG",
		lage: "Dachgeschoss",
		wPraefix: "DG."
	}
];
/** Text der Spalte Lage fuer Stellplatz-Zeilen ohne Wohnung. */
const LAGE_STELLPLATZ = "Stellplatz";
/**
* Hausname zum Vergleichen: „Eichholzer Str. 22“ = „Eichholzer Straße 22“ = „eichholzer strasse 22“ = „Eichholzerstr.22“
* (Fund des Anwenders 30.11.2026: der Assistent hielt Str. und Straße für zwei Häuser und legte doppelt an).
*/
function hausNameSchluessel(name) {
	return name.toLowerCase().replace(/ß/g, "ss").replace(/strasse|str\.?(?=[\s\d-]|$)/g, "str").replace(/\b(nr|hausnummer)\.?\s*(?=\d)/g, "").replace(/[^a-z0-9äöü]/g, "");
}
/** Eine Zeile der Wohnungsliste gehört zum Haus `haus` (genauer Name, ohne Groß/Klein und Leerzeichen am Rand). */
const gleichesHaus = (a, b) => toText(a).trim().toLowerCase() === b.trim().toLowerCase();
/** "Verfuegbar ab" einer Wohnung (OBJEKTE, Kopf "Verfuegbar ab") - null, wenn keins steht. */
function verfuegbarAb(objekt) {
	return parseCellDate(objekt["Verfuegbar ab"]);
}
/** Hat irgendein Mietverhaeltnis (auch archiviert) oder die Zahlungshistorie diesen Platz? */
function stellplatzInGebrauch(doc, nr) {
	const k = nr.trim().toUpperCase();
	if (!k) return null;
	const mv = [...doc.sheets.DATEN.rows, ...doc.sheets.ARCHIV.rows].find((m) => toText(m.tgnr).trim().toUpperCase() === k || toText(m.tgnr2).trim().toUpperCase() === k);
	if (mv) return `Mietverhältnis ${toText(mv.id)}`;
	if (doc.sheets.HIST_TG.rows.some((r) => toText(r["TG-Nr"]).trim().toUpperCase() === k)) return "Zahlungshistorie der Stellplätze";
	return null;
}

// ../Portal-ki/lib/calc/verzug.ts
/**
* Rueckstand je Mietverhaeltnis - Nachbau von Mod_Verzug.bas (VzMvAuswerten,
* VerzugStandFuerMv). Basis fuers Mahnwesen; dieselben Zahlen wie der
* VERZUG-Tab in Excel.
*
* Zwei Regeln, die leicht untergehen und den Unterschied zu einer naiven
* Rechnung ausmachen:
* - Faellig ist die Miete am DRITTEN WERKTAG (Paragraph 556b Abs. 1 BGB),
*   nicht am dritten Kalendertag. Samstag zaehlt nach BGH nicht mit.
* - "Offen" ist die Differenz der SUMMEN, nicht die Summe der monatlichen
*   Reste: ein Guthaben aus einem Monat verrechnet sich mit dem Rueckstand
*   eines anderen. Nur noch nicht faellige Monate zaehlen ausschliesslich
*   mit ihrer Ueberzahlung, und die je Seite getrennt (Miete/TG).
*/
/** Spaltenschluessel der Monate in HIST_ZAH / HIST_TG. */
const MONTH_KEYS = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"Mai",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Okt",
	"Nov",
	"Dez"
];
const MONTH_LABELS = [
	"Jan",
	"Feb",
	"Mär",
	"Apr",
	"Mai",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Okt",
	"Nov",
	"Dez"
];
const CENT$2 = .01;
const FAELLIG_WERKTAG = 3;
/** Ab diesem Werktag gilt eine Zahlung als zu spaet (Mod_Verzug.bas). */
const TOLERANZ_WERKTAG = 7;
const SPAET_MINDEST = 3;
const KRIT_TAGE = 10;
const BUNDESLAND_ALIASSE = {
	BW: "BW",
	"BADEN-WUERTTEMBERG": "BW",
	"BADEN-WÜRTTEMBERG": "BW",
	BADENWUERTTEMBERG: "BW",
	BY: "BY",
	BAYERN: "BY",
	BE: "BE",
	BERLIN: "BE",
	BB: "BB",
	BRANDENBURG: "BB",
	HB: "HB",
	BREMEN: "HB",
	HH: "HH",
	HAMBURG: "HH",
	HE: "HE",
	HESSEN: "HE",
	MV: "MV",
	"MECKLENBURG-VORPOMMERN": "MV",
	NI: "NI",
	NIEDERSACHSEN: "NI",
	NW: "NW",
	NRW: "NW",
	"NORDRHEIN-WESTFALEN": "NW",
	RP: "RP",
	RLP: "RP",
	"RHEINLAND-PFALZ": "RP",
	SL: "SL",
	SAARLAND: "SL",
	SN: "SN",
	SACHSEN: "SN",
	ST: "ST",
	"SACHSEN-ANHALT": "ST",
	SH: "SH",
	"SCHLESWIG-HOLSTEIN": "SH",
	TH: "TH",
	THUERINGEN: "TH",
	THÜRINGEN: "TH"
};
function bundeslandNormalisieren(wert) {
	const roh = toText(wert).trim().toUpperCase();
	if (!roh) return null;
	if (roh in BUNDESLAND_ALIASSE) return BUNDESLAND_ALIASSE[roh];
	const ohneUmlaut = roh.replace(/Ä/g, "AE").replace(/Ö/g, "OE").replace(/Ü/g, "UE").replace(/ß/g, "SS");
	return BUNDESLAND_ALIASSE[ohneUmlaut] ?? null;
}
/** Gaussche Osterformel - Grundlage der beweglichen Feiertage. */
function ostersonntag(jahr) {
	const a = jahr % 19;
	const b = Math.floor(jahr / 100);
	const c = jahr % 100;
	const d = Math.floor(b / 4);
	const e = b % 4;
	const f = Math.floor((b + 8) / 25);
	const g = Math.floor((b - f + 1) / 3);
	const h = (19 * a + b - d - g + 15) % 30;
	const i = Math.floor(c / 4);
	const k = c % 4;
	const l = (32 + 2 * e + 2 * i - h - k) % 7;
	const m = Math.floor((a + 11 * h + 22 * l) / 451);
	return {
		y: jahr,
		m: Math.floor((h + l - 7 * m + 114) / 31),
		d: (h + l - 7 * m + 114) % 31 + 1
	};
}
function addDays(date, days) {
	const d = new Date(Date.UTC(date.y, date.m - 1, date.d + days));
	return {
		y: d.getUTCFullYear(),
		m: d.getUTCMonth() + 1,
		d: d.getUTCDate()
	};
}
/** Mittwoch vor dem 23. November (gesetzlicher Feiertag in Sachsen). */
function bussUndBettag(jahr) {
	return {
		y: jahr,
		m: 11,
		d: 22 - (new Date(Date.UTC(jahr, 10, 22)).getUTCDay() - 3 + 7) % 7
	};
}
const HEILIGE_DREI_KOENIGE = /* @__PURE__ */ new Set([
	"BW",
	"BY",
	"ST"
]);
const FRAUENTAG = /* @__PURE__ */ new Set(["BE", "MV"]);
const FRONLEICHNAM = /* @__PURE__ */ new Set([
	"BW",
	"BY",
	"HE",
	"NW",
	"RP",
	"SL"
]);
const MARIAE_HIMMELFAHRT = /* @__PURE__ */ new Set(["SL"]);
const WELTKINDERTAG = /* @__PURE__ */ new Set(["TH"]);
const REFORMATIONSTAG = /* @__PURE__ */ new Set([
	"BB",
	"HB",
	"HH",
	"MV",
	"NI",
	"SN",
	"ST",
	"SH",
	"TH"
]);
const ALLERHEILIGEN = /* @__PURE__ */ new Set([
	"BW",
	"BY",
	"NW",
	"RP",
	"SL"
]);
/**
* Gesetzlicher Feiertag im jeweiligen Bundesland (Standard: NW fuer Alt-Aufrufer).
* Hinweis: gemeindeabhaengige Sonderfeiertage (z. B. Mariae Himmelfahrt in Teilen Bayerns)
* erfordern eine gesonderte Ortspruefung.
*/
function istFeiertag(date, bundesland = "NW") {
	const { m, d } = date;
	if (m === 1 && d === 1) return true;
	if (m === 5 && d === 1) return true;
	if (m === 10 && d === 3) return true;
	if (m === 12 && (d === 25 || d === 26)) return true;
	if (m === 1 && d === 6 && HEILIGE_DREI_KOENIGE.has(bundesland)) return true;
	if (m === 3 && d === 8 && FRAUENTAG.has(bundesland)) return true;
	if (m === 8 && d === 15 && MARIAE_HIMMELFAHRT.has(bundesland)) return true;
	if (m === 9 && d === 20 && WELTKINDERTAG.has(bundesland)) return true;
	if (m === 10 && d === 31 && REFORMATIONSTAG.has(bundesland)) return true;
	if (m === 11 && d === 1 && ALLERHEILIGEN.has(bundesland)) return true;
	const tag = dateKey(date);
	if (bundesland === "SN" && dateKey(bussUndBettag(date.y)) === tag) return true;
	const ostern = ostersonntag(date.y);
	return (FRONLEICHNAM.has(bundesland) ? [
		-2,
		1,
		39,
		50,
		60
	] : [
		-2,
		1,
		39,
		50
	]).some((offset) => dateKey(addDays(ostern, offset)) === tag);
}
function istWerktag(date, bundesland = "NW") {
	const weekday = new Date(Date.UTC(date.y, date.m - 1, date.d)).getUTCDay();
	if (weekday === 0 || weekday === 6) return false;
	return !istFeiertag(date, bundesland);
}
/** Werktage haengen an Kalender und Bundesland - Cacheschluessel enthaelt das Bundesland. */
const werktagCache = /* @__PURE__ */ new Map();
/** n-ter Werktag eines Monats (Mod_Verzug.VzWerktag), getrennt nach Bundesland. */
function werktag(y, m, n, bundesland = "NW") {
	const schluessel = `${bundesland}|${y}|${m}|${n}`;
	let tag = werktagCache.get(schluessel);
	if (!tag) {
		tag = werktagRechnen(y, m, n, bundesland);
		werktagCache.set(schluessel, tag);
	}
	return { ...tag };
}
function werktagRechnen(y, m, n, bundesland = "NW") {
	let gezaehlt = 0;
	let date = {
		y,
		m,
		d: 1
	};
	for (let i = 0; i < 31; i++) {
		if (date.m !== m) break;
		if (istWerktag(date, bundesland)) {
			gezaehlt += 1;
			if (gezaehlt >= n) return date;
		}
		date = addDays(date, 1);
	}
	return {
		y,
		m,
		d: daysInMonth(y, m)
	};
}
function faelligAm(y, m, bundesland = "NW") {
	return werktag(y, m, FAELLIG_WERKTAG, bundesland);
}
function buildZahltagIndex(doc) {
	const index = /* @__PURE__ */ new Map();
	for (const row of doc.sheets.HIST_ZAH_META?.rows ?? []) {
		const record = row;
		const key = toText(record.Key).toUpperCase();
		const tag = parseCellDate(record.Ueberweisungstag);
		if (!key || !tag) continue;
		const vorhanden = index.get(key);
		if (!vorhanden || dateKey(tag) > dateKey(vorhanden)) index.set(key, tag);
	}
	return index;
}
/** Zellwert aus HIST_ZAH/HIST_TG: "JA" heisst "voll bezahlt". */
function istWert(cell, soll) {
	if (cell === void 0 || cell === null) return 0;
	const text = toText(cell);
	if (text === "") return 0;
	if (text.toUpperCase() === "JA") return soll;
	return toNumber(cell);
}
function buildVerzugKontext(doc) {
	const histZah = /* @__PURE__ */ new Map();
	for (const row of doc.sheets.HIST_ZAH.rows) histZah.set(`${toText(row["MV-ID"]).toUpperCase()}|${toNumber(row.Jahr)}`, row);
	const histTg = /* @__PURE__ */ new Map();
	for (const row of doc.sheets.HIST_TG.rows) histTg.set(`${toText(row["TG-Nr"]).toUpperCase()}|${toNumber(row.Jahr)}`, row);
	const bundeslandJeHaus = /* @__PURE__ */ new Map();
	const bundeslandJeObjekt = /* @__PURE__ */ new Map();
	const haeuserRows = doc.sheets.HAEUSER?.rows ?? [];
	for (const row of haeuserRows) {
		const haus = objektSchluessel(row.Haus ?? row.Name ?? row.col1);
		const bl = bundeslandNormalisieren(row.Bundesland ?? row.bundesland);
		if (haus && bl) bundeslandJeHaus.set(haus, bl);
	}
	for (const row of doc.sheets.OBJEKTE?.rows ?? []) {
		const bl = bundeslandNormalisieren(row.Bundesland ?? row.bundesland);
		if (!bl) continue;
		const obj = objektSchluessel(row.col1);
		const haus = objektSchluessel(row.Haus);
		if (obj) bundeslandJeObjekt.set(obj, bl);
		if (haus && !bundeslandJeHaus.has(haus)) bundeslandJeHaus.set(haus, bl);
	}
	return {
		minderung: buildMinderungIndex(doc),
		nkVoraus: buildNkVorausIndex(doc),
		zahltage: buildZahltagIndex(doc),
		histZah,
		histTg,
		nkUebernommen: buildNkUebernommenIndex(doc),
		bundeslandJeObjekt,
		bundeslandJeHaus
	};
}
const KALENDER_WARNUNG = "Bundesland am Objekt nicht hinterlegt – Fälligkeit vorläufig nach NRW-Kalender berechnet. Vor Mahnung oder Druck Bundesland prüfen.";
function bundeslandFuerMv(mv, kontext) {
	const objKey = objektSchluessel(mv.obj);
	if (objKey && kontext.bundeslandJeObjekt.has(objKey)) return kontext.bundeslandJeObjekt.get(objKey);
	const hausKey = objektSchluessel(mv.haus);
	if (hausKey && kontext.bundeslandJeHaus.has(hausKey)) return kontext.bundeslandJeHaus.get(hausKey);
	return bundeslandNormalisieren(mv.Bundesland ?? mv.bundesland);
}
function verzugStandFuerMv(mv, kontext, today = todayDate(), archiviert = false) {
	const start = tenancyStart(mv);
	const spots = tgSpots(mv);
	const fruehester = spots.reduce((acc, spot) => spot.start && (!acc || dateKey(spot.start) < dateKey(acc)) ? spot.start : acc, start);
	const mvId = toText(mv.id);
	const monate = [];
	let sollMiete = 0;
	let istMiete = 0;
	let sollTg = 0;
	let istTg = 0;
	let monateOffen = 0;
	let aeltesteFaelligkeit = null;
	let aeltesterMonat = "";
	let monatsMiete = 0;
	let hatTeilzahlung = false;
	let kette = 0;
	let ketteBetrag = 0;
	let ketteMax = 0;
	let ketteMaxBetrag = 0;
	const verspaetungen = [];
	const bundesland = bundeslandFuerMv(mv, kontext);
	const kalenderBl = bundesland ?? "NW";
	const kalenderGesichert = bundesland !== null;
	const kalenderHinweis = kalenderGesichert ? "" : KALENDER_WARNUNG;
	if (!fruehester) return leererStand(mv, mvId, archiviert, bundesland, kalenderGesichert, kalenderHinweis);
	const sollMieteMonat = sollMieteRechner(mv, kontext.minderung, kontext.nkVoraus);
	for (let y = fruehester.y; y <= today.y + 1; y++) {
		const zahlZeile = kontext.histZah.get(`${mvId.toUpperCase()}|${y}`);
		for (let m = 1; m <= 12; m++) {
			const monatSollMiete = sollMieteMonat(y, m) - nkUebernommen(kontext.nkUebernommen, mvId, y, m);
			let monatSollTg = 0;
			let monatIstTg = 0;
			for (const spot of spots) {
				const spotSoll = sollTgSpotImMonat(spot, y, m, kontext.nkVoraus);
				if (spotSoll <= 0) continue;
				monatSollTg += spotSoll;
				const tgZeile = kontext.histTg.get(`${spot.nr.toUpperCase()}|${y}`);
				monatIstTg += istWert(tgZeile?.[MONTH_KEYS[m - 1]], spotSoll);
			}
			const monatIstMiete = istWert(zahlZeile?.[MONTH_KEYS[m - 1]], monatSollMiete);
			const monatSoll = monatSollMiete + monatSollTg;
			const monatIst = monatIstMiete + monatIstTg;
			if (monatSoll <= .001 && monatIst <= .001) continue;
			const faellig = faelligAm(y, m, kalenderBl);
			const zahltag = kontext.zahltage.get(`${mvId.toUpperCase()}|${y}|${m}`);
			const verzTage = zahltag ? daysBetween(werktag(y, m, TOLERANZ_WERKTAG, kalenderBl), zahltag) : 0;
			if (dateKey(faellig) > dateKey(today)) {
				if (monatIstMiete - monatSollMiete > CENT$2) istMiete += monatIstMiete - monatSollMiete;
				if (monatIstTg - monatSollTg > CENT$2) istTg += monatIstTg - monatSollTg;
				continue;
			}
			sollMiete += monatSollMiete;
			sollTg += monatSollTg;
			istMiete += monatIstMiete;
			istTg += monatIstTg;
			if (monatSoll > .001) monatsMiete = monatSoll;
			if (zahltag && monatSoll > .001) verspaetungen.push(verzTage);
			const rest = monatSoll - monatIst;
			if (rest > CENT$2) {
				monateOffen += 1;
				if (!aeltesteFaelligkeit) {
					aeltesteFaelligkeit = faellig;
					aeltesterMonat = `${MONTH_LABELS[m - 1]} ${y}`;
				}
				if (monatIst > CENT$2) hatTeilzahlung = true;
				kette += 1;
				ketteBetrag += rest;
				if (kette > ketteMax) ketteMax = kette;
				if (ketteBetrag > ketteMaxBetrag) ketteMaxBetrag = ketteBetrag;
				monate.push({
					y,
					m,
					soll: monatSoll,
					ist: monatIst,
					faellig,
					gezahlt: zahltag ?? null,
					tage: daysBetween(faellig, today),
					vermerk: monatIst > CENT$2 ? "Teilzahlung" : "nicht gezahlt",
					art: monatIst > CENT$2 ? "teilzahlung" : "offen"
				});
			} else {
				kette = 0;
				ketteBetrag = 0;
				if (monatIst > monatSoll + CENT$2) monate.push({
					y,
					m,
					soll: monatSoll,
					ist: monatIst,
					faellig,
					gezahlt: zahltag ?? null,
					tage: 0,
					vermerk: "zu viel gezahlt",
					art: "guthaben"
				});
				else if (verzTage > 0) monate.push({
					y,
					m,
					soll: monatSoll,
					ist: monatIst,
					faellig,
					gezahlt: zahltag ?? null,
					tage: verzTage,
					vermerk: `${verzTage} Tage zu spät`,
					art: "spaet"
				});
			}
		}
	}
	const beobachtet = verspaetungen.slice(-12);
	const spaeteMonate = beobachtet.filter((tage) => tage > 0);
	const offenMiete = sollMiete - istMiete;
	const offenTg = sollTg - istTg;
	const offen = offenMiete + offenTg;
	const tage = aeltesteFaelligkeit ? daysBetween(aeltesteFaelligkeit, today) : 0;
	let kuendigungsgrund = "";
	if (monatsMiete > CENT$2 && tage >= 30) {
		if (ketteMax >= 2 && ketteMaxBetrag > monatsMiete + CENT$2) kuendigungsgrund = "zwei aufeinanderfolgende Termine, zusammen mehr als eine Monatsmiete";
		else if (monateOffen >= 3 && offen >= 2 * monatsMiete - CENT$2) kuendigungsgrund = "mehr als zwei Termine, Rückstand von zwei Monatsmieten";
	}
	return {
		mvId,
		mv,
		archiviert,
		offen,
		offenMiete,
		offenTg,
		monateOffen,
		aeltesteFaelligkeit,
		aeltesterMonat,
		tage,
		monatsMiete,
		hatTeilzahlung,
		kuendigungsgrund,
		spaetAnz: spaeteMonate.length,
		spaetGeprueft: beobachtet.length,
		spaetMax: spaeteMonate.reduce((max, t) => Math.max(max, t), 0),
		spaetSchnitt: spaeteMonate.length ? spaeteMonate.reduce((s, t) => s + t, 0) / spaeteMonate.length : 0,
		sektion: sektionFuer(kuendigungsgrund, offen, tage, beobachtet.length, spaeteMonate.length),
		monate,
		bundesland,
		kalenderGesichert,
		kalenderHinweis
	};
}
/** Jede Zeile steht in genau einer Sektion (Mod_Verzug.bas). */
function sektionFuer(kuendigungsgrund, offen, tage, spaetGeprueft, spaetAnz) {
	if (kuendigungsgrund) return "kuendigung";
	if (offen > CENT$2) return tage > KRIT_TAGE ? "kritisch" : "verzug";
	if (spaetGeprueft > 0 && spaetAnz >= SPAET_MINDEST) return "spaetzahler";
	if (offen < -.01) return "guthaben";
	return "ausgeglichen";
}
function leererStand(mv, mvId, archiviert, bundesland = null, kalenderGesichert = false, kalenderHinweis = KALENDER_WARNUNG) {
	return {
		mvId,
		mv,
		archiviert,
		offen: 0,
		offenMiete: 0,
		offenTg: 0,
		monateOffen: 0,
		aeltesteFaelligkeit: null,
		aeltesterMonat: "",
		tage: 0,
		monatsMiete: 0,
		hatTeilzahlung: false,
		kuendigungsgrund: "",
		spaetAnz: 0,
		spaetGeprueft: 0,
		spaetMax: 0,
		spaetSchnitt: 0,
		sektion: "ausgeglichen",
		monate: [],
		bundesland,
		kalenderGesichert,
		kalenderHinweis
	};
}
/**
* Alle laufenden Mietverhaeltnisse plus die auffaelligen aus dem Archiv -
* teuerster Teil des Mahnwesens, deshalb einmal je Dokument rechnen.
*
* Beendete Vertraege ohne Rueckstand bleiben draussen: sie wuerden die Liste
* mit Jahr fuer Jahr mehr Karteileichen fuellen.
*/
function verzugAlleAuswerten(doc, today = todayDate()) {
	const kontext = buildVerzugKontext(doc);
	const aktiv = doc.sheets.DATEN.rows.filter((mv) => toText(mv.id) !== "").map((mv) => verzugStandFuerMv(mv, kontext, today, false));
	const archiv = doc.sheets.ARCHIV.rows.filter((mv) => toText(mv.id) !== "").map((mv) => verzugStandFuerMv(mv, kontext, today, true)).filter((stand) => auffaellig(stand));
	return [...aktiv, ...archiv];
}
function auffaellig(stand) {
	return stand.offen > CENT$2 || stand.offen < -.01 || stand.spaetAnz >= SPAET_MINDEST;
}

// ../Portal-ki/lib/calc/zuordnung.ts
/**
* Zuordnungsvorschlag fuer eine Auszugszeile - Nachbau von Mod_Import:
* MvFinden (5 Stufen), MvFindenArchiv, Zielmonat, die Einordnung als Miete,
* Kaution, Kosten ... und die Verteilung aus BuchungAnwenden.
*
* NUR Anzeige. Excel entscheidet beim Ausfuehren neu (Roadmap §4) - ein
* falscher Vorschlag hier kostet nichts. Verbindlich wird nur, was der Nutzer
* ausdruecklich festlegt (AuszugZuweisung).
*
* Die Excel-Regeln werden bewusst mitsamt ihren Eigenheiten uebernommen
* (z. B. "MAI" in "EMAIL" als Monat, "TG" in "ENTGELT" als Stellplatzwort):
* die Vorschau soll zeigen, was Excel tun WIRD, nicht was es tun sollte.
*/
/** Ab diesem Tag gilt eine Zahlung ohne Monatsangabe dem Folgemonat (IMP_VORLAUF_TAG). */
const IMP_VORLAUF_TAG = 25;
/** Stellplatzpreis je Monat, mit dem BuchungAnwenden rechnet (TG_PREIS). */
const TG_PREIS = 60;
const NACHNAME_FELDER = [
	"nach",
	"nach2",
	"nach3",
	"nach4"
];
const NAMEN_FELDER = [
	"vorn",
	"nach",
	"vorn2",
	"nach2",
	"vorn3",
	"nach3",
	"vorn4",
	"nach4"
];
/** Nachname wie in MvNachnamen: normalisiert, bei "A + B" nur der erste Teil. */
function nachnameNorm(wert) {
	let n = textNormal(toText(wert));
	if (n.includes("+")) n = n.split("+")[0].trim();
	return n.trim();
}
/** TgSchluessel: "TG 002" -> "TG002"; leer, wenn keine Platznummer darin steht. */
function tgSchluessel$1(wert) {
	const m = /TG\s?0*\d{1,3}/i.exec(textNormal(toText(wert)));
	return m ? nurAlnum(m[0].toUpperCase()) : "";
}
/** ObjSchluessel: "A (22) EG.001" -> "EG001" (Klammerinhalt faellt weg). */
function objSchluessel$1(wert) {
	return nurAlnum(textNormal(toText(wert)).replace(/\(.*?\)/g, " "));
}
function eintrag(mv) {
	const id = toText(mv.id);
	return {
		mv,
		id,
		idSchluessel: nurAlnum(textNormal(id)),
		tg1: tgSchluessel$1(mv.tgnr),
		tg2: tgSchluessel$1(mv.tgnr2),
		objSchluessel: objSchluessel$1(mv.obj),
		nachnamen: NACHNAME_FELDER.map((f) => nachnameNorm(mv[f])),
		beginn: parseCellDate(mv.beginn),
		ende: parseCellDate(mv.ende)
	};
}
function baueZuordnungsKontext(doc) {
	const daten = doc.sheets.DATEN.rows.filter((mv) => toText(mv.id) !== "").map(eintrag);
	const archiv = doc.sheets.ARCHIV.rows.filter((mv) => toText(mv.id) !== "").map(eintrag);
	const ibanMvs = /* @__PURE__ */ new Map();
	for (const row of doc.sheets.IBAN_ZUORDNUNG?.rows ?? []) {
		const r = row;
		const iban = ibanNorm(r.IBAN);
		const mv = toText(r["MV-ID"]);
		if (!iban || !mv) continue;
		const liste = ibanMvs.get(iban) ?? [];
		if (!liste.includes(mv)) liste.push(mv);
		ibanMvs.set(iban, liste);
	}
	const namen = /* @__PURE__ */ new Set();
	for (const e of daten) for (const n of e.nachnamen) if (n.length >= 3) namen.add(n);
	const histZah = /* @__PURE__ */ new Map();
	for (const row of doc.sheets.HIST_ZAH.rows) histZah.set(`${toText(row["MV-ID"]).toUpperCase()}|${toNumber(row.Jahr)}`, row);
	const histTg = /* @__PURE__ */ new Map();
	for (const row of doc.sheets.HIST_TG.rows) histTg.set(`${toText(row["TG-Nr"]).toUpperCase()}|${toNumber(row.Jahr)}`, row);
	const mvNachId = /* @__PURE__ */ new Map();
	for (const e of archiv) mvNachId.set(e.id.toUpperCase(), {
		mv: e.mv,
		archiviert: true
	});
	for (const e of daten) mvNachId.set(e.id.toUpperCase(), {
		mv: e.mv,
		archiviert: false
	});
	return {
		daten,
		archiv,
		ibanMvs,
		mieterNamen: [...namen],
		minderung: buildMinderungIndex(doc),
		nkVoraus: buildNkVorausIndex(doc),
		histZah,
		histTg,
		mvNachId,
		regeln: importRegeln(doc)
	};
}
const istKaution = (txt) => {
	const t = textNormal(txt);
	return t.includes("KAUTION") || t.includes("SICHERHEITSLEISTUNG") || t.includes("MIETSICHERHEIT");
};
/** IstMieterName: steht einer der Mieternachnamen im Empfaengernamen? */
function istMieterName(ctx, name) {
	const t = textNormal(name);
	if (t.trim().length < 3) return false;
	return ctx.mieterNamen.some((n) => t.includes(n));
}
const MONATE_LANG = [
	"JANUAR",
	"FEBRUAR",
	"MAERZ",
	"APRIL",
	"MAI",
	"JUNI",
	"JULI",
	"AUGUST",
	"SEPTEMBER",
	"OKTOBER",
	"NOVEMBER",
	"DEZEMBER"
];
const MONATE_KURZ = [
	"JAN",
	"FEB",
	"MRZ",
	"APR",
	"MAI",
	"JUN",
	"JUL",
	"AUG",
	"SEP",
	"OKT",
	"NOV",
	"DEZ"
];
/** MonatAusText (erwartet normalisierten Text): erst ausgeschrieben, dann " JAN" usw. */
function monatAusText(t) {
	for (let i = 0; i < 12; i++) if (t.includes(MONATE_LANG[i])) return i + 1;
	for (let i = 0; i < 12; i++) if (t.includes(` ${MONATE_KURZ[i]}`)) return i + 1;
	return 0;
}
function jahrAusText$1(t) {
	const m = /20\d\d/.exec(t);
	return m ? Number(m[0]) : 0;
}
/**
* Zielmonat einer Mietzahlung: aus dem Verwendungszweck (nur dort - ein
* Vorname wie "Jan" im Zahlernamen darf kein Monat sein), sonst der Monat des
* Buchungstags, ab dem 25. der Folgemonat. Jahre weiter als ein Jahr vom
* Buchungstag weg sind EREF- oder IBAN-Ziffern und fallen weg.
*/
function zielmonat(zweck, bTag) {
	const t = textNormal(zweck);
	let monat = monatAusText(t);
	let jahr = jahrAusText$1(t);
	if (monat === 0) {
		if (bTag.d >= 25) {
			monat = bTag.m + 1;
			jahr = bTag.y;
			if (monat === 13) {
				monat = 1;
				jahr += 1;
			}
		} else {
			monat = bTag.m;
			jahr = bTag.y;
		}
	} else if (jahr === 0) jahr = bTag.y;
	if (jahr < bTag.y - 1 || jahr > bTag.y + 1) jahr = bTag.y;
	return {
		jahr,
		monat
	};
}
/** Das "tgWort" aus dem Import - bewusst so grob wie dort. */
function hatTgWort(text) {
	const t = textNormal(text);
	return [
		"TIEFGARAGE",
		"STELLPLATZ",
		"GARAGE",
		"PARKPLATZ",
		"PARKEN",
		"PKW",
		"TG"
	].some((w) => t.includes(w));
}
function vertragLaeuft(e, bTag) {
	if (!e.beginn || dateKey(bTag) < dateKey(e.beginn)) return false;
	if (e.ende) {
		const bis = new Date(Date.UTC(e.ende.y, e.ende.m - 1, e.ende.d + 60));
		const bisKey = bis.getUTCFullYear() * 1e4 + (bis.getUTCMonth() + 1) * 100 + bis.getUTCDate();
		if (dateKey(bTag) > bisKey) return false;
	}
	return true;
}
/** NachnameTrifft - liefert die Mieterposition (1 = Hauptmieter), 0 = kein Treffer. */
function nachnamePos(e, t) {
	for (let i = 0; i < e.nachnamen.length; i++) {
		const n = e.nachnamen[i];
		if (n.length >= 3 && t.includes(n)) return i + 1;
	}
	return 0;
}
const mieterZusatz = (pos) => pos > 1 ? ` (Mieter ${pos})` : "";
/** Right(ko, Len(oT)) = oT Or Right(oT, Len(ko)) = ko - samt dem Leerfall des VBA. */
const objPasst = (ko, oT) => ko.endsWith(oT) || oT.endsWith(ko);
function alleTreffer(t, muster) {
	return [...t.matchAll(new RegExp(muster.source, "gi"))].map((m) => m[0]);
}
/**
* MvFinden: die erste Trefferstufe gewinnt.
* `text` ist Verwendungszweck + " " + Zahlername, wie im Import.
*/
function mvFinden(ctx, text, bTag, zahlerIban) {
	const t = textNormal(text);
	const kein = (via) => ({
		mvId: "",
		via,
		viaTG: false
	});
	const mvTxt = /MV-[A-Z0-9]+-\d{4}/i.exec(t);
	const mvSchl = mvTxt ? nurAlnum(mvTxt[0].toUpperCase()) : "";
	if (mvSchl) {
		const e = ctx.daten.find((x) => x.idSchluessel === mvSchl);
		if (e) return {
			mvId: e.id,
			via: "MV-ID",
			viaTG: false
		};
	}
	const ibKand = ctx.ibanMvs.get(ibanNorm(zahlerIban)) ?? [];
	if (ibKand.length === 1) return {
		mvId: ibKand[0],
		via: "IBAN",
		viaTG: false
	};
	const tgs = alleTreffer(t, /TG\s?0*\d{1,3}/).map((m) => nurAlnum(m.toUpperCase()));
	if (tgs.length > 0) {
		const treffer = ctx.daten.filter((e) => tgs.some((kt) => kt !== "" && (kt === e.tg1 || kt === e.tg2)));
		if (treffer.length === 1) return {
			mvId: treffer[0].id,
			via: "TG-Nr",
			viaTG: true
		};
		if (treffer.length > 1) return kein("mehrdeutig (TG)");
	}
	let via = "";
	const objs = alleTreffer(t, /\d?\s?\.?\s?(EG|OG|WG|SG|UG)\s?\.?\s?\d{1,3}/).map((m) => nurAlnum(m.toUpperCase())).filter((o) => o.length >= 4);
	if (objs.length > 0) {
		const passt = (e) => objs.some((oT) => objPasst(e.objSchluessel, oT));
		const treffer = ctx.daten.filter(passt);
		if (treffer.length === 1) return {
			mvId: treffer[0].id,
			via: "Objekt",
			viaTG: false
		};
		if (treffer.length > 1) {
			if (ibKand.length > 0) {
				const mitIban = treffer.filter((e) => ibKand.includes(e.id));
				if (mitIban.length === 1) return {
					mvId: mitIban[0].id,
					via: "Objekt + IBAN",
					viaTG: false
				};
			}
			if (bTag) {
				const laufend = treffer.filter((e) => vertragLaeuft(e, bTag));
				if (laufend.length === 1) return {
					mvId: laufend[0].id,
					via: "Objekt + Zeitraum",
					viaTG: false
				};
			}
			via = "mehrdeutig (Objekt)";
		}
	}
	const namen = ctx.daten.map((e) => ({
		e,
		pos: nachnamePos(e, t)
	})).filter((x) => x.pos > 0);
	if (namen.length === 1) return {
		mvId: namen[0].e.id,
		via: `Name${mieterZusatz(namen[0].pos)}`,
		viaTG: false
	};
	if (namen.length > 1) {
		if (ibKand.length > 0) {
			const mitIban = namen.filter((x) => ibKand.includes(x.e.id));
			if (mitIban.length === 1) return {
				mvId: mitIban[0].e.id,
				via: `Name + IBAN${mieterZusatz(mitIban[0].pos)}`,
				viaTG: false
			};
		}
		if (bTag) {
			const laufend = namen.filter((x) => vertragLaeuft(x.e, bTag));
			if (laufend.length === 1) return {
				mvId: laufend[0].e.id,
				via: `Name + Zeitraum${mieterZusatz(laufend[0].pos)}`,
				viaTG: false
			};
		}
		return kein("mehrdeutig (Name)");
	}
	return kein(via || "nicht erkannt");
}
/** MvFindenArchiv: fuer Kautionsrueckzahlungen und Auszahlungen an Ausgezogene. */
function mvFindenArchiv(ctx, text) {
	const t = textNormal(text);
	const mvTxt = /MV-[A-Z0-9]+-\d{4}/i.exec(t);
	const mvSchl = mvTxt ? nurAlnum(mvTxt[0].toUpperCase()) : "";
	if (mvSchl) {
		const e = ctx.archiv.find((x) => x.idSchluessel === mvSchl);
		if (e) return {
			mvId: e.id,
			via: "MV-ID (Archiv)",
			viaTG: false
		};
	}
	const namen = ctx.archiv.map((e) => ({
		e,
		pos: nachnamePos(e, t)
	})).filter((x) => x.pos > 0);
	if (namen.length === 1) return {
		mvId: namen[0].e.id,
		via: `Name (Archiv)${mieterZusatz(namen[0].pos)}`,
		viaTG: false
	};
	return {
		mvId: "",
		via: namen.length > 1 ? "mehrdeutig (Archiv)" : "",
		viaTG: false
	};
}
/** NamePasst: passt der Zahlername zu irgendeinem Mieter des Mietverhaeltnisses (nur DATEN)? */
function namePasst(ctx, mvId, zahler) {
	const z = textNormal(zahler);
	if (z.length < 3) return true;
	const e = ctx.daten.find((x) => x.id.toUpperCase() === mvId.trim().toUpperCase());
	if (!e) return true;
	return NAMEN_FELDER.map((f) => textNormal(toText(e.mv[f]))).join(" ").replace(/\+/g, " ").split(" ").filter((w) => w.length >= 3).some((w) => z.includes(w));
}
const OFFEN_BIS$1 = {
	y: 9999,
	m: 12,
	d: 31
};
function aktivImMonat(beg, ende, y, m) {
	return dateKey(beg) <= y * 1e4 + m * 100 + daysInMonth(y, m) && dateKey(ende) >= y * 1e4 + m * 100 + 1;
}
/**
* MieteSollMonat wie in Excel: der ganze Monat, sobald der Vertrag darin
* laeuft - halb nur beim Einzug am 15. Die Staffel gilt zum 15. des Monats.
*/
function sollMieteExcel(mv, y, m, minderung, nkVoraus) {
	const beg = parseCellDate(mv.beginn);
	if (!beg) return 0;
	if (!aktivImMonat(beg, toText(mv.ende).toUpperCase() === "OFFEN" ? OFFEN_BIS$1 : parseCellDate(mv.ende) ?? OFFEN_BIS$1, y, m)) return 0;
	const stichtag = y * 1e4 + m * 100 + 15;
	let netto = toNumber(mv.netto);
	let best = -1;
	for (let n = 1; n <= 12; n++) {
		const d = parseCellDate(mv[`s${n}d`]);
		const betrag = mv[`s${n}e`];
		if (!d || typeof betrag !== "number") continue;
		const k = dateKey(d);
		if (k <= stichtag && k > best) {
			best = k;
			netto = betrag;
		}
	}
	let warm = Math.round((netto + nkImMonat(nkVoraus, mv.obj, toNumber(mv.nk), y, m)) * ustFaktor(nkVoraus?.ust, mv.id, y, m) * 100) / 100;
	if (beg.d === 15 && beg.y === y && beg.m === m) warm = Math.round(warm / 2 * 100) / 100;
	warm -= minderung.get(`${mv.id}|${y}|${m}`)?.miete ?? 0;
	return Math.max(0, warm);
}
/** TgPlaetzeLesen: bis zu zwei Plaetze, "(KEIN)" zaehlt nicht. */
function tgPlaetze(mv) {
	const beg = parseCellDate(mv.beginn);
	const ende = parseCellDate(mv.ende);
	const plaetze = [];
	for (const [nrF, begF, endF] of [[
		"tgnr",
		"tgbeg",
		"tgend"
	], [
		"tgnr2",
		"tgbeg2",
		"tgend2"
	]]) {
		const nr = toText(mv[nrF]);
		if (!nr || nr.toUpperCase() === "(KEIN)") continue;
		plaetze.push({
			nr,
			beginn: parseCellDate(mv[begF]) ?? beg ?? OFFEN_BIS$1,
			ende: parseCellDate(mv[endF]) ?? ende ?? OFFEN_BIS$1
		});
	}
	return plaetze;
}
/** WertZuBetrag2: "JA" steht fuer das volle Soll. */
function wertZuBetrag(zelle, soll) {
	const t = toText(zelle);
	if (t.toUpperCase() === "JA") return soll;
	if (t === "") return 0;
	const n = Number(t.replace(",", "."));
	return Number.isFinite(n) ? n : 0;
}
/** Soll und bereits Gebuchtes eines Monats, gerechnet wie BuchungAnwenden. */
function monatsStand(ctx, mv, y, m) {
	const id = toText(mv.id);
	const sollMiete = sollMieteExcel(mv, y, m, ctx.minderung, ctx.nkVoraus);
	const plaetze = tgPlaetze(mv).filter((p) => aktivImMonat(p.beginn, p.ende, y, m));
	const tgPreis = Math.round(60 * ustFaktor(ctx.nkVoraus?.ust, id, y, m) * 100) / 100;
	let sollTg = plaetze.reduce((s, p) => s + (p.beginn.d === 15 && p.beginn.y === y && p.beginn.m === m ? tgPreis / 2 : tgPreis), 0);
	sollTg = Math.max(0, sollTg - (ctx.minderung.get(`${id}|${y}|${m}`)?.tg ?? 0));
	const spalte = MONTH_KEYS[m - 1];
	const bezahltMiete = wertZuBetrag(ctx.histZah.get(`${id.toUpperCase()}|${y}`)?.[spalte], sollMiete);
	let bezahltTg = 0;
	let restTg = 0;
	for (const p of plaetze) {
		const bez = wertZuBetrag(ctx.histTg.get(`${p.nr.toUpperCase()}|${y}`)?.[spalte], 60);
		bezahltTg += bez;
		restTg += 60 - bez;
	}
	return {
		sollMiete,
		sollTg,
		bezahltMiete,
		bezahltTg,
		restMiete: Math.max(0, sollMiete - bezahltMiete),
		restTg: Math.max(0, restTg),
		plaetze: plaetze.length
	};
}
const MONAT_KLARTEXT = [
	"Januar",
	"Februar",
	"März",
	"April",
	"Mai",
	"Juni",
	"Juli",
	"August",
	"September",
	"Oktober",
	"November",
	"Dezember"
];
const monatKlartext = (jahr, monat) => monat >= 1 && monat <= 12 ? `${MONAT_KLARTEXT[monat - 1]} ${jahr}` : String(jahr);
/**
* BuchungAnwenden als Vorschau: Rest je Seite, TG zuerst bei TG-Nummer oder
* TG-Wort mit glattem 60er-Betrag, sonst Miete zuerst - eine Ueberzahlung
* bleibt bei der Miete.
*/
function verteilung(ctx, mvId, y, m, betrag, tgWort, viaTG) {
	const eintrag = ctx.mvNachId.get(mvId.trim().toUpperCase());
	const nicht = (grund, stand = null) => ({
		ok: false,
		grund,
		stand,
		zuMiete: 0,
		zuTg: 0
	});
	if (!eintrag) return nicht("MV nicht gefunden");
	if (!parseCellDate(eintrag.mv.beginn)) return nicht("kein Mietbeginn");
	const stand = monatsStand(ctx, eintrag.mv, y, m);
	if (stand.sollMiete <= 0 && stand.sollTg <= 0) return nicht(`kein Soll in ${monatKlartext(y, m)}`, stand);
	if (stand.restMiete <= .01 && stand.restTg <= .01) return nicht(`${monatKlartext(y, m)} bereits vollständig bezahlt`, stand);
	let tgZuerst = viaTG;
	if (!tgZuerst && tgWort && stand.restTg > 0 && betrag <= stand.restTg + .01) {
		if (Math.abs(betrag / 60 - Math.floor(betrag / 60 + .5)) < .001) tgZuerst = true;
	}
	let rest = betrag;
	let zuMiete;
	let zuTg;
	if (tgZuerst) {
		zuTg = Math.min(rest, stand.restTg);
		rest -= zuTg;
		zuMiete = rest;
	} else {
		zuMiete = Math.min(rest, stand.restMiete);
		rest -= zuMiete;
		zuTg = Math.min(rest, stand.restTg);
		rest -= zuTg;
		zuMiete += rest;
	}
	return {
		ok: true,
		grund: "",
		stand,
		zuMiete,
		zuTg
	};
}
const istIbanVia = (via) => via.toUpperCase().includes("IBAN");
const istMvNrVia = (via) => via.toUpperCase().includes("MV-ID");
/**
* Was Excel mit der Zeile tun wird - dieselbe Verzweigung wie die Schleife in
* KontoauszugImportieren. Eine `zuweisung` ersetzt die Erkennung genau so,
* wie es KontoauszugWebImport in Excel tut.
*/
function vorschlagFuer(ctx, b, zuweisung) {
	const art = zuweisung?.art ?? "";
	const zahlerText = `${b.zweck} ${b.name}`;
	const basis = {
		mvId: "",
		via: "",
		viaTG: false,
		tgWort: false,
		jahr: 0,
		monat: 0,
		kategorie: "",
		verteilung: null,
		hinweis: "",
		festgelegt: art !== ""
	};
	if (b.betrag < 0) {
		if (art === "" && istInterneUmbuchung(ctx.regeln, b.name, b.buchungstext, b.zweck) || art === "UMBUCHUNG") return {
			...basis,
			art: "UMBUCHUNG",
			status: "umbuchung",
			hinweis: "interne Umbuchung – kein Aufwand"
		};
		if (art === "" && istKaution(`${b.zweck} ${b.name}`) || art === "KAUTION") {
			let t = mvFinden(ctx, zahlerText, b.datum, b.iban);
			if (!t.mvId) t = mvFindenArchiv(ctx, zahlerText);
			const mvId = art === "KAUTION" && zuweisung?.mvId ? zuweisung.mvId : t.mvId;
			return {
				...basis,
				art: "KAUTION_RUECK",
				status: mvId ? "kaution" : "offen",
				mvId,
				via: art === "KAUTION" ? "Portal" : t.via,
				hinweis: mvId ? "Kautionsrückzahlung" : "Kautionsrückzahlung, aber kein Mietverhältnis zuzuordnen"
			};
		}
		if (art === "AUSZAHLUNG" || art === "" && istMieterName(ctx, b.name)) {
			let mvId = "";
			let via = "";
			if (art === "AUSZAHLUNG" && zuweisung?.mvId) {
				mvId = zuweisung.mvId;
				via = "Portal";
			} else {
				let t = mvFinden(ctx, zahlerText, b.datum, b.iban);
				if (!t.mvId) t = mvFindenArchiv(ctx, zahlerText);
				mvId = t.mvId;
				via = t.via;
			}
			return {
				...basis,
				art: "AUSZAHLUNG",
				status: mvId ? "auszahlung" : "offen",
				mvId,
				via,
				hinweis: "Auszahlung an Mieter – gehört zur Miete, nicht in KOSTEN"
			};
		}
		const kategorie = art === "KOSTEN" && zuweisung?.kategorie ? zuweisung.kategorie : kostenKategorie(ctx.regeln, `${b.name} ${b.zweck}`);
		return {
			...basis,
			art: "KOSTEN",
			status: "kosten",
			kategorie,
			hinweis: `Kosten · ${kategorie}`
		};
	}
	if (art === "" && istKaution(b.zweck) || art === "KAUTION") {
		const t = mvFinden(ctx, zahlerText, b.datum, b.iban);
		const mvId = art === "KAUTION" && zuweisung?.mvId ? zuweisung.mvId : t.mvId;
		const via = art === "KAUTION" ? "Portal" : t.via;
		return {
			...basis,
			art: "KAUTION",
			status: mvId ? "kaution" : "offen",
			mvId,
			via,
			hinweis: mvId ? "Kautionseingang" : "Kaution erkannt, aber kein Mietverhältnis zuzuordnen"
		};
	}
	if (art === "" && istKostenGlaeubiger(ctx.regeln, `${b.name} ${b.zweck}`) || art === "KOSTEN") {
		const kategorie = art === "KOSTEN" && zuweisung?.kategorie ? zuweisung.kategorie : kostenKategorie(ctx.regeln, `${b.name} ${b.zweck}`);
		return {
			...basis,
			art: "GUTSCHRIFT",
			status: "kosten",
			kategorie,
			hinweis: `Gutschrift · ${kategorie}`
		};
	}
	let treffer = mvFinden(ctx, zahlerText, b.datum, b.iban);
	let ziel = zielmonat(b.zweck, b.datum);
	let tgWort = hatTgWort(zahlerText);
	if ((art === "MIETE" || art === "TG") && zuweisung?.mvId) {
		treffer = {
			mvId: zuweisung.mvId,
			via: "Portal",
			viaTG: art === "TG"
		};
		if (zuweisung.jahr && zuweisung.monat) ziel = {
			jahr: zuweisung.jahr,
			monat: zuweisung.monat
		};
		if (art === "MIETE") tgWort = false;
	}
	if (!treffer.mvId) return {
		...basis,
		art: "MIETE",
		status: "offen",
		via: treffer.via,
		tgWort,
		jahr: ziel.jahr,
		monat: ziel.monat,
		hinweis: treffer.via
	};
	const v = verteilung(ctx, treffer.mvId, ziel.jahr, ziel.monat, b.betrag, tgWort, treffer.viaTG);
	let status = "offen";
	let hinweis = v.grund;
	if (v.ok) {
		status = istIbanVia(treffer.via) || istMvNrVia(treffer.via) ? "gebucht_sicher" : "gebucht";
		hinweis = status === "gebucht" ? `erkannt über ${treffer.via}, noch keine IBAN hinterlegt` : "";
		if (b.name && (treffer.via === "Objekt" || treffer.via === "TG-Nr") && !namePasst(ctx, treffer.mvId, b.name)) {
			const kand = ctx.ibanMvs.get(ibanNorm(b.iban)) ?? [];
			if (!kand.includes(treffer.mvId)) {
				status = "unsicher";
				hinweis = kand.length > 0 ? `Widerspruch: diese IBAN gehört zu ${kand.join(", ")}` : `Name „${b.name}“ passt nicht zum Mieter`;
			}
		}
	}
	return {
		...basis,
		art: "MIETE",
		status,
		mvId: treffer.mvId,
		via: treffer.via,
		viaTG: treffer.viaTG,
		tgWort,
		jahr: ziel.jahr,
		monat: ziel.monat,
		verteilung: v,
		hinweis
	};
}

// ../Portal-ki/lib/calc/weg/stammdaten.ts
/**
* WEG-Verwaltung, Stammdaten (W1): Gemeinschaften, Eigentümer mit
* Miteigentumsanteilen und der Wirtschaftsplan.
*
* Die Betriebskostenabrechnung des Portals ist Vermieter → Mieter. Die
* WEG-Jahresabrechnung ist Verwalter → Eigentümergemeinschaft (§ 28 WEG) und
* verteilt nach Miteigentumsanteilen (MEA). Dafür braucht es drei Blätter, die
* nur das Portal führt:
*
*   WEG:             A Name | B Häuser (Komma-Liste) | C MEA gesamt | D Hausgeldkonto (IBAN) | E Notiz | F erfasst am | G Rolle | H Wohnfläche gesamt
*   WEG_EIGENTUEMER: A ObjNr | B Name | C Anschrift | D E-Mail | E IBAN | F MEA | G gültig ab | H Notiz | I erfasst am
*   WEG_PLAN:        A WEG | B Jahr | C ObjNr | D Hausgeld je Monat | E davon Rücklage | F beschlossen am | G Notiz | H erfasst am
*
* **Eigentümer sind Stufen** wie Vorauszahlung und Umsatzsteuer-Option: eine
* Zeile gilt ab ihrem Datum, bis die nächste derselben Einheit beginnt. So
* teilt ein Eigentümerwechsel mitten im Jahr die Abrechnung von selbst. Der
* MEA steht in jeder Stufe - er ändert sich fast nie, aber wenn (Teilung,
* Zusammenlegung), gilt auch er ab einem Datum.
*
* **Der Wirtschaftsplan** (§ 28 Abs. 1 WEG) legt die Vorschüsse je Einheit
* fest; gegen dieses SOLL rechnet die Abrechnungsspitze, nicht gegen das
* Gezahlte (BGH). Ist für ein Jahr keiner beschlossen, gilt der letzte fort -
* das setzt einen Fortgeltungsbeschluss voraus, die Ansicht weist darauf hin.
*
* **Die Rolle** sagt, von welcher Seite das Portal auf die Gemeinschaft schaut:
* VERWALTUNG (wir rechnen für alle Eigentümer ab - Plan, Hausgeld, Rücklage,
* Jahresabrechnung) oder MITEIGENTUM (uns gehören einzelne Einheiten, ein
* fremder Verwalter rechnet ab). Leer heißt VERWALTUNG - so entstanden die
* Gemeinschaften vor der Spalte.
*/
const WEG_BLATT = "WEG";
const WEG_KOEPFE = [
	"Name",
	"Haeuser",
	"MEA gesamt",
	"Hausgeldkonto",
	"Notiz",
	"erfasst am",
	"Rolle",
	"Wohnflaeche gesamt"
];
const W = {
	name: 1,
	haeuser: 2,
	mea: 3,
	iban: 4,
	notiz: 5,
	erf: 6,
	rolle: 7,
	flaeche: 8
};
const EIGENTUEMER_BLATT = "WEG_EIGENTUEMER";
const EIGENTUEMER_KOEPFE = [
	"ObjNr",
	"Name",
	"Anschrift",
	"E-Mail",
	"IBAN",
	"MEA",
	"gueltig ab",
	"Notiz",
	"erfasst am"
];
const E$2 = {
	obj: 1,
	name: 2,
	anschrift: 3,
	mail: 4,
	iban: 5,
	mea: 6,
	ab: 7,
	notiz: 8,
	erf: 9
};
const PLAN_BLATT = "WEG_PLAN";
const P$2 = {
	weg: 1,
	jahr: 2,
	obj: 3,
	hausgeld: 4,
	ruecklage: 5,
	beschlossen: 6,
	notiz: 7,
	erf: 8
};
const text$15 = (tab, r, i) => toText(zelle$1(tab, r, i)).trim();
function portalBlatt(doc, name) {
	const t = doc.sheets[name];
	return t && Array.isArray(t.rows) && Array.isArray(t.columns) ? t : void 0;
}
function gemeinschaften(doc) {
	const tab = portalBlatt(doc, "WEG");
	if (!tab) return [];
	return tab.rows.filter((r) => text$15(tab, r, W.name)).map((r) => ({
		zeile: r._row,
		name: text$15(tab, r, W.name),
		haeuser: text$15(tab, r, W.haeuser).split(/[;,]/).map((h) => h.trim()).filter(Boolean),
		meaGesamt: vbaZahl(zelle$1(tab, r, W.mea)) ?? 0,
		iban: text$15(tab, r, W.iban),
		notiz: text$15(tab, r, W.notiz),
		rolle: text$15(tab, r, W.rolle).toUpperCase() === "MITEIGENTUM" ? "MITEIGENTUM" : "VERWALTUNG",
		flaeche: vbaZahl(zelle$1(tab, r, W.flaeche)) ?? 0
	}));
}
/** Die Gemeinschaften, für die wir abrechnen - nur sie haben Plan, Hausgeld, Rücklage und Jahresabrechnung. */
function verwalteteGemeinschaften(doc) {
	return gemeinschaften(doc).filter((g) => g.rolle === "VERWALTUNG");
}
/** Die Einheiten einer Gemeinschaft: alle Wohnungen (mit Objektnummer) ihrer Häuser. */
function wegEinheiten(doc, weg) {
	const haeuser = new Set(weg.haeuser.map((h) => objektSchluessel(h)));
	return doc.sheets.OBJEKTE.rows.filter((o) => toText(o.col1).trim() && haeuser.has(objektSchluessel(o.Haus))).map((o) => ({
		objNr: toText(o.col1).trim(),
		haus: toText(o.Haus).trim(),
		wohnung: toText(o["Wohnungs-Nr"]).trim(),
		lage: toText(o.Lage).trim(),
		flaeche: vbaZahl(o.Wohnflaeche_m2) ?? 0
	})).sort((a, b) => a.objNr.localeCompare(b.objNr, "de", { numeric: true }));
}
function eigentuemerIndex(doc) {
	const index = /* @__PURE__ */ new Map();
	const tab = portalBlatt(doc, EIGENTUEMER_BLATT);
	if (!tab) return index;
	for (const r of tab.rows) {
		const objNr = text$15(tab, r, E$2.obj);
		const ab = vbaDatum(zelle$1(tab, r, E$2.ab));
		if (!objNr || !ab) continue;
		const k = objektSchluessel(objNr);
		const liste = index.get(k) ?? [];
		liste.push({
			zeile: r._row,
			objNr,
			name: text$15(tab, r, E$2.name),
			anschrift: text$15(tab, r, E$2.anschrift),
			mail: text$15(tab, r, E$2.mail),
			iban: text$15(tab, r, E$2.iban),
			mea: vbaZahl(zelle$1(tab, r, E$2.mea)) ?? 0,
			ab,
			notiz: text$15(tab, r, E$2.notiz)
		});
		index.set(k, liste);
	}
	for (const liste of index.values()) liste.sort((a, b) => datumsKey(a.ab) - datumsKey(b.ab));
	return index;
}
/** Wer die Einheit an diesem Tag besitzt - undefined, solange niemand erfasst ist. */
function eigentuemerAm(index, objNr, tag) {
	let treffer;
	for (const s of index.get(objektSchluessel(objNr)) ?? []) {
		if (dateKey(s.ab) > dateKey(tag)) break;
		treffer = s;
	}
	return treffer;
}
const tagDanach = (d, n = 1) => {
	const x = new Date(Date.UTC(d.y, d.m - 1, d.d + n));
	return {
		y: x.getUTCFullYear(),
		m: x.getUTCMonth() + 1,
		d: x.getUTCDate()
	};
};
/**
* Die Eigentumszeiten einer Einheit im Zeitraum, lückenlos. Ein Wechsel am
* 01.07. ergibt zwei Zeiten: jeder Eigentümer bekommt seine Einzelabrechnung
* für seinen Teil des Jahres.
*/
function eigentumszeiten(index, objNr, von, bis) {
	const stufen = index.get(objektSchluessel(objNr)) ?? [];
	const aus = [];
	let ab = von;
	let aktuell = eigentuemerAm(index, objNr, von) ?? null;
	for (const s of stufen) {
		if (dateKey(s.ab) <= dateKey(von)) continue;
		if (dateKey(s.ab) > dateKey(bis)) break;
		aus.push({
			eigentuemer: aktuell,
			von: ab,
			bis: tagDanach(s.ab, -1)
		});
		ab = s.ab;
		aktuell = s;
	}
	aus.push({
		eigentuemer: aktuell,
		von: ab,
		bis
	});
	return aus;
}
function planZeilen$1(doc, weg, jahr) {
	const tab = portalBlatt(doc, PLAN_BLATT);
	if (!tab) return [];
	return tab.rows.map((r) => ({
		zeile: r._row,
		weg: text$15(tab, r, P$2.weg),
		jahr: vbaZahl(zelle$1(tab, r, P$2.jahr)) ?? 0,
		objNr: text$15(tab, r, P$2.obj),
		hausgeld: vbaZahl(zelle$1(tab, r, P$2.hausgeld)) ?? 0,
		ruecklage: vbaZahl(zelle$1(tab, r, P$2.ruecklage)) ?? 0,
		beschlossen: vbaDatum(zelle$1(tab, r, P$2.beschlossen)),
		notiz: text$15(tab, r, P$2.notiz)
	})).filter((p) => p.weg && p.objNr && (!weg || p.weg.toUpperCase() === weg.toUpperCase()) && (jahr === void 0 || p.jahr === jahr));
}
/** Die Vorschüsse einer Einheit im Jahr: der Plan des Jahres, sonst der letzte davor. */
function planSoll(zeilen, weg, jahr, objNr) {
	const k = objektSchluessel(objNr);
	const p = zeilen.filter((p) => p.weg.toUpperCase() === weg.toUpperCase() && objektSchluessel(p.objNr) === k && p.jahr <= jahr).sort((a, b) => b.jahr - a.jahr)[0];
	if (!p) return {
		hausgeld: 0,
		ruecklage: 0,
		ausJahr: null,
		fortgeltung: false
	};
	return {
		hausgeld: p.hausgeld,
		ruecklage: p.ruecklage,
		ausJahr: p.jahr,
		fortgeltung: p.jahr < jahr
	};
}

// ../Portal-ki/lib/calc/weg/hausgeld.ts
/**
* WEG-Verwaltung W5: Hausgeldzahlungen der Eigentümer und Rückstände.
*
* Grundsatz wie bei den Mieten: **keine Zahlung ohne Beleg**. Hausgeld wird
* nie frei erfasst, sondern immer einer Zeile aus KONTOAUSZUEGE zugeordnet
* (Gutschrift auf dem Hausgeldkonto der Gemeinschaft).
*
*   WEG_HAUSGELD: A Beleg (KONTOAUSZUEGE.Schluessel) | B WEG | C ObjNr | D Monat (JJJJ-MM) | E Betrag | F erkannt über | G erfasst am
*
* Ein Beleg kann sich auf mehrere Monate verteilen (je Monat eine Zeile), nie
* über seinen Betrag hinaus. Vorschläge kommen über die IBAN des Eigentümers
* (WEG_EIGENTUEMER.IBAN) am Buchungstag; eine Zeile, die im Zahlungsprotokoll
* schon einem Mietvertrag zugeordnet ist, wird nicht vorgeschlagen.
*/
const HAUSGELD_BLATT = "WEG_HAUSGELD";
const H$1 = {
	beleg: 1,
	weg: 2,
	obj: 3,
	monat: 4,
	betrag: 5,
	erkannt: 6,
	erf: 7
};
const rund$3 = (x) => Math.round(x * 100) / 100;
function hausgeldZeilen(doc, weg) {
	const tab = portalBlatt(doc, HAUSGELD_BLATT);
	if (!tab) return [];
	const aus = [];
	for (const r of tab.rows) {
		const m = /^(\d{4})-(\d{2})$/.exec(toText(zelle$1(tab, r, H$1.monat)).trim());
		const w = toText(zelle$1(tab, r, H$1.weg)).trim();
		if (!m || !w || weg && w.toUpperCase() !== weg.toUpperCase()) continue;
		aus.push({
			zeile: r._row,
			beleg: toText(zelle$1(tab, r, H$1.beleg)).trim(),
			weg: w,
			objNr: toText(zelle$1(tab, r, H$1.obj)).trim(),
			jahr: +m[1],
			monat: +m[2],
			betrag: vbaZahl(zelle$1(tab, r, H$1.betrag)) ?? 0,
			erkannt: toText(zelle$1(tab, r, H$1.erkannt)).trim()
		});
	}
	return aus;
}
/**
* Soll und Ist je Einheit und Monat. Fällig ist das Hausgeld zum Monatsersten
* (üblich laut Wirtschaftsplan); der Rückstand zählt nur fällige Monate.
*/
function hausgeldStand(doc, weg, jahr, heute = todayDate()) {
	const plan = planZeilen$1(doc, weg.name);
	const zeilen = hausgeldZeilen(doc, weg.name).filter((h) => h.jahr === jahr);
	const index = eigentuemerIndex(doc);
	return wegEinheiten(doc, weg).map((e) => {
		const s = planSoll(plan, weg.name, jahr, e.objNr);
		const k = objektSchluessel(e.objNr);
		let rueck = 0;
		const monate = [];
		for (let m = 1; m <= 12; m++) {
			const ist = rund$3(zeilen.filter((h) => objektSchluessel(h.objNr) === k && h.monat === m).reduce((x, h) => x + h.betrag, 0));
			monate.push({
				monat: m,
				soll: s.hausgeld,
				ist
			});
			if (dateKey({
				y: jahr,
				m,
				d: 1
			}) <= dateKey(heute)) rueck += s.hausgeld - ist;
		}
		return {
			objNr: e.objNr,
			eigentuemer: eigentuemerAm(index, e.objNr, heute)?.name ?? "",
			monate,
			soll: rund$3(monate.reduce((x, m) => x + m.soll, 0)),
			ist: rund$3(monate.reduce((x, m) => x + m.ist, 0)),
			rueckstand: rund$3(rueck)
		};
	});
}

// ../Portal-ki/lib/calc/importProtokoll.ts
/**
* Das IMPORT-Protokoll im Portal: Zeilen lesen, Status deuten, und welche
* Nachbearbeitung zu welcher Zeile passt - dieselbe Menue-Logik wie
* Mod_Import.ImportMenueKlick.
*
* Ausgefuehrt wird jede Aktion von Excel (Vorgaenge ZAHLUNG_* usw.). Hier wird
* nur vorgeschlagen und vorab geprueft, was Excel sonst ablehnen wuerde.
*/
/** AuszugSchluessel: Tag, Betrag, Zweck auf 40 Zeichen - so sucht Excel die Zahler-IBAN. */
function auszugSchluessel(datum, betrag, zweck) {
	return `${ymd(datum)}|${betragSchluessel(Math.round(betrag * 100) / 100)}|${textNormal(zweck).slice(0, 40)}`;
}
/** KONTOAUSZUEGE -> Zahler-IBAN; der frueheste Treffer gewinnt (AuszugIndex). */
function zahlerIbanIndex(doc) {
	const index = /* @__PURE__ */ new Map();
	for (const row of doc.sheets.KONTOAUSZUEGE?.rows ?? []) {
		const r = row;
		const datum = parseCellDate(r.Buchungstag);
		if (!datum) continue;
		const k = auszugSchluessel(datum, toNumber(r.Betrag), toText(r.Verwendungszweck));
		if (!index.has(k)) index.set(k, ibanNorm(r["IBAN Zahlungsbeteiligter"]));
	}
	return index;
}
/**
* Belege, die unter Zahlungen -> Hausgeld einer Einheit zugeordnet sind (W5),
* als Auszugschluessel mit Konto - so, wie eine Protokollzeile sie findet.
* Excel kennt sie nicht und fuehrt sie weiter als "offen"; im Portal sind sie
* kein Mieteingang mehr.
*/
function hausgeldBelege(doc) {
	const belege = new Set(hausgeldZeilen(doc).map((h) => h.beleg.toUpperCase()));
	const aus = /* @__PURE__ */ new Set();
	if (belege.size === 0) return aus;
	for (const row of doc.sheets.KONTOAUSZUEGE?.rows ?? []) {
		const r = row;
		if (!belege.has(toText(r.Schluessel).trim().toUpperCase())) continue;
		const datum = parseCellDate(r.Buchungstag);
		if (datum) aus.add(`${auszugSchluessel(datum, toNumber(r.Betrag), toText(r.Verwendungszweck))}|${ibanNorm(r["IBAN Auftragskonto"])}`);
	}
	return aus;
}
/** Welche Art von Zeile das ist - die Unterscheidung aus ImportMenueKlick. */
function statusGruppe(status, art) {
	const st = status.toLowerCase();
	const a = art.toLowerCase();
	if (a.includes("umbuchung") || st.includes("umbuchung")) return "umbuchung";
	if (a.includes("nebenkosten")) return "nk";
	if (a.includes("gutschrift") || st.includes("kosten") || st.includes("gutschrift")) return "kosten";
	if (st.includes("offen")) return "offen";
	if (a.includes("auszahlung") && !st.includes("gebucht")) return "auszahlung";
	if (st.includes("unsicher")) return "unsicher";
	if (st.includes("geprüft") || st.includes("geprueft")) return "geprueft";
	if (a.includes("kaution") && !a.includes("+")) return "kaution";
	if (st.includes("gebucht") || st.includes("kaution")) return "gebucht";
	return "sonstig";
}
function artText$1(wert) {
	if (typeof wert === "number" || /^\d{4}-\d{2}-\d{2}/.test(toText(wert))) {
		const d = parseCellDate(wert);
		if (d) return monatKlartext(d.y, d.m);
	}
	return toText(wert);
}
/**
* Die Summenzeile am Ende des Blattes IMPORT ist keine Zahlung: Excel schreibt dort nur „Buchungstag“ (die Anzahl
* der Zeilen, als Datum gelesen etwa 29.11.1907) und „Betrag“ (die Summe aller Beträge), alles andere ist leer.
* Echte Zeilen haben immer Konto, Zahlungsbeteiligten, Verwendungszweck oder Status. Gegenstück für KOSTEN:
* `istKostenbuchung` in lib/calc/umsatz.ts.
*/
function istSummenzeile(z) {
	return !z.konto && !z.name && !z.zweck && !z.mvId && !z.status;
}
function protokollZeilen(doc) {
	const imp = doc.sheets.IMPORT;
	if (!imp) return [];
	const ibans = zahlerIbanIndex(doc);
	const hausgeld = hausgeldBelege(doc);
	const zeilen = [];
	for (const row of imp.rows) {
		const r = row;
		const datum = parseCellDate(spaltenWert(imp, r, 1));
		if (!datum) continue;
		const betrag = toNumber(spaltenWert(imp, r, 3));
		const zweck = toText(spaltenWert(imp, r, 5));
		const mv = toText(spaltenWert(imp, r, 6));
		const art = artText$1(spaltenWert(imp, r, 7));
		const status = toText(spaltenWert(imp, r, 10));
		const konto = toText(spaltenWert(imp, r, 2));
		const name = toText(spaltenWert(imp, r, 4)).split("\n")[0].trim();
		if (istSummenzeile({
			konto,
			name,
			zweck,
			mvId: mv === "-" ? "" : mv,
			status
		})) continue;
		const gruppe = statusGruppe(status, art);
		zeilen.push({
			_row: row._row,
			datum,
			konto,
			betrag,
			name,
			zweck,
			mvId: mv === "-" ? "" : mv,
			art,
			via: toText(spaltenWert(imp, r, 8)),
			details: toText(spaltenWert(imp, r, 9)),
			status,
			gruppe: gruppe === "offen" && hausgeld.has(`${auszugSchluessel(datum, betrag, zweck)}|${ibanNorm(konto)}`) ? "hausgeld" : gruppe,
			zahlerIban: ibans.get(auszugSchluessel(datum, betrag, zweck)) ?? ""
		});
	}
	return zeilen;
}
/** Monat aus Spalte 7 („Mai 2026") oder, wenn keiner dasteht, wie der Import ihn bestimmt. */
function zahlungsMonat(z) {
	const m = monatAusText(textNormal(z.art));
	const j = /\b(20\d\d)\b/.exec(z.art);
	if (m && j) return {
		jahr: Number(j[1]),
		monat: m
	};
	return z.datum ? zielmonat(z.zweck, z.datum) : {
		jahr: 0,
		monat: 0
	};
}
/** Vorschlag für das Mietverhältnis: Spalte 6, sonst die Erkennung wie beim Import; "" = keiner. */
function zahlungsMvVorschlag(ctx, z) {
	if (z.mvId) return z.mvId;
	const t = mvFinden(ctx, `${z.zweck} ${z.name}`, z.datum, z.zahlerIban);
	if (t.mvId) return t.mvId;
	return z.betrag < 0 ? mvFindenArchiv(ctx, `${z.zweck} ${z.name}`).mvId : "";
}
function zeilenRef(z) {
	return {
		buchungstag: z.datum ? ymd(z.datum) : "",
		betrag: z.betrag,
		zweck: z.zweck,
		konto: z.konto,
		mvId: z.mvId,
		status: z.status,
		art: z.art,
		exportZeile: z._row
	};
}
/** Vergleichsschluessel einer Zeile - dieselben Merkmale, ueber die Excel sie findet. */
function refSchluessel(ref) {
	return `${ref.buchungstag}|${betragSchluessel(ref.betrag)}|${textNormal(ref.zweck)}|${ibanNorm(ref.konto)}`;
}
const ZAHLUNGS_TYPEN = [
	"ZAHLUNG_ZUWEISEN",
	"ZAHLUNG_AUFTEILEN",
	"ZAHLUNG_UMBUCHEN",
	"ZAHLUNG_STORNIEREN",
	"ZAHLUNG_PRUEFEN",
	"SAMMEL_UMHAENGEN",
	"IBAN_VERKNUEPFEN",
	"IBAN_LOESEN",
	"KOSTEN_KATEGORIE",
	"ALS_KOSTEN",
	"AUS_KOSTEN",
	"NK_AUSGLEICH",
	"NK_LOESEN",
	"AUSZAHLUNG_ZUWEISEN"
];
const istZahlungsVorgang = (a) => ZAHLUNGS_TYPEN.includes(a.typ);
/**
* Wartende Vorgaenge je Protokollzeile. Solange einer wartet, bietet das
* Portal an der Zeile nichts weiter an: der naechste Schritt haengt davon ab,
* was Excel mit dem ersten gemacht hat.
*/
function vorgaengeJeZeile(actions) {
	const m = /* @__PURE__ */ new Map();
	for (const a of actions) {
		if (!istZahlungsVorgang(a)) continue;
		const k = refSchluessel(a.zeile);
		m.set(k, [...m.get(k) ?? [], a]);
	}
	return m;
}
/** ImportMenueKlick: welche Punkte eine Zeile in ihrem Zustand anbietet. */
function menueFuer(z) {
	if (z.gruppe === "hausgeld") return [];
	const art = z.art.toLowerCase();
	const st = z.status.toLowerCase();
	const istGut = art.includes("gutschrift");
	const istKaut = art.includes("kaution");
	const istAusz = art.includes("auszahlung");
	const istKostn = st.includes("kosten");
	const stOff = st.includes("offen") || istAusz;
	const istUmb = art.includes("umbuchung") || st.includes("umbuchung");
	const istNk = art.includes("nebenkosten");
	if (istUmb) return ["AUS_KOSTEN"];
	if (istNk) return ["NK_LOESEN"];
	if (istGut || istKostn) return [
		"KATEGORIE",
		"AUS_KOSTEN",
		"NK_AUSGLEICH"
	];
	if (stOff) {
		const m = [
			"ZUWEISEN",
			"AUFTEILEN",
			"IBAN_VERKNUEPFEN"
		];
		if (!istKaut) m.push("ALS_KOSTEN", "NK_AUSGLEICH");
		if (z.betrag < 0) m.push("AUSZAHLUNG");
		return m;
	}
	return [
		"STORNIEREN",
		"UMBUCHEN",
		"PRUEFEN_IBAN",
		"PRUEFEN",
		"SAMMEL_UMHAENGEN",
		"IBAN_LOESEN"
	];
}
/** Bezahlte und zurueckgezahlte Kaution - KautionOffenBetrag / KautionRueckzahlbar. */
function kautionsStand$1(doc, mvId) {
	const id = mvId.trim().toUpperCase();
	const mv = [...doc.sheets.DATEN.rows, ...doc.sheets.ARCHIV.rows].find((m) => toText(m.id).toUpperCase() === id);
	const zurueck = doc.sheets.KAUT_META.rows.filter((r) => toText(r["MV-ID"]).toUpperCase() === id && toText(r.Art).toUpperCase() === "RUECKZAHLUNG").reduce((s, r) => s + Math.abs(toNumber(r.Betrag)), 0);
	return {
		soll: toNumber(mv?.kaut),
		bezahlt: toNumber(mv?.kbetrag),
		zurueck
	};
}
/**
* Vorabpruefung einer Zuweisung - dieselben Abbrueche wie ImportBuchenKlick
* und ManuellBuchen, damit der Vorgang nicht erst in Excel scheitert.
*/
function pruefeZuweisung(doc, ctx, mvId, f, betrag) {
	const ok = (text, ueberzahlung = false) => ({
		fehler: "",
		ueberzahlung,
		text
	});
	const nein = (fehler) => ({
		fehler,
		ueberzahlung: false,
		text: ""
	});
	const eintrag = ctx.mvNachId.get(mvId.trim().toUpperCase());
	if (!eintrag) return nein("Bitte ein Mietverhältnis wählen.");
	if (f.verwendung === "KAUTION" || f.verwendung === "MIETE_KAUTION") {
		const k = kautionsStand$1(doc, mvId);
		if (betrag < 0) {
			if (f.verwendung === "MIETE_KAUTION") return nein("Eine Auszahlung lässt sich nicht in Miete und Kaution aufteilen.");
			const rueckzahlbar = Math.max(0, k.bezahlt - k.zurueck);
			return ok(`Kautionsrückzahlung · rückzahlbar ${betragSchluessel(rueckzahlbar)} €`);
		}
		if (eintrag.archiviert) return nein("Kaution: das Mietverhältnis ist beendet und steht im Archiv.");
		if (k.soll <= 0) return nein("Kaution: keine Kautionssumme hinterlegt.");
		if (f.verwendung === "KAUTION") return ok(`Kaution · offen ${betragSchluessel(Math.max(0, k.soll - k.bezahlt))} €`);
		if (!(f.kautionAnteil > 0)) return nein("Bitte den Kautionsanteil angeben.");
		if (f.kautionAnteil >= betrag - .005) return nein("Der Kautionsanteil ist nicht kleiner als die Zahlung – dann „Kaution“ wählen.");
	}
	if (!(f.monat >= 1 && f.monat <= 12 && f.jahr > 1900)) return nein("Bitte den Monat angeben.");
	const mietBetrag = f.verwendung === "MIETE_KAUTION" ? Math.round((betrag - f.kautionAnteil) * 100) / 100 : betrag;
	const s = monatsStand(ctx, eintrag.mv, f.jahr, f.monat);
	const monatText = monatKlartext(f.jahr, f.monat);
	const standText = `Soll ${betragSchluessel(s.sollMiete + s.sollTg)} €, schon gebucht ${betragSchluessel(s.bezahltMiete + s.bezahltTg)} €`;
	let modus = f.verwendung === "TG" ? 2 : f.verwendung === "MIETE" ? 1 : 3;
	if (modus === 3 && mietBetrag < 0) modus = 1;
	if (modus === 3) {
		if (s.sollMiete <= 0 && s.sollTg <= 0) return nein(`kein Soll in ${monatText}`);
		if (s.restMiete > .01 || s.restTg > .01) return ok(`${monatText}: ${standText}`);
		modus = 1;
	}
	if (modus === 1) {
		if (s.sollMiete <= 0) return nein(`kein Mietsoll in ${monatText}`);
		if (mietBetrag < 0 && s.bezahltMiete <= .001) return nein(`in ${monatText} ist nichts gebucht, es kann nichts zurückgegeben werden`);
		const frei = Math.max(0, s.sollMiete - s.bezahltMiete);
		return ok(`${monatText}: ${standText}`, mietBetrag > frei + .01);
	}
	if (s.plaetze === 0) return nein(`kein aktiver Stellplatz in ${monatText}`);
	const sollT = s.plaetze * 60;
	return ok(`${monatText}: ${standText}`, mietBetrag > Math.max(0, sollT - s.bezahltTg) + .01);
}
/**
* MonatOffen / MonatGuthaben je Monat vom Vertragsbeginn bis zum Zahlungsmonat
* (oder heute, was spaeter ist) - die Auswahl im Dialog "Auf Monate aufteilen".
*/
function monateFuerAufteilung(ctx, mv, zahlungstag, auszahlung, heute = todayDate()) {
	const beg = parseCellDate(mv.beginn);
	if (!beg) return [];
	const bis = zahlungstag.y * 100 + zahlungstag.m > heute.y * 100 + heute.m ? zahlungstag : heute;
	const monate = [];
	let y = beg.y;
	let m = beg.m;
	while ((y < bis.y || y === bis.y && m <= bis.m) && monate.length < 240) {
		const s = monatsStand(ctx, mv, y, m);
		const tgGuthaben = Math.max(0, s.bezahltTg - s.sollTg);
		const wert = auszahlung ? Math.max(0, s.bezahltMiete - s.sollMiete) + tgGuthaben : (s.restMiete >= .005 ? s.restMiete : 0) + s.restTg;
		if (wert > .005) monate.push({
			jahr: y,
			monat: m,
			betrag: Math.round(wert * 100) / 100
		});
		m += 1;
		if (m === 13) {
			m = 1;
			y += 1;
		}
	}
	return monate;
}
/**
* Der Verteilplan aus ImportAufteilenKlick: gewaehlte Monate zuerst, dann die
* uebrigen offenen, ein Rest geht in den Ueberschussmonat.
*/
function aufteilPlan(betrag, monate, gewaehlt, ueberschuss) {
	let rest = Math.round(Math.abs(betrag) * 100) / 100;
	const plan = [];
	const genutzt = /* @__PURE__ */ new Set();
	const nimm = (i) => {
		if (genutzt.has(i) || rest <= .005) return;
		genutzt.add(i);
		const teil = Math.min(monate[i].betrag, rest);
		plan.push({
			jahr: monate[i].jahr,
			monat: monate[i].monat,
			betrag: Math.round(teil * 100) / 100
		});
		rest = Math.round((rest - teil) * 100) / 100;
	};
	for (const i of gewaehlt) if (i >= 0 && i < monate.length) nimm(i);
	for (let i = 0; i < monate.length; i++) nimm(i);
	if (rest > .005) {
		const vorhanden = plan.find((t) => t.jahr === ueberschuss.jahr && t.monat === ueberschuss.monat);
		if (vorhanden) vorhanden.betrag = Math.round((vorhanden.betrag + rest) * 100) / 100;
		else plan.push({
			...ueberschuss,
			betrag: rest
		});
	}
	return plan;
}
/** Stimmt die Summe der Teile mit der Zahlung ueberein? Excel lehnt sonst ab. */
function planStimmt(betrag, teile) {
	const summe = teile.reduce((s, t) => s + t.betrag, 0);
	return teile.length > 0 && teile.every((t) => t.betrag > 0 && t.monat >= 1 && t.monat <= 12) && Math.abs(summe - Math.abs(betrag)) < .01;
}

// ../Portal-ki/lib/calc/instandhaltung.ts
/**
* Prueffristen und Maengel - die Auswertung hinter dem Instandhaltungs-Tab
* (Mod_Instandhaltung.bas, Mod_Maengel.bas).
*
* Kern ist das Vorlauffenster: eine Frist ist nicht erst am Stichtag faellig,
* sondern ab "Naechste minus Vorlauf Tage" - in diesem Fenster legt Excel
* automatisch einen Auftrag in MAENGEL_DATEN an und verknuepft ihn ueber die
* PF-ID. Wird der Auftrag geschlossen, ruecken Letzte und Naechste um den
* Turnus weiter.
*/
function fristStand(plan, heute = todayDate()) {
	const naechste = parseCellDate(plan.Naechste);
	if (!naechste) return {
		zustand: "ohneTermin",
		tage: 0,
		naechste: null,
		label: "ohne Termin"
	};
	const tage = daysBetween(heute, naechste);
	if (tage < 0) return {
		zustand: "ueberfaellig",
		tage,
		naechste,
		label: `${-tage} Tage überfällig`
	};
	if (tage <= toNumber(plan["Vorlauf Tage"])) return {
		zustand: "bald",
		tage,
		naechste,
		label: `in ${tage} Tagen fällig`
	};
	return {
		zustand: "planbar",
		tage,
		naechste,
		label: `in ${tage} Tagen`
	};
}
/**
* Bei einem Vertrag zaehlt nicht die Pruefung, sondern der Kuendigungsstichtag:
* wer ihn verpasst, bleibt eine weitere Laufzeit gebunden. Gewarnt wird im
* Vorlauf vor diesem Stichtag (wie InstStichtag in Excel).
*
* Ist der Stichtag verstrichen und verlaengert sich der Vertrag automatisch,
* dann HAT er sich verlaengert - auch wenn das niemand eingetragen hat. Die
* Anzeige rechnet deshalb mit der laufenden Periode, nicht mit dem alten
* Laufzeitende. Ohne Laufzeitende ist der Vertrag unbefristet: jederzeit mit
* der Kuendigungsfrist kuendbar, es gibt keinen Stichtag.
*/
function vertragStand(plan, heute = todayDate()) {
	const km = Math.trunc(toNumber(plan["Kuendigungsfrist Monate"]));
	const verl = Math.trunc(toNumber(plan["Turnus Monate"]));
	const eingetragen = parseCellDate(plan.Naechste);
	if (!eingetragen) return {
		laufzeitBis: null,
		kuendigenBis: null,
		danachBis: null,
		verlaengert: 0,
		kuendigungsfrist: km,
		zustand: "unbefristet",
		label: km > 0 ? `unbefristet · ${km} Mon. Kündigungsfrist` : "unbefristet"
	};
	const stichtagVon = (bis) => km > 0 ? addMonths(bis, -km) : bis;
	let laufzeitBis = eingetragen;
	let verlaengert = 0;
	while (verl > 0 && dateKey(stichtagVon(laufzeitBis)) < dateKey(heute) && verlaengert < 200) {
		laufzeitBis = addMonths(laufzeitBis, verl);
		verlaengert++;
	}
	const kuendigenBis = stichtagVon(laufzeitBis);
	const danachBis = verl > 0 ? addMonths(laufzeitBis, verl) : null;
	const basis = {
		laufzeitBis,
		kuendigenBis,
		danachBis,
		verlaengert,
		kuendigungsfrist: km
	};
	const tage = daysBetween(heute, kuendigenBis);
	if (tage < 0) return {
		...basis,
		zustand: "abgelaufen",
		label: dateKey(laufzeitBis) < dateKey(heute) ? "ausgelaufen" : "endet ohne Verlängerung"
	};
	if (tage <= toNumber(plan["Vorlauf Tage"])) return {
		...basis,
		zustand: "bald",
		label: tage === 0 ? "heute kündigen" : `noch ${tage} Tage kündbar`
	};
	return {
		...basis,
		zustand: "planbar",
		label: `kündbar noch ${tage} Tage`
	};
}
/** Ein Plan kann mehrere Haeuser abdecken ("A|B"). */
function haeuserDerFrist(plan) {
	return toText(plan.Haus).split("|").map((h) => h.trim()).filter(Boolean);
}
const istOffen = (mangel) => toText(mangel.Status).toUpperCase() === "OFFEN";

// ../Portal-ki/lib/calc/mvAnlegen.ts
/**
* Ein neues Mietverhaeltnis anlegen - die Regeln aus MV_NeuOderUpdate,
* ObjektAutoFill und GeneriereID.
*
* Angelegt wird auch hier in Excel (Vorgang MV_ANLEGEN): dort haengen
* ID-Vergabe, Blattschutz, Protokoll und die Folge-Tabs dran. Das Portal
* sammelt die Eingaben, prueft vorab, was Excel sonst mit einer Rueckfrage
* abbrechen wuerde, und zeigt die voraussichtliche ID.
*
* Anders als beim Aendern reist hier der vollstaendige Datensatz: es gibt
* noch keine Zeile, gegen die sich ein Feld abgleichen liesse.
*/
/** Unbefristet - dasselbe Ersatzdatum wie im VBA. */
const OFFEN_BIS = {
	y: 9999,
	m: 12,
	d: 31
};
/** Anzeigename einer Einheit: Haus ohne "Nr. " plus Wohnungs-Nr, wie in DATEN.obj. */
function objektAnzeige(objekt) {
	return `${toText(objekt.Haus).replace("Nr. ", "")} ${toText(objekt["Wohnungs-Nr"])}`.trim();
}
/** Normalisierung wie ObjKey im VBA: Groß/Klein, Leerzeichen und Punkte zählen nicht. */
const objSchluessel = (wert) => wert.toUpperCase().replace(/[\s.]/g, "");
/**
* Alle Einheiten mit dem Hinweis, ob sie im Zeitraum frei sind.
*
* Gerechnet wird wie ObjektFreiAb: es zaehlt die echte Ueberschneidung. Ein
* Nachmieter, der spaeter einzieht, blockiert einen frueheren Zeitraum nicht.
*/
function objekteMitBelegung(doc, beginn, ende) {
	const von = beginn;
	const bis = ende ?? OFFEN_BIS;
	return doc.sheets.OBJEKTE.rows.filter((o) => toText(o.col1)).map((objekt) => {
		const anzeige = objektAnzeige(objekt);
		let belegtVon = null;
		if (von && anzeige) {
			const schluessel = objSchluessel(anzeige);
			for (const mv of [...doc.sheets.DATEN.rows, ...doc.sheets.ARCHIV.rows]) {
				if (!toText(mv.id)) continue;
				if (objSchluessel(toText(mv.obj)) !== schluessel) continue;
				const aBeg = parseCellDate(mv.beginn) ?? {
					y: 1900,
					m: 1,
					d: 1
				};
				const aEnd = parseCellDate(mv.ende) ?? OFFEN_BIS;
				if (dateKey(aBeg) <= dateKey(bis) && dateKey(aEnd) >= dateKey(von)) {
					belegtVon = mv.id;
					break;
				}
			}
		}
		const ab = verfuegbarAb(objekt);
		const nochNichtVerfuegbar = von && ab && dateKey(von) < dateKey(ab) ? ab : null;
		return {
			objekt,
			anzeige,
			haus: toText(objekt.Haus),
			belegtVon,
			nochNichtVerfuegbar
		};
	}).sort((a, b) => a.anzeige.localeCompare(b.anzeige, "de"));
}
/**
* Vertragswerte aus der Einheit, wie ObjektAutoFill sie rechnet.
*
* Nebenkosten werden auf volle Euro AUFgerundet (RoundUp im VBA), die Kaution
* ist das Dreifache der Kaltmiete - beides wird hier gleich gerechnet, damit
* im Formular nichts anderes steht als spaeter in der Mappe.
*/
function objektVorschlag(objekt) {
	const flaeche = toNumber(objekt.Wohnflaeche_m2);
	const qmPreis = toNumber(objekt.QM_Preis);
	const nkProQm = toNumber(objekt.NK_pro_m2);
	const netto = Math.round(flaeche * qmPreis * 100) / 100;
	const nk = nkProQm > 0 && flaeche > 0 ? Math.ceil(flaeche * nkProQm) : 0;
	const brutto = Math.round((netto + nk) * 100) / 100;
	return {
		lage: toText(objekt.Lage),
		fl: flaeche ? String(flaeche) : "",
		bal: objekt.Balkon_m2 !== void 0 ? String(toNumber(objekt.Balkon_m2)) : "",
		qmpr: qmPreis ? String(qmPreis) : "",
		nkqm: nkProQm ? String(nkProQm) : "",
		nk: nk ? nk.toFixed(2) : "",
		netto: netto ? netto.toFixed(2) : "",
		brutto: brutto ? brutto.toFixed(2) : "",
		kaut: netto ? (Math.round(netto * 3 * 100) / 100).toFixed(2) : "",
		zaeh: toText(objekt.Zaehler_Nr),
		zimmer: toText(objekt.Zimmeranzahl)
	};
}
/**
* Die ID, die Excel voraussichtlich vergibt (GeneriereID). Nur zur Anzeige -
* vergeben wird sie dort, weil auch der Papierkorb GELOESCHTE_MV mitzaehlt und
* den kennt das Portal nicht.
*/
function idVorschau(doc, objNr, beginn) {
	if (!objNr || !beginn) return "";
	const basis = `MV-${objNr.trim().replace(/[\s().ä]/g, "")}-${beginn.y}`;
	const vergeben = new Set([...doc.sheets.DATEN.rows, ...doc.sheets.ARCHIV.rows].map((mv) => toText(mv.id).toUpperCase()));
	if (!vergeben.has(basis.toUpperCase())) return basis;
	for (let n = 2; n <= 99; n++) if (!vergeben.has(`${basis}-${n}`.toUpperCase())) return `${basis}-${n}`;
	return basis;
}
/** Stellplätze mit dem Hinweis, ob sie im Zeitraum belegt sind. */
function stellplaetzeMitBelegung(doc, beginn, ende) {
	const von = beginn;
	const bis = ende ?? OFFEN_BIS;
	const nummern = /* @__PURE__ */ new Set();
	for (const objekt of doc.sheets.OBJEKTE.rows) {
		const platz = toText(objekt.TG_Platz);
		if (platz) nummern.add(platz);
	}
	return [...nummern].sort().map((nr) => {
		let belegtVon = null;
		if (von) for (const mv of [...doc.sheets.DATEN.rows, ...doc.sheets.ARCHIV.rows]) for (const [nrKey, begKey, endKey] of [[
			"tgnr",
			"tgbeg",
			"tgend"
		], [
			"tgnr2",
			"tgbeg2",
			"tgend2"
		]]) {
			if (toText(mv[nrKey]).toUpperCase() !== nr.toUpperCase()) continue;
			const aVon = parseCellDate(mv[begKey]) ?? parseCellDate(mv.beginn);
			const aBis = parseCellDate(mv[endKey]) ?? parseCellDate(mv.ende) ?? OFFEN_BIS;
			if (!aVon) continue;
			if (dateKey(aVon) <= dateKey(bis) && dateKey(aBis) >= dateKey(von)) belegtVon = mv.id;
		}
		return {
			nr,
			belegtVon
		};
	});
}
/** Dieselben Abbruchbedingungen wie Validiere + die Belegungsprüfungen. */
function pruefeNeu(doc, werte) {
	const befunde = [];
	const wert = (key) => (werte[key] ?? "").trim();
	if (!wert("vorn")) befunde.push({
		art: "fehler",
		text: "Vorname fehlt."
	});
	if (!wert("nach")) befunde.push({
		art: "fehler",
		text: "Nachname fehlt."
	});
	if (!wert("obj")) befunde.push({
		art: "fehler",
		text: "Bitte eine Einheit wählen."
	});
	const beginn = parseCellDate(wert("beginn"));
	const ende = parseCellDate(wert("ende"));
	if (!beginn) befunde.push({
		art: "fehler",
		text: "Vertragsbeginn fehlt."
	});
	if (beginn && ende && dateKey(ende) < dateKey(beginn)) befunde.push({
		art: "fehler",
		text: "Das Vertragsende liegt vor dem Vertragsbeginn."
	});
	const netto = toNumber(wert("netto"));
	const nk = toNumber(wert("nk"));
	const brutto = toNumber(wert("brutto"));
	if (netto > .005 && Math.abs(netto + nk - brutto) > .01) befunde.push({
		art: "fehler",
		text: `Netto ${netto.toFixed(2)} + Nebenkosten ${nk.toFixed(2)} ergibt ${(netto + nk).toFixed(2)}, im Bruttofeld steht ${brutto.toFixed(2)}.`
	});
	if (beginn && wert("obj")) {
		const treffer = objekteMitBelegung(doc, beginn, ende).find((o) => o.anzeige === wert("obj"));
		if (treffer?.belegtVon) befunde.push({
			art: "fehler",
			text: `Die Einheit ${treffer.anzeige} ist in diesem Zeitraum bereits ${treffer.belegtVon} zugeordnet.`
		});
		if (treffer?.nochNichtVerfuegbar) {
			const d = treffer.nochNichtVerfuegbar;
			befunde.push({
				art: "fehler",
				text: `Die Einheit ${treffer.anzeige} ist erst ab ${String(d.d).padStart(2, "0")}.${String(d.m).padStart(2, "0")}.${d.y} verfügbar – der Vertragsbeginn liegt davor.`
			});
		}
	}
	if (beginn) {
		const plaetze = stellplaetzeMitBelegung(doc, beginn, ende);
		for (const key of ["tgnr", "tgnr2"]) {
			const nr = wert(key);
			if (!nr || nr.toUpperCase() === "(KEIN)") continue;
			const treffer = plaetze.find((p) => p.nr.toUpperCase() === nr.toUpperCase());
			if (treffer?.belegtVon) befunde.push({
				art: "fehler",
				text: `Der Stellplatz ${nr} ist in diesem Zeitraum bereits ${treffer.belegtVon} zugeordnet.`
			});
		}
	}
	if (ende) befunde.push({
		art: "hinweis",
		text: "Mit gesetztem Vertragsende wird das Mietverhältnis direkt mit Status AUSZUG angelegt."
	});
	return befunde;
}
/**
* VBA rundet kaufmaennisch zur GERADEN Zahl (Round(x, 0) ist
* Banker's Rounding, Round(2.5, 0) = 2). Math.round rundet immer auf.
* Fuer die Staffelbetraege wird deshalb hier genauso gerundet - sonst
* stuende im Portal ein anderer Betrag als nach dem Speichern in Excel.
*/
function rundeWieVba(wert) {
	const abgerundet = Math.floor(wert);
	const rest = wert - abgerundet;
	if (Math.abs(rest - .5) > Number.EPSILON) return Math.round(wert);
	return abgerundet % 2 === 0 ? abgerundet : abgerundet + 1;
}
/**
* Die sechs Stufen der 3%-Staffel (StaffelmieteBerechnen).
*
* Stufe 1 ist die Ausgangsmiete zum Vertragsbeginn, danach steigt sie
* jaehrlich um 3 % - beginnend am ERSTEN des Vertragsbeginn-Monats im
* Folgejahr. Betraege auf volle Euro, die Stufen 7-12 bleiben leer.
*/
function staffelVorschlag(beginn, netto) {
	const werte = {};
	for (let n = 1; n <= 12; n++) {
		werte[`s${n}d`] = "";
		werte[`s${n}e`] = "";
	}
	if (!beginn || netto <= 0) return werte;
	const iso = (d) => `${d.y}-${String(d.m).padStart(2, "0")}-${String(d.d).padStart(2, "0")}`;
	const start = {
		y: beginn.y + 1,
		m: beginn.m,
		d: 1
	};
	let betrag = netto;
	for (let stufe = 1; stufe <= 6; stufe++) {
		const datum = stufe === 1 ? beginn : {
			...start,
			y: start.y + (stufe - 2)
		};
		werte[`s${stufe}d`] = iso(datum);
		werte[`s${stufe}e`] = String(rundeWieVba(betrag));
		betrag = betrag * 1.03;
	}
	return werte;
}
/** Der Staffelmodus, bei dem Excel automatisch rechnet. */
const istAutomatischeStaffel = (modus) => modus.includes("3%");
/** Leerer Startwert für das Anlegeformular. */
/** Felder eines neuen Mietverhältnisses, die als Zahl in den Vorgang MV_ANLEGEN gehen (Maske und Assistent). */
const MV_ZAHLFELDER = /* @__PURE__ */ new Set([
	"fl",
	"bal",
	"qmpr",
	"nkqm",
	"nk",
	"netto",
	"brutto",
	"kaut",
	"kbetrag",
	"tgkst",
	"zimmer",
	"pers"
]);
/** Nie im Vorgang: ergibt sich in der Mappe selbst (zweiter Stellplatz) oder kommt erst nach dem Anlegen (2. E-Mail). */
const MV_NIE_IM_VORGANG = /* @__PURE__ */ new Set(["tgkst2", "mail2"]);
/**
* Die Eingaben als Felder des Vorgangs MV_ANLEGEN: leere Felder fehlen, Zahlen als Zahl, die Personenanzahl reist
* getrennt (Personen-Historie) - so wie die Maske „Neues Mietverhältnis“ vormerkt.
*/
function mvVorgangFelder(werte) {
	const felder = {};
	for (const [key, roh] of Object.entries(werte)) {
		const text = roh.trim();
		if (!text || key === "pers" || MV_NIE_IM_VORGANG.has(key)) continue;
		felder[key] = MV_ZAHLFELDER.has(key) ? toNumber(text) : text;
	}
	return felder;
}
function leereEingabe() {
	return {
		status: "EINZUG",
		kbez: "OFFEN",
		smodus: "3% jaehrlich automatisch",
		park: "NEIN",
		pers: "1"
	};
}

// ../Portal-ki/lib/calc/hausbild.ts
const BAUFORMEN = {
	MEHRFAMILIENHAUS: "Mehrfamilienhaus",
	REIHENHAUS: "Reihenhaus",
	DOPPELHAUS: "Doppelhaushälfte",
	EINFAMILIENHAUS: "Einfamilienhaus"
};
/** Spalte im Blatt HAEUSER (nur Portal). Leer = automatisch erkennen. */
const SPALTE_BAUFORM = "Bauform";
/** Freitext oder Kennung in eine Bauform übersetzen, null = nicht erkannt. */
function bauformAus(wert) {
	const t = toText(wert).toLowerCase();
	if (/reihen(end|mittel|eck)?haus|\brh\b|\brmh\b|\breh\b/.test(t)) return "REIHENHAUS";
	if (/doppelhaus|\bdhh?\b/.test(t)) return "DOPPELHAUS";
	if (/einfamilien|\befh\b|bungalow/.test(t)) return "EINFAMILIENHAUS";
	if (/mehrfamilien|\bmfh\b/.test(t)) return "MEHRFAMILIENHAUS";
	return null;
}

// ../Portal-ki/lib/kern/blatt.ts
/** Schluessel der Spalte mit dieser Nummer (1-basiert wie in Excel). */
function spalte(tab, index) {
	const key = tab.columns.find((c) => c.index === index)?.key;
	if (!key) throw new Error(`Spalte ${index} fehlt im Blatt.`);
	return key;
}
/**
* Wie `spalte`, aber legt die Spalte an, wenn es sie noch nicht gibt.
*
* Fuer Spalten, die eine Mappe erst spaeter bekommen hat und die der Export
* darum weglaesst - WIRTSCHAFTSEINHEIT trug frueher nur fuenf Spalten,
* "Abrechnung ab" und "Suchbegriffe" kamen dazu. Ohne das bräche jedes
* Schreiben mit "Spalte 6 fehlt" ab.
*/
function spalteSicher(tab, index, kopf) {
	if (!tab.columns.some((c) => c.index === index)) {
		tab.columns.push({
			key: kopf,
			header: kopf,
			index
		});
		tab.columns.sort((a, b) => a.index - b.index);
	}
	return index;
}
function zelle(tab, zeile, index) {
	const key = tab.columns.find((c) => c.index === index)?.key;
	return key === void 0 ? void 0 : zeile[key];
}
/**
* Spaltennummer zu einem Kopftext.
*
* Die Kernblaetter (FIRMEN, MAENGEL_DATEN, INSTANDHALTUNG_DATEN) liest das
* Portal ueber den Kopftext, nicht ueber die Position - und geschrieben wird
* hier genauso. Excel hat dort im Laufe der Zeit Spalten dazwischengeschoben:
* in MAENGEL_DATEN steht die Telefonnummer der Firma auf Spalte 13 und die
* PF-ID erst auf 14, waehrend aeltere Mappen die PF-ID noch auf 13 tragen.
* Wer nach Position schriebe, traefe je nach Mappe verschiedene Spalten.
*/
function kopfSpalte(tab, kopf) {
	const k = kopf.trim().toLowerCase();
	return tab.columns.find((c) => c.key.trim().toLowerCase() === k || String(c.header ?? "").trim().toLowerCase() === k)?.index;
}
/** Die Koepfe, die das Blatt nicht hat - fuer eine Fehlermeldung, bevor etwas geschrieben wird. */
function fehlendeSpalten(tab, koepfe) {
	return koepfe.filter((k) => kopfSpalte(tab, k) === void 0);
}
/**
* Die Spalte mit diesem Kopf - fehlt sie, entsteht sie: auf der gewuenschten
* Nummer, wenn die frei ist oder dort eine unbenutzte Spalte ohne Kopf steht
* (die Mappe exportiert leere Spalten als colN), sonst hinten dran.
* Fuer Spalten, die nur das Portal fuehrt (Verfuegbar ab, Uhrzeit).
*/
function spalteMitKopf(tab, kopf, wunsch) {
	const vorhanden = kopfSpalte(tab, kopf);
	if (vorhanden !== void 0) return vorhanden;
	const hinten = () => Math.max(0, ...tab.columns.map((c) => c.index)) + 1;
	const ziel = wunsch ?? hinten();
	const dort = tab.columns.find((c) => c.index === ziel);
	if (!dort) {
		tab.columns.push({
			key: kopf,
			header: kopf,
			index: ziel
		});
		tab.columns.sort((a, b) => a.index - b.index);
		return ziel;
	}
	if (!String(dort.header ?? "").trim() && tab.rows.every((r) => r[dort.key] === void 0 || r[dort.key] === "")) {
		dort.key = kopf;
		dort.header = kopf;
		return ziel;
	}
	const index = hinten();
	tab.columns.push({
		key: kopf,
		header: kopf,
		index
	});
	return index;
}
/** Wie `setze`, aber ueber den Kopftext. Eine Spalte, die es nicht gibt, bleibt ungeschrieben. */
function setzeKopf(tab, zeile, kopf, wert) {
	const index = kopfSpalte(tab, kopf);
	if (index !== void 0) setze(tab, zeile, index, wert);
}
/** Wie `zelle`, aber ueber den Kopftext. */
function zelleKopf(tab, zeile, kopf) {
	const index = kopfSpalte(tab, kopf);
	return index === void 0 ? void 0 : zelle(tab, zeile, index);
}
/** Wie Excel: eine leere Zelle steht nicht in der Datei. */
function setze(tab, zeile, index, wert) {
	const key = spalte(tab, index);
	if (wert === void 0 || wert === null || wert === "") delete zeile[key];
	else zeile[key] = wert;
}
/**
* Die Ergebniszeile einer Excel-Tabelle (Anzahl und Summe am Tabellenende)
* steht im Export als gewoehnliche Zeile - erkennbar daran, dass in der
* Datumsspalte eine Zahl steht statt eines Datums.
*/
function istErgebniszeile(tab, zeile, datumsSpalte = 1) {
	return typeof zelle(tab, zeile, datumsSpalte) === "number";
}
/**
* Neue Zeilen kommen wie in Excel vor die Ergebniszeile; die rutscht ans Ende.
* Liefert die angelegten Zeilen in der Reihenfolge der Aufrufe.
*/
var Anhaenger = class {
	constructor(tab) {
		this.tab = tab;
		const letzte = tab.rows.at(-1);
		this.ergebnis = letzte && istErgebniszeile(tab, letzte) ? letzte : void 0;
		const max = tab.rows.reduce((m, z) => Math.max(m, z._row), tab.headerRow);
		this.naechste = this.ergebnis ? this.ergebnis._row : max + 1;
	}
	neu() {
		const zeile = { _row: this.naechste++ };
		if (this.ergebnis) {
			this.tab.rows.splice(this.tab.rows.length - 1, 0, zeile);
			this.ergebnis._row = this.naechste;
		} else this.tab.rows.push(zeile);
		this.tab.rowCount = this.tab.rows.length;
		return zeile;
	}
};
/**
* Ein Blatt, das nur das Portal fuehrt, bei Bedarf anlegen (Kopfzeile 1, die
* Koepfe als Schluessel) und in die Blattreihenfolge aufnehmen. Bestaende von
* vor seiner Einfuehrung bekommen es so beim ersten Speichern.
*/
function portalBlattSicher(doc, name, koepfe) {
	const sheets = doc.sheets;
	const da = sheets[name];
	if (da && Array.isArray(da.rows) && Array.isArray(da.columns)) return da;
	const tab = {
		headerRow: 1,
		rowCount: 0,
		columns: koepfe.map((h, i) => ({
			key: h,
			header: h,
			index: i + 1
		})),
		rows: []
	};
	sheets[name] = tab;
	const reihenfolge = doc.meta.sheetOrder;
	if (Array.isArray(reihenfolge) && !reihenfolge.includes(name)) reihenfolge.push(name);
	return tab;
}

// ../Portal-ki/lib/kern/blattNamen.ts
/**
* Wie die Blaetter der Datei in der Oberflaeche heissen - fuer Meldungen.
*
* Eine Meldung wie "Das Blatt MAENGEL_DATEN fehlt" sagt jemandem, der nur das
* Portal kennt, nichts. Solche Meldungen erscheinen ohnehin nur bei
* beschaedigten oder sehr alten Dateien; dann sollen sie wenigstens sagen,
* welcher Bereich betroffen ist. Die Nebenkosten haben ihre eigenen Texte
* (dort seit dem 22.09.2026 ebenso). Wartung und Excel-Upload nennen die
* Blaetter weiter beim Namen: dort geht es tatsaechlich um die Mappe.
*/
const BLATT_NAME = {
	DATEN: "Mietverhältnisse",
	ARCHIV: "Archiv der Mietverhältnisse",
	OBJEKTE: "Objekte",
	HAEUSER: "Häuser",
	FIRMEN: "Firmen",
	INSTANDHALTUNG_DATEN: "Prüfungen & Verträge",
	INSTANDHALTUNG_HIST: "Historie der Instandhaltung",
	MAENGEL_DATEN: "Mängel & Aufträge",
	HIST_ZAH: "Zahlungshistorie",
	HIST_TG: "Zahlungshistorie der Stellplätze",
	HIST_ZAH_META: "Belege der Zahlungshistorie",
	IMPORT: "Zahlungsprotokoll",
	KONTOAUSZUEGE: "Kontoauszüge",
	KOSTEN: "Kostenbuchungen",
	MAHNUNG: "Mahnungen",
	MINDERUNG: "Mietminderungen",
	KAUT_META: "Kautionsbewegungen",
	GELOESCHTE_MV: "Papierkorb",
	DOKUMENTE: "Dokumente",
	IMPORT_REGELN: "Erkennungsregeln des Imports",
	NACHRICHTEN: "Nachrichten",
	CHANGELOG: "Änderungsprotokoll"
};
/** „Firmen“ - bei unbekannten Blaettern der Name selbst. */
const blattName = (blatt) => `„${BLATT_NAME[blatt] ?? blatt}“`;
/** Das Blatt fehlt ganz. */
const blattFehlt = (blatt) => `In der Datei fehlt der Bereich ${blattName(blatt)} – sie ist beschädigt oder stammt aus einer sehr alten ImmoLedger-Version.`;
/** Das Blatt hat nicht die erwarteten Spalten. */
const spaltenFehlen = (blatt, spalten) => `Im Bereich ${blattName(blatt)} fehlen die Spalten ${spalten.join(", ")} – die Datei stammt vermutlich aus einer älteren ImmoLedger-Version.`;
/** Die Zeile, die bearbeitet werden sollte, ist inzwischen weg (etwa an anderer Stelle geloescht). */
const zeileWeg = (blatt, was = "Der Eintrag") => `${was} steht nicht mehr unter ${blattName(blatt)} – vermutlich an anderer Stelle geändert. Bitte neu laden.`;

// ../Portal-ki/lib/kern/gemeinsam.ts
/**
* Bausteine des Buchungskerns, die Import (kontoauszug.ts) und die
* Nachbearbeitungen (vorgaenge.ts) gemeinsam nutzen - jeweils ein Nachbau der
* gleichnamigen VBA-Routine aus Mod_Import.
*/
/** Format(x, "0.00") auf einem deutschen System: 1630,00 */
const zahl2 = betragSchluessel;
/** Format(x, "#,##0.00") auf einem deutschen System: 2.052,00 */
function tausender(x) {
	const cent = Math.round(Math.abs(x) * 100 + 1e-7);
	const ganz = String(Math.floor(cent / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
	return `${x < 0 && cent > 0 ? "-" : ""}${ganz},${String(cent % 100).padStart(2, "0")}`;
}
const zahlOder0 = (wert) => {
	const n = toNumber(wert);
	return Number.isFinite(n) ? n : 0;
};
/** Ortszeit als "YYYY-MM-DDTHH:MM:SS" - fuer die Umgebung im Browser. */
function zeitstempelLokal(d) {
	const z = (n) => String(n).padStart(2, "0");
	return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())}`;
}
/**
* Was aus einem Text wird, den VBA mit `Range.Value = text` in eine Zelle
* schreibt: Excel liest ihn dabei in US-Schreibweise, unabhaengig von der
* deutschen Laendereinstellung. Ziffernfolgen werden Zahlen (fuehrende Nullen
* fallen weg), das Komma gilt als Tausendertrenner, der Punkt als Dezimal-
* zeichen. Aus der Mandatsreferenz "2,99902E+21" wird so 2,99902E+26 - ein
* Fehler in Excel (siehe Roadmap), den der Kern fuer den Vergleich nachbildet.
* Excel rechnet mit 15 gueltigen Stellen.
*/
function excelZellwert(text) {
	const t = text.trim();
	if (/^[+-]?(\d[\d,]*)(\.\d+)?([eE][+-]?\d+)?$/.test(t) && !/,,|,$/.test(t)) {
		const n = Number(t.replace(/,/g, ""));
		if (Number.isFinite(n)) return Number(n.toPrecision(15));
	}
	return text;
}
function pflicht$1(doc, blatt) {
	const tab = doc.sheets[blatt];
	if (!tab) throw new Error(blattFehlt(blatt));
	return tab;
}
/** Spalten des IMPORT-Protokolls (IMP_*-Konstanten in VBA). */
const P$1 = {
	tag: 1,
	konto: 2,
	betrag: 3,
	name: 4,
	zweck: 5,
	mv: 6,
	art: 7,
	via: 8,
	details: 9,
	status: 10,
	zeit: 11,
	aktion: 12,
	kautionsanteil: 14
};
/** ArtAusWert / ArtSpalteText: ein Datum in Spalte 7 steht fuer den Monat. */
function artText(wert) {
	if (typeof wert === "number" || /^\d{4}-\d{2}-\d{2}/.test(toText(wert))) {
		const d = parseCellDate(wert);
		if (d) return monatKlartext(d.y, d.m);
	}
	return toText(wert);
}
/** Beschriftung der Menuezelle (Spalte 12) - ImportZuordnenButtons und ImportZeileAktualisieren. */
function aktionsText(status, art) {
	const st = status.toLowerCase();
	const a = art.toLowerCase();
	let text = "gebucht";
	if (a.includes("umbuchung") || st.includes("umbuchung")) text = "Umbuchung";
	else if (a.includes("nebenkosten")) text = "NK-Abrechnung";
	else if (a.includes("gutschrift") || st.includes("kosten")) text = "Kosten";
	else if (st.includes("offen") || a.includes("auszahlung")) text = "zuweisen";
	else if (a.includes("kaution")) text = "Kaution";
	return `☰  ${text}`;
}
/** "Vorname Nachname / Vorname2 Nachname2" je Mietverhaeltnis, DATEN vor ARCHIV. */
function mieterNamen(doc) {
	const namen = /* @__PURE__ */ new Map();
	for (const mv of [...doc.sheets.DATEN.rows, ...doc.sheets.ARCHIV.rows]) {
		const id = toText(mv.id).toUpperCase();
		if (!id || namen.has(id)) continue;
		let t = `${toText(mv.vorn)} ${toText(mv.nach)}`.trim();
		const t2 = `${toText(mv.vorn2)} ${toText(mv.nach2)}`.trim();
		if (t2) t = `${t} / ${t2}`;
		if (t) namen.set(id, t);
	}
	return namen;
}
function nameSetzen(imp, row, namen) {
	const roh = String(zelle(imp, row, P$1.name) ?? "").split("\n↳")[0];
	const mv = toText(zelle(imp, row, P$1.mv)).toUpperCase();
	const name = mv && mv !== "-" ? namen.get(mv) : void 0;
	setze(imp, row, P$1.name, name ? `${roh}\n↳ ${name}` : roh);
}
function aktionSetzen(imp, row) {
	const tag = zelle(imp, row, P$1.tag);
	if (typeof tag === "number" || !parseCellDate(tag)) return;
	setze(imp, row, P$1.aktion, aktionsText(toText(zelle(imp, row, P$1.status)), artText(zelle(imp, row, P$1.art))));
}
/** ImportMieterNamen + ImportZuordnenButtons: Nacharbeiten fuer das ganze Protokoll. */
function protokollNacharbeiten(doc, imp) {
	const namen = mieterNamen(doc);
	for (const row of imp.rows) {
		nameSetzen(imp, row, namen);
		aktionSetzen(imp, row);
	}
}
/**
* DetailAnhaengen: neuer Eintrag mit Uhrzeit vorn, darunter die ersten fuenf
* Zeilen des alten Texts.
*/
function detailAnhaengen(imp, z, text, umgebung) {
	const ts = umgebung.zeitstempel;
	const neu = `${ts.length >= 16 ? `${ts.slice(8, 10)}.${ts.slice(5, 7)}. ${ts.slice(11, 16)}` : ""}  ${text}`;
	const alt = toText(zelle(imp, z, P$1.details));
	if (!alt) {
		setze(imp, z, P$1.details, neu);
		return;
	}
	const behalten = alt.split("\n").slice(0, 5).map((t) => `\n${t}`).join("");
	setze(imp, z, P$1.details, neu + behalten);
}
/** ImportZeileAktualisieren: dieselben Nacharbeiten fuer eine einzelne Zeile. */
function protokollZeileAktualisieren(doc, imp, row) {
	aktionSetzen(imp, row);
	nameSetzen(imp, row, mieterNamen(doc));
}
function platzAktiv(beg, ende, y, m) {
	const erster = y * 1e4 + m * 100 + 1;
	const letzter = y * 1e4 + m * 100 + new Date(Date.UTC(y, m, 0)).getUTCDate();
	return beg.y * 1e4 + beg.m * 100 + beg.d <= letzter && ende.y * 1e4 + ende.m * 100 + ende.d >= erster;
}
/** WertZuBetrag2: "JA" steht fuer das volle Soll. */
function istBetrag(zelleWert, soll) {
	const t = toText(zelleWert);
	if (t.toUpperCase() === "JA") return soll;
	const n = Number(t.replace(",", "."));
	return t !== "" && Number.isFinite(n) ? n : 0;
}
/** HistZeile(..., anlegen:=True): vorhandene Zeile oder neue am Ende. */
function histZeile(doc, ctx, blatt, schluessel, jahr) {
	const index = blatt === "HIST_ZAH" ? ctx.histZah : ctx.histTg;
	const k = `${schluessel.toUpperCase()}|${jahr}`;
	const vorhanden = index.get(k);
	if (vorhanden) return vorhanden;
	const tab = pflicht$1(doc, blatt);
	const row = new Anhaenger(tab).neu();
	row[blatt === "HIST_ZAH" ? "MV-ID" : "TG-Nr"] = schluessel;
	row.Jahr = jahr;
	index.set(k, row);
	return row;
}
/**
* BuchungAnwenden: gerechnet wird mit `verteilung` (dieselbe Rechnung, die
* die Vorschau zeigt), geschrieben wie HistSetzen - immer der Betrag, nie "JA".
*/
function buchungAnwenden(doc, ctx, mvId, jahr, monat, betrag, tgWort, viaTG) {
	const v = verteilung(ctx, mvId, jahr, monat, betrag, tgWort, viaTG);
	if (!v.ok || !v.stand) return {
		ok: false,
		detail: v.grund,
		miete: 0,
		tg: 0
	};
	const eintrag = ctx.mvNachId.get(mvId.trim().toUpperCase());
	const spalteMonat = MONTH_KEYS[monat - 1];
	if (v.stand.sollMiete > 0 && v.zuMiete > .001) {
		const row = histZeile(doc, ctx, "HIST_ZAH", toText(eintrag.mv.id), jahr);
		row[spalteMonat] = v.stand.bezahltMiete + v.zuMiete;
	}
	let uebrig = v.zuTg;
	for (const platz of tgPlaetze(eintrag.mv)) {
		if (uebrig <= .001) break;
		if (!platzAktiv(platz.beginn, platz.ende, jahr, monat)) continue;
		const row = histZeile(doc, ctx, "HIST_TG", platz.nr, jahr);
		const bezahlt = istBetrag(row[spalteMonat], 60);
		const frei = 60 - bezahlt;
		if (frei <= .001) continue;
		const nimm = Math.min(uebrig, frei);
		row[spalteMonat] = bezahlt + nimm;
		uebrig -= nimm;
	}
	let detail = `Miete ${zahl2(v.zuMiete)} / TG ${zahl2(v.zuTg)}`;
	if (v.stand.sollMiete <= 0 && v.zuMiete > .001) detail += ` | ACHTUNG: ${zahl2(v.zuMiete)} € ohne Miet-Soll nicht verbucht (Überzahlung) - bitte prüfen`;
	return {
		ok: true,
		detail,
		miete: v.zuMiete,
		tg: v.zuTg
	};
}
/** BelegKennung: Tag, Betrag und Excels Zeilennummer der Protokollzeile. */
function belegKennung(datum, betrag, zeile) {
	return `${ymd(datum).replace(/-/g, "")}-${zahl2(betrag)}-Z${zeile}`;
}
/** ZahlMetaSetzen: derselbe Beleg (Monat, Tag, Betrag, Zweck, Beleg-ID) wird ueberschrieben, sonst angehaengt. */
function zahlMetaSetzen(doc, b) {
	const meta = pflicht$1(doc, "HIST_ZAH_META");
	const key = `${b.mvId.trim().toUpperCase()}|${b.jahr}|${b.monat}`;
	const zk = textNormal(b.zweck).slice(0, 40);
	let row = meta.rows.find((r) => {
		if (toText(zelle(meta, r, 1)) !== key) return false;
		const d = parseCellDate(zelle(meta, r, 2));
		const gleicherTag = d !== null && ymd(d) === ymd(b.datum);
		const gleicherBetrag = Math.abs(toNumber(zelle(meta, r, 3)) - b.betrag) < .005;
		const gleicherZweck = zk === "" || textNormal(toText(zelle(meta, r, 5))).slice(0, 40) === zk;
		const gleicheId = !b.belegId.trim() || toText(zelle(meta, r, 8)) === b.belegId.trim();
		return gleicherTag && gleicherBetrag && gleicherZweck && gleicheId;
	});
	row ??= new Anhaenger(meta).neu();
	setze(meta, row, 1, key);
	setze(meta, row, 2, ymd(b.datum));
	setze(meta, row, 3, b.betrag);
	setze(meta, row, 4, b.zahler);
	setze(meta, row, 5, b.zweck);
	if (b.antM >= 0 || b.antT >= 0) {
		setze(meta, row, 6, b.antM >= 0 ? b.antM : 0);
		setze(meta, row, 7, b.antT >= 0 ? b.antT : 0);
	}
	if (b.belegId.trim()) setze(meta, row, 8, b.belegId.trim());
}
const VORNAMEN = [
	"vorn",
	"vorn2",
	"vorn3",
	"vorn4"
];
const NACHNAMEN = [
	"nach",
	"nach2",
	"nach3",
	"nach4"
];
function findeMv(rows, mvId) {
	const id = mvId.trim().toUpperCase();
	return rows.find((r) => toText(r.id).toUpperCase() === id);
}
/** MvRowFinden: erst DATEN, dann ARCHIV. */
function mvZeile(doc, mvId) {
	return findeMv(doc.sheets.DATEN.rows, mvId) ?? findeMv(doc.sheets.ARCHIV.rows, mvId);
}
/** MieterNrZuName: der wievielte Mieter des Vertrags hat gezahlt? 0 = keiner erkannt. */
function mieterNrZuName(doc, mvId, zahler) {
	const z = textNormal(zahler);
	if (z.length < 3 || !mvId.trim()) return 0;
	const mv = mvZeile(doc, mvId);
	if (!mv) return 0;
	for (let i = 0; i < 4; i++) {
		let nn = textNormal(toText(mv[NACHNAMEN[i]]));
		if (nn.includes("+")) nn = nn.split("+")[0].trim();
		const vn = textNormal(toText(mv[VORNAMEN[i]]));
		if (nn.length >= 3 && z.includes(nn)) return i + 1;
		if (vn.length >= 3 && z.includes(vn)) return i + 1;
	}
	return 0;
}
function ibanKandidaten(ctx, iban) {
	const k = iban.trim().toUpperCase().replace(/ /g, "");
	return k ? ctx.ibanMvs.get(k) ?? [] : [];
}
/** IbanWaereNeu: nur ueber verlaessliche Wege - aus Namenstreffern wird nichts empfohlen. */
function ibanWaereNeu(ctx, iban, mvId, via) {
	if (!iban.trim() || !mvId.trim()) return false;
	const v = via.toUpperCase();
	if (via && v.includes("NAME") && !v.includes("IBAN")) return false;
	if (via && (v.includes("NICHT") || v.includes("MEHRDEUTIG"))) return false;
	return !ibanKandidaten(ctx, iban).includes(mvId.trim());
}
/**
* KautionStatusNachziehen: Status aus Soll und Bezahltem. Ein ZURUECKGEZAHLT
* bleibt stehen - ausser `auchZurueck` (nach dem Zuruecknehmen einer Rueckzahlung).
*/
function kautionStatusNachziehen(mv, auchZurueck = false) {
	const zeile = mv;
	const bezahlt = Math.max(0, zahlOder0(zeile.kbetrag));
	if (!auchZurueck && toText(zeile.kbez).toUpperCase() === "ZURUECKGEZAHLT") return;
	const soll = zahlOder0(zeile.kaut);
	const ratenplan = [
		"kr1d",
		"kr2d",
		"kr3d"
	].some((f) => parseCellDate(zeile[f]) !== null);
	if (soll > 0 && bezahlt >= soll - .01) zeile.kbez = "VOLLSTAENDIG";
	else if (ratenplan) zeile.kbez = "RATENZAHLUNG";
	else if (bezahlt > .001) zeile.kbez = "TEILWEISE";
	else zeile.kbez = "OFFEN";
}
/** KautionEingangBuchen: nur Mietverhaeltnisse in DATEN, und nur mit hinterlegter Kautionssumme. */
function kautionEingangBuchen(doc, mvId, betrag, beleg) {
	const mv = findeMv(doc.sheets.DATEN.rows, mvId);
	if (!mv) return {
		ok: false,
		detail: "Kaution: MV nicht in DATEN"
	};
	const zeile = mv;
	const kaut = zahlOder0(zeile.kaut);
	if (kaut <= 0) return {
		ok: false,
		detail: "Kaution: keine Kautionssumme hinterlegt"
	};
	const neuBez = Math.max(0, zahlOder0(zeile.kbetrag)) + betrag;
	zeile.kbetrag = neuBez;
	kautionStatusNachziehen(mv);
	kautMetaSetzen(doc, mvId, beleg, betrag, "EINGANG");
	const offen = Math.max(0, kaut - neuBez);
	let detail = `Kaution +${tausender(betrag)} € | bezahlt ${tausender(neuBez)} von ${tausender(kaut)} €`;
	if (offen > .01) detail += ` | offen ${tausender(offen)} €`;
	else if (neuBez > kaut + .01) detail += ` | ÜBERZAHLUNG ${tausender(neuBez - kaut)} €`;
	detail += ` | Status: ${toText(zeile.kbez)}`;
	return {
		ok: true,
		detail
	};
}
/** KautionRueckzahlungBuchen: DATEN oder ARCHIV, Beleg zuerst, dann Notiz und Status. */
function kautionRueckzahlungBuchen(doc, mvId, betrag, beleg, grund = "") {
	let mv = findeMv(doc.sheets.DATEN.rows, mvId);
	let wo = "DATEN";
	if (!mv) {
		mv = findeMv(doc.sheets.ARCHIV.rows, mvId);
		wo = "ARCHIV";
	}
	if (!mv) return {
		ok: false,
		detail: "Kautionsrückzahlung: MV nicht gefunden"
	};
	const zeile = mv;
	const summe = Math.abs(betrag);
	kautMetaSetzen(doc, mvId, beleg, summe, "RUECKZAHLUNG", grund);
	const bezahlt = zahlOder0(zeile.kbetrag);
	const kautSoll = zahlOder0(zeile.kaut);
	const zurueck = kautMetaSumme(doc, mvId, "RUECKZAHLUNG");
	const bekannt = bezahlt > .01;
	const rest = bekannt ? Math.max(0, bezahlt - zurueck) : 0;
	let notiz = `${datumDe(beleg.datum)} – Kautionsrückzahlung ${tausender(summe)} €\n`;
	notiz += `   bezahlt: ${tausender(bezahlt)} €   zurück gesamt: ${tausender(zurueck)} €`;
	notiz += bekannt ? `   einbehalten: ${tausender(rest)} €` : `\n   Hinweis: kein Kautionseingang erfasst (vereinbart: ${tausender(kautSoll)} €)`;
	if (grund.trim()) notiz += `\n   Grund: ${grund}`;
	const bisher = String(zeile.not ?? "");
	zeile.not = (bisher.trim() !== "" ? `${bisher}\n` : "") + notiz;
	let detail;
	if (!bekannt) {
		zeile.kbez = "TEILRUECKZAHLUNG";
		detail = `Rückzahlung ${tausender(summe)} € | bezahlt ${tausender(bezahlt)} € | zurück gesamt ${tausender(zurueck)} € | kein Kautionseingang erfasst (vereinbart: ${tausender(kautSoll)} €)`;
		if (grund) detail += ` | Grund: ${grund}`;
	} else if (zurueck >= bezahlt - .01) {
		zeile.kbez = "ZURUECKGEZAHLT";
		detail = `Kaution vollständig zurückgezahlt (${wo}, ${tausender(zurueck)} €)`;
	} else {
		zeile.kbez = "TEILRUECKZAHLUNG";
		detail = `Teilrückzahlung ${tausender(summe)} € | zurück gesamt ${tausender(zurueck)} von ${tausender(bezahlt)} € bezahlt | einbehalten ${tausender(rest)} €`;
		if (grund) detail += ` | Grund: ${grund}`;
	}
	return {
		ok: true,
		detail
	};
}
/** KautMetaSetzen: gleicher Beleg (MV, Art, Tag, Zweck) wird ueberschrieben, sonst angehaengt. */
function kautMetaSetzen(doc, mvId, beleg, betrag, art, grund = "") {
	const tab = pflicht$1(doc, "KAUT_META");
	const k = mvId.trim().toUpperCase();
	const zk = textNormal(beleg.zweck).slice(0, 40);
	let row = tab.rows.find((r) => {
		if (toText(zelle(tab, r, 1)).toUpperCase() !== k || toText(zelle(tab, r, 6)).toUpperCase() !== art) return false;
		const d = parseCellDate(zelle(tab, r, 2));
		return zk !== "" && textNormal(toText(zelle(tab, r, 5))).slice(0, 40) === zk && d !== null && ymd(d) === ymd(beleg.datum);
	});
	row ??= new Anhaenger(tab).neu();
	setze(tab, row, 1, mvId.trim());
	setze(tab, row, 2, ymd(beleg.datum));
	setze(tab, row, 3, betrag);
	setze(tab, row, 4, beleg.name);
	setze(tab, row, 5, beleg.zweck);
	setze(tab, row, 6, art);
	if (grund) setze(tab, row, 7, grund);
}
function kautMetaSumme(doc, mvId, art) {
	const tab = pflicht$1(doc, "KAUT_META");
	const k = mvId.trim().toUpperCase();
	return tab.rows.filter((r) => toText(zelle(tab, r, 1)).toUpperCase() === k && toText(zelle(tab, r, 6)).toUpperCase() === art).reduce((s, r) => s + zahlOder0(zelle(tab, r, 3)), 0);
}
/** LogAktion: eine Zeile am Ende von CHANGELOG. */
function logAktion(doc, umgebung, bereich, aktion, mvId, details) {
	const tab = pflicht$1(doc, "CHANGELOG");
	const row = new Anhaenger(tab).neu();
	setze(tab, row, 1, umgebung.zeitstempel);
	setze(tab, row, 2, umgebung.benutzer);
	setze(tab, row, 3, bereich);
	setze(tab, row, 4, aktion);
	setze(tab, row, 5, mvId);
	setze(tab, row, 6, details);
}
/**
* KostenZeileSetzen: Kategorie auf die passenden KOSTEN-Zeilen (Tag, Betrag,
* Zweck auf 40 Zeichen). Liefert die Anzahl getroffener Zeilen.
*/
function kostenZeileSetzen(doc, datum, betrag, zweck, kategorie) {
	const wsK = pflicht$1(doc, "KOSTEN");
	const zk = textNormal(zweck).slice(0, 40);
	let n = 0;
	for (const row of wsK.rows) {
		const tag = zelle(wsK, row, 1);
		const d = parseCellDate(tag);
		if (!d || typeof tag === "number" || ymd(d) !== ymd(datum)) continue;
		if (Math.abs(zahlOder0(zelle(wsK, row, 7)) - betrag) >= .005) continue;
		if (textNormal(toText(zelle(wsK, row, 6))).slice(0, 40) !== zk) continue;
		setze(wsK, row, 8, kategorie);
		n++;
	}
	return n;
}
/** Das Datum aus dem Zeitstempel der Umgebung - in Excel `Date`. */
function heute(umgebung) {
	return parseCellDate(umgebung.zeitstempel.slice(0, 10));
}

// ../Portal-ki/lib/kern/umsatzsteuer.ts
/**
* Buchungskern: Umsatzsteuer-Option je Mietverhaeltnis (Blatt UST_OPTION,
* nur Portal) - siehe lib/calc/umsatzsteuer.ts.
*
* Die Option ist eine Stufe mit "gueltig ab", wie die Vorauszahlung: sie
* laesst sich zu einem Datum ziehen und zu einem spaeteren wieder aufheben
* (Satz 0), ohne dass die Vergangenheit umgerechnet wird.
*/
/** Laufende Optionen an einer Einheit - wer sie auf Wohnen zurueckstellt, muss sie erst beenden. */
function optionenAnObjekt(doc, objNr) {
	const tab = ustBlatt(doc);
	if (!tab) return [];
	const k = objektSchluessel(objNr);
	const objekt = doc.sheets.OBJEKTE.rows.find((o) => objektSchluessel(o.col1) === k);
	if (!objekt) return [];
	const vertraege = new Set(mvsFuerObjekt(objektMvIndex([...doc.sheets.DATEN.rows, ...doc.sheets.ARCHIV.rows]), objekt).map((r) => toText(r.id).trim().toUpperCase()));
	const letzte = /* @__PURE__ */ new Map();
	for (const r of tab.rows) {
		const id = toText(zelle$1(tab, r, U.mv)).trim();
		const d = vbaDatum(zelle$1(tab, r, U.ab));
		if (!vertraege.has(id.toUpperCase()) || !d) continue;
		const alt = letzte.get(id.toUpperCase());
		if (!alt || datumsKey(d) >= alt.ab) letzte.set(id.toUpperCase(), {
			ab: datumsKey(d),
			satz: vbaZahl(zelle$1(tab, r, U.satz)) ?? 0,
			id
		});
	}
	return [...letzte.values()].filter((s) => s.satz > 0).map((s) => s.id);
}

// ../Portal-ki/lib/kern/objekte.ts
/**
* Buchungskern: Wohnungen im Blatt OBJEKTE anlegen und aendern - das Haus als
* Ganzes nach Mod_Hausanlegen.HausAnlegen (VBA, Stand 16.09.2026), die
* einzelne Zeile nach dem, was dort von Hand nachgetragen wird.
*
* Die Objektnummer ist der Schluessel, ueber den MieteSollMonat
* Quadratmeterpreis und Nebenkosten holt, und ueber den das Portal
* Mietverhaeltnisse, Nebenkosten und Umsatz einer Wohnung zuordnet. Eine
* doppelte Nummer fuehrt deshalb zu falschen Sollmieten - die Wohnung erbt die
* Flaeche der fremden. Geprueft wird darum in normalisierter Form
* (objektSchluessel): "A22EG001" und "A 22 EG.001" sind dieselbe Nummer.
*
* Geschrieben wird nur im Portal-Betrieb. Im Excel-Betrieb ist OBJEKTE nach
* DATA_CONTRACT §3 nur lesend - Excel kennt fuer dieses Blatt keinen
* Web-Kanal, und der naechste Export wuerde alles ueberschreiben.
*/
/** Spalten in OBJEKTE (SP_* in Mod_Hausanlegen, dahinter die des Blattes). */
const O = {
	nr: 1,
	haus: 2,
	wohnung: 3,
	lage: 4,
	zimmer: 5,
	flaeche: 6,
	balkon: 7,
	qmPreis: 8,
	nkQm: 9,
	zaehler: 10,
	tg: 11,
	adresse: 12,
	plzOrt: 13
};
/**
* "Verfuegbar ab" je Wohnung (Kauf, Fertigstellung): OBJEKTE Spalte 14, ueber
* den Kopftext adressiert. Die Mappe nutzt die Spalten 14-19 nicht (bis 13 die
* Stammdaten, 20-22 Hilfsspalten der Auswahllisten).
*/
const SPALTE_VERFUEGBAR = "Verfuegbar ab";
const VERFUEGBAR_INDEX = 14;
/** Daten zum Haus als Ganzem (Kaufdatum, Kaufpreis) - ein Blatt nur des Portals, Excel reicht es durch. */
const HAEUSER = "HAEUSER";
function haeuserBlatt(doc) {
	const sheets = doc.sheets;
	const vorhanden = tabelle$3(doc, HAEUSER);
	if (vorhanden) return vorhanden;
	const neu = {
		headerRow: 1,
		columns: [
			"Haus",
			"Kaufdatum",
			"Kaufpreis",
			"Bundesland",
			"Notiz"
		].map((k, i) => ({
			key: k,
			header: k,
			index: i + 1
		})),
		rows: [],
		rowCount: 0
	};
	sheets[HAEUSER] = neu;
	if (!doc.meta.sheetOrder.includes("HAEUSER")) doc.meta.sheetOrder = [...doc.meta.sheetOrder, HAEUSER];
	return neu;
}
/** Kaufdatum, Kaufpreis, Bundesland und Bauform eines Hauses schreiben (undefined = unveraendert, "" = leeren). */
function hausDatenSchreiben(doc, haus, daten, alterName) {
	const nurUmbenennen = daten.kaufdatum === void 0 && daten.kaufpreis === void 0 && daten.bundesland === void 0 && daten.bauform === void 0;
	if (nurUmbenennen && (!alterName || !tabelle$3(doc, "HAEUSER"))) return;
	const tab = haeuserBlatt(doc);
	const k = objektSchluessel(alterName ?? haus);
	let z = tab.rows.find((r) => objektSchluessel(zelleKopf(tab, r, "Haus")) === k);
	if (!z) {
		if (nurUmbenennen) return;
		z = new Anhaenger(tab).neu();
	}
	setzeKopf(tab, z, "Haus", haus);
	if (daten.kaufdatum !== void 0) setzeKopf(tab, z, "Kaufdatum", daten.kaufdatum.trim());
	if (daten.kaufpreis !== void 0) setzeKopf(tab, z, "Kaufpreis", daten.kaufpreis);
	if (daten.bundesland !== void 0) {
		const sp = spalteMitKopf(tab, "Bundesland");
		setze(tab, z, sp, daten.bundesland);
	}
	if (daten.bauform !== void 0) setze(tab, z, spalteMitKopf(tab, SPALTE_BAUFORM), daten.bauform);
}
/** "" = automatisch erkennen */
function bauformOderLeer(wert) {
	if (wert === void 0 || !wert.trim()) return wert?.trim();
	return bauformAus(wert) ?? nein$9(`Unbekannte Bauform: „${wert.trim()}“.`);
}
function bundeslandOderLeer(wert) {
	if (wert === void 0) return void 0;
	const roh = wert.trim();
	if (!roh) return "";
	const norm = bundeslandNormalisieren(roh);
	if (!norm) return nein$9(`Unbekanntes Bundesland: „${roh}“.`);
	return norm;
}
const nein$9 = (fehler) => ({ fehler });
const text$14 = (v) => toText(v).trim();
/**
* Eine Zahl aus dem Formular. `vbaZahl` liest sie wie Excel auf einem
* deutschen System - Punkt als Tausender-, Komma als Dezimalzeichen. Leer
* bleibt leer, damit sich eine Zelle auch wieder raeumen laesst.
*/
function zahlOderLeer$1(wert, feld) {
	const t = (wert ?? "").trim();
	if (t === "") return "";
	const n = vbaZahl(t);
	if (n === null) return nein$9(`${feld}: „${t}" ist keine Zahl.`);
	return n;
}
function tabelle$2(doc) {
	return doc.sheets.OBJEKTE;
}
const zeileMitNummer$5 = (tab, nr) => tab.rows.find((r) => r._row === nr);
/** Alle vergebenen Objektnummern in normalisierter Form - ohne die eigene Zeile. */
function belegteNummern(tab, ausser) {
	const belegt = /* @__PURE__ */ new Set();
	for (const r of tab.rows) {
		if (r === ausser) continue;
		const k = objektSchluessel(zelle(tab, r, O.nr));
		if (k) belegt.add(k);
	}
	return belegt;
}
/**
* Eine Wohnung anlegen (zeilenNr = null) oder aendern.
*
* Die Objektnummer selbst laesst sich aendern, solange sie frei ist; an ihr
* haengen aber die Mietverhaeltnisse (ueber DATEN.obj), die Nebenkosten und
* der Umsatz. Wer sie aendert, muss die Verweise mitziehen - deshalb nennt der
* Bericht die alte Nummer.
*/
function objektSetzen(doc, zeilenNr, felder, umgebung) {
	const tab = tabelle$2(doc);
	if (!tab) return nein$9(blattFehlt("OBJEKTE"));
	const objNr = felder.objNr.trim();
	if (!objNr) return nein$9("Ohne Objektnummer lässt sich die Wohnung nichts zuordnen.");
	const z = zeilenNr === null ? void 0 : zeileMitNummer$5(tab, zeilenNr);
	if (zeilenNr !== null && !z) return nein$9(zeileWeg("OBJEKTE"));
	if (belegteNummern(tab, z).has(objektSchluessel(objNr))) return nein$9(`Die Objektnummer „${objNr}" gibt es schon. Doppelte Nummern führen zu falschen Sollmieten, weil das Mietverhältnis dann die Fläche der fremden Wohnung erbt.`);
	const tgPlatz = (felder.tgPlatz ?? "").trim();
	if (tgPlatz && tgSchluessel(tgPlatz) !== tgSchluessel(z ? zelle(tab, z, O.tg) : "") && belegteStellplaetze(tab, z).has(tgSchluessel(tgPlatz))) return nein$9(`Den Stellplatz ${tgPlatz} gibt es schon – an einer anderen Wohnung oder als eigener Stellplatz.`);
	const zahlen = [
		[
			O.zimmer,
			felder.zimmer,
			"Zimmeranzahl"
		],
		[
			O.flaeche,
			felder.flaeche,
			"Wohnfläche"
		],
		[
			O.balkon,
			felder.balkon,
			"Balkon"
		],
		[
			O.qmPreis,
			felder.qmPreis,
			"Quadratmeterpreis"
		],
		[
			O.nkQm,
			felder.nkQm,
			"Nebenkosten je m²"
		]
	];
	const geprueft = [];
	for (const [spalte, wert, name] of zahlen) {
		const w = zahlOderLeer$1(wert, name);
		if (typeof w === "object" && w !== null && "fehler" in w) return w;
		geprueft.push([spalte, w]);
	}
	const nutzung = felder.nutzungsart === void 0 ? void 0 : felder.nutzungsart.trim().toUpperCase() || "WOHNEN";
	if (nutzung !== void 0 && !NUTZUNGSARTEN.includes(nutzung)) return nein$9(`Unbekannte Nutzungsart: ${felder.nutzungsart}`);
	if (nutzung === "WOHNEN" && z) {
		const optionen = optionenAnObjekt(doc, text$14(zelle(tab, z, O.nr)));
		if (optionen.length > 0) return nein$9(`Für ${optionen.join(", ")} gilt eine Umsatzsteuer-Option. Wohnraum ist steuerfrei – erst die Option beim Mietverhältnis beenden (Satz 0 ab einem Datum), dann die Nutzungsart ändern.`);
	}
	const alteNr = z ? text$14(zelle(tab, z, O.nr)) : "";
	const zeile = z ?? new Anhaenger(tab).neu();
	setze(tab, zeile, O.nr, objNr);
	setze(tab, zeile, O.haus, (felder.haus ?? "").trim());
	setze(tab, zeile, O.wohnung, (felder.wohnung ?? "").trim());
	setze(tab, zeile, O.lage, (felder.lage ?? "").trim());
	for (const [spalte, wert] of geprueft) setze(tab, zeile, spalte, wert);
	setze(tab, zeile, O.zaehler, (felder.zaehler ?? "").trim());
	setze(tab, zeile, O.tg, (felder.tgPlatz ?? "").trim());
	setze(tab, zeile, O.adresse, (felder.adresse ?? "").trim());
	setze(tab, zeile, O.plzOrt, (felder.plzOrt ?? "").trim());
	if (felder.verfuegbarAb !== void 0) setze(tab, zeile, spalteMitKopf(tab, SPALTE_VERFUEGBAR, VERFUEGBAR_INDEX), felder.verfuegbarAb.trim());
	if (nutzung !== void 0) {
		const spalte = nutzung === "WOHNEN" ? kopfSpalte(tab, SPALTE_NUTZUNGSART) : spalteMitKopf(tab, SPALTE_NUTZUNGSART);
		if (spalte !== void 0) setze(tab, zeile, spalte, nutzung === "WOHNEN" ? "" : nutzung);
	}
	logAktion(doc, umgebung, "OBJEKTE", zeilenNr === null ? "Wohnung angelegt" : "Wohnung geaendert", "", `${objNr}${alteNr && alteNr !== objNr ? ` (vorher ${alteNr})` : ""} | ${(felder.haus ?? "").trim()}`);
	return { bericht: zeilenNr === null ? `${objNr} angelegt` : alteNr && alteNr !== objNr ? `${alteNr} heißt jetzt ${objNr} – Mietverhältnisse, Umlagezeilen der Nebenkosten und Vorauszahlungen, die noch die alte Nummer nennen, bitte anpassen` : `${objNr} geändert` };
}
/**
* Eine Wohnung entfernen. Haengen Mietverhaeltnisse daran, bleibt sie stehen:
* ohne ihre Zeile verloeren sie Flaeche und Quadratmeterpreis, und die
* Gesamtflaeche der Wirtschaftseinheit stimmte nicht mehr.
*/
function objektEntfernen(doc, zeilenNr, umgebung) {
	const tab = tabelle$2(doc);
	if (!tab) return nein$9(blattFehlt("OBJEKTE"));
	const z = zeileMitNummer$5(tab, zeilenNr);
	if (!z) return nein$9(zeileWeg("OBJEKTE"));
	const objNr = text$14(zelle(tab, z, O.nr));
	const k = objektSchluessel(objNr);
	const haus = objektSchluessel(`${text$14(zelle(tab, z, O.haus))}${text$14(zelle(tab, z, O.wohnung))}`);
	const haengt = [...doc.sheets.DATEN.rows, ...doc.sheets.ARCHIV.rows].filter((mv) => {
		const mk = objektSchluessel(mv.obj);
		return mk !== "" && (mk === k || mk === haus);
	});
	if (haengt.length > 0) return nein$9(`An ${objNr} hängen noch ${haengt.length} Mietverhältnis(se) (${haengt.slice(0, 3).map((mv) => toText(mv.id)).join(", ")}${haengt.length > 3 ? " …" : ""}). Ohne die Zeile verlieren sie Fläche und Quadratmeterpreis.`);
	tab.rows.splice(tab.rows.indexOf(z), 1);
	tab.rowCount = tab.rows.length;
	logAktion(doc, umgebung, "OBJEKTE", "Wohnung entfernt", "", objNr);
	return { bericht: `${objNr} entfernt` };
}
/** Hängen Mietverhältnisse (laufend oder im Archiv) an dieser Wohnungszeile? Dann darf sie nicht weg. */
function mvAnZeile(doc, tab, z) {
	const k = objektSchluessel(zelle(tab, z, O.nr));
	const haus = objektSchluessel(`${text$14(zelle(tab, z, O.haus))}${text$14(zelle(tab, z, O.wohnung))}`);
	return [...doc.sheets.DATEN.rows, ...doc.sheets.ARCHIV.rows].filter((mv) => {
		const mk = objektSchluessel(mv.obj);
		return mk !== "" && (mk === k || mk === haus);
	}).map((mv) => toText(mv.id));
}
/** Was „Haus entfernen“ täte - ohne etwas zu ändern. Nur der genaue Hausname zählt. */
function hausEntfernenVorschau(doc, haus) {
	const tab = tabelle$2(doc);
	if (!tab) return nein$9(blattFehlt("OBJEKTE"));
	const zeilen = tab.rows.filter((r) => gleichesHaus(zelle(tab, r, O.haus), haus));
	if (zeilen.length === 0) return nein$9(`Ein Haus „${haus.trim()}“ gibt es nicht.`);
	const v = {
		haus: text$14(zelle(tab, zeilen[0], O.haus)),
		wohnungen: [],
		stellplaetze: [],
		bleibt: []
	};
	for (const z of zeilen) {
		const nr = text$14(zelle(tab, z, O.nr));
		if (nr) {
			const mvs = mvAnZeile(doc, tab, z);
			if (mvs.length) v.bleibt.push({
				nr,
				grund: `Mietverhältnis ${mvs.slice(0, 2).join(", ")}${mvs.length > 2 ? " …" : ""}`
			});
			else v.wohnungen.push(nr);
			continue;
		}
		const tg = text$14(zelle(tab, z, O.tg));
		if (!tg) continue;
		const gebrauch = stellplatzInGebrauch(doc, tg);
		if (gebrauch) v.bleibt.push({
			nr: tg,
			grund: gebrauch
		});
		else v.stellplaetze.push(tg);
	}
	return v;
}
/**
* Ein Haus entfernen: alle Wohnungen ohne Mietverhältnis und alle Stellplätze, die nichts mehr verwendet, dazu - wenn
* danach nichts mehr übrig ist - Kaufdatum und Kaufpreis aus HAEUSER. Was noch gebraucht wird, bleibt stehen; der
* Bericht nennt es. Gedacht für versehentlich doppelt angelegte Häuser.
*/
function hausEntfernen(doc, haus, umgebung) {
	const v = hausEntfernenVorschau(doc, haus);
	if ("fehler" in v) return v;
	const tab = tabelle$2(doc);
	const weg = /* @__PURE__ */ new Set([...v.wohnungen.map((n) => `nr|${objektSchluessel(n)}`), ...v.stellplaetze.map((n) => `tg|${n.toUpperCase()}`)]);
	const vorher = tab.rows.length;
	tab.rows = tab.rows.filter((z) => {
		if (!gleichesHaus(zelle(tab, z, O.haus), haus)) return true;
		const nr = text$14(zelle(tab, z, O.nr));
		return !(nr ? weg.has(`nr|${objektSchluessel(nr)}`) : weg.has(`tg|${text$14(zelle(tab, z, O.tg)).toUpperCase()}`));
	});
	tab.rowCount = tab.rows.length;
	const entfernt = vorher - tab.rows.length;
	if (v.bleibt.length === 0) {
		const h = tabelle$3(doc, HAEUSER);
		if (h) {
			h.rows = h.rows.filter((r) => !gleichesHaus(zelleKopf(h, r, "Haus"), haus));
			h.rowCount = h.rows.length;
		}
	}
	logAktion(doc, umgebung, "OBJEKTE", "Haus entfernt", "", `${v.haus} | ${v.wohnungen.length} Wohnungen, ${v.stellplaetze.length} Stellplätze${v.bleibt.length ? ` | bleibt: ${v.bleibt.map((b) => b.nr).join(", ")}` : ""}`);
	return {
		entfernt,
		bericht: `„${v.haus}“: ${v.wohnungen.length} Wohnung${v.wohnungen.length === 1 ? "" : "en"}${v.stellplaetze.length ? ` und ${v.stellplaetze.length} Stellplatz/Stellplätze` : ""} entfernt.` + (v.bleibt.length ? ` Stehen geblieben, weil noch verwendet: ${v.bleibt.map((b) => `${b.nr} (${b.grund})`).join(", ")}.` : " Das Haus ist damit weg.")
	};
}
/** Die Nummern erzeugen und gegen den Bestand pruefen, bevor etwas geschrieben wird. */
function hausVorschau(doc, eingabe) {
	const tab = tabelle$2(doc);
	if (!tab) return nein$9(blattFehlt("OBJEKTE"));
	const haus = eingabe.haus.trim();
	if (!haus) return nein$9("Ohne Bezeichnung lässt sich das Haus nicht zuordnen.");
	const praefix = eingabe.praefix.trim().toUpperCase();
	if (!praefix) return nein$9("Ohne Kürzel entstehen keine Objektnummern.");
	const startNr = Math.trunc(eingabe.startNr);
	if (!Number.isFinite(startNr) || startNr < 1) return nein$9("Die laufende Nummer beginnt bei 1.");
	const stellen = Math.trunc(eingabe.stellen ?? 3);
	if (!Number.isFinite(stellen) || stellen < 1 || stellen > 5) return nein$9("Die laufende Nummer hat 1 bis 5 Stellen.");
	const zeilen = [];
	let lfd = startNr;
	for (const etage of ETAGEN) {
		const anzahl = Math.trunc(eingabe.anzahl[etage.id] ?? 0);
		if (!Number.isFinite(anzahl) || anzahl < 0) return nein$9(`${etage.lage}: bitte eine Anzahl ab 0 angeben.`);
		for (let k = 0; k < anzahl; k++) {
			const nummer = String(lfd).padStart(stellen, "0");
			zeilen.push({
				objNr: `${praefix}${etage.kuerzel}${nummer}`,
				wohnung: `${etage.wPraefix}${nummer}`,
				lage: etage.lage
			});
			lfd++;
		}
	}
	if (zeilen.length === 0) return nein$9("Keine Wohnungen angegeben.");
	if (zeilen.length > 200) return nein$9("Mehr als 200 Wohnungen auf einmal – bitte in kleineren Schritten anlegen.");
	const belegt = belegteNummern(tab);
	const inDieserAnlage = /* @__PURE__ */ new Set();
	const konflikte = [];
	for (const z of zeilen) {
		const k = objektSchluessel(z.objNr);
		if (belegt.has(k)) konflikte.push(`${z.objNr} – gibt es bereits`);
		else if (inDieserAnlage.has(k)) konflikte.push(`${z.objNr} – doppelt in dieser Anlage`);
		else inDieserAnlage.add(k);
	}
	return {
		zeilen,
		konflikte,
		hausVorhanden: tab.rows.some((r) => text$14(zelle(tab, r, O.haus)).toUpperCase() === haus.toUpperCase())
	};
}
/**
* Ein ganzes Haus anlegen: alle Wohnungen einer Etage nacheinander,
* fortlaufend nummeriert. Gibt es eine der Nummern schon, wird NICHTS
* geschrieben - eine halb angelegte Etage waere schlimmer als keine.
*
* Flaeche, Zimmerzahl und Zaehler-Nr. traegt man danach je Wohnung nach; das
* sagt auch Excel am Ende seines Laufs.
*/
function hausAnlegen(doc, eingabe, umgebung) {
	const vorschau = hausVorschau(doc, eingabe);
	if ("fehler" in vorschau) return vorschau;
	if (vorschau.konflikte.length > 0) return nein$9(`Es wurde nichts angelegt. Diese Objektnummern gäbe es doppelt: ${vorschau.konflikte.join(", ")}`);
	const tab = tabelle$2(doc);
	if (!tab) return nein$9(blattFehlt("OBJEKTE"));
	const qm = zahlOderLeer$1(eingabe.qmPreis, "Quadratmeterpreis");
	if (typeof qm === "object" && qm !== null && "fehler" in qm) return qm;
	const nk = zahlOderLeer$1(eingabe.nkQm, "Nebenkosten je m²");
	if (typeof nk === "object" && nk !== null && "fehler" in nk) return nk;
	const kaufpreis = zahlOderLeer$1(eingabe.kaufpreis, "Kaufpreis");
	if (typeof kaufpreis === "object" && kaufpreis !== null && "fehler" in kaufpreis) return kaufpreis;
	const bundesland = bundeslandOderLeer(eingabe.bundesland);
	if (typeof bundesland === "object" && bundesland !== null && "fehler" in bundesland) return bundesland;
	const bauform = bauformOderLeer(eingabe.bauform);
	if (typeof bauform === "object") return bauform;
	const kaufdatum = (eingabe.kaufdatum ?? "").trim();
	const verfuegbar = (eingabe.verfuegbarAb ?? "").trim() || kaufdatum;
	const spVerfuegbar = verfuegbar ? spalteMitKopf(tab, SPALTE_VERFUEGBAR, VERFUEGBAR_INDEX) : 0;
	const anhang = new Anhaenger(tab);
	for (const z of vorschau.zeilen) {
		const zeile = anhang.neu();
		setze(tab, zeile, O.nr, z.objNr);
		setze(tab, zeile, O.haus, eingabe.haus.trim());
		setze(tab, zeile, O.wohnung, z.wohnung);
		setze(tab, zeile, O.lage, z.lage);
		setze(tab, zeile, O.qmPreis, qm);
		setze(tab, zeile, O.nkQm, nk);
		setze(tab, zeile, O.adresse, (eingabe.adresse ?? "").trim());
		setze(tab, zeile, O.plzOrt, (eingabe.plzOrt ?? "").trim());
		if (verfuegbar) setze(tab, zeile, spVerfuegbar, verfuegbar);
	}
	if (kaufdatum || kaufpreis !== "" || bundesland || bauform) hausDatenSchreiben(doc, eingabe.haus.trim(), {
		...kaufdatum ? { kaufdatum } : {},
		...kaufpreis !== "" ? { kaufpreis } : {},
		...bundesland ? { bundesland } : {},
		...bauform ? { bauform } : {}
	});
	const erste = vorschau.zeilen[0].objNr;
	const letzte = vorschau.zeilen[vorschau.zeilen.length - 1].objNr;
	logAktion(doc, umgebung, "OBJEKTE", "Haus angelegt", "", `${eingabe.haus.trim()} | ${vorschau.zeilen.length} Wohnungen | ${erste} bis ${letzte}`);
	return {
		angelegt: vorschau.zeilen.length,
		bericht: `${vorschau.zeilen.length} Wohnungen angelegt (${erste} bis ${letzte}). Zimmeranzahl, Wohnfläche, Balkon und Zähler-Nr. bitte je Wohnung nachtragen.`
	};
}
const gleichText = (a, b) => text$14(a).toUpperCase() === text$14(b).toUpperCase();
/** Wie Mod_Nebenkosten.NkNorm: Adressen ohne Leerzeichen, Punkte und Kommas. */
const adressNorm = (v) => text$14(v).replace(/[ .,]/g, "").toUpperCase();
/**
* Ein Haus als Ganzes aendern: Bezeichnung, Adresse, PLZ/Ort und auf Wunsch
* die Preise aller Wohnungen.
*
* Die Bezeichnung steht nicht nur in OBJEKTE: jedes Mietverhaeltnis traegt
* sie (DATEN/ARCHIV "haus", Filter in Dashboard, Kaution, Zahlungsuebersicht),
* ebenso Pruefristen und ihre Historie und die Haeuserliste einer WEG. Sie
* ziehen hier mit.
*
* Die Adresse ist der Schluessel zur Wirtschaftseinheit der Nebenkosten
* (WIRTSCHAFTSEINHEIT Spalte 2). Aendert sie sich, zieht der Eintrag dort mit -
* sonst faellt das Haus still aus der Abrechnung. Nicht, wenn ein anderes Haus
* dieselbe alte Adresse weiter fuehrt.
*
* Das Kuerzel der Objektnummern bleibt: an der Objektnummer haengen MV-IDs,
* Nebenkosten, Minderungen und Maengel.
*/
function hausAendern(doc, altHaus, aenderung, umgebung) {
	const tab = tabelle$2(doc);
	if (!tab) return nein$9(blattFehlt("OBJEKTE"));
	const alt = altHaus.trim();
	const neu = aenderung.haus.trim();
	if (!alt) return nein$9("Welches Haus? Die Bezeichnung fehlt.");
	if (!neu) return nein$9("Ohne Bezeichnung lässt sich das Haus nicht zuordnen.");
	const zeilenAlt = tab.rows.filter((r) => objektSchluessel(zelle(tab, r, O.haus)) === objektSchluessel(alt));
	if (zeilenAlt.length === 0) return nein$9(`Das Haus „${alt}“ steht nicht (mehr) unter „Objekte“.`);
	const umbenannt = neu !== alt;
	if (umbenannt && objektSchluessel(neu) !== objektSchluessel(alt)) {
		if (tab.rows.some((r) => objektSchluessel(zelle(tab, r, O.haus)) === objektSchluessel(neu))) return nein$9(`Ein Haus „${neu}" gibt es schon. Zwei Häuser zusammenzulegen geht hier nicht – bitte eine andere Bezeichnung wählen.`);
	}
	const qm = zahlOderLeer$1(aenderung.qmPreis, "Quadratmeterpreis");
	if (typeof qm === "object" && qm !== null && "fehler" in qm) return qm;
	const nk = zahlOderLeer$1(aenderung.nkQm, "Nebenkosten je m²");
	if (typeof nk === "object" && nk !== null && "fehler" in nk) return nk;
	const adresse = (aenderung.adresse ?? "").trim();
	const plzOrt = (aenderung.plzOrt ?? "").trim();
	const kaufpreis = aenderung.kaufpreis === void 0 ? void 0 : zahlOderLeer$1(aenderung.kaufpreis, "Kaufpreis");
	if (typeof kaufpreis === "object" && kaufpreis !== null && "fehler" in kaufpreis) return kaufpreis;
	const bundesland = bundeslandOderLeer(aenderung.bundesland);
	if (typeof bundesland === "object" && bundesland !== null && "fehler" in bundesland) return bundesland;
	const bauform = bauformOderLeer(aenderung.bauform);
	if (typeof bauform === "object") return bauform;
	const kaufdatum = aenderung.kaufdatum === void 0 ? void 0 : aenderung.kaufdatum.trim();
	const wohnungen = zeilenAlt.filter((r) => text$14(zelle(tab, r, O.nr)));
	const alteAdressen = new Set(wohnungen.map((r) => text$14(zelle(tab, r, O.adresse))).filter(Boolean));
	for (const r of zeilenAlt) {
		setze(tab, r, O.haus, neu);
		if (!text$14(zelle(tab, r, O.nr))) continue;
		if (adresse) setze(tab, r, O.adresse, adresse);
		if (plzOrt) setze(tab, r, O.plzOrt, plzOrt);
		if (qm !== "") setze(tab, r, O.qmPreis, qm);
		if (nk !== "") setze(tab, r, O.nkQm, nk);
	}
	const teile = [];
	if (umbenannt) {
		let mvs = 0;
		for (const name of ["DATEN", "ARCHIV"]) {
			const t = doc.sheets[name];
			const sp = t.columns.find((c) => c.key === "haus")?.index;
			if (sp === void 0) continue;
			for (const r of t.rows) if (gleichText(zelle(t, r, sp), alt)) {
				setze(t, r, sp, neu);
				mvs++;
			}
		}
		let fristen = 0;
		for (const name of ["INSTANDHALTUNG_DATEN", "INSTANDHALTUNG_HIST"]) {
			const t = tabelle$3(doc, name);
			if (!t || kopfSpalte(t, "Haus") === void 0) continue;
			for (const r of t.rows) if (gleichText(zelleKopf(t, r, "Haus"), alt)) {
				setzeKopf(t, r, "Haus", neu);
				fristen++;
			}
		}
		const weg = portalBlatt(doc, "WEG");
		let gemeinschaft = "";
		for (const r of weg?.rows ?? []) {
			const liste = text$14(zelle(weg, r, W.haeuser)).split(/[;,]/).map((h) => h.trim()).filter(Boolean);
			if (!liste.some((h) => objektSchluessel(h) === objektSchluessel(alt))) continue;
			setze(weg, r, W.haeuser, liste.map((h) => objektSchluessel(h) === objektSchluessel(alt) ? neu : h).join(", "));
			gemeinschaft = text$14(zelle(weg, r, W.name));
		}
		teile.push(`umbenannt in „${neu}"`, `${mvs} Mietverhältnis(se)`, ...fristen ? [`${fristen} Prüffrist-Eintrag/-Einträge`] : [], ...gemeinschaft ? [`Gemeinschaft ${gemeinschaft}`] : []);
	}
	if (adresse) {
		const we = tabelle$3(doc, "WIRTSCHAFTSEINHEIT");
		let gezogen = 0;
		for (const altAdr of alteAdressen) {
			if (adressNorm(altAdr) === adressNorm(adresse)) continue;
			if (tab.rows.some((r) => text$14(zelle(tab, r, O.nr)) && adressNorm(zelle(tab, r, O.adresse)) === adressNorm(altAdr)) || !we) continue;
			for (const r of we.rows) if (adressNorm(zelle(we, r, 2)) === adressNorm(altAdr)) {
				setze(we, r, 2, adresse);
				gezogen++;
			}
		}
		teile.push(`Adresse ${adresse}${gezogen ? ` (Wirtschaftseinheit mitgezogen)` : ""}`);
	}
	if (plzOrt) teile.push(`PLZ/Ort ${plzOrt}`);
	if (qm !== "" || nk !== "") teile.push(`Preise für ${wohnungen.length} Wohnung(en)`);
	const vorher = hausStandAus(doc, alt);
	const kaufGeaendert = kaufdatum !== void 0 && kaufdatum !== vorher.kaufdatum || kaufpreis !== void 0 && kaufpreis !== vorher.kaufpreis;
	const blGeaendert = bundesland !== void 0 && bundesland !== vorher.bundesland;
	const formGeaendert = bauform !== void 0 && bauform !== vorher.bauform;
	if (kaufGeaendert || blGeaendert || formGeaendert || umbenannt) hausDatenSchreiben(doc, neu, {
		...kaufdatum !== void 0 ? { kaufdatum } : {},
		...kaufpreis !== void 0 ? { kaufpreis } : {},
		...bundesland !== void 0 ? { bundesland } : {},
		...formGeaendert ? { bauform } : {}
	}, alt);
	if (blGeaendert) {
		const spObjBl = kopfSpalte(tab, "Bundesland");
		if (spObjBl !== void 0) for (const r of wohnungen) setze(tab, r, spObjBl, bundesland);
		teile.push(bundesland ? `Bundesland ${bundesland}` : "Bundesland geleert");
	}
	if (formGeaendert) teile.push(bauform ? `Bauform ${BAUFORMEN[bauform]}` : "Bauform automatisch");
	if (kaufdatum !== void 0 && kaufdatum !== vorher.kaufdatum) teile.push(kaufdatum ? `Kaufdatum ${kaufdatum}` : "Kaufdatum geleert");
	if (kaufpreis !== void 0 && kaufpreis !== vorher.kaufpreis) teile.push(kaufpreis === "" ? "Kaufpreis geleert" : `Kaufpreis ${kaufpreis}`);
	if (aenderung.verfuegbarFuerAlle && kaufdatum) {
		const sp = spalteMitKopf(tab, SPALTE_VERFUEGBAR, VERFUEGBAR_INDEX);
		for (const r of wohnungen) setze(tab, r, sp, kaufdatum);
		teile.push(`verfügbar ab ${kaufdatum} für ${wohnungen.length} Wohnung(en)`);
	}
	if (teile.length === 0) return { bericht: "Nichts geändert." };
	logAktion(doc, umgebung, "OBJEKTE", "Haus geaendert", "", `${alt} | ${teile.join(" | ")}`);
	return { bericht: `${alt}: ${teile.join(", ")}` };
}
/** Kaufdatum, Kaufpreis, Bundesland und Bauform wie im Blatt HAEUSER - "" wenn nichts steht. */
function hausStandAus(doc, haus) {
	const tab = tabelle$3(doc, HAEUSER);
	const k = objektSchluessel(haus);
	const z = tab ? tab.rows.find((r) => objektSchluessel(zelleKopf(tab, r, "Haus")) === k) : void 0;
	if (!tab || !z) return {
		kaufdatum: "",
		kaufpreis: "",
		bundesland: "",
		bauform: ""
	};
	const preis = vbaZahl(zelleKopf(tab, z, "Kaufpreis"));
	const bl = bundeslandNormalisieren(zelleKopf(tab, z, "Bundesland")) ?? "";
	return {
		kaufdatum: text$14(zelleKopf(tab, z, "Kaufdatum")),
		kaufpreis: preis ?? "",
		bundesland: bl,
		bauform: bauformAus(zelleKopf(tab, z, "Bauform")) ?? ""
	};
}
const tgSchluessel = (v) => text$14(v).toUpperCase();
function belegteStellplaetze(tab, ausser) {
	const s = /* @__PURE__ */ new Set();
	for (const r of tab.rows) {
		if (r === ausser) continue;
		const k = tgSchluessel(zelle(tab, r, O.tg));
		if (k) s.add(k);
	}
	return s;
}
/** Die Nummern erzeugen und gegen alle vorhandenen Stellplaetze pruefen. */
function stellplatzVorschau(doc, e) {
	const tab = tabelle$2(doc);
	if (!tab) return nein$9(blattFehlt("OBJEKTE"));
	if (!e.haus.trim()) return nein$9("Zu welchem Haus gehören die Stellplätze?");
	const anzahl = Math.trunc(e.anzahl);
	if (!Number.isFinite(anzahl) || anzahl < 1) return nein$9("Bitte mindestens einen Stellplatz angeben.");
	if (anzahl > 200) return nein$9("Mehr als 200 Stellplätze auf einmal – bitte in kleineren Schritten anlegen.");
	const start = Math.trunc(e.startNr);
	if (!Number.isFinite(start) || start < 0) return nein$9("Die erste Nummer fehlt.");
	const stellen = Math.trunc(e.stellen ?? 3);
	if (!Number.isFinite(stellen) || stellen < 1 || stellen > 5) return nein$9("Die Nummer hat 1 bis 5 Stellen.");
	const zusatz = (e.zusatz ?? "").trim();
	const nummern = Array.from({ length: anzahl }, (_, i) => `${e.kuerzel.trim()}${String(start + i).padStart(stellen, "0")}${zusatz ? ` (${zusatz})` : ""}`);
	const belegt = belegteStellplaetze(tab);
	return {
		nummern,
		konflikte: nummern.filter((n) => belegt.has(tgSchluessel(n)))
	};
}
/**
* Stellplaetze anlegen, die an keiner Wohnung haengen: eigene Zeilen in
* OBJEKTE mit Haus und TG_Platz, ohne Objektnummer. So liest Excel sie
* ebenfalls (Auswahlliste aus Spalte K aller Zeilen); Nebenkosten, Umsatz und
* die Wohnungsliste ueberspringen Zeilen ohne Objektnummer.
*/
function stellplaetzeAnlegen(doc, e, umgebung) {
	const v = stellplatzVorschau(doc, e);
	if ("fehler" in v) return v;
	if (v.konflikte.length > 0) return nein$9(`Es wurde nichts angelegt. Diese Stellplätze gibt es schon: ${v.konflikte.join(", ")}`);
	const tab = tabelle$2(doc);
	const anhang = new Anhaenger(tab);
	for (const nr of v.nummern) {
		const z = anhang.neu();
		setze(tab, z, O.haus, e.haus.trim());
		setze(tab, z, O.lage, LAGE_STELLPLATZ);
		setze(tab, z, O.tg, nr);
	}
	logAktion(doc, umgebung, "OBJEKTE", "Stellplaetze angelegt", "", `${e.haus.trim()} | ${v.nummern.length} | ${v.nummern[0]} bis ${v.nummern.at(-1)}`);
	return {
		angelegt: v.nummern.length,
		bericht: `${v.nummern.length} Stellplatz/Stellplätze angelegt (${v.nummern[0]}${v.nummern.length > 1 ? ` bis ${v.nummern.at(-1)}` : ""}).`
	};
}

// ../Portal-ki/lib/calc/mahnwesen.ts
/**
* Mahnstufen und Fristen - Nachbau von Mod_Mahnung.bas.
*
* Die Leiter: Erinnerung ab 5 Tagen, 1. Mahnung ab 14, letzte Mahnung ab 30,
* Abmahnung mit Kuendigungsandrohung, sobald die Schwelle aus Paragraph 543
* BGB erreicht ist (siehe lib/calc/verzug.ts). "S" (Unpuenktlichkeit) steht
* neben der Leiter, nicht auf ihr, und hat deshalb einen niedrigen Rang.
*
* Gezaehlt wird nur die LAUFENDE Episode: Mahnungen, die vor der Faelligkeit
* des aeltesten heute offenen Monats liegen, gehoeren zu einem abgeschlossenen
* Rueckstand und zaehlen nicht mehr.
*/
const MAHN_AB_0 = 5;
const MAHN_AB_1 = 14;
const MAHN_AB_2 = 30;
const FRIST_TAGE = {
	"0": 7,
	"1": 10,
	"2": 7,
	"3": 7,
	S: 7
};
const STUFE_TEXT = {
	"0": "Zahlungserinnerung",
	"1": "1. Mahnung",
	"2": "letzte Mahnung",
	"3": "Abmahnung mit Kündigungsandrohung",
	S: "Abmahnung wegen unpünktlicher Zahlung"
};
function istMahnStufe(value) {
	return [
		"0",
		"1",
		"2",
		"3",
		"S"
	].includes(toText(value).toUpperCase());
}
function mahnStufeText(stufe) {
	const key = toText(stufe).toUpperCase();
	return istMahnStufe(key) ? STUFE_TEXT[key] : "";
}
function mahnFristTage(stufe) {
	const key = toText(stufe).toUpperCase();
	return istMahnStufe(key) ? FRIST_TAGE[key] : FRIST_TAGE["1"];
}
/** "S" steht neben der Leiter und bekommt deshalb denselben Rang wie "0". */
function mahnRang(stufe) {
	switch (toText(stufe).toUpperCase()) {
		case "0":
		case "S": return 0;
		case "1": return 1;
		case "2": return 2;
		case "3": return 3;
		default: return -1;
	}
}
/** Welche Stufe waere nach so vielen Tagen faellig? null = noch keine. */
function mahnStufeNachTagen(tage) {
	if (tage >= 30) return 2;
	if (tage >= 14) return 1;
	if (tage >= 5) return 0;
	return null;
}
function leseMahnungen(doc) {
	return doc.sheets.MAHNUNG.rows.map((row) => ({
		mvId: toText(row["MV-ID"]),
		datum: parseCellDate(row.Datum),
		stufe: toText(row.Stufe).toUpperCase(),
		betrag: typeof row.Betrag === "number" ? row.Betrag : Number(toText(row.Betrag).replace(",", ".")) || 0,
		monate: toText(row.Monate),
		frist: parseCellDate(row["Frist bis"]),
		notiz: toText(row.Notiz),
		status: toText(row.Status).toUpperCase(),
		row
	}));
}
/**
* Hoechste Stufe der laufenden Episode. `seit` ist die Faelligkeit des
* aeltesten offenen Monats; null heisst "alles zaehlen".
*/
function mahnStufeAktuell(mvId, seit, mahnungen) {
	let beste = null;
	let besterRang = -1;
	for (const eintrag of mahnungen) {
		if (eintrag.mvId.toUpperCase() !== mvId.toUpperCase()) continue;
		if (eintrag.status === "ZURUECKGENOMMEN") continue;
		if (!eintrag.datum) continue;
		if (seit && dateKey(eintrag.datum) < dateKey(seit)) continue;
		const rang = mahnRang(eintrag.stufe);
		const juenger = beste !== null && dateKey(eintrag.datum) >= dateKey(beste.datum);
		if (rang > besterRang || rang === besterRang && juenger) {
			besterRang = rang;
			beste = {
				stufe: eintrag.stufe,
				datum: eintrag.datum,
				frist: eintrag.frist,
				notiz: eintrag.notiz
			};
		}
	}
	return beste;
}
function mahnNaechsterSchritt(tage, kuendigung, letzte) {
	if (kuendigung) {
		if (toText(letzte).toUpperCase() === "3") return {
			stufe: null,
			text: "abgemahnt – Kündigung prüfen"
		};
		return {
			stufe: "3",
			text: STUFE_TEXT["3"]
		};
	}
	const habe = letzte ? mahnRang(letzte) : -1;
	const faellig = mahnStufeNachTagen(tage);
	if (faellig !== null && faellig > habe) {
		const stufe = String(faellig);
		return {
			stufe,
			text: STUFE_TEXT[stufe]
		};
	}
	const naechste = habe + 1;
	if (naechste > 2) return {
		stufe: null,
		text: "Frist abwarten"
	};
	const abTag = naechste === 0 ? 5 : naechste === 1 ? 14 : 30;
	return {
		stufe: null,
		text: `${STUFE_TEXT[String(naechste)]} ab Tag ${abTag}`,
		abTag
	};
}
/** Freitext fuer die Spalte "Monate" im Blatt MAHNUNG. */
function monateText(stand) {
	if (stand.monateOffen === 0) return "";
	const monat = stand.monateOffen === 1 ? "Monat" : "Monate";
	return stand.aeltesterMonat ? `${stand.monateOffen} ${monat} ab ${stand.aeltesterMonat}` : `${stand.monateOffen} ${monat}`;
}
function mahnVorschlag(stand, mahnungen) {
	const aktuell = mahnStufeAktuell(stand.mvId, stand.aeltesteFaelligkeit, mahnungen);
	return {
		stand,
		aktuell,
		naechster: stand.kalenderGesichert ? mahnNaechsterSchritt(stand.tage, stand.kuendigungsgrund !== "", aktuell?.stufe ?? null) : {
			stufe: null,
			text: stand.kalenderHinweis
		}
	};
}
/** Frist eines heute erfassten Schreibens. */
function fristBis(stufe, datum) {
	const d = new Date(Date.UTC(datum.y, datum.m - 1, datum.d + mahnFristTage(stufe)));
	return {
		y: d.getUTCFullYear(),
		m: d.getUTCMonth() + 1,
		d: d.getUTCDate()
	};
}

// ../Portal-ki/lib/calc/minderung.ts
/**
* Mietminderungen - die Regeln hinter dem Minderungs-Dialog im NEU-Tab
* (Mod_Mietmindeurng.MinderungAnlegen).
*
* Eine Minderung ist ein Eurobetrag je Monat, keine Quote: Miete und
* Tiefgarage werden getrennt gekuerzt, weil nur derjenige weiss, wie viel
* auf den Stellplatz entfaellt, der die Minderung vereinbart hat.
*
* Erfasst wird ein Zeitraum; Excel schreibt daraus je Monat eine Zeile in
* MINDERUNG (Schluessel MV-ID + Jahr + Monat). Das Portal legt die Zeilen
* nicht selbst an - es prueft nur vorab, was Excel sonst ablehnen wuerde.
*/
const MONATSNAMEN = [
	"Januar",
	"Februar",
	"März",
	"April",
	"Mai",
	"Juni",
	"Juli",
	"August",
	"September",
	"Oktober",
	"November",
	"Dezember"
];
const monatSchluessel = (m) => m.jahr * 12 + (m.monat - 1);
const monatName = (m) => `${MONATSNAMEN[m.monat - 1]} ${m.jahr}`;
/** "03.2025", "3/2025", "2025-03" — dieselben Schreibweisen wie MonatAusText im VBA. */
function parseMonat(text) {
	const teile = text.trim().replace(/[/-]/g, ".").split(".").filter(Boolean);
	if (teile.length < 2) return null;
	const ersteIstJahr = teile[0].length === 4;
	const monat = Number(ersteIstJahr ? teile[teile.length - 1] : teile[0]);
	const jahr = Number(ersteIstJahr ? teile[0] : teile[teile.length - 1]);
	if (!Number.isInteger(monat) || !Number.isInteger(jahr)) return null;
	if (monat < 1 || monat > 12) return null;
	if (jahr < 2e3 || jahr > 2100) return null;
	return {
		jahr,
		monat
	};
}
/**
* Dieselben Abbruchbedingungen wie die fuenf Dialogschritte im VBA. Gibt den
* Grund zurueck, warum Excel den Vorgang ablehnen wuerde - oder null.
*/
function pruefeEingabe(eingabe) {
	const { von, bis, betragMiete, betragTg, grund } = eingabe;
	if (!von) return "Bitte einen Monat angeben, ab dem die Minderung gilt.";
	if (!bis) return "Bitte einen Monat angeben, bis zu dem die Minderung gilt.";
	if (monatSchluessel(bis) < monatSchluessel(von)) return "Der Bis-Monat liegt vor dem Von-Monat.";
	if (betragMiete < 0 || betragTg < 0) return "Ein Minderungsbetrag kann nicht negativ sein.";
	if (betragMiete <= 0 && betragTg <= 0) return "Beide Beträge sind null – es gibt nichts zu mindern.";
	if (!grund.trim()) return "Ohne Grund wird nichts angelegt – er ist der Nachweis für die Kürzung.";
	return null;
}
/** Gesamtsumme, um die das Soll sinkt. */
function gesamtWirkung(eingabe) {
	if (!eingabe.von || !eingabe.bis || monatSchluessel(eingabe.bis) < monatSchluessel(eingabe.von)) return {
		monate: 0,
		summe: 0
	};
	const monate = monatSchluessel(eingabe.bis) - monatSchluessel(eingabe.von) + 1;
	return {
		monate,
		summe: monate * (eingabe.betragMiete + eingabe.betragTg)
	};
}
function minderungenDesMv(doc, mvId) {
	return doc.sheets.MINDERUNG.rows.filter((r) => toText(r["MV-ID"]).toUpperCase() === mvId.toUpperCase()).map(zeile).sort((a, b) => monatSchluessel(a) - monatSchluessel(b));
}
function zeile(r) {
	return {
		row: r._row,
		mvId: toText(r["MV-ID"]),
		objNr: toText(r.ObjNr),
		jahr: toNumber(r.Jahr),
		monat: toNumber(r.Monat),
		betragMiete: toNumber(r["Betrag Miete"]),
		betragTg: toNumber(r["Betrag TG"]),
		grund: toText(r.Grund),
		kommentar: toText(r.Kommentar),
		erfasstAm: toText(r["erfasst am"])
	};
}
/**
* Monate im Zeitraum, fuer die schon eine Minderung erfasst ist.
*
* Excel legt in so einem Fall eine ZWEITE Zeile fuer denselben Monat an, und
* beide Betraege werden addiert (buildMinderungIndex in lib/calc/tenancy.ts
* summiert je MV/Jahr/Monat). Das ist selten gewollt - deshalb warnt das
* Portal vorher, statt es stillschweigend zu verdoppeln.
*/
function belegteMonate(bestand, von, bis) {
	const vonK = monatSchluessel(von);
	const bisK = monatSchluessel(bis);
	return bestand.filter((z) => {
		const k = monatSchluessel(z);
		return k >= vonK && k <= bisK;
	});
}

// ../Portal-ki/lib/format.ts
/** Zentrale Formatierungs-Helfer — alle Zahlen im Portal gehen hier durch. */
const currencyFormatter = new Intl.NumberFormat("de-DE", {
	style: "currency",
	currency: "EUR",
	maximumFractionDigits: 0
});
const currencyFormatterPrecise = new Intl.NumberFormat("de-DE", {
	style: "currency",
	currency: "EUR",
	maximumFractionDigits: 2
});
const numberFormatter = new Intl.NumberFormat("de-DE");
const dateFormatter = new Intl.DateTimeFormat("de-DE", {
	day: "2-digit",
	month: "2-digit",
	year: "numeric"
});
const dateTimeFormatter = new Intl.DateTimeFormat("de-DE", {
	day: "2-digit",
	month: "2-digit",
	year: "numeric",
	hour: "2-digit",
	minute: "2-digit"
});
const relativeTimeFormatter = new Intl.RelativeTimeFormat("de-DE", { numeric: "auto" });
/** Beträge >= 1000 ohne Nachkommastellen, kleinere mit — vermeidet "1.147 €" wenn "1.147,50 €" gemeint ist. */
function formatCurrency(value) {
	if (value === void 0 || value === null || Number.isNaN(value)) return "—";
	return (Math.abs(value % 1) > .001 ? currencyFormatterPrecise : currencyFormatter).format(value);
}
/** Parst sowohl "YYYY-MM-DD" als auch "YYYY-MM-DDTHH:MM:SS[Z]" (siehe DATA_CONTRACT.md). */
function parseBackendDate(iso) {
	if (!iso) return null;
	const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
	return Number.isNaN(d.getTime()) ? null : d;
}
function formatDate(iso) {
	const d = parseBackendDate(iso);
	return d ? dateFormatter.format(d) : "—";
}
/** Datum aus einer Excel-Zelle (ISO-Text oder Seriennummer) als TT.MM.JJJJ, sonst Originaltext. */
function formatCellDate(value) {
	const date = parseCellDate(value);
	if (!date) return value === void 0 || value === null || value === "" ? "—" : String(value);
	const pad = (n) => String(n).padStart(2, "0");
	return `${pad(date.d)}.${pad(date.m)}.${date.y}`;
}

// ../Portal-ki/lib/rowKey.ts
const KEY_FIELDS = {
	DATEN: ["id"],
	ARCHIV: ["id"],
	OBJEKTE: ["col1"],
	FIRMEN: ["Firma"],
	MAENGEL_DATEN: [
		"MV-ID",
		"PF-ID",
		"Datum"
	],
	MAHNUNG: [
		"MV-ID",
		"Datum",
		"Stufe"
	],
	MINDERUNG: [
		"MV-ID",
		"Jahr",
		"Monat"
	],
	INSTANDHALTUNG_DATEN: ["PF-ID"],
	INSTANDHALTUNG_HIST: ["PF-ID", "Durchgefuehrt"],
	HIST_ZAH: ["MV-ID", "Jahr"],
	HIST_TG: ["TG-Nr", "Jahr"],
	KOSTEN: ["Schluessel"],
	KAUT_META: [
		"MV-ID",
		"Datum",
		"Art"
	]
};
function getKeyFields(sheet) {
	return KEY_FIELDS[sheet] ?? ["_row"];
}
function getRowKey(sheet, row) {
	const record = row;
	return getKeyFields(sheet).map((field) => normalizeKeyPart(record[field])).join("|");
}
function normalizeKeyPart(value) {
	if (value === void 0 || value === null) return "";
	if (typeof value === "number") return String(value);
	return String(value).trim();
}

// ../Portal-ki/lib/lookups.ts
function mieterName(mv) {
	if (!mv) return "—";
	return [[toText(mv.vorn), toText(mv.nach)].filter(Boolean).join(" "), [toText(mv.vorn2), toText(mv.nach2)].filter(Boolean).join(" ")].filter(Boolean).join(" & ") || mv.id;
}
function mvIndex(doc) {
	return new Map([...doc.sheets.DATEN.rows, ...doc.sheets.ARCHIV.rows].map((mv) => [mv.id, mv]));
}

// ../Portal-ki/lib/calc/kaution.ts
/**
* Kautionsuebersicht - die Auswertung hinter dem KAUTION-Tab
* (Mod_Kaution.KautionUebersichtAktualisieren).
*
* Drei Dinge stehen in diesem Tab, die sonst nirgends zusammenkommen:
*
* 1. **Ratenplan**: Die geplanten Raten stehen in kr1b..kr3b mit Faelligkeit
*    in kr1d..kr3d. Einzige Wahrheit fuer das *Bezahlte* ist dagegen kbetrag
*    (Gesamtbetrag) - der gezahlte Betrag deckt die Raten der Reihe nach ab.
* 2. **Ueberschuss**: Ist mehr als die Kaution eingegangen, ist das Geld des
*    Mieters. Ein blosses "Bezahlt" wuerde das verschweigen, bis es beim
*    Auszug auffaellt.
* 3. **Rueckzahlung**: Ist der Vertrag beendet und noch nichts zurueckgezahlt,
*    steht die Kaution sonst weiter als "Bezahlt" da wie bei jedem laufenden
*    Vertrag - nichts erinnert daran, dass sie zurueckzuzahlen ist.
*/
/** Rundungsfenster aus dem VBA: Cent-Reste zaehlen nicht als Rueckstand. */
const CENT$1 = .01;
const istRueckzahlung = (buchung) => toText(buchung.Art).toUpperCase() === "RUECKZAHLUNG";
/** Alle Bewegungen je Mietverhaeltnis, aelteste zuerst. */
function buchungenJeMv(doc) {
	const index = /* @__PURE__ */ new Map();
	for (const buchung of doc.sheets.KAUT_META.rows) {
		const mvId = toText(buchung["MV-ID"]);
		if (!mvId) continue;
		const liste = index.get(mvId);
		if (liste) liste.push(buchung);
		else index.set(mvId, [buchung]);
	}
	const sortierschluessel = (buchung) => {
		const datum = parseCellDate(buchung.Datum);
		return datum ? dateKey(datum) : 0;
	};
	for (const liste of index.values()) liste.sort((a, b) => sortierschluessel(a) - sortierschluessel(b));
	return index;
}
const summeArt = (buchungen, rueckzahlung) => buchungen.filter((b) => istRueckzahlung(b) === rueckzahlung).reduce((summe, b) => summe + toNumber(b.Betrag), 0);
/** Ein Ratenplan existiert, sobald eine der drei Faelligkeiten gesetzt ist. */
function hatRatenplan(mv) {
	return [
		mv.kr1d,
		mv.kr2d,
		mv.kr3d
	].some((wert) => parseCellDate(wert) !== null);
}
/**
* Soll-Betrag und Faelligkeit je Rate. Ohne Ratenplan ist die ganze Kaution
* eine Rate, faellig zum Vertragsbeginn. Sind die Betraege leer, teilt Excel
* die Kaution gleichmaessig auf drei Raten auf.
*/
function ratenplan(mv) {
	const gesamt = toNumber(mv.kaut);
	if (gesamt <= 0) return [];
	if (!hatRatenplan(mv)) return [{
		soll: gesamt,
		faellig: parseCellDate(mv.beginn)
	}];
	let betraege = [
		toNumber(mv.kr1b),
		toNumber(mv.kr2b),
		toNumber(mv.kr3b)
	];
	if (betraege.reduce((a, b) => a + b, 0) <= CENT$1) {
		const teil = Math.round(gesamt / 3 * 100) / 100;
		betraege = [
			teil,
			teil,
			gesamt - 2 * teil
		];
	}
	const termine = [
		mv.kr1d,
		mv.kr2d,
		mv.kr3d
	].map(parseCellDate);
	return betraege.map((soll, i) => ({
		soll,
		faellig: termine[i]
	}));
}
/**
* Der gezahlte Gesamtbetrag deckt die Raten der Reihe nach ab - es gibt keine
* Zuordnung einzelner Zahlungen zu einzelnen Raten.
*/
function raten(mv, heute = todayDate()) {
	const plan = ratenplan(mv);
	let rest = Math.max(0, toNumber(mv.kbetrag));
	return plan.map((rate, i) => {
		let bezahlt = 0;
		if (rest >= rate.soll - CENT$1 / 2) {
			bezahlt = rate.soll;
			rest -= rate.soll;
		} else if (rest > CENT$1 / 2) {
			bezahlt = rest;
			rest = 0;
		}
		return {
			nr: i + 1,
			soll: rate.soll,
			faellig: rate.faellig,
			bezahlt,
			zustand: ratenZustand(rate, bezahlt, heute)
		};
	});
}
function ratenZustand(rate, bezahlt, heute) {
	if (rate.soll > 0 && bezahlt >= rate.soll - CENT$1 / 2) return "bezahlt";
	if (bezahlt > CENT$1 / 2) return "teilweise";
	if (!rate.faellig) return "ohneTermin";
	return dateKey(rate.faellig) < dateKey(heute) ? "ueberfaellig" : "faellig";
}
function status(zeile) {
	const { gesamt, bezahlt, offen, ueberschuss, kbez, vertragsende, rueckzahlungen } = zeile;
	const zurueck = kbez === "ZURUECKGEZAHLT";
	if (vertragsende && rueckzahlungen <= CENT$1 / 2 && !zurueck && bezahlt > CENT$1) return {
		lage: "rueckzahlungAusstehend",
		label: "Rückzahlung ausstehend",
		betrag: bezahlt
	};
	if (kbez === "TEILRUECKZAHLUNG") return {
		lage: "teilrueckzahlung",
		label: "Teilrückzahlung",
		betrag: rueckzahlungen
	};
	if (zurueck) return {
		lage: "zurueckgezahlt",
		label: "Zurückgezahlt",
		betrag: rueckzahlungen || bezahlt
	};
	if (offen <= CENT$1) {
		if (ueberschuss > CENT$1) return {
			lage: "guthaben",
			label: "Bezahlt + Guthaben",
			betrag: ueberschuss
		};
		return {
			lage: "bezahlt",
			label: "Bezahlt",
			betrag: gesamt
		};
	}
	return {
		lage: "offen",
		label: "offen",
		betrag: offen
	};
}
/**
* Haeuser in der Reihenfolge ihres ersten Auftretens (DATEN, dann ARCHIV) -
* dieselbe Gruppierung wie in UEBERSICHT und ZAHLUNGEN. Neue Haeuser
* erscheinen dadurch von selbst.
*/
function haeuserReihenfolge(doc) {
	const gesehen = [];
	for (const mv of [...doc.sheets.DATEN.rows, ...doc.sheets.ARCHIV.rows]) {
		if (!toText(mv.id)) continue;
		const haus = toText(mv.haus) || "(ohne Haus)";
		if (!gesehen.includes(haus)) gesehen.push(haus);
	}
	return gesehen;
}
function passtZumFilter(zeile, filter) {
	const zurueck = zeile.kbez === "ZURUECKGEZAHLT";
	switch (filter) {
		case "offen": return zeile.offen > CENT$1 && !zurueck;
		case "bezahlt": return zeile.offen <= CENT$1 && !zurueck;
		case "zurueckgezahlt": return zurueck;
		default: return true;
	}
}
/**
* Alle Mietverhaeltnisse mit Kaution, nach Haus gruppiert wie im Excel-Tab.
* Ohne hinterlegte Kaution (kaut = 0) faellt die Zeile heraus.
*/
function kautionsZeilen(doc, filter = "alle", heute = todayDate()) {
	const buchungen = buchungenJeMv(doc);
	const reihenfolge = haeuserReihenfolge(doc);
	const zeilen = [];
	const quellen = [[doc.sheets.DATEN.rows, false], [doc.sheets.ARCHIV.rows, true]];
	for (const [rows, archiviert] of quellen) for (const mv of rows) {
		if (!toText(mv.id)) continue;
		const gesamt = toNumber(mv.kaut);
		if (gesamt === 0) continue;
		const bezahlt = Math.max(0, toNumber(mv.kbetrag));
		const mvBuchungen = buchungen.get(mv.id) ?? [];
		const ohneStatus = {
			mvId: mv.id,
			mieter: mieterName(mv),
			objekt: toText(mv.obj),
			haus: toText(mv.haus) || "(ohne Haus)",
			archiviert,
			gesamt,
			bezahlt,
			offen: Math.max(0, gesamt - bezahlt),
			ueberschuss: Math.max(0, bezahlt - gesamt),
			kbez: toText(mv.kbez).toUpperCase(),
			vertragsende: parseCellDate(mv.ende),
			raten: raten(mv, heute),
			buchungen: mvBuchungen,
			eingaenge: summeArt(mvBuchungen, false),
			rueckzahlungen: summeArt(mvBuchungen, true),
			mv
		};
		const zeile = {
			...ohneStatus,
			status: status(ohneStatus)
		};
		if (passtZumFilter(zeile, filter)) zeilen.push(zeile);
	}
	return zeilen.sort((a, b) => reihenfolge.indexOf(a.haus) - reihenfolge.indexOf(b.haus));
}

// ../Portal-ki/lib/mvFelder.ts
const STATUS = [
	"IN HOUSE",
	"AUSZUG",
	"EINZUG",
	"GESCHLOSSEN"
];
const KAUT_STATUS = [
	"OFFEN",
	"TEILWEISE",
	"RATENZAHLUNG",
	"VOLLSTAENDIG",
	"ZURUECKGEZAHLT",
	"TEILRUECKZAHLUNG"
];
const JA_NEIN = ["JA", "NEIN"];
/** Objekt- und Stellplatzwechsel gehen nicht ueber das Feld, sondern ueber einen eigenen Ablauf. */
const OBJEKTWECHSEL = "Ein Objektwechsel geht nicht über dieses Feld: daran hängen die Belegungsprüfung und die abgeleiteten Objektdaten.";
const TG_WECHSEL = "Ein Stellplatzwechsel geht nicht über dieses Feld: die bezahlten Monate müssen dabei auf die neue Nummer umziehen.";
/** Ein Mieterblock (2–4) hat überall dieselben Felder. */
function weitererMieter(nr) {
	const s = String(nr);
	const felder = [
		{
			key: `vorn${s}`,
			label: "Vorname",
			typ: "text"
		},
		{
			key: `nach${s}`,
			label: "Nachname",
			typ: "text"
		},
		{
			key: `tel${s}`,
			label: "Telefon",
			typ: "tel"
		},
		{
			key: `adr1_${s}`,
			label: "Adresse",
			typ: "text"
		},
		{
			key: `adr2_${s}`,
			label: "Adresszusatz",
			typ: "text"
		},
		{
			key: `ausweis${s}`,
			label: "Ausweis-Nr.",
			typ: "text"
		}
	];
	if (nr === 2) felder.splice(3, 0, {
		key: "mail2",
		label: "E-Mail",
		typ: "email",
		gesperrt: "In der Datei teilt sich dieses Feld die Zelle mit der Ausweis-Nr. Änderbar ist es im Reiter „Akte“."
	});
	return felder;
}
/** Die zwölf Staffelstufen: je Datum und Betrag. */
function staffelFelder() {
	const felder = [];
	for (let n = 1; n <= 12; n++) {
		felder.push({
			key: `s${n}d`,
			label: `Stufe ${n} ab`,
			typ: "datum"
		});
		felder.push({
			key: `s${n}e`,
			label: `Stufe ${n} Kaltmiete`,
			typ: "euro"
		});
	}
	return felder;
}
const MV_ABSCHNITTE = [
	{
		id: "mieter",
		titel: "Mieter",
		felder: [
			{
				key: "vorn",
				label: "Vorname",
				typ: "text"
			},
			{
				key: "nach",
				label: "Nachname",
				typ: "text"
			},
			{
				key: "tel",
				label: "Telefon",
				typ: "tel"
			},
			{
				key: "mail",
				label: "E-Mail",
				typ: "email"
			},
			{
				key: "stid",
				label: "Steuer-ID",
				typ: "text"
			},
			{
				key: "ausweis",
				label: "Ausweis-Nr.",
				typ: "text"
			},
			{
				key: "adr1",
				label: "Adresse",
				typ: "text"
			},
			{
				key: "adr2",
				label: "Adresszusatz",
				typ: "text"
			},
			{
				key: "plz",
				label: "PLZ / Ort",
				typ: "text"
			},
			{
				key: "land",
				label: "Land",
				typ: "text"
			},
			{
				key: "pers",
				label: "Personen im Haushalt",
				typ: "zahl",
				hinweis: "Eine Änderung braucht ein Datum: die Personenanzahl wird als Historie geführt, weil die Nebenkosten nach Personenmonaten abrechnen."
			}
		]
	},
	{
		id: "vertrag",
		titel: "Status & Vertrag",
		beschreibung: "Ein gesetztes Vertragsende setzt den Status beim Speichern automatisch auf AUSZUG – so bleibt beides stimmig.",
		felder: [
			{
				key: "status",
				label: "Status",
				typ: "auswahl",
				optionen: STATUS
			},
			{
				key: "beginn",
				label: "Vertragsbeginn",
				typ: "datum"
			},
			{
				key: "ende",
				label: "Vertragsende",
				typ: "datum",
				hinweis: "Leer lassen für einen unbefristeten Vertrag (gespeichert wird dann OFFEN)."
			},
			{
				key: "ue_e",
				label: "Übergabe Einzug",
				typ: "datum",
				neueZeile: true
			},
			{
				key: "ue_a",
				label: "Übergabe Auszug",
				typ: "datum"
			}
		]
	},
	{
		id: "objekt",
		titel: "Objekt",
		felder: [
			{
				key: "obj",
				label: "Objekt",
				typ: "text",
				gesperrt: OBJEKTWECHSEL
			},
			{
				key: "lage",
				label: "Lage",
				typ: "text"
			},
			{
				key: "fl",
				label: "Wohnfläche m²",
				typ: "zahl"
			},
			{
				key: "bal",
				label: "Balkon m²",
				typ: "zahl"
			},
			{
				key: "zimmer",
				label: "Zimmer",
				typ: "zahl"
			},
			{
				key: "zaeh",
				label: "Zähler-Nr.",
				typ: "text"
			}
		]
	},
	{
		id: "miete",
		titel: "Miete",
		beschreibung: "Netto plus Nebenkosten muss die Bruttomiete ergeben – sonst wird der Vorgang beim Speichern abgelehnt.",
		felder: [
			{
				key: "qmpr",
				label: "QM-Preis",
				typ: "zahl"
			},
			{
				key: "nkqm",
				label: "NK je m²",
				typ: "zahl"
			},
			{
				key: "nk",
				label: "Nebenkosten",
				typ: "euro"
			},
			{
				key: "netto",
				label: "Kaltmiete (netto)",
				typ: "euro"
			},
			{
				key: "brutto",
				label: "Warmmiete (brutto)",
				typ: "euro"
			},
			{
				key: "smodus",
				label: "Staffelmodus",
				typ: "auswahl",
				optionen: ["3% jaehrlich automatisch", "Manuell"]
			}
		]
	},
	{
		id: "mieter2",
		titel: "Zweiter Mieter",
		felder: weitererMieter(2)
	},
	{
		id: "mieter3",
		titel: "Dritter Mieter",
		felder: weitererMieter(3)
	},
	{
		id: "mieter4",
		titel: "Vierter Mieter",
		felder: weitererMieter(4)
	},
	{
		id: "staffel",
		titel: "Staffelmiete",
		beschreibung: "Das Soll je Monat kommt aus diesen Stufen, nicht aus dem Nettofeld. Netto hält die Ausgangsmiete bei Vertragsbeginn.",
		felder: staffelFelder()
	},
	{
		id: "kaution",
		titel: "Kaution",
		beschreibung: "Stehen Buchungen in den Kautionsbewegungen, gewinnen sie beim Speichern gegen die Felder hier – sie hängen an echten Kontoauszugszeilen.",
		felder: [
			{
				key: "kaut",
				label: "Kaution gesamt",
				typ: "euro"
			},
			{
				key: "kbez",
				label: "Kautionsstatus",
				typ: "auswahl",
				optionen: KAUT_STATUS
			},
			{
				key: "kbetrag",
				label: "Bezahlt",
				typ: "euro",
				hinweis: "Wird von den Kautionsbewegungen überschrieben, sobald dort Eingänge stehen."
			},
			{
				key: "kr1b",
				label: "Rate 1 Betrag",
				typ: "euro",
				neueZeile: true
			},
			{
				key: "kr1d",
				label: "Rate 1 fällig",
				typ: "datum"
			},
			{
				key: "kr2b",
				label: "Rate 2 Betrag",
				typ: "euro",
				neueZeile: true
			},
			{
				key: "kr2d",
				label: "Rate 2 fällig",
				typ: "datum"
			},
			{
				key: "kr3b",
				label: "Rate 3 Betrag",
				typ: "euro",
				neueZeile: true
			},
			{
				key: "kr3d",
				label: "Rate 3 fällig",
				typ: "datum"
			}
		]
	},
	{
		id: "tg",
		titel: "Tiefgarage",
		felder: [
			{
				key: "park",
				label: "Stellplatz vorhanden",
				typ: "auswahl",
				optionen: JA_NEIN
			},
			{
				key: "tgnr",
				label: "Stellplatz 1 Nr.",
				typ: "text",
				gesperrt: TG_WECHSEL,
				neueZeile: true
			},
			{
				key: "tgnr2",
				label: "Stellplatz 2 Nr.",
				typ: "text",
				gesperrt: TG_WECHSEL
			},
			{
				key: "tgkst",
				label: "Stellplatz 1 Kosten",
				typ: "euro",
				neueZeile: true
			},
			{
				key: "tgkst2",
				label: "Stellplatz 2 Kosten",
				typ: "euro",
				gesperrt: "Die Kosten des zweiten Stellplatzes ergeben sich von selbst: 60 € wenn belegt, sonst 0."
			},
			{
				key: "tgbeg",
				label: "Stellplatz 1 ab",
				typ: "datum",
				neueZeile: true
			},
			{
				key: "tgbeg2",
				label: "Stellplatz 2 ab",
				typ: "datum"
			},
			{
				key: "tgend",
				label: "Stellplatz 1 bis",
				typ: "datum",
				neueZeile: true
			},
			{
				key: "tgend2",
				label: "Stellplatz 2 bis",
				typ: "datum"
			}
		]
	},
	{
		id: "notiz",
		titel: "Notiz",
		felder: [{
			key: "not",
			label: "Notiz",
			typ: "textarea"
		}]
	}
];
const MV_FELDER = MV_ABSCHNITTE.flatMap((a) => a.felder);
const FELD_INDEX = new Map(MV_FELDER.map((f) => [f.key, f]));
const mvFeld = (key) => FELD_INDEX.get(key);
const mvFeldLabel = (key) => FELD_INDEX.get(key)?.label ?? key;
/** Felder, die das Portal ändern darf – alles außer den gesperrten. */
const AENDERBARE_FELDER = MV_FELDER.filter((f) => !f.gesperrt).map((f) => f.key);
const istAenderbar = (key) => {
	const feld = FELD_INDEX.get(key);
	return feld !== void 0 && !feld.gesperrt;
};

// ../Portal-ki/lib/calc/mvAenderung.ts
/**
* Ein Mietverhaeltnis aendern - die Pruefungen aus MV_NeuOderUpdate.
*
* Excel stellt beim Speichern mehrere Rueckfragen (Pflichtfelder, Brutto
* gegen Netto+NK, rueckwirkende Mietaenderung, Stellplatz doppelt belegt).
* Ein Vorgang aus dem Portal kann darauf nicht antworten - der Lauf kommt aus
* dem Import und wuerde an einer MsgBox haengen bleiben. Deshalb werden die
* Fragen HIER gestellt, wo die Person auch sitzt, und der Vorgang traegt die
* Antworten mit. Was Excel dann noch ablehnt, kommt als Fehler zurueck.
*
* Uebertragen werden nur die geaenderten Felder, nicht der ganze Datensatz:
* Excel laedt das Mietverhaeltnis in seinem aktuellen Stand ins Formular und
* legt die Aenderungen darauf. Ein vollstaendiger Datensatz aus dem Portal
* wuerde dagegen alles ueberschreiben, was Excel seit dem Laden gebucht hat.
*/
/** Betraege in Cent vergleichen; darunter ist kein Unterschied. */
const CENT = .005;
/** Formularwert -> Wert fuer die Datei. Leer heisst: Zelle leeren. */
function ausFormular(wert, typ) {
	const text = wert.trim();
	if (text === "") return "";
	if (typ === "euro" || typ === "zahl") return toNumber(text);
	return text;
}
/** Zellwert -> Formularwert (Datum als YYYY-MM-DD fuer <input type="date">). */
function inFormular(wert, typ) {
	if (typ !== "datum") return toText(wert);
	const datum = parseCellDate(wert);
	if (!datum) return toText(wert).toUpperCase() === "OFFEN" ? "" : "";
	const pad = (n) => String(n).padStart(2, "0");
	return `${datum.y}-${pad(datum.m)}-${pad(datum.d)}`;
}
const gleich$5 = (a, b, typ) => {
	if (typ === "euro" || typ === "zahl") return Math.abs(toNumber(a) - toNumber(b)) < CENT;
	return toText(a) === toText(b);
};
/**
* Was sich gegenueber dem geladenen Stand geaendert hat. `werte` enthaelt die
* Formularwerte je Feldschluessel.
*/
function aenderungen(mv, werte) {
	const liste = [];
	for (const [key, roh] of Object.entries(werte)) {
		const feld = mvFeld(key);
		if (!feld || !istAenderbar(key)) continue;
		const neu = ausFormular(roh, feld.typ);
		const alt = mv[key];
		if (key === "ende" && neu === "" && toText(alt).toUpperCase() === "OFFEN") continue;
		if (gleich$5(alt, neu, feld.typ)) continue;
		liste.push({
			key,
			label: mvFeldLabel(key),
			von: alt ?? "",
			nach: neu
		});
	}
	return liste;
}
const zahl = (werte, mv, key) => key in werte ? toNumber(werte[key]) : toNumber(mv[key]);
const text$13 = (werte, mv, key) => key in werte ? werte[key].trim() : toText(mv[key]);
const datum$1 = (werte, mv, key) => key in werte ? parseCellDate(werte[key]) : parseCellDate(mv[key]);
/**
* Alles, was Excel beim Speichern prueft - Pflichtfelder (Validiere),
* Brutto gegen Netto+NK (MietePruefen), rueckwirkende Mietaenderung
* (MieteAenderungBestaetigen), Staffelhinweis (StaffelGegenNettoPruefen)
* und die Stellplatzbelegung (TgVorSpeichernPruefen).
*/
function pruefe(doc, mv, werte, geaendert, personenAb = "") {
	const befunde = [];
	const geaendertKeys = new Set(geaendert.map((a) => a.key));
	if (geaendertKeys.has("pers")) {
		if (!parseCellDate(personenAb)) befunde.push({
			art: "fehler",
			text: "Ab wann gilt die neue Personenanzahl? Sie wird als Historie geführt, weil die Nebenkosten nach Personenmonaten abrechnen."
		});
		if (toNumber(werte.pers) < 1) befunde.push({
			art: "fehler",
			text: "Im Haushalt lebt mindestens eine Person."
		});
	}
	if (!text$13(werte, mv, "vorn")) befunde.push({
		art: "fehler",
		text: "Vorname fehlt."
	});
	if (!text$13(werte, mv, "nach")) befunde.push({
		art: "fehler",
		text: "Nachname fehlt."
	});
	if (!datum$1(werte, mv, "beginn")) befunde.push({
		art: "fehler",
		text: "Vertragsbeginn fehlt oder ist kein Datum."
	});
	const beginn = datum$1(werte, mv, "beginn");
	const ende = datum$1(werte, mv, "ende");
	if (beginn && ende && dateKey(ende) < dateKey(beginn)) befunde.push({
		art: "fehler",
		text: "Das Vertragsende liegt vor dem Vertragsbeginn."
	});
	const netto = zahl(werte, mv, "netto");
	const nk = zahl(werte, mv, "nk");
	const brutto = zahl(werte, mv, "brutto");
	if (netto > CENT && Math.abs(netto + nk - brutto) > .01) befunde.push({
		art: "fehler",
		text: `Netto ${netto.toFixed(2)} + Nebenkosten ${nk.toFixed(2)} ergibt ${(netto + nk).toFixed(2)}, im Bruttofeld steht ${brutto.toFixed(2)}. So würde der Vorgang beim Speichern abgelehnt.`
	});
	if ([
		"netto",
		"nk",
		"brutto"
	].some((k) => geaendertKeys.has(k))) befunde.push({
		art: "warnung",
		text: "Die Miete dieses laufenden Vertrags ändert sich. Das wirkt rückwirkend auf alle gebuchten Monate – bereits bezahlte Monate können dadurch in Verzug geraten."
	});
	if (geaendertKeys.has("netto") && hatStaffelstufen(mv, werte)) befunde.push({
		art: "hinweis",
		text: "Dieser Vertrag hat eine Staffelmiete. Das Soll je Monat kommt aus den Stufen, nicht aus dem Nettofeld – die Änderung wird gespeichert, ändert aber nichts an den gebuchten oder künftigen Monaten."
	});
	if (ende && text$13(werte, mv, "status").toUpperCase() !== "GESCHLOSSEN") {
		if (text$13(werte, mv, "status").toUpperCase() !== "AUSZUG") befunde.push({
			art: "hinweis",
			text: "Mit gesetztem Vertragsende wird der Status beim Speichern auf AUSZUG gesetzt."
		});
	}
	for (const kollision of tgKollisionen(doc, mv, werte)) befunde.push({
		art: "fehler",
		text: kollision
	});
	return befunde;
}
function hatStaffelstufen(mv, werte) {
	for (let n = 1; n <= 12; n++) {
		const d = `s${n}d` in werte ? parseCellDate(werte[`s${n}d`]) : parseCellDate(mv[`s${n}d`]);
		const e = `s${n}e` in werte ? toNumber(werte[`s${n}e`]) : toNumber(mv[`s${n}e`]);
		if (d && e > 0) return true;
	}
	return false;
}
/** Ein Platz kann nicht zweimal vermietet sein - dieselbe Pruefung wie TGFreiAb. */
function tgKollisionen(doc, mv, werte) {
	const meldungen = [];
	const plaetze = [[
		"tgnr",
		"tgbeg",
		"tgend"
	], [
		"tgnr2",
		"tgbeg2",
		"tgend2"
	]];
	for (const [nrKey, begKey, endKey] of plaetze) {
		const nr = text$13(werte, mv, nrKey);
		if (!nr || nr.toUpperCase() === "(KEIN)") continue;
		const von = datum$1(werte, mv, begKey) ?? datum$1(werte, mv, "beginn");
		if (!von) continue;
		const bis = datum$1(werte, mv, endKey) ?? datum$1(werte, mv, "ende");
		for (const anderes of [...doc.sheets.DATEN.rows, ...doc.sheets.ARCHIV.rows]) {
			if (anderes.id === mv.id) continue;
			for (const [aNr, aBeg, aEnd] of plaetze) {
				if (toText(anderes[aNr]).toUpperCase() !== nr.toUpperCase()) continue;
				const aVon = parseCellDate(anderes[aBeg]) ?? parseCellDate(anderes.beginn);
				const aBis = parseCellDate(anderes[aEnd]) ?? parseCellDate(anderes.ende);
				if (!aVon) continue;
				if (ueberschneidet(von, bis, aVon, aBis)) meldungen.push(`Der Stellplatz ${nr} ist in diesem Zeitraum bereits ${anderes.id} zugeordnet. Ein Platz kann nicht zweimal vermietet sein.`);
			}
		}
	}
	return meldungen;
}
/** Offenes Ende (null) heisst unbefristet. */
function ueberschneidet(vonA, bisA, vonB, bisB) {
	if (bisA && dateKey(bisA) < dateKey(vonB)) return false;
	if (bisB && dateKey(bisB) < dateKey(vonA)) return false;
	return true;
}

// ../Portal-ki/lib/calc/nebenkosten/belege.ts
/**
* Kosten ohne Kontobuchung.
*
* Eine Umlagezeile steht sonst immer fuer eine Buchung im Tab KOSTEN. Manche
* Kosten sind dem Vermieter aber entstanden, ohne dass sie ueber sein Konto
* liefen: die Versicherungspraemie, die er dem Verkaeufer mit der
* Kaufpreisabrechnung erstattet hat, die Rechnung, die die Hausverwaltung aus
* seinen Mieten bezahlt und ihm abgerechnet hat, ein Abschlag, der mit einem
* Guthaben verrechnet wurde. Umlagefaehig sind sie trotzdem - § 556 Abs. 1
* BGB fragt, ob dem Eigentuemer Kosten entstehen, nicht, ueber welches Konto.
*
* Nicht dazu gehoert, was ein anderer getragen und nie weiterberechnet hat:
* das sind keine Kosten des Vermieters. Darum verlangt jede solche Zeile den
* Zahlungsweg und einen Nachweis - der Mieter darf die Belege einsehen.
*
* Die Zeile steht wie jede andere in NEBENKOSTEN, ihr Schluessel beginnt aber
* mit "BELEG|" statt mit dem einer Kontobuchung. Zahlungsweg und Nachweis
* stehen in zwei Spalten, die nur das Portal fuehrt.
*/
const BELEG_PRAEFIX = "BELEG|";
const SPALTE_ZAHLUNGSWEG = "Zahlungsweg";
const SPALTE_NACHWEIS = "Nachweis";
/** Steht die Umlagezeile fuer Kosten ohne Kontobuchung? */
const istBeleg = (schluessel) => typeof schluessel === "string" && schluessel.trim().toUpperCase().startsWith("BELEG|");
const ZAHLUNGSWEGE = [
	{
		value: "KAUFPREIS",
		label: "dem Verkäufer mit dem Kaufpreis erstattet"
	},
	{
		value: "VERWALTER",
		label: "von der Hausverwaltung bezahlt und abgerechnet"
	},
	{
		value: "VERRECHNET",
		label: "mit einem Guthaben oder einer Erstattung verrechnet"
	},
	{
		value: "ANDERES_KONTO",
		label: "von einem anderen Konto bezahlt"
	},
	{
		value: "BAR",
		label: "bar bezahlt"
	}
];
const istZahlungsweg = (v) => ZAHLUNGSWEGE.some((z) => z.value === v);
const zahlungswegText = (v) => ZAHLUNGSWEGE.find((z) => z.value === v)?.label ?? v;

// ../Portal-ki/lib/calc/nebenkosten/steuer35a.ts
/**
* § 35a EStG: haushaltsnahe Dienstleistungen und Handwerkerleistungen.
*
* Mieter koennen ihren Anteil an solchen Kosten von der Steuer absetzen -
* 20 Prozent der Arbeitskosten, nicht des Materials. Dafuer brauchen sie eine
* Bescheinigung, und die steht ueblicherweise in der Betriebskostenabrechnung:
* je Kostenart, ob haushaltsnah (Abs. 2) oder Handwerker (Abs. 3), und der auf
* sie entfallende Lohnanteil.
*
* Ob und wie viel einer Rechnung Arbeitslohn ist, steht nur auf der Rechnung.
* Jede Umlagezeile traegt deshalb zwei eigene Spalten (nur Portal): die Art
* und den Lohnanteil in Prozent. Nichts wird still unterstellt - fuer die
* ueblichen Positionen gibt es nur einen Vorschlag, den jemand uebernimmt.
*/
const SPALTE_35A_ART = "35a Art";
const SPALTE_35A_LOHN = "35a Lohn %";
/** Portal-Spalten in NK_ABRECHNUNG_POS: der Lohnanteil, der auf den Mieter entfaellt. */
const SPALTE_POS_HAUSHALTSNAH = "35a haushaltsnah";
const SPALTE_POS_HANDWERKER = "35a Handwerker";
const ARTEN_35A = ["HAUSHALTSNAH", "HANDWERKER"];
/**
* Vorschlag je BetrKV-Position. Nur, wo die Leistung typischerweise Arbeit
* ist: Reinigung (9), Gartenpflege (10), Hauswart (14) haushaltsnah; Wartung
* des Aufzugs (7) und Schornsteinfeger (12) Handwerker. Strassenreinigung und
* Muell (8) nicht - die Muellabfuhr der Gemeinde ist keine Dienstleistung im
* Sinne des § 35a, nur ein privater Winterdienst waere es.
*/
function vorschlag35a(position) {
	const m = /^\d+/.exec(position.trim());
	switch (m ? Number(m[0]) : -1) {
		case 9:
		case 10:
		case 14: return {
			art: "HAUSHALTSNAH",
			prozent: 100
		};
		case 7:
		case 12: return {
			art: "HANDWERKER",
			prozent: 100
		};
		default: return null;
	}
}
function art35a(wert) {
	const t = String(wert ?? "").trim().toUpperCase();
	return ARTEN_35A.includes(t) ? t : "";
}

// ../Portal-ki/lib/calc/nebenkosten/daten.ts
function zeilen(doc, name, ab = 2) {
	const tab = nkBlatt(doc, name);
	return tab ? tab.rows.filter((r) => r._row >= ab).map((r) => ({
		tab,
		r
	})) : [];
}
const t$1 = (tab, r, i) => toText(vbaText(zelle$1(tab, r, i)));
const n = (tab, r, i) => vbaZahl(zelle$1(tab, r, i)) ?? 0;
function nebenkostenDaten(doc) {
	const einheiten = /* @__PURE__ */ new Map();
	for (const { tab, r } of zeilen(doc, "WIRTSCHAFTSEINHEIT")) {
		const name = t$1(tab, r, 1);
		if (!name) continue;
		const e = einheiten.get(name) ?? {
			name,
			adressen: [],
			iban: "",
			heizart: "",
			notiz: "",
			abrechnungAb: null,
			suchbegriffe: ""
		};
		const adresse = t$1(tab, r, 2);
		if (adresse) e.adressen.push(adresse);
		e.iban ||= t$1(tab, r, 3);
		e.heizart ||= t$1(tab, r, 4).toUpperCase();
		e.notiz ||= t$1(tab, r, 5);
		e.abrechnungAb ??= vbaDatum(zelle$1(tab, r, 6));
		e.suchbegriffe ||= t$1(tab, r, 7);
		einheiten.set(name, e);
	}
	const umlage = [];
	const kopf = (tab, name) => tab.columns.find((c) => toText(c.header).trim() === name)?.key;
	for (const { tab, r } of zeilen(doc, "NEBENKOSTEN", 3)) {
		const schluessel = t$1(tab, r, 1);
		if (!schluessel || schluessel.toUpperCase() === "SUMME") continue;
		umlage.push({
			zeile: r._row,
			schluessel,
			tag: vbaDatum(zelle$1(tab, r, 2)),
			empfaenger: t$1(tab, r, 3),
			zweck: t$1(tab, r, 4),
			betrag: n(tab, r, 5),
			einheit: t$1(tab, r, 6),
			position: t$1(tab, r, 7),
			umlagefaehig: t$1(tab, r, 8).toUpperCase() === "JA",
			umlageschluessel: t$1(tab, r, 9).toUpperCase(),
			objekt: t$1(tab, r, 10),
			jahr: vbaZahl(zelle$1(tab, r, 11)),
			erfasst: t$1(tab, r, 12),
			art35a: art35a(r[kopf(tab, "35a Art") ?? ""]),
			lohn35a: vbaZahl(r[kopf(tab, "35a Lohn %") ?? ""]),
			ustSatz: vbaZahl(r[kopf(tab, "USt-Satz Rechnung") ?? ""]),
			ohneKonto: istBeleg(schluessel),
			zahlungsweg: toText(r[kopf(tab, "Zahlungsweg") ?? ""]).trim(),
			nachweis: toText(r[kopf(tab, "Nachweis") ?? ""]).trim()
		});
	}
	const positionen = /* @__PURE__ */ new Map();
	for (const { tab, r } of zeilen(doc, "NK_ABRECHNUNG_POS")) {
		const id = t$1(tab, r, 1).toUpperCase();
		if (!id) continue;
		const liste = positionen.get(id) ?? [];
		liste.push({
			position: t$1(tab, r, 2),
			schluessel: t$1(tab, r, 3).toUpperCase(),
			gesamt: n(tab, r, 4),
			massEigen: n(tab, r, 5),
			massGesamt: n(tab, r, 6),
			tage: n(tab, r, 7),
			tageGesamt: n(tab, r, 8),
			betrag: n(tab, r, 9),
			haushaltsnah: vbaZahl(r[kopf(tab, "35a haushaltsnah") ?? ""]) ?? 0,
			handwerker: vbaZahl(r[kopf(tab, "35a Handwerker") ?? ""]) ?? 0
		});
		positionen.set(id, liste);
	}
	const abrechnungen = [];
	for (const { tab, r } of zeilen(doc, "NK_ABRECHNUNG")) {
		const id = t$1(tab, r, 1);
		if (!id) continue;
		const vzSollSpalte = tab.columns.find((c) => toText(c.header).trim() === SPALTE_VZ_SOLL);
		const vzSoll = vzSollSpalte ? vbaZahl(r[vzSollSpalte.key]) : null;
		abrechnungen.push({
			zeile: r._row,
			id,
			mvId: t$1(tab, r, 2),
			jahr: n(tab, r, 3),
			einheit: t$1(tab, r, 4),
			objekt: t$1(tab, r, 5),
			mieter: t$1(tab, r, 6),
			flaeche: n(tab, r, 7),
			gesamtflaeche: n(tab, r, 8),
			von: vbaDatum(zelle$1(tab, r, 9)),
			bis: vbaDatum(zelle$1(tab, r, 10)),
			tage: n(tab, r, 11),
			kosten: n(tab, r, 12),
			vorauszahlung: n(tab, r, 13),
			vorauszahlungSoll: vzSoll,
			ust: vbaZahl(r[kopf(tab, "USt") ?? ""]) ?? 0,
			ustSatz: vbaZahl(r[kopf(tab, "USt-Satz") ?? ""]) ?? 0,
			ergebnis: n(tab, r, 14),
			status: t$1(tab, r, 15).toUpperCase(),
			erstellt: t$1(tab, r, 16),
			verschickt: t$1(tab, r, 17),
			ausgeglichen: t$1(tab, r, 18),
			notiz: t$1(tab, r, 19),
			positionen: positionen.get(id.toUpperCase()) ?? []
		});
	}
	const lpos = /* @__PURE__ */ new Map();
	for (const { tab, r } of zeilen(doc, "NK_LAUF_POS")) {
		const k = `${t$1(tab, r, 1).toUpperCase()}|${n(tab, r, 2)}`;
		const liste = lpos.get(k) ?? [];
		liste.push({
			position: t$1(tab, r, 3),
			schluessel: t$1(tab, r, 4).toUpperCase(),
			gesamt: n(tab, r, 5)
		});
		lpos.set(k, liste);
	}
	const laeufe = [];
	for (const { tab, r } of zeilen(doc, "NK_LAUF")) {
		const einheit = t$1(tab, r, 1);
		if (!einheit) continue;
		const jahr = n(tab, r, 2);
		laeufe.push({
			einheit,
			jahr,
			erstellt: t$1(tab, r, 3),
			gesamtflaeche: n(tab, r, 4),
			wohnungen: n(tab, r, 5),
			heizart: t$1(tab, r, 6).toUpperCase(),
			umlagefaehig: n(tab, r, 7),
			nichtUmlagefaehig: n(tab, r, 8),
			nichtGerechnet: n(tab, r, 9),
			mieteranteile: n(tab, r, 10),
			leerstand: n(tab, r, 11),
			vorauszahlungen: n(tab, r, 12),
			mietverhaeltnisse: n(tab, r, 13),
			probe: t$1(tab, r, 14),
			hinweis: t$1(tab, r, 15),
			positionen: lpos.get(`${einheit.toUpperCase()}|${jahr}`) ?? []
		});
	}
	const regeln = zeilen(doc, "NK_REGELN").filter(({ tab, r }) => t$1(tab, r, 1)).map(({ tab, r }) => ({
		zeile: r._row,
		such: t$1(tab, r, 1),
		position: t$1(tab, r, 2),
		umlagefaehig: t$1(tab, r, 3),
		schluessel: t$1(tab, r, 4),
		nurHeizart: t$1(tab, r, 5),
		notiz: t$1(tab, r, 6),
		einheit: t$1(tab, r, 7),
		nurEinheiten: t$1(tab, r, 8).split(/[,;~]/).map((s) => s.trim()).filter(Boolean),
		nurBetraege: t$1(tab, r, 9)
	}));
	return {
		vorhanden: nkBlatt(doc, "NEBENKOSTEN") !== void 0 || nkBlatt(doc, "NK_ABRECHNUNG") !== void 0,
		einheiten: [...einheiten.values()],
		umlage,
		abrechnungen,
		laeufe,
		regeln
	};
}
/** Summen der Umlage je Einheit, Jahr und Position - fuer die Uebersicht. */
function umlageSummen(umlage) {
	const m = /* @__PURE__ */ new Map();
	for (const u of umlage) {
		const k = u.position || "(ohne Position)";
		const e = m.get(k) ?? {
			position: k,
			umlagefaehig: 0,
			nicht: 0,
			anzahl: 0
		};
		if (u.umlagefaehig) e.umlagefaehig += u.betrag;
		else e.nicht += u.betrag;
		e.anzahl++;
		m.set(k, e);
	}
	return [...m.values()].sort((a, b) => a.position.localeCompare(b.position, "de", { numeric: true }));
}

// ../Portal-ki/lib/calc/mahnforderung.ts
const cent = (betrag) => Math.round(betrag * 100);
function gueltigesBriefdatum(datum, heute = todayDate()) {
	if (!datum || dateKey(datum) > dateKey(heute)) return false;
	const tag = new Date(Date.UTC(datum.y, datum.m - 1, datum.d));
	return tag.getUTCFullYear() === datum.y && tag.getUTCMonth() + 1 === datum.m && tag.getUTCDate() === datum.d;
}
/** Nur Mietzahlungen für die jeweilige Monatsposition. Historische Istwerte
* nur dann rekonstruieren, wenn die datierten Belege den Monatswert erklären. */
function mietforderungen(doc, mv, kontext, datum, heute = todayDate()) {
	const beginn = tenancyStart(mv);
	if (!beginn || !gueltigesBriefdatum(datum, heute)) return [];
	const mvId = toText(mv.id).toUpperCase();
	const bundesland = bundeslandFuerMv(mv, kontext);
	if (!bundesland) return [];
	const sollImMonat = sollMieteRechner(mv, kontext.minderung, kontext.nkVoraus);
	const historisch = dateKey(datum) < dateKey(heute);
	const belege = /* @__PURE__ */ new Map();
	if (historisch) for (const zeile of doc.sheets.HIST_ZAH_META?.rows ?? []) {
		const key = toText(zeile.Key).toUpperCase();
		if (!key.startsWith(mvId + "|")) continue;
		const beleg = belege.get(key) ?? {
			voll: 0,
			bisDatum: 0,
			unklar: false
		};
		const tag = parseCellDate(zeile.Ueberweisungstag);
		const roh = zeile["Anteil Miete"];
		const anteil = typeof roh === "number" && Number.isFinite(roh) ? roh : eingabeZahl(toText(roh));
		if (!tag || !gueltigesBriefdatum(tag, heute) || anteil === null) beleg.unklar = true;
		else {
			beleg.voll += cent(anteil);
			if (dateKey(tag) <= dateKey(datum)) beleg.bisDatum += cent(anteil);
		}
		belege.set(key, beleg);
	}
	const ergebnis = [];
	for (let y = beginn.y; y <= datum.y; y++) {
		const zahlzeile = kontext.histZah.get(`${mvId}|${y}`);
		for (let m = 1; m <= 12; m++) {
			if (dateKey(faelligAm(y, m, bundesland)) > dateKey(datum)) break;
			const uebernommen = nkUebernommen(kontext.nkUebernommen, mvId, y, m);
			const soll = cent(sollImMonat(y, m) - uebernommen);
			if (soll <= 0) continue;
			const aktuell = cent(istWert(zahlzeile?.[MONTH_KEYS[m - 1]], soll / 100));
			const beleg = belege.get(`${mvId}|${y}|${m}`);
			const ist = !historisch ? aktuell : uebernommen !== 0 || beleg?.unklar || (beleg?.voll ?? 0) !== aktuell ? null : beleg?.bisDatum ?? 0;
			const offen = ist === null ? null : soll - ist;
			if (offen === null || offen > 0) ergebnis.push({
				monat: `${MONTH_LABELS[m - 1]} ${y}`,
				soll: soll / 100,
				ist: ist === null ? null : ist / 100,
				offen: offen === null ? null : offen / 100
			});
		}
	}
	return ergebnis;
}

// ../Portal-ki/lib/calc/bankformat.ts
/**
* Bankformate erkennen und in das Stammformat bringen.
*
* Excel liest positionell: Feld 4 ist der Buchungstag, Feld 11 der Betrag,
* und so weiter (Roadmap §1.1). Diese Reihenfolge ist Vertrag. Liefert die
* Bank sie schon so, geht die Zeile unveraendert weiter - sie ist dann der
* Beleg. Jedes andere Format schreibt das Portal in diese Reihenfolge um,
* damit Excel nichts davon wissen muss (Roadmap §7.2).
*
* Erkannt wird ueber die Spaltenkoepfe, nicht ueber die Bank: dieselbe Bank
* liefert je nach Export verschiedene Formate, und verschiedene Banken
* benutzen dieselben Namen.
*/
/** Die 18 Spalten des Stammformats in ihrer festen Reihenfolge. */
const STAMM_FELDER = [
	"kontoName",
	"konto",
	"kontoBic",
	"bank",
	"buchungstag",
	"valuta",
	"name",
	"iban",
	"bic",
	"buchungstext",
	"zweck",
	"betrag",
	"waehrung",
	"saldo",
	"bemerkung",
	"gekennzeichnet",
	"glaeubigerId",
	"mandat"
];
/** Die Kopfzeile des Stammformats - so, wie sie in KONTOAUSZUEGE steht. */
const STAMM_KOPF = [
	"Bezeichnung Auftragskonto",
	"IBAN Auftragskonto",
	"BIC Auftragskonto",
	"Bankname Auftragskonto",
	"Buchungstag",
	"Valutadatum",
	"Name Zahlungsbeteiligter",
	"IBAN Zahlungsbeteiligter",
	"BIC Zahlungsbeteiligter",
	"Buchungstext",
	"Verwendungszweck",
	"Betrag",
	"Waehrung",
	"Saldo nach Buchung",
	"Bemerkung",
	"Gekennzeichneter Umsatz",
	"Glaeubiger ID",
	"Mandatsreferenz"
];
/** Ohne Buchungstag und Betrag lässt sich keine Buchung bilden. */
const PFLICHT_FELDER = ["buchungstag", "betrag"];
/**
* Bekannte Spaltennamen je Feld, normalisiert (nur A-Z/0-9). Reihenfolge ist
* Vorrang: der erste Treffer gewinnt, jede Quellspalte wird nur einmal
* vergeben.
*/
const ALIASE = {
	kontoName: ["BEZEICHNUNGAUFTRAGSKONTO", "KONTOBEZEICHNUNG"],
	konto: [
		"IBANAUFTRAGSKONTO",
		"IBANKONTOINHABER",
		"IBANAUFTRAGGEBERKONTO",
		"EIGENEIBAN",
		"KONTOIBAN",
		"WALLETIBAN",
		"AUFTRAGSKONTO"
	],
	kontoBic: ["BICAUFTRAGSKONTO"],
	bank: ["BANKNAMEAUFTRAGSKONTO"],
	buchungstag: [
		"BUCHUNGSTAG",
		"BUCHUNGSDATUM",
		"BUCHUNG",
		"BUCHUNGSDATE",
		"BOOKINGDATE",
		"COMPLETEDDATE",
		"BELEGDATUM",
		"DATE",
		"DATUM"
	],
	valuta: [
		"VALUTADATUM",
		"WERTSTELLUNGSDATUM",
		"WERTSTELLUNGSTAG",
		"WERTSTELLUNG",
		"VALUEDATE",
		"VALUTA",
		"WERT"
	],
	name: [
		"NAMEZAHLUNGSBETEILIGTER",
		"BEGUENSTIGTERZAHLUNGSPFLICHTIGER",
		"ZAHLUNGSPFLICHTIGERBEGUENSTIGTER",
		"BEGUENSTIGTERAUFTRAGGEBER",
		"AUFTRAGGEBERBEGUENSTIGTER",
		"AUFTRAGGEBEREMPFAENGER",
		"EMPFAENGERAUFTRAGGEBER",
		"ABSENDEREMPFAENGER",
		"EMPFAENGERZAHLUNGSPFLICHTIGER",
		"BEGUENSTIGTERABSENDER",
		"AUFTRAGGEBERBEGUENSTIGTERZAHLUNGSPFLICHTIGER",
		"EMPFANGER",
		"PARTNERNAME",
		"COUNTERPARTYNAME",
		"COUNTERPARTY",
		"PAYEE",
		"ZAHLUNGSEMPFAENGER",
		"EMPFAENGER",
		"AUFTRAGGEBER",
		"NAME"
	],
	iban: [
		"IBANZAHLUNGSBETEILIGTER",
		"COUNTERPARTYIBAN",
		"KONTONUMMERIBAN",
		"IBANKONTONUMMER",
		"GEGENKONTOIBAN",
		"IBAN",
		"KONTONUMMER",
		"ACCOUNTNUMBER",
		"KONTONR"
	],
	bic: [
		"BICZAHLUNGSBETEILIGTER",
		"BICSWIFTCODE",
		"COUNTERPARTYBIC",
		"BLZBIC",
		"BIC"
	],
	buchungstext: [
		"BUCHUNGSTEXT",
		"UMSATZART",
		"UMSATZTYP",
		"VORGANG",
		"TRANSAKTIONSART",
		"TRANSAKTIONSTYP",
		"TRANSACTIONTYPE",
		"PAYMENTTYPE"
	],
	zweck: [
		"VERWENDUNGSZWECK",
		"VORGANGVERWENDUNGSZWECK",
		"BUCHUNGSDETAILS",
		"PAYMENTREFERENCE",
		"MITTEILUNG",
		"VERWENDUNGSZWECK1",
		"ZWECK",
		"REFERENZ",
		"REFERENCE",
		"BESCHREIBUNG",
		"DESCRIPTION",
		"MEMO"
	],
	betrag: [
		"BETRAG",
		"BETRAGEUR",
		"UMSATZ",
		"UMSATZEUR",
		"UMSATZINEUR",
		"BETRAGINEUR",
		"AMOUNT",
		"AMOUNTEUR",
		"AMOUNTINEUR",
		"ZAHLUNGSBETRAG",
		"PAYMENTAMOUNT"
	],
	waehrung: [
		"WAEHRUNGBETRAG",
		"BETRAGWAEHRUNG",
		"ZAHLUNGSWAEHRUNG",
		"PAYMENTCURRENCY",
		"WAEHRUNG",
		"WAHRUNG",
		"WHRUNG",
		"CURRENCY"
	],
	saldo: [
		"SALDONACHBUCHUNG",
		"SALDOEUR",
		"SALDO",
		"KONTOSTAND",
		"BALANCE"
	],
	bemerkung: ["BEMERKUNG", "INFO"],
	gekennzeichnet: ["GEKENNZEICHNETERUMSATZ"],
	glaeubigerId: ["GLAEUBIGERID", "GLAEUBIGERIDENTIFIKATIONSNUMMER"],
	mandat: ["MANDATSREFERENZ"]
};
const kopfNorm = (wert) => textNormal(wert).replace(/[^A-Z0-9]/g, "");
const TRENNER = [
	";",
	",",
	"	",
	"|"
];
function findeSpalte(kopf, namen) {
	for (const name of namen) {
		const index = kopf.indexOf(name);
		if (index !== -1) return index;
	}
}
function zusatzspalten(kopf) {
	const norm = kopf.map(kopfNorm);
	return {
		sollHaben: findeSpalte(norm, [
			"SOLLHABEN",
			"SOLLHABENKENNZEICHEN",
			"SH",
			"CREDITDEBITINDICATOR"
		]),
		soll: findeSpalte(norm, [
			"SOLL",
			"SOLLEUR",
			"BELASTUNG",
			"DEBIT",
			"AUSGANG"
		]),
		haben: findeSpalte(norm, [
			"HABEN",
			"HABENEUR",
			"GUTSCHRIFT",
			"CREDIT",
			"EINGANG"
		])
	};
}
function fehlendePflichtfelder({ spalten, soll, haben }) {
	return PFLICHT_FELDER.filter((feld) => spalten[feld] === void 0 && !(feld === "betrag" && soll !== void 0 && haben !== void 0 && soll !== haben));
}
function ibanImVorspann(zeilen, trenner) {
	const treffer = /* @__PURE__ */ new Set();
	for (const zeile of zeilen) {
		const [label, wert] = csvFelder(zeile, trenner);
		const teile = label.split(":", 2);
		if (![
			"IBAN",
			"KONTONUMMER",
			"KONTO",
			...ALIASE.konto
		].includes(kopfNorm(teile[0]))) continue;
		const iban = (teile[1] || wert || "").replace(/\s/g, "").toUpperCase();
		if (/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) treffer.add(iban);
	}
	return treffer.size === 1 ? [...treffer][0] : void 0;
}
/** Automatische Zuordnung ueber die bekannten Spaltennamen. */
function zuordnungAusKopf(kopf) {
	const norm = kopf.map(kopfNorm);
	const vergeben = /* @__PURE__ */ new Set();
	const spalten = {};
	const lang = (a) => a.length > 6;
	for (const runde of [
		0,
		1,
		2
	]) for (const feld of STAMM_FELDER) {
		if (spalten[feld] !== void 0) continue;
		const aliase = runde === 1 ? ALIASE[feld] : ALIASE[feld].filter(lang);
		for (const alias of aliase) {
			const idx = norm.findIndex((n, i) => !vergeben.has(i) && (runde === 2 ? n.startsWith(alias) : n === alias));
			if (idx >= 0) {
				spalten[feld] = idx;
				vergeben.add(idx);
				break;
			}
		}
	}
	if (spalten.betrag !== void 0 && spalten.waehrung !== void 0 && spalten.waehrung < spalten.betrag) {
		const nachBetrag = norm.findIndex((name, index) => index > spalten.betrag && ALIASE.waehrung.includes(name));
		if (nachBetrag !== -1) spalten.waehrung = nachBetrag;
	}
	return spalten;
}
function istStammKopf(kopf) {
	if (kopf.length < 12) return false;
	return STAMM_KOPF.slice(0, 12).every((name, i) => kopfNorm(kopf[i] ?? "") === kopfNorm(name));
}
function kopfSignatur(kopf, trenner) {
	return `${trenner === "	" ? "TAB" : trenner}|${kopf.map(kopfNorm).join("|")}`;
}
/**
* Datei lesen: Kopfzeile suchen (manche Banken schreiben Kontodaten davor),
* Trenner bestimmen, Spalten zuordnen. `gespeichert` ist eine frueher von Hand
* gewaehlte Zuordnung fuer genau diese Kopfzeile.
*/
function leseDatei(text, gespeichert) {
	const zeilen = logischeZeilen(text);
	let best = {
		zeile: -1,
		trenner: ";",
		treffer: -1,
		anzahl: 0
	};
	for (let z = 0; z < Math.min(zeilen.length, 40); z++) {
		if (/^\s*sep=./i.test(zeilen[z])) continue;
		for (const trenner of TRENNER) {
			const felder = csvFelder(zeilen[z], trenner);
			if (felder.length < 2) continue;
			const spalten = zuordnungAusKopf(felder);
			const extra = zusatzspalten(felder);
			const treffer = Object.keys(spalten).length + (fehlendePflichtfelder({
				spalten,
				...extra,
				trenner,
				kopfZeile: z
			}).length === 0 ? 30 : 0);
			if (treffer > best.treffer || treffer === best.treffer && felder.length > best.anzahl) best = {
				zeile: z,
				trenner,
				treffer,
				anzahl: felder.length
			};
		}
	}
	if (best.zeile < 0) return {
		art: "zuordnung",
		formatName: "unbekannt",
		kopf: [],
		datenFelder: [],
		datenZeilen: [],
		zuordnung: {
			trenner: ";",
			kopfZeile: 0,
			spalten: {}
		},
		signatur: ""
	};
	const hatKopf = best.treffer > 0 || !csvFelder(zeilen[best.zeile], best.trenner).some((wert) => datumFremd(wert));
	const kopf = hatKopf ? csvFelder(zeilen[best.zeile], best.trenner) : Array.from({ length: best.anzahl }, () => "");
	const datenZeilen = zeilen.slice(best.zeile + (hatKopf ? 1 : 0)).filter((z) => z.trim() !== "");
	const datenFelder = datenZeilen.map((z) => csvFelder(z, best.trenner));
	const signatur = hatKopf ? kopfSignatur(kopf, best.trenner) : "";
	if (!hatKopf && best.trenner === ";" && datenFelder.slice(0, 10).every((f) => f.length === 7 && !!datumFremd(f[0]) && !f[4] && !f[5] && /^'DE\d{20}'$/.test(f[6].trim()) && (!f[3] && betragFremd(f[2]) !== null || !f[2] && betragFremd(f[3]) !== null))) return {
		art: "erkannt",
		formatName: "Targobank",
		kopf,
		datenFelder,
		datenZeilen,
		signatur,
		zuordnung: {
			trenner: ";",
			kopfZeile: best.zeile,
			spalten: {
				buchungstag: 0,
				zweck: 1,
				konto: 6
			},
			soll: 2,
			haben: 3
		}
	};
	if (best.trenner === ";" && istStammKopf(kopf)) return {
		art: "stamm",
		formatName: "ImmoLedger-Stammformat",
		kopf,
		datenFelder,
		datenZeilen,
		zuordnung: {
			trenner: ";",
			kopfZeile: best.zeile,
			spalten: Object.fromEntries(STAMM_FELDER.map((f, i) => [f, i]))
		},
		signatur
	};
	const vorher = signatur ? gespeichert?.(signatur) : void 0;
	const kontoFest = ibanImVorspann(zeilen.slice(0, best.zeile), best.trenner);
	if (vorher) return {
		art: "erkannt",
		formatName: "gespeicherte Zuordnung",
		kopf,
		datenFelder,
		datenZeilen,
		zuordnung: {
			...vorher,
			kontoFest
		},
		signatur
	};
	const zuordnung = {
		trenner: best.trenner,
		kopfZeile: best.zeile,
		spalten: zuordnungAusKopf(kopf),
		...zusatzspalten(kopf),
		kontoFest
	};
	const vollstaendig = fehlendePflichtfelder(zuordnung).length === 0;
	return {
		art: vollstaendig ? "erkannt" : "zuordnung",
		formatName: vollstaendig ? "an den Spaltennamen erkannt" : "Spalten von Hand zuordnen",
		kopf,
		datenFelder,
		datenZeilen,
		zuordnung,
		signatur
	};
}
/** Datum aus gaengigen Schreibweisen: TT.MM.JJJJ, TT.MM.JJ, JJJJ-MM-TT, TT/MM/JJJJ. */
function datumFremd(wert) {
	const t = wert.trim();
	const iso = /^(\d{4})-(\d{2})-(\d{2})(?:[ T]\d{2}:\d{2}.*)?$/.exec(t);
	const deutsch = /^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{2}|\d{4})$/.exec(t);
	if (!iso && !deutsch) return null;
	const [tag, monat, jahr] = iso ? [
		iso[3],
		iso[2],
		iso[1]
	] : deutsch.slice(1);
	const datum = datumAusText(`${tag}.${monat}.${jahr}`);
	return datum?.d === Number(tag) && datum.m === Number(monat) ? datum : null;
}
/**
* Betrag aus gaengigen Schreibweisen. Stehen Punkt UND Komma darin, ist das
* letzte der beiden der Dezimaltrenner ("1.234,56" wie "1,234.56").
*/
function betragFremd(wert) {
	let t = wert.replace(/[\s€]|EUR/gi, "").replace(/−/g, "-");
	if (t === "") return null;
	let negativ = false;
	if (t.startsWith("(") && t.endsWith(")")) {
		negativ = true;
		t = t.slice(1, -1);
	} else if (t.endsWith("-")) {
		negativ = true;
		t = t.slice(0, -1);
	}
	const komma = t.lastIndexOf(",");
	const punkt = t.lastIndexOf(".");
	if (komma >= 0 && punkt >= 0) t = komma > punkt ? t.replace(/\./g, "").replace(",", ".") : t.replace(/,/g, "");
	else if (komma >= 0) t = t.replace(",", ".");
	else if (punkt >= 0) {
		const teile = t.split(".");
		if (teile.length >= 2 && teile.slice(1).every((g) => /^\d{3}$/.test(g))) t = t.replace(/\./g, "");
	}
	if (!(negativ ? /^\d*\.?\d+$/ : /^[+-]?\d*\.?\d+$/).test(t)) return null;
	const n = Number(t);
	return Number.isSafeInteger(Math.round(n * 100)) ? negativ ? -n : n : null;
}
/** Betrag fuer das Stammformat: "1234,56", ohne Tausenderpunkt - das liest ZahlAusText sicher. */
function betragStamm(betrag) {
	const cent = Math.round(Math.abs(betrag) * 100);
	const text = `${Math.floor(cent / 100)},${String(cent % 100).padStart(2, "0")}`;
	return betrag < 0 && cent > 0 ? `-${text}` : text;
}
/** Ein Feld fuer eine Semikolon-Zeile: immer gequotet, Umbrueche als Leerzeichen. */
function stammFeld(wert) {
	return `"${wert.replace(/[\r\n]+/g, " ").replace(/"/g, "\"\"")}"`;
}
function richtung(wert) {
	const norm = kopfNorm(wert);
	if ([
		"S",
		"SOLL",
		"BELASTUNG",
		"DEBIT",
		"DBIT",
		"AUSGANG",
		"D"
	].includes(norm) || wert === "-") return -1;
	if ([
		"H",
		"HABEN",
		"GUTSCHRIFT",
		"CREDIT",
		"CRDT",
		"EINGANG",
		"C"
	].includes(norm) || wert === "+") return 1;
	return 0;
}
const istVorgemerkt = (wert) => [
	"VORGEMERKT",
	"UMSATZVORGEMERKT",
	"PENDING",
	"PDNG",
	"AUSSTEHEND"
].includes(kopfNorm(wert));
const istEuro = (wert) => [
	"",
	"EUR",
	"€"
].includes(wert.trim().toUpperCase());
/**
* Datensaetze einer fremden Datei ins Stammformat bringen. Zeilen ohne
* Datum oder Betrag (Summen, Leerzeilen, Hinweise der Bank) fallen heraus
* und werden gemeldet, statt still zu verschwinden.
*/
function inStammformat(datei) {
	if (datei.art === "stamm") return {
		zeilen: datei.datenZeilen,
		fehler: []
	};
	const { spalten, sollHaben, soll, haben, kontoFest } = datei.zuordnung;
	const zeilen = [];
	const fehler = [];
	const norm = datei.kopf.map(kopfNorm);
	const sender = findeSpalte(norm, [
		"SENDER",
		"ABSENDER",
		"AUFTRAGGEBER",
		"ZAHLUNGSPFLICHTIGER"
	]);
	const empfaenger = findeSpalte(norm, [
		"EMPFAENGER",
		"BEGUENSTIGTER",
		"ZAHLUNGSEMPFAENGERIN",
		"ZAHLUNGSEMPFAENGER"
	]);
	const status = findeSpalte(norm, [
		"STATUS",
		"BUCHUNGSSTATUS",
		"INFO"
	]);
	const referenzSpalte = findeSpalte(norm, [
		"ENDTOENDREFERENZ",
		"ENDTOENDID",
		"BANKREFERENZ",
		"TRANSAKTIONSID",
		"REFERENZ",
		"REFERENCE",
		"EREF"
	]);
	const zweckTeile = norm.flatMap((kopf, index) => /^VERWENDUNGSZWECK(?:ZEILE)?\d+$/.test(kopf) ? [index] : []);
	datei.datenFelder.forEach((quelle, i) => {
		const wert = (feld) => {
			const idx = spalten[feld];
			return idx === void 0 ? "" : (quelle[idx] ?? "").trim();
		};
		const melden = (grund) => {
			fehler.push({
				zeile: i + 1,
				grund
			});
		};
		const zelle = (idx) => idx === void 0 ? "" : (quelle[idx] ?? "").trim();
		if (!quelle.some((f) => f.trim() !== "")) return;
		if (istVorgemerkt(zelle(status))) return melden("vorgemerkt");
		const datum = datumFremd(wert("buchungstag"));
		if (!datum) return melden("kein Buchungstag");
		const sollText = zelle(soll);
		const habenText = zelle(haben);
		const belastung = betragFremd(sollText);
		const gutschrift = betragFremd(habenText);
		if (sollText && belastung === null || habenText && gutschrift === null || belastung && gutschrift) return melden("Soll und Haben nicht eindeutig");
		let betrag = betragFremd(wert("betrag"));
		const getrennt = belastung ? -Math.abs(belastung) : Math.abs(gutschrift ?? 0);
		if (getrennt) {
			if (betrag !== null && Math.round(Math.abs(betrag) * 100) !== Math.round(Math.abs(getrennt) * 100)) return melden("Betrag weicht von Soll oder Haben ab");
			betrag = getrennt;
		}
		if (betrag === null || Math.abs(betrag) < .005) return melden("kein Betrag");
		const kennz = zelle(sollHaben);
		if (kennz) {
			const vorzeichen = richtung(kennz);
			if (!vorzeichen || getrennt && Math.sign(getrennt) !== vorzeichen) return melden("Soll/Haben-Kennzeichen nicht eindeutig");
			betrag = vorzeichen * Math.abs(betrag);
		}
		if (!istEuro(wert("waehrung"))) return melden("Buchung in Fremdwährung");
		const valuta = datumFremd(wert("valuta"));
		const saldo = betragFremd(wert("saldo"));
		const basisZweck = zweckTeile.length > 1 && zweckTeile.includes(spalten.zweck ?? -1) ? zweckTeile.map(zelle).filter(Boolean).join(" ") : wert("zweck");
		const extraReferenz = referenzSpalte !== void 0 && referenzSpalte !== spalten.zweck ? zelle(referenzSpalte) : "";
		const zweck = extraReferenz && !basisZweck.toUpperCase().includes(extraReferenz.toUpperCase()) ? `${basisZweck}${basisZweck ? " " : ""}REF:${extraReferenz}` : basisZweck;
		const ziel = {
			kontoName: wert("kontoName"),
			konto: (wert("konto") || kontoFest || "").replace(/^'|'$/g, "").replace(/\s/g, "").toUpperCase(),
			kontoBic: wert("kontoBic"),
			bank: wert("bank"),
			buchungstag: datumDe(datum),
			valuta: valuta ? datumDe(valuta) : "",
			name: sender !== void 0 && empfaenger !== void 0 && [sender, empfaenger].includes(spalten.name ?? -1) ? zelle(betrag < 0 ? empfaenger : sender) : wert("name"),
			iban: wert("iban").replace(/\s/g, "").toUpperCase(),
			bic: wert("bic"),
			buchungstext: wert("buchungstext"),
			zweck: spalten.zweck === void 0 ? wert("buchungstext") : zweck,
			betrag: betragStamm(betrag),
			waehrung: "EUR",
			saldo: saldo === null ? "" : betragStamm(saldo),
			bemerkung: wert("bemerkung"),
			gekennzeichnet: wert("gekennzeichnet"),
			glaeubigerId: wert("glaeubigerId"),
			mandat: wert("mandat")
		};
		zeilen.push(STAMM_FELDER.map((f) => stammFeld(ziel[f])).join(";"));
	});
	return {
		zeilen,
		fehler
	};
}
/** Alle Buchungen der Datei im Stammformat, mit denselben Kriterien wie Excel. */
function buchungenAusDatei(datei) {
	const { zeilen, fehler } = inStammformat(datei);
	const buchungen = [];
	const norm = datei.kopf.map(kopfNorm);
	const statusSpalte = findeSpalte(norm, [
		"STATUS",
		"BUCHUNGSSTATUS",
		"INFO",
		"BEMERKUNG"
	]);
	const waehrungSpalte = findeSpalte(norm, ALIASE.waehrung);
	for (let i = 0; i < zeilen.length; i++) {
		const roh = zeilen[i];
		let b = leseStammZeile(roh, buchungen.length + 1);
		if (datei.art === "stamm") {
			const felder = b?.felder ?? csvFelder(roh, ";");
			const grund = statusSpalte !== void 0 && istVorgemerkt(felder[statusSpalte] ?? "") ? "vorgemerkt" : waehrungSpalte !== void 0 && !istEuro(felder[waehrungSpalte] ?? "") ? "Buchung in Fremdwährung" : !b ? "kein Buchungstag oder Betrag" : "";
			if (grund) {
				fehler.push({
					zeile: i + 1,
					grund
				});
				continue;
			}
			if (b && !b.konto && datei.zuordnung.kontoFest) {
				felder[1] = datei.zuordnung.kontoFest;
				b = {
					...b,
					konto: felder[1],
					roh: felder.map(stammFeld).join(";")
				};
			}
		}
		if (b) buchungen.push(b);
	}
	return {
		buchungen,
		fehler
	};
}

// ../Portal-ki/lib/kern/bankauszug.ts
/**
* Buchungskern: Kontoauszug einlesen - Nachbau von
* Mod_Import.KontoauszugImportieren (VBA, Stand 19.09.2026).
*
* Reine Funktion: Ausgangsdokument + Vorgang KONTOAUSZUG_IMPORT -> neues
* Dokument. Das Ausgangsdokument bleibt unveraendert.
*
* Umgesetzt (Etappe E2):
*  - Archiv: KONTOAUSZUEGE und Kosten-Abbuchungen nach KOSTEN (AuszugArchivieren)
*  - Zahlungseingaenge als Miete/Stellplatz mit allem, was Excel schreibt -
*    HIST_ZAH/HIST_TG, Beleg in HIST_ZAH_META, Protokollzeile, IMPORT_LOG
*  - Abbuchungen: interne Umbuchung, Auszahlung an Mieter, Kosten
*  - Dubletten in IMPORT_FILTER, Nacharbeiten am Protokoll (Mietername, Aktionsspalte)
*
*  - Kaution: Eingang und Rueckzahlung mit DATEN (Betrag, Status, Notiz) und KAUT_META
*  - Gutschrift (Geld von einem Kostenglaeubiger zurueck) nach KOSTEN -
*    nachgebaut, aber noch nicht gegen einen Excel-Lauf geprueft
*  - Eintrag im Aenderungsprotokoll (CHANGELOG) am Ende des Laufs
*
* Abnahme: dieselbe Ausgangsdatei und dieselben Zeilen in Excel und hier
* verarbeiten, dann `pnpm vergleich` (siehe werkzeuge/kernabnahme.werkzeug.ts).
*/
function kontoauszugImportieren(ausgang, vorgang, umgebung, optionen = {}) {
	const doc = structuredClone(ausgang);
	pruefeFormat(doc);
	const imp = doc.sheets.IMPORT;
	const ctx = baueZuordnungsKontext(doc);
	const zaehler = {
		gebucht: 0,
		unsicher: 0,
		kosten: 0,
		kostenSumme: 0,
		auszahlungen: 0,
		umbuchungen: 0,
		archivNeu: 0,
		kostenArchivNeu: 0,
		kautionEin: 0,
		kautionRueck: 0,
		gutschriften: 0,
		offen: 0,
		dubletten: 0,
		ibanVorschlaege: 0,
		protokollNeu: 0
	};
	const archiv = auszugArchivieren(doc, ctx, vorgang, umgebung);
	zaehler.archivNeu = archiv.auszug;
	zaehler.kostenArchivNeu = archiv.kosten;
	const filter = new Filter(doc, umgebung.zeitstempel);
	const protokoll = new Protokoll(imp);
	const log = new Anhaenger(pflicht$1(doc, "IMPORT_LOG"));
	const logBestand = new Set((doc.sheets.IMPORT_LOG?.rows ?? []).map((r) => toText(r.Schluessel)));
	const bekannteReferenzen = bestandAusDokument(ausgang).referenzen;
	const gesehen = /* @__PURE__ */ new Map();
	const geschrieben = /* @__PURE__ */ new Map();
	const plus = (m, k) => {
		const n = (m.get(k) ?? 0) + 1;
		m.set(k, n);
		return n;
	};
	for (const zeile of vorgang.zeilen) {
		const b = leseStammZeile(zeile.roh, zeile.nr);
		if (!b) continue;
		const webArt = zeile.zuweisung?.art ?? "";
		const ref = bankReferenz(b.zweck);
		const refKey = ref ? `${ymd(b.datum)}|${betragSchluessel(b.betrag)}|${ref}` : "";
		if (refKey && bekannteReferenzen.has(refKey)) {
			zaehler.dubletten++;
			filter.notieren(b, "doppelte Bankreferenz");
			continue;
		}
		if (refKey) bekannteReferenzen.add(refKey);
		if (b.betrag < -.001) {
			const kKey = mitKonto(b.konto, protokollSchluessel(b.datum, b.betrag, b.zweck));
			const { zeile: kz } = protokoll.zeileMitKonto(b);
			if (plus(gesehen, kKey.toUpperCase()) <= (protokoll.zaehlungKonto.get(kKey.toUpperCase()) ?? 0)) {
				zaehler.dubletten++;
				filter.notieren(b, "Abbuchung steht bereits im Protokoll");
			} else if (webArt === "" && istInterneUmbuchung(ctx.regeln, b.name, b.buchungstext, b.zweck) || webArt === "UMBUCHUNG") {
				setze(imp, kz, P$1.tag, ymd(b.datum));
				setze(imp, kz, P$1.konto, b.konto);
				setze(imp, kz, P$1.betrag, b.betrag);
				setze(imp, kz, P$1.name, b.name);
				setze(imp, kz, P$1.zweck, b.zweck);
				setze(imp, kz, P$1.mv, "-");
				setze(imp, kz, P$1.art, "interne Umbuchung");
				setze(imp, kz, P$1.details, "interne Umbuchung – kein Aufwand, nicht im Tab KOSTEN");
				setze(imp, kz, P$1.status, "Umbuchung");
				setze(pflicht$1(doc, "IMPORT_LOG"), log.neu(), 1, kKey);
				zaehler.umbuchungen++;
			} else if (webArt === "" && istKaution(`${b.zweck} ${b.name}`) || webArt === "KAUTION") {
				let treffer = mvFinden(ctx, `${b.zweck} ${b.name}`, b.datum, b.iban);
				if (!treffer.mvId) treffer = mvFindenArchiv(ctx, `${b.zweck} ${b.name}`);
				let { mvId, via } = treffer;
				if (webArt === "KAUTION" && zeile.zuweisung?.mvId) {
					mvId = zeile.zuweisung.mvId;
					via = "Portal";
				}
				let notiz = "Kautionsrückzahlung erkannt, aber kein Mietverhältnis zuzuordnen";
				let ok = false;
				if (mvId) {
					const r = kautionRueckzahlungBuchen(doc, mvId, b.betrag, b);
					ok = r.ok;
					notiz = r.detail;
				}
				if (ok) zaehler.kautionRueck++;
				reportKautionZeile(imp, kz, b, b.name, mvId, via, notiz, ok, umgebung.zeitstempel);
				setze(imp, kz, P$1.art, "Kautionsrückzahlung");
				setze(imp, kz, P$1.status, ok ? "Kaution zurück" : "Kaution offen");
			} else {
				let mieter = istMieterName(ctx, b.name);
				if (webArt === "AUSZAHLUNG") mieter = true;
				if (webArt === "KOSTEN") mieter = false;
				if (mieter) {
					let mv = mvFinden(ctx, `${b.zweck} ${b.name}`, b.datum, b.iban).mvId;
					if (!mv) mv = mvFindenArchiv(ctx, `${b.zweck} ${b.name}`).mvId;
					if (webArt === "AUSZAHLUNG" && zeile.zuweisung?.mvId) mv = zeile.zuweisung.mvId;
					abbuchungZeile(imp, kz, b, umgebung.zeitstempel);
					setze(imp, kz, P$1.mv, mv || "-");
					setze(imp, kz, P$1.art, "Auszahlung");
					setze(imp, kz, P$1.details, "Auszahlung an Mieter – gehört zur Miete");
					setze(imp, kz, P$1.status, mv ? "Auszahlung" : "offen");
					zaehler.auszahlungen++;
				} else {
					let kategorie = kostenKategorie(ctx.regeln, `${b.name} ${b.zweck}`);
					if (webArt === "KOSTEN" && zeile.zuweisung?.kategorie) kategorie = zeile.zuweisung.kategorie;
					abbuchungZeile(imp, kz, b, umgebung.zeitstempel);
					setze(imp, kz, P$1.mv, "-");
					setze(imp, kz, P$1.via, kategorie);
					setze(imp, kz, P$1.details, "Abbuchung – siehe Tab KOSTEN");
					setze(imp, kz, P$1.status, "Kosten");
					zaehler.kosten++;
					zaehler.kostenSumme += Math.abs(b.betrag);
				}
			}
			continue;
		}
		if (b.betrag <= .001) continue;
		const schl = protokollSchluessel(b.datum, b.betrag, b.zweck);
		const schlP = `${schl}|${zahlerSuffix(b.iban, b.name)}`;
		const anzeigeName = b.name || (b.iban ? `IBAN: ${b.iban}` : "");
		const nrGesehen = plus(gesehen, schlP);
		let vorhanden = protokoll.zaehlung.get(schl) ?? 0;
		const imLog = logBestand.has(schlP) || logBestand.has(schl) ? 1 : 0;
		if (vorhanden === 0) vorhanden = imLog;
		if (nrGesehen <= vorhanden + (geschrieben.get(schlP) ?? 0)) {
			zaehler.dubletten++;
			filter.notieren(b, imLog > 0 ? "bereits früher importiert" : "identische Buchung mehrfach in dieser Datei");
			continue;
		}
		if (webArt === "" && istKaution(b.zweck) || webArt === "KAUTION") {
			let { mvId, via } = mvFinden(ctx, `${b.zweck} ${b.name}`, b.datum, b.iban);
			if (webArt === "KAUTION" && zeile.zuweisung?.mvId) {
				mvId = zeile.zuweisung.mvId;
				via = "Portal";
			}
			let detail = "Kaution erkannt, aber kein Mietverhältnis zuzuordnen";
			let ok = false;
			if (mvId) {
				const r = kautionEingangBuchen(doc, mvId, b.betrag, b);
				ok = r.ok;
				detail = r.detail;
				if (ok) {
					zaehler.kautionEin++;
					const nr = mieterNrZuName(doc, mvId, b.name);
					if (nr > 1) detail += ` | Zahler ist Mieter ${nr} des Mietverhältnisses`;
				}
			}
			const { zeile: kaz } = protokoll.zeileMitZahler(schl, schlP);
			plus(geschrieben, schlP);
			reportKautionZeile(imp, kaz, b, anzeigeName, mvId, via, detail, ok, umgebung.zeitstempel);
			if (ok) setze(pflicht$1(doc, "IMPORT_LOG"), log.neu(), 1, schlP);
			else zaehler.offen++;
			continue;
		}
		if (webArt === "" && istKostenGlaeubiger(ctx.regeln, `${b.name} ${b.zweck}`) || webArt === "KOSTEN") {
			gutschriftBuchen(doc, b, schl, kostenKategorie(ctx.regeln, `${b.name} ${b.zweck}`));
			const { zeile: gz } = protokoll.zeileMitZahler(schl, schlP);
			plus(geschrieben, schlP);
			reportGutschriftZeile(imp, gz, b, anzeigeName, kostenKategorie(ctx.regeln, `${b.name} ${b.zweck}`), umgebung.zeitstempel);
			const kategorie = zeile.zuweisung?.kategorie;
			if (webArt === "KOSTEN" && kategorie) {
				setze(imp, gz, P$1.via, kategorie);
				kostenZeileSetzen(doc, b.datum, b.betrag, b.zweck, kategorie);
			}
			zaehler.gutschriften++;
			setze(pflicht$1(doc, "IMPORT_LOG"), log.neu(), 1, schlP);
			continue;
		}
		const text = `${b.zweck} ${b.name}`;
		let { mvId, via, viaTG } = mvFinden(ctx, text, b.datum, b.iban);
		let { jahr, monat } = zielmonat(b.zweck, b.datum);
		let tgWort = hatTgWort(text);
		const zw = zeile.zuweisung;
		if ((webArt === "MIETE" || webArt === "TG") && zw?.mvId) {
			mvId = zw.mvId;
			via = "Portal";
			viaTG = webArt === "TG";
			if (webArt === "MIETE") tgWort = false;
			if (zw.monat && zw.monat >= 1 && zw.monat <= 12 && zw.jahr && zw.jahr > 1900) {
				monat = zw.monat;
				jahr = zw.jahr;
			}
		}
		const kandidaten = mvId && b.name && (via === "Objekt" || via === "TG-Nr") && !namePasst(ctx, mvId, b.name) ? ibanKandidaten(ctx, b.iban) : null;
		const widerspruch = kandidaten !== null && !kandidaten.includes(mvId);
		const offenLassen = widerspruch && optionen.unsichereOffen;
		let detail = via;
		let ok = false;
		let buchMiete = 0;
		let buchTg = 0;
		if (mvId && !offenLassen) {
			const gebucht = buchungAnwenden(doc, ctx, mvId, jahr, monat, b.betrag, tgWort, viaTG);
			detail = gebucht.detail;
			ok = gebucht.ok;
			buchMiete = gebucht.miete;
			buchTg = gebucht.tg;
		}
		if (ok && b.name) {
			const nr = mieterNrZuName(doc, mvId, b.name);
			if (nr > 1) detail += ` | Zahler ist Mieter ${nr} des Mietverhältnisses`;
		}
		const unsicher = ok && widerspruch;
		if (unsicher || offenLassen) {
			detail += ` | Name '${b.name}' passt nicht zum Mieter`;
			detail += kandidaten?.length ? ` | WIDERSPRUCH: diese IBAN gehört zu ${kandidaten.join(", ")}, erkannt wurde aber ${mvId} (${via}) – Stammdaten prüfen` : " - bitte prüfen";
		}
		const ibanNeu = ok && !unsicher && ibanWaereNeu(ctx, b.iban, mvId, via);
		if (ibanNeu) detail += ` | Zuordnung über ${via} ist verlässlich – IBAN ...${b.iban.trim().slice(-8)} kann mit ✓ hinterlegt werden`;
		const { zeile: pz, nummer } = protokoll.zeileMitZahler(schl, schlP);
		plus(geschrieben, schlP);
		reportZeile(imp, pz, b, anzeigeName, offenLassen ? "" : mvId, monat, jahr, via, detail, ok, unsicher, umgebung.zeitstempel);
		if (ibanNeu) {
			if (toText(zelle(imp, pz, P$1.status)) === "gebucht") setze(imp, pz, P$1.status, "gebucht – IBAN empfohlen");
			zaehler.ibanVorschlaege++;
		}
		if (ok) {
			zaehler.gebucht++;
			if (unsicher) zaehler.unsicher++;
			zahlMetaSetzen(doc, {
				mvId,
				jahr,
				monat,
				datum: b.datum,
				betrag: b.betrag,
				zahler: anzeigeName,
				zweck: b.zweck,
				antM: buchMiete,
				antT: buchTg,
				belegId: belegKennung(b.datum, b.betrag, nummer)
			});
			setze(pflicht$1(doc, "IMPORT_LOG"), log.neu(), 1, schlP);
		} else zaehler.offen++;
	}
	protokollNacharbeiten(doc, imp);
	logAktion(doc, umgebung, "IMPORT", "Kontoauszug importiert", "", kontoauszugZusammenfassung(zaehler));
	zaehler.protokollNeu = protokoll.neu;
	return {
		doc,
		zaehler
	};
}
/** Die Zeile im CHANGELOG nach einem Import. */
function kontoauszugZusammenfassung(zaehler) {
	return `${zaehler.gebucht} gebucht (${zaehler.unsicher} unsicher), ${zaehler.offen} manuell, ${zaehler.dubletten} übersprungen, ${zaehler.kosten} Kosten`;
}
/**
* Der Kern schreibt ueber Spaltennummern - wie Excel. Fehlt eine Spalte (alte
* Mappe), wuerde er Werte in falsche Spalten schreiben. Deshalb vorab pruefen.
*/
const SPALTEN = {
	IMPORT: 12,
	KONTOAUSZUEGE: 21,
	KOSTEN: 9,
	HIST_ZAH_META: 8,
	IMPORT_LOG: 1,
	KAUT_META: 6,
	CHANGELOG: 6
};
function pruefeFormat(doc) {
	for (const [blatt, anzahl] of Object.entries(SPALTEN)) {
		const tab = pflicht$1(doc, blatt);
		for (let i = 1; i <= anzahl; i++) if (!tab.columns.some((c) => c.index === i)) throw new Error(spaltenFehlen(blatt, [`Nr. ${i}`]));
	}
}
/**
* Vergabe der Protokollzeilen wie ProtokollBestand/ProtokollZeile/
* ProtokollZeileZahler: Neue Zeilen bekommen die naechste Zeilennummer
* (rep); ein vorhandener Schluessel liefert die vorhandene Zeile.
* Schluessel sind Gross-/Kleinschreibung-unabhaengig (CompareMode 1).
*/
var Protokoll = class {
	constructor(tab) {
		this.bestand = /* @__PURE__ */ new Map();
		this.zaehlung = /* @__PURE__ */ new Map();
		this.zaehlungKonto = /* @__PURE__ */ new Map();
		this.neu = 0;
		this.tab = tab;
		this.anhaenger = new Anhaenger(tab);
		let letzte = tab.headerRow;
		for (const row of tab.rows) {
			if (typeof zelle(tab, row, P$1.tag) === "number") continue;
			letzte = Math.max(letzte, row._row);
			const datum = parseCellDate(zelle(tab, row, P$1.tag));
			if (!datum) continue;
			const betrag = toNumber(zelle(tab, row, P$1.betrag));
			const zweck = toText(zelle(tab, row, P$1.zweck));
			const ohneKonto = protokollSchluessel(datum, betrag, zweck);
			this.zaehlung.set(ohneKonto, (this.zaehlung.get(ohneKonto) ?? 0) + 1);
			const k = mitKonto(toText(zelle(tab, row, P$1.konto)), ohneKonto).toUpperCase();
			if (!this.bestand.has(k)) this.bestand.set(k, {
				zeile: row,
				nummer: row._row
			});
			if (betrag < -.001) this.zaehlungKonto.set(k, (this.zaehlungKonto.get(k) ?? 0) + 1);
		}
		this.rep = letzte + 1;
	}
	/** ProtokollZeile mit Konto-Schluessel (Abbuchungen). */
	zeileMitKonto(b) {
		const k = mitKonto(b.konto, protokollSchluessel(b.datum, b.betrag, b.zweck)).toUpperCase();
		const vorhanden = this.bestand.get(k);
		if (vorhanden) return vorhanden;
		const neu = this.anlegen();
		this.bestand.set(k, neu);
		return neu;
	}
	/** ProtokollZeileZahler: erst mit Zahlermerkmal, dann der alte Schluessel. */
	zeileMitZahler(altKey, neuKey) {
		const n = neuKey.toUpperCase();
		const a = altKey.toUpperCase();
		const mitZahler = this.bestand.get(n);
		if (mitZahler) return mitZahler;
		const alt = this.bestand.get(a);
		if (alt) {
			this.bestand.set(n, alt);
			this.bestand.delete(a);
			return alt;
		}
		const neu = this.anlegen();
		this.bestand.set(n, neu);
		return neu;
	}
	anlegen() {
		this.neu++;
		return {
			zeile: this.anhaenger.neu(),
			nummer: this.rep++
		};
	}
};
function mitKonto(konto, ohneKonto) {
	const k = konto.trim().toUpperCase().replace(/ /g, "");
	return k ? `${k}|${ohneKonto}` : ohneKonto;
}
/** Die gemeinsamen Spalten von ReportKostenZeile und ReportAuszahlungZeile. */
function abbuchungZeile(imp, z, b, zeitstempel) {
	if (!toText(zelle(imp, z, P$1.zeit))) setze(imp, z, P$1.zeit, zeitstempel);
	setze(imp, z, P$1.tag, ymd(b.datum));
	setze(imp, z, P$1.konto, b.konto);
	setze(imp, z, P$1.betrag, b.betrag);
	setze(imp, z, P$1.name, b.name);
	setze(imp, z, P$1.zweck, b.zweck);
}
/** ReportZeile: Werte der Protokollzeile. Die Farben gibt es im Export nicht. */
function reportZeile(imp, z, b, name, mvId, monat, jahr, via, detail, ok, unsicher, zeitstempel) {
	if (!toText(zelle(imp, z, P$1.zeit))) setze(imp, z, P$1.zeit, zeitstempel);
	setze(imp, z, P$1.tag, ymd(b.datum));
	setze(imp, z, P$1.konto, b.konto);
	setze(imp, z, P$1.betrag, b.betrag);
	setze(imp, z, P$1.name, name);
	setze(imp, z, P$1.zweck, b.zweck);
	setze(imp, z, P$1.mv, mvId || "-");
	if (monat >= 1 && monat <= 12) setze(imp, z, P$1.art, monatKlartext(jahr, monat));
	setze(imp, z, P$1.via, via);
	let status;
	if (ok && unsicher) {
		status = "unsicher";
		detail += " | Grund für die Warnung: Zahlername passt nicht zum Mieter";
	} else if (ok && via.toUpperCase().includes("MV-ID")) {
		status = "gebucht (MV-Nr.)";
		detail += " | Grund: MV-Nummer stand direkt im Verwendungszweck – eindeutig";
	} else if (ok && via.toUpperCase().includes("IBAN")) {
		status = "gebucht (IBAN)";
		detail += ` | Grund: Zahler-IBAN ist hinterlegt (${via})`;
	} else if (ok) {
		status = "gebucht";
		detail += ` | Grund: erkannt über ${via}, noch keine IBAN hinterlegt`;
	} else status = "offen";
	setze(imp, z, P$1.details, detail);
	setze(imp, z, P$1.status, status);
}
/** UmbuchungsSchluessel: Tag, Betrag ohne Vorzeichen, Zweck auf 40 Zeichen. */
function umbuchungsSchluessel(datum, betrag, zweck) {
	return `${ymd(datum)}|${zahl2(Math.abs(betrag))}|${textNormal(zweck).slice(0, 40)}`.replace(/ +$/, "");
}
/** SchluesselZaehlen: vorhandene Schluessel einer Spalte, ohne die Ergebniszeile. */
function schluesselZaehlen(tab, spalteNr, datumsSpalte) {
	const m = /* @__PURE__ */ new Map();
	for (const row of tab.rows) {
		if (typeof zelle(tab, row, datumsSpalte) === "number") continue;
		const k = toText(zelle(tab, row, spalteNr));
		if (k) m.set(k, (m.get(k) ?? 0) + 1);
	}
	return m;
}
function auszugArchivieren(doc, ctx, vorgang, umgebung) {
	const ws = pflicht$1(doc, "KONTOAUSZUEGE");
	const wsK = pflicht$1(doc, "KOSTEN");
	const vorhanden = schluesselZaehlen(ws, 21, 5);
	const vorhandenK = schluesselZaehlen(wsK, 9, 1);
	const imp = doc.sheets.IMPORT;
	const sperre = /* @__PURE__ */ new Set();
	for (const row of imp.rows) {
		const tag = zelle(imp, row, P$1.tag);
		const datum = parseCellDate(tag);
		const betrag = zelle(imp, row, P$1.betrag);
		if (!datum || typeof tag === "number" || typeof betrag !== "number") continue;
		const art = artText(zelle(imp, row, P$1.art)).toLowerCase();
		const st = toText(zelle(imp, row, P$1.status)).toLowerCase();
		if (art.includes("umbuchung") || st.includes("umbuchung")) sperre.add(umbuchungsSchluessel(datum, betrag, toText(zelle(imp, row, P$1.zweck))));
	}
	const neuA = new Anhaenger(ws);
	const neuK = new Anhaenger(wsK);
	const archivReferenzen = bestandAusDokument(doc).referenzen;
	const imDateiA = /* @__PURE__ */ new Map();
	const imDateiK = /* @__PURE__ */ new Map();
	const laufA = /* @__PURE__ */ new Map();
	const laufK = /* @__PURE__ */ new Map();
	const plus = (m, k) => {
		const n = (m.get(k) ?? 0) + 1;
		m.set(k, n);
		return n;
	};
	let auszug = 0;
	let kosten = 0;
	for (const z of vorgang.zeilen) {
		const b = leseStammZeile(z.roh, z.nr);
		if (!b) continue;
		const f = b.felder;
		const wArt = z.zuweisung?.art ?? "";
		const schl = archivSchluessel(b);
		const schlAlt = archivSchluesselAlt(b);
		const nrA = plus(imDateiA, schl);
		const habenA = (vorhanden.get(schl) ?? 0) + (schlAlt !== schl ? vorhanden.get(schlAlt) ?? 0 : 0) + (laufA.get(schl) ?? 0);
		const refA = bankReferenz(b.zweck);
		const refKeyA = refA ? `${ymd(b.datum)}|${betragSchluessel(b.betrag)}|${refA}` : "";
		const refDoppeltA = Boolean(refKeyA && archivReferenzen.has(refKeyA));
		if (refKeyA && !refDoppeltA) archivReferenzen.add(refKeyA);
		if (nrA > habenA && !refDoppeltA) {
			const row = neuA.neu();
			for (let c = 0; c < 18 && c < f.length; c++) setze(ws, row, c + 1, excelZellwert(f[c]));
			setze(ws, row, 5, ymd(b.datum));
			const valuta = f.length > 5 ? datumAusText(f[5]) : null;
			if (valuta) setze(ws, row, 6, ymd(valuta));
			setze(ws, row, 12, b.betrag);
			if (f.length > 13) setze(ws, row, 14, zahlAusText(f[13]));
			setze(ws, row, 19, umgebung.zeitstempel);
			setze(ws, row, 20, umgebung.benutzer);
			setze(ws, row, 21, schl);
			plus(laufA, schl);
			auszug++;
		}
		if (!(b.betrag < -.001 && (wArt === "" && !istKaution(`${b.zweck} ${b.name}`) && !istMieterName(ctx, b.name) && !istInterneUmbuchung(ctx.regeln, b.name, b.buchungstext, b.zweck) || wArt === "KOSTEN") && !sperre.has(umbuchungsSchluessel(b.datum, b.betrag, b.zweck)))) continue;
		if (plus(imDateiK, schl) <= (vorhandenK.get(schl) ?? 0) + (schlAlt !== schl ? vorhandenK.get(schlAlt) ?? 0 : 0) + (laufK.get(schl) ?? 0)) continue;
		const row = neuK.neu();
		setze(wsK, row, 1, ymd(b.datum));
		setze(wsK, row, 2, excelZellwert(f[0].trim()));
		setze(wsK, row, 3, excelZellwert(b.konto));
		setze(wsK, row, 4, excelZellwert(b.name));
		setze(wsK, row, 5, excelZellwert(b.buchungstext));
		setze(wsK, row, 6, excelZellwert(b.zweck));
		setze(wsK, row, 7, -Math.abs(b.betrag));
		const kategorie = wArt === "KOSTEN" && z.zuweisung?.kategorie ? z.zuweisung.kategorie : kostenKategorie(ctx.regeln, `${b.name} ${b.zweck}`);
		setze(wsK, row, 8, kategorie);
		setze(wsK, row, 9, schl);
		plus(laufK, schl);
		kosten++;
	}
	return {
		auszug,
		kosten
	};
}
/** FilterBlattLeeren zu Beginn, FilterNotieren je Dublette. */
var Filter = class {
	constructor(doc, zeitstempel) {
		this.tab = doc.sheets.IMPORT_FILTER;
		this.zeitstempel = zeitstempel;
		if (this.tab && [
			1,
			2,
			3,
			4,
			5,
			6
		].every((i) => this.tab.columns.some((c) => c.index === i))) {
			this.tab.rows = [];
			this.tab.rowCount = 0;
			this.anhaenger = new Anhaenger(this.tab);
		}
	}
	notieren(b, grund) {
		if (!this.tab || !this.anhaenger) return;
		const row = this.anhaenger.neu();
		setze(this.tab, row, 1, this.zeitstempel);
		setze(this.tab, row, 2, ymd(b.datum));
		setze(this.tab, row, 3, b.betrag);
		setze(this.tab, row, 4, b.name.slice(0, 60));
		setze(this.tab, row, 5, b.zweck.slice(0, 120));
		setze(this.tab, row, 6, grund);
		const konto = b.konto.trim().replace(/ /g, "").toUpperCase();
		if (konto && this.tab.columns.some((c) => c.index === 7)) setze(this.tab, row, 7, konto);
	}
};
/** ReportKautionZeile - Status "sicher", wenn ueber die IBAN erkannt. */
function reportKautionZeile(imp, z, b, name, mvId, via, detail, ok, zeitstempel) {
	if (!toText(zelle(imp, z, P$1.zeit))) setze(imp, z, P$1.zeit, zeitstempel);
	setze(imp, z, P$1.tag, ymd(b.datum));
	setze(imp, z, P$1.konto, b.konto);
	setze(imp, z, P$1.betrag, b.betrag);
	setze(imp, z, P$1.name, name);
	setze(imp, z, P$1.zweck, b.zweck);
	setze(imp, z, P$1.mv, mvId || "-");
	setze(imp, z, P$1.art, "Kaution");
	setze(imp, z, P$1.via, via || "Kaution");
	setze(imp, z, P$1.details, detail);
	setze(imp, z, P$1.status, ok && via.toUpperCase().includes("IBAN") ? "Kaution – sicher" : ok ? "Kaution gebucht" : "Kaution offen");
}
/**
* GutschriftBuchen: eine Zeile in KOSTEN mit positivem Betrag. Als Schluessel
* steht dort - anders als beim Archiv - der Protokollschluessel; steht er
* schon in KOSTEN, passiert nichts.
*/
function gutschriftBuchen(doc, b, schluessel, kategorie) {
	const wsK = pflicht$1(doc, "KOSTEN");
	if (wsK.rows.some((r) => typeof zelle(wsK, r, 1) !== "number" && toText(zelle(wsK, r, 9)) === schluessel.trim())) return;
	const row = new Anhaenger(wsK).neu();
	setze(wsK, row, 1, ymd(b.datum));
	setze(wsK, row, 2, excelZellwert(b.felder[0].trim()));
	setze(wsK, row, 3, excelZellwert(b.konto));
	setze(wsK, row, 4, excelZellwert(b.name));
	setze(wsK, row, 5, excelZellwert(b.buchungstext));
	setze(wsK, row, 6, excelZellwert(b.zweck));
	setze(wsK, row, 7, Math.abs(b.betrag));
	setze(wsK, row, 8, kategorie);
	setze(wsK, row, 9, schluessel);
}
function reportGutschriftZeile(imp, z, b, name, kategorie, zeitstempel) {
	if (!toText(zelle(imp, z, P$1.zeit))) setze(imp, z, P$1.zeit, zeitstempel);
	setze(imp, z, P$1.tag, ymd(b.datum));
	setze(imp, z, P$1.konto, b.konto);
	setze(imp, z, P$1.betrag, b.betrag);
	setze(imp, z, P$1.name, name);
	setze(imp, z, P$1.zweck, b.zweck);
	setze(imp, z, P$1.mv, "-");
	setze(imp, z, P$1.art, "Gutschrift");
	setze(imp, z, P$1.via, kategorie);
	setze(imp, z, P$1.details, "Keine Miete – im Tab KOSTEN erfasst");
	setze(imp, z, P$1.status, "Gutschrift");
}

// ../Portal-ki/lib/webActions.ts
/** Mehr Zeilen je Auszug nimmt das Portal nicht an (Roadmap §5 "Groesse"). */
const MAX_AUSZUG_ZEILEN = 2e3;
function erzeugeMahnungAction(eingabe, at, id) {
	return {
		id,
		typ: "MAHNUNG_ERFASSEN",
		at,
		status: "pending",
		mvId: eingabe.mvId,
		stufe: eingabe.stufe,
		betrag: eingabe.betrag,
		monate: eingabe.monate,
		notiz: eingabe.notiz,
		datum: eingabe.datum
	};
}
function erzeugeMinderungAction(eingabe, at, id) {
	return {
		id,
		typ: "MINDERUNG_ERFASSEN",
		at,
		status: "pending",
		mvId: eingabe.mvId,
		objNr: eingabe.objNr,
		vonJahr: eingabe.vonJahr,
		vonMonat: eingabe.vonMonat,
		bisJahr: eingabe.bisJahr,
		bisMonat: eingabe.bisMonat,
		betragMiete: Math.round(eingabe.betragMiete * 100) / 100,
		betragTg: Math.round(eingabe.betragTg * 100) / 100,
		grund: eingabe.grund.trim(),
		kommentar: eingabe.kommentar.trim()
	};
}
function erzeugeMvAenderungAction(eingabe, at, id) {
	return {
		id,
		typ: "MV_AENDERN",
		at,
		status: "pending",
		mvId: eingabe.mvId,
		felder: eingabe.felder,
		mieteBestaetigt: eingabe.mieteBestaetigt,
		...eingabe.personen ? { personen: eingabe.personen } : {}
	};
}
function erzeugeMvAnlegenAction(eingabe, at, id) {
	return {
		id,
		typ: "MV_ANLEGEN",
		at,
		status: "pending",
		mvId: "",
		objNr: eingabe.objNr,
		felder: eingabe.felder,
		...eingabe.personen ? { personen: eingabe.personen } : {}
	};
}
function erzeugeKontoauszugAction(eingabe, at, id) {
	if (eingabe.zeilen.length === 0) throw new Error("Der Auszug enthält keine Buchung.");
	if (eingabe.zeilen.length > 2e3) throw new Error(`Höchstens ${MAX_AUSZUG_ZEILEN} Buchungen je Auszug – bitte die Datei teilen.`);
	return {
		id,
		typ: "KONTOAUSZUG_IMPORT",
		at,
		status: "pending",
		mvId: "",
		dateiname: eingabe.dateiname,
		konto: eingabe.konto,
		format: eingabe.format,
		zeilen: eingabe.zeilen.map((z, i) => ({
			nr: i + 1,
			roh: z.roh.replace(/[\r\n]+/g, " "),
			...z.zuweisung ? { zuweisung: z.zuweisung } : {}
		}))
	};
}
const runde = (n) => Math.round(n * 100) / 100;
const rundeTeile = (teile) => teile.map((t) => ({
	...t,
	betrag: runde(Math.abs(t.betrag))
}));
/**
* Einen Vorgang zu einer Protokollzeile anlegen (Etappe 3). Betraege werden
* auf Cent gerundet - Excel rechnet damit weiter.
*/
function erzeugeZahlungsVorgang(eingabe, at, id) {
	const basis = {
		...eingabe,
		id,
		at,
		status: "pending",
		mvId: eingabe.mvId.trim()
	};
	if ("kautionAnteil" in basis) basis.kautionAnteil = runde(basis.kautionAnteil);
	if ("teile" in basis) basis.teile = rundeTeile(basis.teile);
	return basis;
}
const istKontoauszug = (action) => action.typ === "KONTOAUSZUG_IMPORT";
const istMahnung = (action) => action.typ === "MAHNUNG_ERFASSEN";
const istMinderung = (action) => action.typ === "MINDERUNG_ERFASSEN";
/** Was mit einem gerade vorgemerkten Vorgang passiert - fuer die Meldung danach. */
function vorgemerktHinweis(imPortalBetrieb) {
	return imPortalBetrieb ? "wird beim Speichern gebucht" : "wird beim nächsten Abgleich in Excel gebucht";
}

// ../Portal-ki/lib/chat/kontoauszug.ts
const CSV_MAX_BYTES = 0xa00000;
const schema = object({
	name: string().min(1).max(255),
	csv: string().min(1).max(CSV_MAX_BYTES)
});
const nein$8 = (fehler) => ({ fehler });
function importPlan(doc, { name, csv }) {
	const datei = leseDatei(csv);
	if (datei.art === "zuordnung") return nein$8("Die Spalten für Datum und Betrag konnten nicht zugeordnet werden. Verwende einen erkannten CSV-Umsatzexport.");
	if (datei.datenZeilen.length > 2e3) return nein$8(`Bitte teile die Datei auf höchstens ${MAX_AUSZUG_ZEILEN} Zeilen je Import auf.`);
	const { buchungen, fehler: ausgelassen } = buchungenAusDatei(datei);
	const wartend = (doc.meta.webActions ?? []).filter(istKontoauszug).filter((a) => a.status === "pending");
	const dubletten = pruefeDubletten(doc, buchungen, wartend);
	const neu = buchungen.filter((_, i) => dubletten[i].status === "neu");
	const doppelt = buchungen.length - neu.length;
	if (neu.length === 0) return nein$8(`Keine neuen Kontobewegungen. ${doppelt} Dubletten, ${ausgelassen.length} nicht importierbare Zeilen.`);
	const konten = new Set(neu.map((b) => b.konto).filter(Boolean));
	return {
		vorgang: erzeugeKontoauszugAction({
			dateiname: name,
			konto: konten.size === 1 ? [...konten][0] : "",
			format: datei.formatName,
			zeilen: neu.map(({ nr, roh }) => ({
				nr,
				roh
			}))
		}, "", "chat-csv"),
		neu,
		doppelt,
		ausgelassen
	};
}
const KONTOAUSZUG_WERKZEUG = {
	id: "kontobewegungen_importieren",
	titel: "Kontobewegungen aus CSV importieren",
	beschreibung: "Liest einen im Chat ausgewählten CSV-Kontoauszug lokal ein und prüft auf Dubletten.",
	schema,
	art: "immerBestaetigen",
	nurPortalBetrieb: true,
	vorschauErneutPruefen: true,
	nurManuell: true,
	vorschau: (doc, args) => {
		const plan = importPlan(doc, args);
		if ("fehler" in plan) return { fehler: plan.fehler };
		const ctx = baueZuordnungsKontext(doc);
		const kontoFehlt = plan.neu.some((b) => !b.konto);
		return {
			titel: `Kontobewegungen importieren · ${args.name}`,
			zeilen: [
				{
					feld: "Neue Bewegungen",
					alt: "",
					neu: String(plan.neu.length)
				},
				{
					feld: "Dubletten übersprungen",
					alt: "",
					neu: String(plan.doppelt)
				},
				...plan.ausgelassen.map((e) => ({
					feld: `Nicht importiert · Zeile ${e.zeile}`,
					alt: "",
					neu: e.grund
				})),
				...plan.neu.map((b) => {
					const v = vorschlagFuer(ctx, b);
					const status = v.status === "unsicher" || v.status === "offen" ? "Offen zur Prüfung" : [
						v.art,
						v.mvId,
						v.monat ? `${v.monat}/${v.jahr}` : "",
						v.kategorie
					].filter(Boolean).join(" · ");
					return {
						feld: `Bewegung ${b.nr} · ${datumDe(b.datum)}`,
						alt: "",
						neu: `${formatCurrency(b.betrag)} · ${status}`
					};
				})
			],
			hinweis: kontoFehlt ? "Bei mindestens einer Bewegung fehlt das Auftragskonto in der CSV." : void 0
		};
	},
	lauf: (args) => (doc, u) => {
		const plan = importPlan(doc, args);
		if ("fehler" in plan) return { fehler: plan.fehler };
		try {
			const r = kontoauszugImportieren(doc, plan.vorgang, u, { unsichereOffen: true });
			doc.sheets = r.doc.sheets;
			return { bericht: `${r.zaehler.archivNeu} Bewegungen importiert. ${plan.doppelt} Dubletten. ${kontoauszugZusammenfassung(r.zaehler)}.` };
		} catch (err) {
			return { fehler: err instanceof Error ? err.message : "Der Kontoauszug konnte nicht gespeichert werden." };
		}
	}
};

// ../Portal-ki/lib/calc/nebenkosten/personen.ts
function buildPersonenIndex(doc) {
	const index = /* @__PURE__ */ new Map();
	const tab = nkBlatt(doc, "NK_PERSONEN");
	if (!tab) return index;
	for (const r of tab.rows) {
		const mv = toText(zelle$1(tab, r, 1)).toUpperCase();
		const ab = vbaDatum(zelle$1(tab, r, 2));
		if (!mv || !ab) continue;
		const liste = index.get(mv) ?? [];
		liste.push({
			ab,
			anzahl: vbaLng(vbaVal(zelle$1(tab, r, 3))),
			grund: toText(zelle$1(tab, r, 4)),
			erfasst: toText(zelle$1(tab, r, 5)),
			zeile: r._row
		});
		index.set(mv, liste);
	}
	for (const liste of index.values()) liste.sort((a, b) => datumsKey(a.ab) - datumsKey(b.ab));
	return index;
}
/** NkPersonenFuerTag: die an diesem Tag gueltige Stufe, 0 ohne passende Historie. */
function personenFuerTag(index, mvId, tag) {
	const liste = index?.get(toText(mvId).toUpperCase());
	if (!liste) return 0;
	let erg = 0;
	for (const s of liste) if (datumsKey(s.ab) <= datumsKey(tag)) erg = s.anzahl;
	return erg;
}
const TAG_MS = 864e5;
const tagNr$2 = (d) => Date.UTC(d.y, d.m - 1, d.d) / TAG_MS;
const vomTag = (n) => {
	const d = /* @__PURE__ */ new Date(n * TAG_MS);
	return {
		y: d.getUTCFullYear(),
		m: d.getUTCMonth() + 1,
		d: d.getUTCDate()
	};
};
/**
* Personentage: die an jedem Tag des Zeitraums gemeldeten Personen aufaddiert.
*
* Das ist das Mass der Umlage nach Personen. In Personentagen gerechnet zaehlt
* ein Zuzug mitten im Jahr von selbst anteilig, und der Zeitanteil steckt
* schon darin - anders als bei der Flaeche darf er nicht noch einmal
* obendrauf. Aus demselben Grund zaehlt hier jeder Tag einzeln statt eines
* Stichtags im Monat: sonst fiele ein Einzug am 16. unter den Tisch.
*/
function personenTage(mv, von, bis, index) {
	let summe = 0;
	for (let t = tagNr$2(von); t <= tagNr$2(bis); t++) summe += personenAmStichtag(mv, vomTag(t), index);
	return summe;
}
const ZUSATZ = [
	{
		vorn: "vorn2",
		nach: "nach2",
		ein: "tel2",
		aus: "ausweis2"
	},
	{
		vorn: "vorn3",
		nach: "nach3",
		ein: "tel3",
		aus: "ausweis3"
	},
	{
		vorn: "vorn4",
		nach: "nach4",
		ein: "tel4",
		aus: "ausweis4"
	}
];
/**
* PersonenAmStichtag: wie viele Personen wohnen an diesem Tag in dem
* Mietverhaeltnis? 0 ausserhalb der Nutzungszeit (Vertrag vor Uebergabe).
*/
function personenAmStichtag(mv, stichtag, index) {
	const r = mv;
	const beg = vbaDatum(r.beginn) ?? vbaDatum(r.ue_e) ?? {
		y: 1900,
		m: 1,
		d: 1
	};
	const ende = vbaDatum(r.ende) ?? vbaDatum(r.ue_a) ?? {
		y: 9999,
		m: 12,
		d: 31
	};
	const k = datumsKey(stichtag);
	if (k < datumsKey(beg) || k > datumsKey(ende)) return 0;
	const id = toText(r.id);
	if (id) {
		const hist = personenFuerTag(index, id, stichtag);
		if (hist > 0) return hist;
	}
	const pers = r.pers;
	let gesamt = typeof pers === "number" ? vbaLng(pers) : 0;
	if (typeof pers === "string" && /^\s*\d+([.,]\d+)?\s*$/.test(pers)) gesamt = vbaLng(Number(pers.trim().replace(",", ".")));
	if (gesamt < 1) gesamt = 1;
	let erfasst = 0;
	let aktiv = 0;
	for (const z of ZUSATZ) {
		if (!(toText(r[z.vorn]) + toText(r[z.nach]))) continue;
		erfasst++;
		const ein = vbaDatum(r[z.ein]) ?? {
			y: 1900,
			m: 1,
			d: 1
		};
		const aus = vbaDatum(r[z.aus]) ?? {
			y: 9999,
			m: 12,
			d: 31
		};
		if (k >= datumsKey(ein) && k <= datumsKey(aus)) aktiv++;
	}
	return Math.max(1, gesamt - erfasst) + aktiv;
}

// ../Portal-ki/lib/calc/nebenkosten/verbrauch.ts
/** Spalten in NK_ZAEHLER. */
const Z$1 = {
	einheit: 1,
	jahr: 2,
	obj: 3,
	art: 4,
	nummer: 5,
	von: 6,
	bis: 7,
	alt: 8,
	neu: 9,
	verbrauch: 10,
	masseinheit: 11,
	notiz: 12,
	erf: 13
};
/** Die Arten, fuer die abgelesen wird - eine Kostenzeile findet ihre ueber die BetrKV-Position. */
const VERBRAUCH_ARTEN = [
	"WASSER",
	"WARMWASSER",
	"HEIZUNG",
	"STROM"
];
/** Die uebliche Messeinheit je Art - nur ein Vorschlag in der Maske. */
const MASSEINHEIT = {
	WASSER: "m³",
	WARMWASSER: "m³",
	HEIZUNG: "kWh",
	STROM: "kWh"
};
/**
* Welche Ablesung zu einer Kostenzeile gehoert, abgeleitet aus der
* BetrKV-Position.
*
* Die Kostenzeile nennt keine Zaehlerart, und eine weitere Spalte dafuer waere
* eine Angabe mehr, die jemand pflegen muesste. Die Position sagt es ohnehin:
* Abwasser (3) folgt dem Frischwasser, weil es nach der bezogenen Wassermenge
* berechnet wird; "Heizung und Warmwasser verbunden" (6) rechnet ueber den
* Waermezaehler. Passt keine Position, bleibt der Betrag ungerechnet - lieber
* sichtbar offen als nach einem geratenen Zaehler verteilt.
*/
function artFuerPosition(position) {
	const m = /^\d+/.exec(position.trim());
	switch (m ? Number(m[0]) : -1) {
		case 2:
		case 3: return "WASSER";
		case 4:
		case 6: return "HEIZUNG";
		case 5: return "WARMWASSER";
		case 11: return "STROM";
		default: return "";
	}
}
const t = (tab, r, i) => toText(vbaText(zelle$1(tab, r, i))).trim();
/** Der Verbrauch einer Zeile: der eingetragene Wert schlaegt die Differenz der Staende. */
function mengeDerZeile(verbrauch, alt, neu) {
	if (verbrauch !== null) return verbrauch;
	if (alt !== null && neu !== null) return neu - alt;
	return null;
}
/** Die Ablesungen des Blattes, wahlweise auf Einheit und Jahr begrenzt. */
function ablesungen(doc, einheit, jahr) {
	const tab = nkBlatt(doc, "NK_ZAEHLER");
	if (!tab) return [];
	return tab.rows.filter((r) => t(tab, r, Z$1.einheit) !== "").filter((r) => !einheit?.trim() || t(tab, r, Z$1.einheit).toUpperCase() === einheit.trim().toUpperCase()).filter((r) => jahr === void 0 || t(tab, r, Z$1.jahr) === String(jahr)).map((r) => {
		const alt = vbaZahl(zelle$1(tab, r, Z$1.alt));
		const neu = vbaZahl(zelle$1(tab, r, Z$1.neu));
		return {
			zeile: r._row,
			einheit: t(tab, r, Z$1.einheit),
			jahr: vbaZahl(zelle$1(tab, r, Z$1.jahr)) ?? 0,
			objekt: t(tab, r, Z$1.obj),
			art: t(tab, r, Z$1.art).toUpperCase(),
			nummer: t(tab, r, Z$1.nummer),
			von: vbaDatum(zelle$1(tab, r, Z$1.von)),
			bis: vbaDatum(zelle$1(tab, r, Z$1.bis)),
			standAlt: alt,
			standNeu: neu,
			menge: mengeDerZeile(vbaZahl(zelle$1(tab, r, Z$1.verbrauch)), alt, neu),
			masseinheit: t(tab, r, Z$1.masseinheit),
			notiz: t(tab, r, Z$1.notiz),
			erfasst: t(tab, r, Z$1.erf)
		};
	});
}
/**
* Die Ablesungen einer Einheit auf die Mietverhaeltnisse verteilen.
*
* @param zeitraum Abrechnungsbeginn und -ende; Zeilen ohne eigene Daten gelten
*                 fuer den ganzen Zeitraum.
*/
function verbrauchIndex(doc, einheit, jahr, nutzung, zeitraum) {
	const idx = {
		gesamt: /* @__PURE__ */ new Map(),
		jeMv: /* @__PURE__ */ new Map(),
		masseinheit: /* @__PURE__ */ new Map(),
		ohneMenge: 0,
		geteilt: 0
	};
	const objKey = objektSchluessel;
	for (const a of ablesungen(doc, einheit, jahr)) {
		if (a.menge === null) {
			idx.ohneMenge++;
			continue;
		}
		if (!a.art) continue;
		idx.gesamt.set(a.art, (idx.gesamt.get(a.art) ?? 0) + a.menge);
		if (a.masseinheit && !idx.masseinheit.has(a.art)) idx.masseinheit.set(a.art, a.masseinheit);
		const von = a.von ?? zeitraum.von;
		const bis = a.bis ?? zeitraum.bis;
		const treffer = nutzung.filter((n) => objKey(n.objekt) === objKey(a.objekt)).map((n) => ({
			mvId: n.mvId,
			tage: ueberschneidung(n.von, n.bis, von, bis)
		})).filter((n) => n.tage > 0);
		const summeTage = treffer.reduce((s, n) => s + n.tage, 0);
		if (summeTage <= 0) continue;
		if (treffer.length > 1) idx.geteilt++;
		const jeArt = idx.jeMv.get(a.art) ?? /* @__PURE__ */ new Map();
		for (const n of treffer) {
			const k = n.mvId.toUpperCase();
			jeArt.set(k, (jeArt.get(k) ?? 0) + a.menge * n.tage / summeTage);
		}
		idx.jeMv.set(a.art, jeArt);
	}
	return idx;
}
/** Gemeinsame Tage zweier Zeitraeume, beide Enden eingeschlossen. */
function ueberschneidung(aVon, aBis, bVon, bBis) {
	const von = Math.max(tagNr$1(aVon), tagNr$1(bVon));
	const bis = Math.min(tagNr$1(aBis), tagNr$1(bBis));
	return Math.max(0, bis - von + 1);
}
const tagNr$1 = (d) => Date.UTC(d.y, d.m - 1, d.d) / 864e5;

// ../Portal-ki/lib/calc/nebenkosten/heizung.ts
/**
* Angaben zur Heizanlage je Wirtschaftseinheit und Jahr (Blatt NK_HEIZ, nur
* Portal) und was aus ihnen folgt:
*
* 1. **Verbundene Anlage, § 9 HeizkostenV.** Erzeugt eine Anlage Heizwaerme
*    und Warmwasser zusammen (BetrKV-Position 6), sind ihre Kosten erst auf
*    Heizung und Warmwasser aufzuteilen - danach wird jeder Teil fuer sich nach
*    Verbrauch verteilt, Heizung ueber die Heizungszaehler, Warmwasser ueber die
*    Warmwasserzaehler. Der Warmwasseranteil ist die Waermemenge fuers
*    Warmwasser im Verhaeltnis zur Energie der ganzen Anlage. Gemessen, wenn
*    ein Waermezaehler sie erfasst (seit 2014 Pflicht); sonst nach § 9 Abs. 2
*    Satz 2: Q = 2,5 kWh/(m³·K) · V · (tw − 10 °C), V das Warmwasservolumen,
*    tw die mittlere Warmwassertemperatur (ohne Angabe 60 °C).
*
* 2. **CO₂-Kostenaufteilungsgesetz (seit 2023).** Bei Wohngebaeuden traegt der
*    Vermieter einen Teil der CO₂-Kosten, gestaffelt nach dem Ausstoss je m²
*    Wohnflaeche und Jahr (Anlage zu § 5 CO2KostAufG). Sein Teil ist nicht
*    umlagefaehig. Fehlt die Aufteilung in der Abrechnung, darf der Mieter die
*    Heizkosten um 3 Prozent kuerzen (§ 7 Abs. 4).
*
*   A Einheit | B Jahr | C Energie Anlage kWh | D Waerme Warmwasser kWh |
*   E Warmwasser °C | F Brennstoff | G CO2 kg | H CO2-Kosten € | I Notiz | J erfasst am
*/
const H = {
	einheit: 1,
	jahr: 2,
	energie: 3,
	wwWaerme: 4,
	wwTemp: 5,
	brennstoff: 6,
	co2Kg: 7,
	co2Kosten: 8,
	notiz: 9,
	erf: 10
};
function heizAngaben(doc, einheit, jahr) {
	const tab = nkBlatt(doc, "NK_HEIZ");
	if (!tab) return null;
	for (const r of tab.rows) {
		const e = toText(zelle$1(tab, r, H.einheit)).trim();
		if (e.toUpperCase() !== einheit.trim().toUpperCase() || vbaZahl(zelle$1(tab, r, H.jahr)) !== jahr) continue;
		return {
			zeile: r._row,
			einheit: e,
			jahr,
			energieKwh: vbaZahl(zelle$1(tab, r, H.energie)),
			wwWaermeKwh: vbaZahl(zelle$1(tab, r, H.wwWaerme)),
			wwTemp: vbaZahl(zelle$1(tab, r, H.wwTemp)),
			brennstoff: toText(zelle$1(tab, r, H.brennstoff)).trim(),
			co2Kg: vbaZahl(zelle$1(tab, r, H.co2Kg)),
			co2Kosten: vbaZahl(zelle$1(tab, r, H.co2Kosten)),
			notiz: toText(zelle$1(tab, r, H.notiz)).trim()
		};
	}
	return null;
}
/** Standard fuer die mittlere Warmwassertemperatur (§ 9 Abs. 2 Satz 2 HeizkostenV). */
const WW_TEMPERATUR = 60;
/**
* Anteil des Warmwassers an einer verbundenen Anlage. `wwVolumenM3` ist das
* abgelesene Warmwasser aller Wohnungen. Ohne Energie der Anlage oder ohne
* Waermemenge/Volumen laesst sich nichts aufteilen - dann null.
*/
function warmwasserAnteil(a, wwVolumenM3) {
	if (!a || !a.energieKwh || a.energieKwh <= 0) return null;
	if (a.wwWaermeKwh !== null && a.wwWaermeKwh > 0) return {
		anteil: Math.min(1, a.wwWaermeKwh / a.energieKwh),
		waermeKwh: a.wwWaermeKwh,
		verfahren: "GEMESSEN"
	};
	if (!(wwVolumenM3 > 0)) return null;
	const t = a.wwTemp && a.wwTemp > 10 ? a.wwTemp : 60;
	const q = 2.5 * wwVolumenM3 * (t - 10);
	return {
		anteil: Math.min(1, q / a.energieKwh),
		waermeKwh: q,
		verfahren: "FORMEL",
		volumenM3: wwVolumenM3,
		temperatur: t
	};
}
/** Anlage zu § 5 CO2KostAufG: ab diesem Ausstoss (kg CO₂ je m² und Jahr) der Vermieteranteil. */
const CO2_STUFEN = [
	{
		ab: 0,
		vermieter: 0
	},
	{
		ab: 12,
		vermieter: .1
	},
	{
		ab: 17,
		vermieter: .2
	},
	{
		ab: 22,
		vermieter: .3
	},
	{
		ab: 27,
		vermieter: .4
	},
	{
		ab: 32,
		vermieter: .5
	},
	{
		ab: 37,
		vermieter: .6
	},
	{
		ab: 42,
		vermieter: .7
	},
	{
		ab: 47,
		vermieter: .8
	},
	{
		ab: 52,
		vermieter: .95
	}
];
function co2Aufteilung(a, flaeche) {
	if (!a || a.co2Kosten === null || a.co2Kg === null || a.co2Kosten <= 0 || !(flaeche > 0)) return null;
	const kgJeM2 = a.co2Kg / flaeche;
	let i = 0;
	for (let k = 0; k < CO2_STUFEN.length; k++) if (kgJeM2 >= CO2_STUFEN[k].ab) i = k;
	const naechste = CO2_STUFEN[i + 1];
	const stufe = naechste ? `${CO2_STUFEN[i].ab} bis unter ${naechste.ab} kg/m²` : `ab ${CO2_STUFEN[i].ab} kg/m²`;
	const vermieterAnteil = CO2_STUFEN[i].vermieter;
	return {
		kosten: a.co2Kosten,
		kg: a.co2Kg,
		flaeche,
		kgJeM2: Math.round(kgJeM2 * 10) / 10,
		stufe,
		vermieterAnteil,
		vermieter: Math.round(a.co2Kosten * vermieterAnteil * 100) / 100
	};
}

// ../Portal-ki/lib/calc/nebenkosten/umlageVertrag.ts
/**
* Umlageschlüssel aus dem Mietvertrag (W6), nur Portal.
*
* Bei vermietetem Wohnungseigentum gilt nach § 556a Abs. 3 BGB ohne
* abweichende Vereinbarung der Schlüssel der Eigentümergemeinschaft - bei einer
* WEG, die wir verwalten, die MEA; bei einer fremden der Anteil laut
* Verwalterabrechnung. Nach Wohnfläche wird nur umgelegt, wenn der Mietvertrag
* das vereinbart. Diese Verträge stehen hier:
*
*   NK_FLAECHE_VEREINBART: A MV-ID | B Notiz | C erfasst am
*
* Eine Zeile je Vertrag; steht er nicht darin, gilt der WEG-Schlüssel.
*/
const FLAECHE_BLATT = "NK_FLAECHE_VEREINBART";
const FV = {
	mv: 1,
	notiz: 2,
	erf: 3
};
/** Die Verträge mit vereinbarter Umlage nach Wohnfläche, als MV-ID in Großbuchstaben. */
function flaecheVereinbart(doc) {
	const tab = portalBlatt(doc, FLAECHE_BLATT);
	return new Set((tab?.rows ?? []).map((r) => toText(zelle$1(tab, r, FV.mv)).trim().toUpperCase()).filter(Boolean));
}

// ../Portal-ki/lib/calc/weg/schluessel.ts
/**
* Abweichende Verteilerschlüssel einer Gemeinschaft je Kostenart.
*
* Gesetzlich verteilt die Gemeinschaft nach Miteigentumsanteilen (§ 16 Abs. 2
* Satz 1 WEG). Die Teilungserklärung oder ein Beschluss (§ 16 Abs. 2 Satz 2
* WEG) kann für einzelne Kostenarten anders verteilen - typisch: die
* Verwaltervergütung je Einheit, Aufzug oder Müll nach Einheiten, Hausreinigung
* nach Wohnfläche. Diese Abweichungen stehen hier:
*
*   WEG_SCHLUESSEL: A WEG | B BetrKV-Position | C Suchbegriff | D Schlüssel | E ab Jahr | F Grundlage | G erfasst am
*
* Eine Regel gilt für die Umlagezeilen ihrer BetrKV-Position (leer = jede) und,
* wenn ein Suchbegriff steht, nur für die, deren Empfänger oder Zweck ihn
* enthält - so lässt sich die Verwaltervergütung von der übrigen Position 0
* trennen. Sie gilt ab dem Wirtschaftsjahr in „ab Jahr“ (leer = immer). Es
* gewinnt die genaueste: mit Suchbegriff vor ohne, mit Position vor ohne, das
* spätere „ab Jahr“ vor dem früheren.
*
* Nur, was sonst nach MEA ginge, verteilt die Regel um. Heizkosten nach
* HeizkostenV, Verbrauch, DIREKT und EXTERN bleiben, wie sie sind.
*/
const SCHLUESSEL_BLATT = "WEG_SCHLUESSEL";
const S = {
	weg: 1,
	pos: 2,
	such: 3,
	schl: 4,
	ab: 5,
	grund: 6,
	erf: 7
};
const VERTEILUNGEN = [
	"MEA",
	"EINHEIT",
	"FLAECHE"
];
const posNummer$2 = (pos) => {
	const m = /^\s*(\d+)/.exec(pos);
	return m ? Number(m[1]) : -1;
};
function schluesselRegeln(doc, weg) {
	const tab = portalBlatt(doc, SCHLUESSEL_BLATT);
	if (!tab) return [];
	const aus = [];
	for (const r of tab.rows) {
		const w = toText(zelle$1(tab, r, S.weg)).trim();
		const schl = toText(zelle$1(tab, r, S.schl)).trim().toUpperCase();
		if (!w || !VERTEILUNGEN.includes(schl) || weg && w.toUpperCase() !== weg.toUpperCase()) continue;
		aus.push({
			zeile: r._row,
			weg: w,
			position: toText(zelle$1(tab, r, S.pos)).trim(),
			suchbegriff: toText(zelle$1(tab, r, S.such)).trim(),
			schluessel: schl,
			abJahr: vbaZahl(zelle$1(tab, r, S.ab)) ?? 0,
			grundlage: toText(zelle$1(tab, r, S.grund)).trim()
		});
	}
	return aus;
}
/**
* Die Regel, die für eine Umlagezeile gilt - oder keine (dann MEA).
* `text` sind Empfänger und Zweck der Zeile; ohne ihn (Mieterabrechnung, wo
* nur noch Positionen übrig sind) zählen nur Regeln ohne Suchbegriff.
*/
function regelFuer(regeln, weg, jahr, position, text) {
	const nr = posNummer$2(position);
	const heu = text?.toLowerCase();
	return regeln.filter((r) => r.weg.toUpperCase() === weg.toUpperCase() && r.abJahr <= jahr && (!r.position || posNummer$2(r.position) === nr) && (r.suchbegriff ? heu !== void 0 && heu.includes(r.suchbegriff.toLowerCase()) : true)).sort((a, b) => Number(!!b.suchbegriff) - Number(!!a.suchbegriff) || Number(!!b.position) - Number(!!a.position) || b.abJahr - a.abJahr)[0];
}

// ../Portal-ki/lib/calc/weg/verwalter.ts
const VA_BLATT = "WEG_VA";
const V$1 = {
	obj: 1,
	jahr: 2,
	vorschuss: 3,
	ergebnis: 4,
	datum: 5,
	notiz: 6,
	erf: 7
};
const VA_POSTEN_BLATT = "WEG_VA_POSTEN";
const VP = {
	obj: 1,
	jahr: 2,
	nr: 3,
	bez: 4,
	pos: 5,
	betrag: 6,
	art35: 7,
	lohn35: 8,
	erf: 9,
	gesamt: 10
};
/** Die BetrKV-Position, unter der nicht umlagefähige Posten stehen (wie in NEBENKOSTEN). */
const NICHT_UMLAGEFAEHIG = "0 - nicht umlagefaehig";
const rund$2 = (x) => Math.round(x * 100) / 100;
const text$12 = (tab, r, i) => toText(zelle$1(tab, r, i)).trim();
/** Umlagefähig ist jede Position außer 0 - die führende Zahl entscheidet, wie in der Vorschau. */
function istUmlagefaehig(position) {
	const m = /^\s*(\d+)/.exec(position);
	return m !== null && Number(m[1]) > 0;
}
const schluessel$1 = (objNr, jahr) => `${objektSchluessel(objNr)}|${jahr}`;
/** Wohnung und Jahr -> Posten, dazu die Objektnummer, wie sie im Blatt steht. */
function postenIndex(doc) {
	const index = /* @__PURE__ */ new Map();
	const tab = portalBlatt(doc, VA_POSTEN_BLATT);
	if (!tab) return index;
	for (const r of tab.rows) {
		const objNr = text$12(tab, r, VP.obj);
		const jahr = vbaZahl(zelle$1(tab, r, VP.jahr));
		if (!objNr || !jahr) continue;
		const position = text$12(tab, r, VP.pos) || "0 - nicht umlagefaehig";
		const art = text$12(tab, r, VP.art35).toUpperCase();
		const k = schluessel$1(objNr, jahr);
		const eintrag = index.get(k) ?? {
			objNr,
			posten: []
		};
		const liste = eintrag.posten;
		liste.push({
			zeile: r._row,
			nr: vbaZahl(zelle$1(tab, r, VP.nr)) ?? liste.length + 1,
			bezeichnung: text$12(tab, r, VP.bez),
			position,
			umlagefaehig: istUmlagefaehig(position),
			betrag: vbaZahl(zelle$1(tab, r, VP.betrag)) ?? 0,
			art35: art === "HAUSHALTSNAH" || art === "HANDWERKER" ? art : "",
			lohn35: vbaZahl(zelle$1(tab, r, VP.lohn35)) ?? 0,
			gesamt: vbaZahl(zelle$1(tab, r, VP.gesamt))
		});
		index.set(k, eintrag);
	}
	for (const e of index.values()) e.posten.sort((a, b) => a.nr - b.nr);
	return index;
}
/** Alle erfassten Verwalterabrechnungen, je Wohnung und Jahr. */
function verwalterabrechnungen(doc) {
	const posten = postenIndex(doc);
	const koepfe = /* @__PURE__ */ new Map();
	const tab = portalBlatt(doc, VA_BLATT);
	for (const r of tab?.rows ?? []) {
		const objNr = text$12(tab, r, V$1.obj);
		const jahr = vbaZahl(zelle$1(tab, r, V$1.jahr));
		if (objNr && jahr) koepfe.set(schluessel$1(objNr, jahr), r);
	}
	const alle = /* @__PURE__ */ new Set([...koepfe.keys(), ...posten.keys()]);
	const ergebnis = [];
	for (const k of alle) {
		const kopf = koepfe.get(k);
		const liste = posten.get(k)?.posten ?? [];
		const objNr = kopf ? text$12(tab, kopf, V$1.obj) : posten.get(k).objNr;
		const jahr = Number(k.split("|")[1]);
		const summe = rund$2(liste.reduce((s, p) => s + p.betrag, 0));
		const umlagefaehig = rund$2(liste.filter((p) => p.umlagefaehig).reduce((s, p) => s + p.betrag, 0));
		const vorschuesse = kopf ? vbaZahl(zelle$1(tab, kopf, V$1.vorschuss)) ?? 0 : 0;
		const ergebnisVerwalter = kopf ? vbaZahl(zelle$1(tab, kopf, V$1.ergebnis)) : null;
		const eigenes = rund$2(summe - vorschuesse);
		ergebnis.push({
			objNr,
			jahr,
			vorschuesse,
			ergebnisVerwalter,
			datum: kopf ? vbaDatum(zelle$1(tab, kopf, V$1.datum)) : null,
			notiz: kopf ? text$12(tab, kopf, V$1.notiz) : "",
			posten: liste,
			summe,
			umlagefaehig,
			nichtUmlagefaehig: rund$2(summe - umlagefaehig),
			ergebnis: eigenes,
			probe: ergebnisVerwalter === null ? null : Math.abs(eigenes - ergebnisVerwalter) < .005
		});
	}
	return ergebnis.sort((a, b) => b.jahr - a.jahr || a.objNr.localeCompare(b.objNr, "de", { numeric: true }));
}

// ../Portal-ki/lib/calc/nebenkosten/vorschau.ts
/**
* Nebenkosten-Vorschau - Nachbau von Mod_Nebenkosten.NkVorschau mit
* NkKostenSammeln, NkAnteilPosition, NkNutzungstage, NkVorauszahlungJahr,
* NkGesamtflaeche, NkFlaecheFuerObjekt, NkEinheitFuerObjekt, NkAbrBeginn,
* NkExternSumme/NkExternFuerMv (VBA, Stand 19.09.2026). Nur lesend.
*
* Nur Portal: die Verwalterabrechnung einer fremden WEG (W7 b) - ihre
* umlagefaehigen Posten laufen wie DIREKT-Zeilen der Wohnung. Und der
* Schluessel der Gemeinschaft nach § 556a Abs. 3 BGB (W6): in einer WEG, die
* wir verwalten, MEA statt Flaeche; nach Flaeche nur, wo der Mietvertrag es
* vereinbart.
*
* Die Positionen je Mietverhaeltnis entstehen wie in NkAbrechnungErstellen:
* Anteil je Kostenart (Flaeche, Wohnungen, direkt), nur Anteile ueber
* 0,004 EUR, Betrag auf Cent gerundet, die Summe erst am Ende gerundet. So
* laesst sich die Vorschau gegen jede eingefrorene Abrechnung pruefen.
*/
/** Sammelposition der externen Heiz-/Wasserabrechnung (NKX_POS) */
const EXTERN_POSITION = "Heizung/Warmwasser/Wasser lt. externer Abrechnung";
/** NkNorm: gross, ohne Leerzeichen, Punkte, Kommas. */
/** Adressen vergleichen wie Excel: ohne Leerzeichen, Punkte und Kommas, in Grossbuchstaben. */
const nkNorm$1 = (t) => vbaText(t).trim().replace(/[ .,]/g, "").toUpperCase();
/** Nur Zeilen bis zur letzten mit Inhalt in Spalte 1 (End(xlUp)). */
function bisLetzte(tab, ab) {
	const rows = (tab?.rows ?? []).filter((r) => r._row >= ab);
	let letzte = -1;
	rows.forEach((r, i) => {
		if (toText(vbaText(zelle$1(tab, r, 1)))) letzte = i;
	});
	return rows.slice(0, letzte + 1);
}
/** NkEinheitCacheFuellen: je Adresse die Einheit, je Einheit Heizart und Abrechnungsbeginn (erste Zeile gewinnt). */
function einheitenIndex(doc) {
	const idx = {
		adresse: /* @__PURE__ */ new Map(),
		heizart: /* @__PURE__ */ new Map(),
		ab: /* @__PURE__ */ new Map()
	};
	const tab = nkBlatt(doc, "WIRTSCHAFTSEINHEIT");
	for (const r of bisLetzte(tab, 2)) {
		const nm = toText(vbaText(zelle$1(tab, r, 1)));
		if (!nm) continue;
		const ad = nkNorm$1(zelle$1(tab, r, 2));
		if (ad && !idx.adresse.has(ad)) idx.adresse.set(ad, nm);
		const hz = toText(vbaText(zelle$1(tab, r, 4))).toUpperCase() || "OFFEN";
		if (!idx.heizart.has(nm.toUpperCase())) idx.heizart.set(nm.toUpperCase(), hz);
		const ab = vbaDatum(zelle$1(tab, r, 6));
		if (ab && !idx.ab.has(nm.toUpperCase())) idx.ab.set(nm.toUpperCase(), ab);
	}
	return idx;
}
/** OBJEKTE wie AdressDictBauen / NkObjZeile: "Haus Wohnung" ohne Leerzeichen und Punkte oder die Rohnummer. */
function objekte(doc) {
	const tab = tabelle$3(doc, "OBJEKTE");
	return bisLetzte(tab, 2).map((r) => {
		const hK = vbaText(zelle$1(tab, r, 2)).trim().replace(/Nr\. /g, "");
		const wn = vbaText(zelle$1(tab, r, 3)).trim();
		return {
			disp: `${hK} ${wn}`.replace(/[ .]/g, "").toUpperCase(),
			roh: vbaText(zelle$1(tab, r, 1)).trim().replace(/ /g, "").toUpperCase(),
			haus: vbaText(zelle$1(tab, r, 2)).trim(),
			wohnung: wn,
			adresse: vbaText(zelle$1(tab, r, 12)).trim(),
			flaeche: vbaZahl(zelle$1(tab, r, 6)) ?? 0,
			leer: !toText(vbaText(zelle$1(tab, r, 1)))
		};
	});
}
function objektFinden(objs, objNr, mvHaus = "") {
	const k = objNr.replace(/[ .]/g, "").toUpperCase();
	if (!k) return void 0;
	const wieExcel = objs.find((o) => o.disp !== "" && o.disp === k || o.roh !== "" && o.roh === k);
	if (wieExcel) return wieExcel;
	const s = objektSchluessel(objNr);
	const ueberNummer = objs.find((o) => o.roh !== "" && objektSchluessel(o.roh) === s);
	if (ueberNummer || !mvHaus) return ueberNummer;
	const h = objektSchluessel(mvHaus);
	return objs.find((o) => o.roh !== "" && objektSchluessel(o.haus) === h && endetMitWohnung(objNr, o.wohnung));
}
/**
* Welcher Teil der Nutzungszeit unter Umsatzsteuer-Option lief (0..1) und mit
* welchem Satz. Je Monat nach dem Stichtag der Option (15.), gewichtet mit den
* Tagen des Monats, die in der Nutzungszeit liegen.
*/
function ustImZeitraum(index, mvId, von, bis) {
	if (!index?.get(mvId.trim().toUpperCase())) return {
		anteil: 0,
		satz: 0
	};
	let alle = 0;
	let optiert = 0;
	let satz = 0;
	for (let y = von.y, m = von.m; y * 100 + m <= bis.y * 100 + bis.m; m === 12 ? (y++, m = 1) : m++) {
		const ersterTag = y === von.y && m === von.m ? von.d : 1;
		const letzterTag = y === bis.y && m === bis.m ? bis.d : new Date(Date.UTC(y, m, 0)).getUTCDate();
		const tage = Math.max(0, letzterTag - ersterTag + 1);
		const s = ustSatz(index, mvId, y, m);
		alle += tage;
		if (s > 0) {
			optiert += tage;
			satz = Math.max(satz, s);
		}
	}
	return {
		anteil: alle > 0 ? optiert / alle : 0,
		satz
	};
}
const tagNr = (d) => Date.UTC(d.y, d.m - 1, d.d) / 864e5;
/**
* NkAnteilPosition.
*
* `mass` traegt das Mass fuer PERSONEN (Personentage) und VERBRAUCH
* (abgelesene Menge). Bei diesen beiden steckt die Zeit schon im Mass - wer
* ein halbes Jahr da war, hat halb so viele Personentage und halb so viel
* verbraucht. Der Zeitanteil darf deshalb nicht noch einmal obendrauf.
*/
function anteilPosition(betrag, art, flObj, gesFl, anzW, tage, jTage, mass) {
	if (jTage <= 0) return 0;
	switch (art.trim().toUpperCase()) {
		case "EINHEIT": return anzW > 0 ? betrag * (1 / anzW) * (tage / jTage) : 0;
		case "EXTERN": return 0;
		case "DIREKT": return betrag * (tage / jTage);
		case "PERSONEN":
		case "VERBRAUCH": return mass && mass.gesamt > 0 ? betrag * (mass.eigen / mass.gesamt) : 0;
		default: return gesFl > 0 ? betrag * (flObj / gesFl) * (tage / jTage) : 0;
	}
}
/** NkPosNummer: die fuehrende Zahl der BetrKV-Position */
const posNummer$1 = (pos) => {
	const m = /^\d+/.exec(pos.trim());
	return m ? Number(m[0]) : -1;
};
function nkVorschau(doc, einheit, jahr, nkVoraus, opt = {}) {
	const eT = einheit.trim();
	const eU = eT.toUpperCase();
	const einh = einheitenIndex(doc);
	const objs = objekte(doc);
	const voraus = nkVoraus ?? buildNkVorausIndex(doc);
	const heute = opt.heute ?? todayDate();
	const nachSoll = opt.vorauszahlung === "SOLL";
	const vzIdx = {
		voraus,
		minderung: doc.sheets.MINDERUNG ? buildMinderungIndex(doc) : /* @__PURE__ */ new Map(),
		histZah: buildHistZahIndex(doc)
	};
	const einheitFuerAdresse = (adr) => einh.adresse.get(nkNorm$1(adr)) ?? "";
	const einheitFuerObjekt = (objNr, mvHaus = "") => {
		const o = objektFinden(objs, objNr, mvHaus);
		return o?.adresse ? einheitFuerAdresse(o.adresse) : "";
	};
	const abrBeginn = (e) => {
		const d = einh.ab.get(e.trim().toUpperCase());
		return d && d.y === jahr ? d : {
			y: jahr,
			m: 1,
			d: 1
		};
	};
	const heizart = einh.heizart.get(eU) ?? "OFFEN";
	let gesamtflaeche = 0;
	let wohnungen = 0;
	for (const o of objs) {
		if (o.leer) continue;
		if (einheitFuerAdresse(o.adresse).toUpperCase() !== eU) continue;
		wohnungen++;
		gesamtflaeche += o.flaeche;
	}
	const beginn = abrBeginn(eT);
	const jTage = tagNr({
		y: jahr,
		m: 12,
		d: 31
	}) - tagNr(beginn) + 1;
	const posSum = /* @__PURE__ */ new Map();
	const posArt = /* @__PURE__ */ new Map();
	const direktSum = /* @__PURE__ */ new Map();
	/** BetrKV-Position -> Betrag, der nach Verbrauch verteilt werden soll. */
	const verbrauchSum = /* @__PURE__ */ new Map();
	/** BetrKV-Position -> Heizkosten, die nach HeizkostenV zu teilen sind. */
	const heizSum = /* @__PURE__ */ new Map();
	/**
	* HeizkostenV § 7: mindestens 50, hoechstens 70 Prozent der Heiz- und
	* Warmwasserkosten nach Verbrauch, der Rest nach Flaeche. Welcher Satz gilt,
	* sagt die Heizkostenart der Einheit.
	*/
	const heizQuote = heizart === "ZAEHLER_70" ? .7 : heizart === "ZAEHLER_50" ? .5 : 0;
	let nichtGerechnet = 0;
	let nichtUml = 0;
	let externBank = 0;
	let externOhneKonto = 0;
	let heizkosten = 0;
	const heizAng = heizAngaben(doc, eT, jahr);
	const co2 = heizart !== "EXTERN" && heizart !== "MIETER_SELBST" ? co2Aufteilung(heizAng, gesamtflaeche) : null;
	const nkTab = nkBlatt(doc, "NEBENKOSTEN");
	const istBrennstoff = (r) => {
		if (toText(vbaText(zelle$1(nkTab, r, 8))).toUpperCase() !== "JA") return false;
		const n = posNummer$1(toText(vbaText(zelle$1(nkTab, r, 7))));
		return n >= 4 && n <= 6 && toText(vbaText(zelle$1(nkTab, r, 9))).toUpperCase() !== "EXTERN";
	};
	const zeilenDerEinheit = (nkTab?.rows ?? []).filter((x) => x._row >= 3 && toText(vbaText(zelle$1(nkTab, x, 1))) !== "" && toText(vbaText(zelle$1(nkTab, x, 6))).toUpperCase() === eU && vbaText(zelle$1(nkTab, x, 11)) === String(jahr));
	const brennKosten = zeilenDerEinheit.filter(istBrennstoff).reduce((s, r) => s + (vbaZahl(zelle$1(nkTab, r, 5)) ?? 0), 0);
	const co2Faktor = co2 && brennKosten > .005 ? Math.max(0, brennKosten - co2.vermieter) / brennKosten : 1;
	const NULL = {
		h: 0,
		w: 0,
		v: 0
	};
	const lohn = /* @__PURE__ */ new Map();
	const lohnDazu = (k, l, faktor = 1) => {
		if (!l.h && !l.w && !l.v) return;
		const alt = lohn.get(k) ?? NULL;
		lohn.set(k, {
			h: alt.h + l.h * faktor,
			w: alt.w + l.w * faktor,
			v: alt.v + l.v * faktor
		});
	};
	const optiert = [...voraus.ust?.values() ?? []].some((st) => st.some((s) => s.satz > 0));
	let ohneRechnungsSatz = 0;
	const nk = nkBlatt(doc, "NEBENKOSTEN");
	const kopfKey = (name) => nk?.columns.find((c) => toText(c.header).trim() === name)?.key ?? "";
	const k35Art = kopfKey(SPALTE_35A_ART);
	const k35Lohn = kopfKey(SPALTE_35A_LOHN);
	const kUst = kopfKey(SPALTE_RECHNUNG_UST);
	for (const r of (nk?.rows ?? []).filter((x) => x._row >= 3)) {
		if (!toText(vbaText(zelle$1(nk, r, 1)))) continue;
		if (toText(vbaText(zelle$1(nk, r, 6))).toUpperCase() !== eU) continue;
		if (vbaText(zelle$1(nk, r, 11)) !== String(jahr)) continue;
		let bet = vbaZahl(zelle$1(nk, r, 5)) ?? 0;
		if (co2Faktor < 1 && istBrennstoff(r)) {
			nichtUml += bet * (1 - co2Faktor);
			bet *= co2Faktor;
		}
		const uml = toText(vbaText(zelle$1(nk, r, 8))).toUpperCase();
		const art = toText(vbaText(zelle$1(nk, r, 9))).toUpperCase();
		const pos = toText(vbaText(zelle$1(nk, r, 7)));
		const obj = toText(vbaText(zelle$1(nk, r, 10)));
		const nr = uml === "JA" ? posNummer$1(pos) : -1;
		const a35 = k35Art ? art35a(r[k35Art]) : "";
		const l35 = a35 ? bet * Math.min(100, Math.max(0, vbaZahl(r[k35Lohn]) ?? 0)) / 100 : 0;
		const rSatz = kUst ? vbaZahl(r[kUst]) : null;
		if (optiert && uml === "JA" && art !== "EXTERN" && rSatz === null) ohneRechnungsSatz++;
		const l = {
			h: a35 === "HAUSHALTSNAH" ? l35 : 0,
			w: a35 === "HANDWERKER" ? l35 : 0,
			v: rSatz ? steuerAusBrutto(bet, rSatz) : 0
		};
		if (nr >= 4 && nr <= 6) heizkosten += bet;
		if (uml !== "JA") nichtUml += bet;
		else if (art === "VERBRAUCH") {
			verbrauchSum.set(pos, (verbrauchSum.get(pos) ?? 0) + bet);
			lohnDazu(pos, l);
		} else if (art === "EXTERN") {
			externBank += bet;
			if (istBeleg(toText(vbaText(zelle$1(nk, r, 1))))) externOhneKonto += bet;
		} else if (heizQuote > 0 && nr >= 4 && nr <= 6 && art !== "DIREKT") {
			heizSum.set(pos, (heizSum.get(pos) ?? 0) + bet);
			lohnDazu(pos, l);
		} else if (art === "DIREKT") {
			if (!obj) nichtGerechnet += bet;
			else {
				const dk = `${obj.toUpperCase()}|${pos}`;
				direktSum.set(dk, (direktSum.get(dk) ?? 0) + bet);
				lohnDazu(`D:${dk}`, l);
			}
		} else {
			const a = art || "FLAECHE";
			const pk = `${pos}|${a}`;
			posSum.set(pk, (posSum.get(pk) ?? 0) + bet);
			if (!posArt.has(pk)) posArt.set(pk, a);
			lohnDazu(pk, l);
		}
	}
	const wegJeHaus = new Map(gemeinschaften(doc).flatMap((g) => g.haeuser.map((h) => [objektSchluessel(h), g])));
	const miteigentum = new Set([...wegJeHaus].filter(([, g]) => g.rolle === "MITEIGENTUM").map(([h]) => h));
	const vaJahr = miteigentum.size > 0 ? verwalterabrechnungen(doc).filter((a) => a.jahr === jahr) : [];
	/** Wohnung -> Heiz- und Warmwasserkosten laut Verwalter (BetrKV 4 bis 6). */
	const verwalterHeiz = /* @__PURE__ */ new Map();
	/**
	* DIREKT-Schluessel aus der Verwalterabrechnung -> Kosten der ganzen
	* Gemeinschaft (null, sobald ein Posten keine hat) und ihre Wohnflaeche -
	* fuer Mietvertraege mit vereinbarter Umlage nach Wohnflaeche (W6).
	*/
	const vaPosten = /* @__PURE__ */ new Map();
	const ohneVerwalter = [];
	let mitVerwalter = false;
	for (const o of objs) {
		if (o.leer || !miteigentum.has(objektSchluessel(o.haus)) || einheitFuerAdresse(o.adresse).toUpperCase() !== eU) continue;
		mitVerwalter = true;
		const va = vaJahr.find((a) => objektSchluessel(a.objNr) === objektSchluessel(o.roh));
		if (!va) {
			ohneVerwalter.push(o.roh);
			continue;
		}
		for (const p of va.posten) {
			if (!p.umlagefaehig) continue;
			const dk = `${o.roh}|${p.position}`;
			direktSum.set(dk, (direktSum.get(dk) ?? 0) + p.betrag);
			const bisher = vaPosten.get(dk);
			const gesamt = bisher === void 0 ? p.gesamt : bisher.gesamt === null || p.gesamt === null ? null : bisher.gesamt + p.gesamt;
			vaPosten.set(dk, {
				gesamt,
				wegFlaeche: wegJeHaus.get(objektSchluessel(o.haus))?.flaeche ?? 0
			});
			lohnDazu(`D:${dk}`, {
				h: p.art35 === "HAUSHALTSNAH" ? p.lohn35 : 0,
				w: p.art35 === "HANDWERKER" ? p.lohn35 : 0,
				v: 0
			});
			const nr = posNummer$1(p.position);
			if (nr >= 4 && nr <= 6) verwalterHeiz.set(o.roh, (verwalterHeiz.get(o.roh) ?? 0) + p.betrag);
		}
	}
	const verwalterHeizGesamt = [...verwalterHeiz.values()].reduce((a, b) => a + b, 0);
	const flaecheLautVertrag = flaecheVereinbart(doc);
	const wohnungenDerEinheit = objs.filter((o) => !o.leer && einheitFuerAdresse(o.adresse).toUpperCase() === eU);
	const wegeDerEinheit = new Set(wohnungenDerEinheit.map((o) => wegJeHaus.get(objektSchluessel(o.haus))));
	const verwalteteWeg = wegeDerEinheit.size === 1 ? [...wegeDerEinheit][0] : void 0;
	let meaJe = null;
	let meaSumme = 0;
	let meaHinweis = "";
	if (verwalteteWeg?.rolle === "VERWALTUNG" && wohnungenDerEinheit.length > 0) {
		const idx = eigentuemerIndex(doc);
		const je = /* @__PURE__ */ new Map();
		const ohne = [];
		for (const o of wohnungenDerEinheit) {
			const st = eigentuemerAm(idx, o.roh, {
				y: jahr,
				m: 12,
				d: 31
			});
			if (st && st.mea > 0) je.set(objektSchluessel(o.roh), st.mea);
			else ohne.push(o.roh);
		}
		if (ohne.length === 0) {
			meaJe = je;
			meaSumme = [...je.values()].reduce((a, b) => a + b, 0);
		} else meaHinweis = `HINWEIS § 556a Abs. 3 BGB: Die Einheit gehört zur Gemeinschaft „${verwalteteWeg.name}“, für ${ohne.join(", ")} fehlt aber der MEA zum 31.12.${jahr}. Umgelegt wird deshalb nach Wohnfläche – Eigentümer und MEA unter „Objekte“ beim Haus nachtragen.`;
	} else if ([...wegeDerEinheit].some((g) => g?.rolle === "VERWALTUNG")) meaHinweis = `HINWEIS § 556a Abs. 3 BGB: Die Einheit mischt Wohnungen einer verwalteten Gemeinschaft mit anderen – der Schlüssel der Gemeinschaft lässt sich so nicht anwenden, umgelegt wird nach Wohnfläche.`;
	const nachMeaArten = /* @__PURE__ */ new Set([
		"FLAECHE",
		"EINHEIT",
		"PERSONEN"
	]);
	const wegRegeln = meaJe !== null ? schluesselRegeln(doc, verwalteteWeg.name) : [];
	/** Vertraege mit vereinbarter Wohnflaeche, bei denen Gesamtkosten oder Flaeche der Gemeinschaft fehlen. */
	const flaecheFehlt = /* @__PURE__ */ new Set();
	const hausgeldUmgelegt = mitVerwalter ? zeilenDerEinheit.filter((r) => toText(vbaText(zelle$1(nkTab, r, 8))).toUpperCase() === "JA" && /HAUSGELD/i.test(`${vbaText(zelle$1(nkTab, r, 3))} ${vbaText(zelle$1(nkTab, r, 4))}`)).reduce((s, r) => s + (vbaZahl(zelle$1(nkTab, r, 5)) ?? 0), 0) : 0;
	const ext = nkBlatt(doc, "NK_EXTERN");
	let externGesamt = 0;
	let externLeer = 0;
	const externJeMv = /* @__PURE__ */ new Map();
	for (const r of bisLetzte(ext, 2)) {
		if (toText(vbaText(zelle$1(ext, r, 1))).toUpperCase() !== eU) continue;
		if (vbaText(zelle$1(ext, r, 2)) !== String(jahr)) continue;
		const b = vbaZahl(zelle$1(ext, r, 8));
		if (b === null) continue;
		const mv = toText(vbaText(zelle$1(ext, r, 3))).toUpperCase();
		externGesamt += b;
		if (mv === "LEER") externLeer += b;
		if (mv) externJeMv.set(mv, (externJeMv.get(mv) ?? 0) + b);
	}
	externGesamt = rund$4(externGesamt);
	externLeer = rund$4(externLeer);
	if (Math.abs(externGesamt) > .005) {
		posSum.set(`${EXTERN_POSITION}|EXTERN`, externGesamt);
		posArt.set(`${EXTERN_POSITION}|EXTERN`, "EXTERN");
	}
	const basis = [];
	const jBisK = jahr * 1e4 + 1200 + 31;
	for (const [blatt, archiviert] of [["DATEN", false], ["ARCHIV", true]]) {
		const q = tabelle$3(doc, blatt);
		for (const r of bisLetzte(q, 4)) {
			const mvId = toText(vbaText(r.id));
			if (!mvId) continue;
			const objN = toText(vbaText(r.obj));
			const mvHaus = toText(vbaText(r.haus));
			if (einheitFuerObjekt(objN, mvHaus).toUpperCase() !== eU) continue;
			const jVon = abrBeginn(einheitFuerObjekt(objN, mvHaus));
			let beg = vbaDatum(r.beginn) ?? vbaDatum(r.ue_e);
			if (!beg) continue;
			let en = vbaDatum(r.ende) ?? vbaDatum(r.ue_a) ?? {
				y: 9999,
				m: 12,
				d: 31
			};
			if (datumsKey(beg) > jBisK || datumsKey(en) < datumsKey(jVon)) continue;
			if (datumsKey(beg) < datumsKey(jVon)) beg = jVon;
			if (datumsKey(en) > jBisK) en = {
				y: jahr,
				m: 12,
				d: 31
			};
			const tage = tagNr(en) - tagNr(beg) + 1;
			if (tage <= 0) continue;
			const obj = objektFinden(objs, objN, mvHaus);
			basis.push({
				r,
				mvId,
				objN,
				obj,
				beg,
				en,
				tage,
				flM: obj?.flaeche ?? 0,
				archiviert
			});
		}
	}
	const personenIdx = buildPersonenIndex(doc);
	const pTage = /* @__PURE__ */ new Map();
	let pBelegt = 0;
	const belegteTage = /* @__PURE__ */ new Map();
	for (const b of basis) {
		const p = personenTage(b.r, b.beg, b.en, personenIdx);
		pTage.set(b.mvId.toUpperCase(), (pTage.get(b.mvId.toUpperCase()) ?? 0) + p);
		pBelegt += p;
		if (b.obj) belegteTage.set(b.obj, (belegteTage.get(b.obj) ?? 0) + b.tage);
	}
	let leerTage = 0;
	for (const o of objs) {
		if (o.leer || einheitFuerAdresse(o.adresse).toUpperCase() !== eU) continue;
		leerTage += Math.max(0, jTage - (belegteTage.get(o) ?? 0));
	}
	const personenTageGesamt = pBelegt + leerTage;
	const verbrauch = verbrauchIndex(doc, eT, jahr, basis.map((b) => ({
		mvId: b.mvId,
		objekt: b.obj?.roh || b.objN,
		von: b.beg,
		bis: b.en
	})), {
		von: beginn,
		bis: {
			y: jahr,
			m: 12,
			d: 31
		}
	});
	/** Position -> Zaehlerart, sobald Ablesewerte dafuer vorliegen. */
	const verbrauchArt = /* @__PURE__ */ new Map();
	const nachVerbrauch = (pos, betrag, art) => {
		const pk = `${pos}|VERBRAUCH`;
		posSum.set(pk, (posSum.get(pk) ?? 0) + betrag);
		posArt.set(pk, "VERBRAUCH");
		verbrauchArt.set(pk, art);
	};
	const nachFlaeche = (pos, betrag) => {
		const pk = `${pos}|FLAECHE`;
		posSum.set(pk, (posSum.get(pk) ?? 0) + betrag);
		posArt.set(pk, "FLAECHE");
	};
	const ablesungDa = (pos) => {
		const art = artFuerPosition(pos);
		return art && (verbrauch.gesamt.get(art) ?? 0) > 0 ? art : "";
	};
	for (const [pos, bet] of verbrauchSum) {
		const art = ablesungDa(pos);
		if (!art) nichtGerechnet += bet;
		else {
			nachVerbrauch(pos, bet, art);
			lohnDazu(`${pos}|VERBRAUCH`, lohn.get(pos) ?? NULL);
		}
	}
	let heizOhneAblesung = 0;
	const prozent = Math.round(heizQuote * 100);
	/** Ein Heizkostenbetrag nach § 7 HeizkostenV: die Quote nach Verbrauch, der Rest nach Flaeche. */
	const heizVerteilen = (label, bet, zArt, lp) => {
		if (!zArt) {
			nachFlaeche(label, bet);
			lohnDazu(`${label}|FLAECHE`, lp);
			heizOhneAblesung += bet;
			return;
		}
		const nachMenge = rund$4(bet * heizQuote);
		nachVerbrauch(`${label} – ${prozent} % nach Verbrauch`, nachMenge, zArt);
		nachFlaeche(`${label} – ${100 - prozent} % nach Fläche`, rund$4(bet - nachMenge));
		lohnDazu(`${label} – ${prozent} % nach Verbrauch|VERBRAUCH`, lp, heizQuote);
		lohnDazu(`${label} – ${100 - prozent} % nach Fläche|FLAECHE`, lp, 1 - heizQuote);
	};
	const zaehlerDa = (art) => (verbrauch.gesamt.get(art) ?? 0) > 0 ? art : "";
	const warmwasser = warmwasserAnteil(heizAng, verbrauch.gesamt.get("WARMWASSER") ?? 0);
	let verbundenUngeteilt = 0;
	let verbundenGeteilt = false;
	for (const [pos, bet] of heizSum) {
		const lp = lohn.get(pos) ?? NULL;
		if (posNummer$1(pos) === 6) {
			if (warmwasser) {
				const ww = rund$4(bet * warmwasser.anteil);
				const f = Math.abs(bet) > .004 ? ww / bet : 0;
				heizVerteilen(`${pos} – Anteil Warmwasser`, ww, zaehlerDa("WARMWASSER"), {
					h: lp.h * f,
					w: lp.w * f,
					v: lp.v * f
				});
				heizVerteilen(`${pos} – Anteil Heizung`, rund$4(bet - ww), zaehlerDa("HEIZUNG"), {
					h: lp.h * (1 - f),
					w: lp.w * (1 - f),
					v: lp.v * (1 - f)
				});
				verbundenGeteilt = true;
				continue;
			}
			verbundenUngeteilt += bet;
		}
		heizVerteilen(pos, bet, ablesungDa(pos), lp);
	}
	const kosten = [...[...posSum].map(([k, betrag]) => ({
		position: k.split("|")[0],
		schluessel: k.split("|")[1],
		betrag
	})), ...[...direktSum].map(([k, betrag]) => ({
		position: k.split("|")[1],
		schluessel: "DIREKT",
		betrag,
		objekt: k.split("|")[0]
	}))];
	const summeUmlagefaehig = kosten.reduce((s, k) => s + k.betrag, 0);
	/** Welcher Teil einer Position Vorsteuer ist (0..1). */
	const vstQuote = (k, gesamt) => {
		const l = lohn.get(k);
		return l && Math.abs(gesamt) > .004 ? l.v / gesamt : 0;
	};
	const EXTERN_QUOTE = 19 / (100 + 19);
	/** Der Lohnanteil folgt dem Kostenanteil: Anteil / Gesamtbetrag der Position. */
	const lohnAnteil = (k, anteil, gesamt) => {
		const l = lohn.get(k);
		const q = l && Math.abs(gesamt) > .004 ? anteil / gesamt : 0;
		return {
			haushaltsnah: l ? rund$4(l.h * q) : 0,
			handwerker: l ? rund$4(l.w * q) : 0
		};
	};
	const mietverhaeltnisse = [];
	let externMv = 0;
	/** Vorsteuer, die in den Anteilen optierter Mieter nicht enthalten ist - der Vermieter holt sie sich zurueck. */
	let vorsteuer = 0;
	for (const { r, mvId, objN, obj, beg, en, tage, flM, archiviert } of basis) {
		const jVon = beginn;
		const positionen = [];
		let anteil = 0;
		const eigenePTage = pTage.get(mvId.toUpperCase()) ?? 0;
		const opt = ustImZeitraum(voraus.ust, mvId, beg, en);
		let optNetto = 0;
		/** Nettoanteil; der Vorsteueranteil der optierten Zeit geht an den Vermieter zurueck. */
		const netto = (a, q) => {
			optNetto += a * opt.anteil * (1 - q);
			vorsteuer += a * opt.anteil * q;
			return a * (1 - opt.anteil * q);
		};
		for (const [pk, b] of posSum) {
			const art = posArt.get(pk);
			const zArt = verbrauchArt.get(pk) ?? "";
			const mass = art === "PERSONEN" ? {
				eigen: eigenePTage,
				gesamt: personenTageGesamt
			} : {
				eigen: verbrauch.jeMv.get(zArt)?.get(mvId.toUpperCase()) ?? 0,
				gesamt: verbrauch.gesamt.get(zArt) ?? 0
			};
			const nr = posNummer$1(pk);
			const wegArt = meaJe !== null && !flaecheLautVertrag.has(mvId.toUpperCase()) && nachMeaArten.has(art) && !(nr >= 4 && nr <= 6) ? regelFuer(wegRegeln, verwalteteWeg.name, jahr, pk.split("|")[0])?.schluessel ?? "MEA" : "";
			const nachMea = wegArt === "MEA";
			const artEff = wegArt === "EINHEIT" || wegArt === "FLAECHE" ? wegArt : art;
			const meaEigen = nachMea ? meaJe.get(objektSchluessel(obj?.roh ?? objN)) ?? 0 : 0;
			const brutto = nachMea ? meaSumme > 0 ? b * (meaEigen / meaSumme) * (tage / jTage) : 0 : anteilPosition(b, artEff, flM, gesamtflaeche, wohnungen, tage, jTage, mass);
			const a = netto(brutto, vstQuote(pk, b));
			if (Math.abs(brutto) > .004) {
				const eigenesMass = nachMea ? meaEigen : artEff === "EINHEIT" ? 1 : artEff === "PERSONEN" || artEff === "VERBRAUCH" ? mass.eigen : flM;
				positionen.push({
					position: pk.split("|")[0],
					schluessel: nachMea ? "MEA" : artEff,
					gesamt: rund$4(b),
					massEigen: eigenesMass,
					massGesamt: nachMea ? meaSumme : artEff === "EINHEIT" ? wohnungen : artEff === "PERSONEN" || artEff === "VERBRAUCH" ? mass.gesamt : gesamtflaeche,
					tage,
					tageGesamt: jTage,
					betrag: rund$4(a),
					...lohnAnteil(pk, brutto, b)
				});
			}
			anteil += a;
		}
		for (const [dk, b] of direktSum) {
			const dObj = dk.split("|")[0];
			if (dObj !== objN.toUpperCase() && objektSchluessel(dObj) !== objektSchluessel(objN) && objektSchluessel(dObj) !== objektSchluessel(obj?.roh)) continue;
			const va = vaPosten.get(dk);
			const nrD = posNummer$1(dk.split("|")[1]);
			const flaecheGewollt = va !== void 0 && flaecheLautVertrag.has(mvId.toUpperCase()) && !(nrD >= 4 && nrD <= 6);
			const nachFlaeche = flaecheGewollt && va.gesamt !== null && va.wegFlaeche > 0 && flM > 0;
			if (flaecheGewollt && !nachFlaeche) flaecheFehlt.add(mvId);
			const brutto = nachFlaeche ? va.gesamt * (flM / va.wegFlaeche) * (tage / jTage) : anteilPosition(b, "DIREKT", flM, gesamtflaeche, wohnungen, tage, jTage);
			const a = netto(brutto, vstQuote(`D:${dk}`, b));
			if (Math.abs(brutto) > .004) positionen.push({
				position: dk.split("|")[1],
				schluessel: nachFlaeche ? "FLAECHE" : va ? "WEG" : "DIREKT",
				gesamt: rund$4(nachFlaeche ? va.gesamt : b),
				massEigen: nachFlaeche ? flM : 1,
				massGesamt: nachFlaeche ? va.wegFlaeche : 1,
				tage,
				tageGesamt: jTage,
				betrag: rund$4(a),
				...lohnAnteil(`D:${dk}`, brutto, b)
			});
			anteil += a;
		}
		const extBrutto = rund$4(externJeMv.get(mvId.toUpperCase()) ?? 0);
		const extMv = rund$4(netto(extBrutto, EXTERN_QUOTE));
		if (Math.abs(extMv) > .004) positionen.push({
			position: EXTERN_POSITION,
			schluessel: "EXTERN",
			gesamt: externGesamt,
			massEigen: 0,
			massGesamt: 0,
			tage,
			tageGesamt: jTage,
			betrag: extMv,
			haushaltsnah: 0,
			handwerker: 0
		});
		anteil = rund$4(anteil + extMv);
		externMv += extBrutto;
		const vzr = vorauszahlungIst(r, objN, jahr, jVon, heute, vzIdx);
		const vz = nachSoll ? vzr.soll : vzr.ist;
		const ust = rund$4(optNetto * opt.satz / 100);
		mietverhaeltnisse.push({
			mvId,
			mieter: `${toText(vbaText(r.nach))}, ${toText(vbaText(r.vorn))}`,
			objekt: objN,
			flaeche: flM,
			von: beg,
			bis: en,
			tage,
			anteil,
			vorauszahlung: vz,
			vorauszahlungSoll: vzr.soll,
			vorauszahlungOffen: nachSoll ? 0 : vzr.offen,
			offeneMonate: nachSoll ? [] : vzr.monate,
			ohneZahlungshistorie: vzr.ohneHistorie,
			ust,
			ustSatz: opt.satz,
			ustAnteil: opt.anteil,
			ergebnis: rund$4(anteil + ust - vz),
			positionen,
			archiviert,
			verbrauch: Object.fromEntries([...verbrauch.jeMv].map(([zArt, jeMv]) => [zArt, jeMv.get(mvId.toUpperCase()) ?? 0]))
		});
	}
	const summeAnteile = mietverhaeltnisse.reduce((s, m) => s + m.anteil, 0);
	const summeVorauszahlungen = mietverhaeltnisse.reduce((s, m) => s + m.vorauszahlung, 0);
	const summeUst = rund$4(mietverhaeltnisse.reduce((s, m) => s + m.ust, 0));
	vorsteuer = rund$4(vorsteuer);
	const leerstand = rund$4(summeUmlagefaehig - summeAnteile - vorsteuer);
	const hinweise = [];
	const fmt = (x) => x.toLocaleString("de-DE", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	});
	if (heizart === "OFFEN") hinweise.push("ACHTUNG: Heizkostenart der Einheit steht auf OFFEN. Solange das so ist, darf diese Abrechnung nicht verschickt werden.");
	if (Math.abs(heizkosten) > .005) {
		if (heizart === "FLAECHE") hinweise.push(`WARNUNG HeizkostenV: ${fmt(heizkosten)} € Heiz- und Warmwasserkosten werden nach FLAECHE verteilt. Die Heizkostenverordnung verlangt 50 bis 70 Prozent verbrauchsabhängig. Zulässig ist das nur in den Ausnahmefällen der Verordnung – sonst darf der Mieter um 15 Prozent kürzen.`);
		else if (heizart === "MIETER_SELBST") hinweise.push(`WIDERSPRUCH: Die Einheit ist auf MIETER_SELBST gestellt, es liegen aber ${fmt(heizkosten)} € Heizkosten auf ihrem Konto.`);
		else if (heizQuote > 0 && heizOhneAblesung > .005) hinweise.push(`WARNUNG HeizkostenV: Für ${fmt(heizOhneAblesung)} € Heiz- und Warmwasserkosten fehlen die Ablesewerte für ${jahr}. Verteilt wird ersatzweise komplett nach Fläche, obwohl die Einheit auf ${heizart} steht – der Mieter darf dann um 15 Prozent kürzen. Die Zählerstände gehören unter „Zählerstände“.`);
		else if (heizQuote > 0) hinweise.push(`HINWEIS HeizkostenV: ${fmt(heizkosten)} € Heiz- und Warmwasserkosten werden zu ${prozent} % nach Verbrauch und zu ${100 - prozent} % nach Fläche verteilt.`);
	}
	if (ohneVerwalter.length > 0) hinweise.push(`WARNUNG: Für ${ohneVerwalter.join(", ")} fehlt die Verwalterabrechnung ${jahr} – die Kosten der Gemeinschaft fehlen in dieser Abrechnung. Unter „WEG-Abrechnung“ → „Verwalterabrechnung“ erfassen. Die Frist nach § 556 Abs. 3 BGB verlängert sich nicht, weil der Verwalter spät abrechnet (BGH VIII ZR 249/15).`);
	if (meaHinweis) hinweise.push(meaHinweis);
	else if (meaJe !== null) hinweise.push(`HINWEIS § 556a Abs. 3 BGB: Die Einheit gehört zur Gemeinschaft „${verwalteteWeg.name}“. Kosten nach Fläche, Wohnungen und Personen werden für die Mieter so umgelegt, wie die Gemeinschaft verteilt – nach Miteigentumsanteilen oder dem Schlüssel, den sie für die Kostenart beschlossen hat. Nach Wohnfläche nur bei Verträgen, die das vereinbaren (Mieterakte).`);
	if (flaecheFehlt.size > 0) hinweise.push(`HINWEIS: ${[...flaecheFehlt].join(", ")} vereinbart die Umlage nach Wohnfläche, es fehlen aber die Kosten der ganzen Gemeinschaft (Verwalterabrechnung, Spalte „Gesamt WEG“) oder ihre Wohnfläche (Haus bearbeiten). Gerechnet wird so lange mit dem Anteil laut Verwalter.`);
	if (hausgeldUmgelegt > .005) hinweise.push(`WIDERSPRUCH: ${fmt(hausgeldUmgelegt)} € Hausgeld stehen in der Umlage als umlagefähig. Das Hausgeld ist nur der Vorschuss an die Gemeinschaft – umgelegt werden die Posten der Verwalterabrechnung. Die Zeilen unter „Umlage“ auf „nicht umlagefähig“ setzen, sonst zahlt der Mieter doppelt.`);
	if (verwalterHeizGesamt > .005) {
		if (heizart !== "EXTERN") hinweise.push(`HINWEIS: ${fmt(verwalterHeizGesamt)} € Heiz- und Warmwasserkosten kommen aus der Verwalterabrechnung – der Messdienst der Gemeinschaft hat sie schon nach Verbrauch verteilt. Die Heizkostenart der Einheit gehört auf EXTERN.`);
		if (Math.abs(externGesamt) > .005) hinweise.push(`WIDERSPRUCH: Heizkosten stehen sowohl in der Verwalterabrechnung (${fmt(verwalterHeizGesamt)} €) als auch in der Einzelabrechnung (${fmt(externGesamt)} €) – sie zählen so doppelt.`);
		const gewechselt = [...verwalterHeiz.keys()].filter((w) => basis.filter((b) => objektSchluessel(b.obj?.roh ?? b.objN) === objektSchluessel(w)).length > 1);
		if (gewechselt.length > 0) hinweise.push(`HINWEIS HeizkostenV § 9b: In ${gewechselt.join(", ")} hat der Mieter gewechselt. Die Heizkosten aus der Verwalterabrechnung werden nach Tagen geteilt – liegt eine Zwischenablesung des Messdienstes vor, ihre Beträge je Nutzer stattdessen unter „Einzelabrechnung“ eintragen und den Posten in der Verwalterabrechnung auf „nicht umlagefähig“ setzen.`);
	}
	if (heizart === "EXTERN" && Math.abs(externGesamt) <= .005 && verwalterHeizGesamt <= .005) hinweise.push(`WARNUNG: Heizkostenart EXTERN, aber in der Einzelabrechnung steht für ${jahr} noch kein Betrag. Heizung und Wasser fehlen in allen Anteilen – die Beträge je Mieter unter „Einzelabrechnung“ eintragen.`);
	else if (heizart !== "EXTERN" && (Math.abs(externBank) > .005 || Math.abs(externGesamt) > .005)) hinweise.push(`WIDERSPRUCH: Es gibt Beträge mit Schlüssel EXTERN, die Heizkostenart der Einheit steht aber auf ${heizart}.`);
	if (gesamtflaeche <= 0) hinweise.push(`Für die Einheit "${eT}" ist keine Gesamtfläche zu ermitteln – die Adressen unter „Einheiten & Läufe“ und bei den Objekten prüfen.`);
	if (warmwasser && verbundenGeteilt) {
		const wie = warmwasser.verfahren === "GEMESSEN" ? `gemessen ${fmt(warmwasser.waermeKwh)} kWh` : `nach § 9 Abs. 2 HeizkostenV: 2,5 × ${fmt(warmwasser.volumenM3 ?? 0)} m³ × (${warmwasser.temperatur} − 10) = ${fmt(warmwasser.waermeKwh)} kWh`;
		hinweise.push(`HINWEIS § 9 HeizkostenV: Die verbundene Anlage wird zu ${fmt(warmwasser.anteil * 100)} % dem Warmwasser zugeordnet (${wie} von ${fmt(heizAng?.energieKwh ?? 0)} kWh), der Rest der Heizung.`);
	}
	if (verbundenUngeteilt > .005) hinweise.push(`WARNUNG § 9 HeizkostenV: ${fmt(verbundenUngeteilt)} € der verbundenen Anlage sind nicht auf Heizung und Warmwasser aufgeteilt und laufen komplett über die Heizung. Unter „Zählerstände“ bei „Heizanlage“ die Energie der Anlage und die Wärmemenge fürs Warmwasser eintragen (oder die Warmwasserzähler ablesen).`);
	if (co2) hinweise.push(`HINWEIS CO2KostAufG: ${fmt(co2.kg)} kg CO₂ auf ${fmt(co2.flaeche)} m² = ${fmt(co2.kgJeM2)} kg/m² (Stufe ${co2.stufe}). Der Vermieter trägt ${Math.round(co2.vermieterAnteil * 100)} % der CO₂-Kosten von ${fmt(co2.kosten)} €, also ${fmt(co2.vermieter)} € – sie sind aus den Heizkosten herausgenommen.`);
	else if (jahr >= 2023 && brennKosten > .005 && heizart !== "EXTERN" && heizart !== "MIETER_SELBST" && (heizAng?.co2Kosten ?? null) === null) hinweise.push(`WARNUNG CO2KostAufG: Für ${jahr} sind keine CO₂-Kosten erfasst. Seit 2023 trägt der Vermieter je nach Ausstoß einen Teil davon; fehlt die Aufteilung, darf der Mieter die Heizkosten um 3 % kürzen. Die Angaben stehen auf der Brennstoffrechnung („Zählerstände“ → „Heizanlage“; bei Wärmepumpe oder Holz 0 eintragen).`);
	const ohneAblesung = [...verbrauchSum].filter(([pos]) => {
		const art = artFuerPosition(pos);
		return !art || (verbrauch.gesamt.get(art) ?? 0) <= 0;
	});
	if (ohneAblesung.length > 0) {
		const summe = ohneAblesung.reduce((s, [, b]) => s + b, 0);
		const was = ohneAblesung.map(([pos]) => `${pos} (${artFuerPosition(pos) || "keine Zählerart zur Position"})`).join(", ");
		hinweise.push(`OFFEN: ${fmt(summe)} € sollen nach Verbrauch verteilt werden, es fehlen aber die Ablesewerte für ${jahr}: ${was}.`);
	}
	if (verbrauch.ohneMenge > 0) hinweise.push(`HINWEIS: ${verbrauch.ohneMenge} Ablesung(en) für ${jahr} haben keinen Verbrauch – dort fehlt der zweite Zählerstand.`);
	if (verbrauch.geteilt > 0) hinweise.push(`HINWEIS Umlage nach Verbrauch: Bei ${verbrauch.geteilt} Ablesung(en) lag im Zeitraum ein Mieterwechsel, ohne dass zwischenabgelesen wurde. Die Menge wurde nach Tagen geteilt – das ist eine Näherung, gegen die ein Mieter Einwände erheben kann.`);
	const personenKosten = [...posSum].filter(([pk]) => posArt.get(pk) === "PERSONEN").reduce((s, [, b]) => s + b, 0);
	if (Math.abs(personenKosten) > .005) {
		if (personenTageGesamt <= 0) hinweise.push(`WARNUNG: ${fmt(personenKosten)} € sollen nach Personen verteilt werden, es sind aber keine Personentage zu ermitteln. Diese Beträge bleiben beim Vermieter.`);
		else if (leerTage > 0) hinweise.push(`HINWEIS Umlage nach Personen: gerechnet wird in Personentagen (${personenTageGesamt.toLocaleString("de-DE")} insgesamt). Darin stecken ${leerTage.toLocaleString("de-DE")} Leerstandstage, die mit einer Person zählen – sonst trügen die Mieter auch den Anteil der leeren Wohnungen.`);
	}
	const saeumig = mietverhaeltnisse.filter((m) => m.vorauszahlungOffen > .005);
	if (saeumig.length > 0) {
		const summe = saeumig.reduce((s, m) => s + m.vorauszahlungOffen, 0);
		hinweise.push(`HINWEIS Vorauszahlungen: ${saeumig.length} Mieter haben zusammen ${fmt(summe)} € Vorauszahlung nicht gezahlt. Angerechnet wird nur, was gezahlt wurde – der Rest steckt in der Nachzahlung und wird nach dem Einfrieren im Mahnwesen nicht mehr als Mietrückstand geführt. Teilzahlungen decken zuerst die Vorauszahlung (§ 366 Abs. 2 BGB).`);
	}
	const ohneHist = mietverhaeltnisse.filter((m) => m.ohneZahlungshistorie);
	if (!nachSoll && ohneHist.length > 0) hinweise.push(`HINWEIS Vorauszahlungen: Für ${ohneHist.length} Mieter gibt es für ${jahr} keine Zahlungshistorie. Dort wird die vereinbarte Vorauszahlung angerechnet, als wäre sie gezahlt.`);
	const mitOption = mietverhaeltnisse.filter((m) => m.ustAnteil > 0);
	if (mitOption.length > 0 && ohneRechnungsSatz > 0) hinweise.push(`WARNUNG Umsatzsteuer: ${mitOption.length} Mieter haben zur Umsatzsteuer optiert, aber ${ohneRechnungsSatz} Umlagezeile(n) nennen keinen Steuersatz der Rechnung. Diese Kosten gehen brutto in die Nettobasis – auf die enthaltene Steuer käme noch einmal Umsatzsteuer. „USt-Sätze vorbelegen“ unter „Umlage“ oder je Zeile in der Zuordnung.`);
	else if (mitOption.length > 0) hinweise.push(`HINWEIS Umsatzsteuer: ${mitOption.length} Mieter tragen ihren Anteil netto zuzüglich Umsatzsteuer (${fmt(summeUst)} €). Die Vorsteuer aus ihren Anteilen (${fmt(vorsteuer)} €) erstattet das Finanzamt – sie zählt nicht zum Leerstand.`);
	const ohne35a = /* @__PURE__ */ new Set();
	for (const r of (nk?.rows ?? []).filter((x) => x._row >= 3)) {
		if (toText(vbaText(zelle$1(nk, r, 6))).toUpperCase() !== eU || vbaText(zelle$1(nk, r, 11)) !== String(jahr)) continue;
		if (toText(vbaText(zelle$1(nk, r, 8))).toUpperCase() !== "JA") continue;
		const pos = toText(vbaText(zelle$1(nk, r, 7)));
		if (vorschlag35a(pos) && !(k35Art && art35a(r[k35Art]))) ohne35a.add(pos);
	}
	if (ohne35a.size > 0) hinweise.push(`HINWEIS § 35a EStG: ${[...ohne35a].join(", ")} enthalten üblicherweise Arbeitskosten, die Umlagezeilen sind aber nicht gekennzeichnet. Ohne Kennzeichen fehlen sie in der Bescheinigung für die Mieter („§ 35a vorbelegen“ unter „Umlage“ oder je Zeile in der Zuordnung).`);
	const externOhneMv = rund$4(externGesamt - externLeer - externMv);
	return {
		einheit: eT,
		jahr,
		heizart,
		gesamtflaeche,
		wohnungen,
		beginn,
		tage: jTage,
		kosten,
		summeUmlagefaehig,
		nichtGerechnet,
		nichtUmlagefaehig: nichtUml,
		externBank,
		externOhneKonto: rund$4(externOhneKonto),
		externGesamt,
		externLeer,
		mietverhaeltnisse,
		summeAnteile,
		summeVorauszahlungen,
		leerstand,
		externOhneMv: Math.abs(externOhneMv) > .005 ? externOhneMv : 0,
		ergebnis: rund$4(summeAnteile + summeUst - summeVorauszahlungen),
		summeUst,
		vorsteuer,
		probeBestanden: Math.abs(rund$4(summeAnteile + leerstand + vorsteuer - summeUmlagefaehig)) < .02,
		hinweise,
		warmwasser: verbundenGeteilt ? warmwasser : null,
		co2,
		verbrauchGesamt: Object.fromEntries([...verbrauch.gesamt].map(([zArt, menge]) => [zArt, {
			menge,
			einheit: verbrauch.masseinheit.get(zArt) ?? ""
		}]))
	};
}

// ../Portal-ki/lib/calc/nebenkosten/adressen.ts
/**
* Welche Adressen es im Bestand gibt und was an ihnen haengt.
*
* Eine Wohnung gehoert ueber ihre Adresse (OBJEKTE Spalte 12) zu einer
* Wirtschaftseinheit: das Blatt WIRTSCHAFTSEINHEIT fuehrt je Adresse eine
* Zeile mit dem Namen der Einheit (NkEinheitFuerObjekt). Wer eine Einheit
* zusammenstellt, waehlt also Adressen - und bekommt hier zu jeder, wie viele
* Wohnungen und wie viel Flaeche daran haengen und ob sie schon vergeben ist.
*/
function adressBestand(doc) {
	const liste = /* @__PURE__ */ new Map();
	const hole = (adresse) => {
		const norm = nkNorm$1(adresse);
		const da = liste.get(norm);
		if (da) return da;
		const neu = {
			adresse: adresse.trim(),
			norm,
			haeuser: [],
			wohnungen: 0,
			flaeche: 0,
			einheit: "",
			ohneObjekte: true
		};
		liste.set(norm, neu);
		return neu;
	};
	for (const o of doc.sheets.OBJEKTE.rows) {
		const adresse = toText(o.Adresse).trim();
		if (!adresse) continue;
		const e = hole(adresse);
		e.ohneObjekte = false;
		const haus = toText(o.Haus).trim();
		if (haus && !e.haeuser.includes(haus)) e.haeuser.push(haus);
		if (!toText(o.col1).trim()) continue;
		e.wohnungen++;
		e.flaeche += toNumber(o.Wohnflaeche_m2);
	}
	const we = doc.sheets.WIRTSCHAFTSEINHEIT;
	for (const r of we?.rows ?? []) {
		const name = toText(r.Einheit ?? r.col1).trim();
		const adresse = toText(r.Adresse).trim();
		if (!name || !adresse) continue;
		const e = hole(adresse);
		if (!e.einheit) e.einheit = name;
	}
	return [...liste.values()].sort((a, b) => a.adresse.localeCompare(b.adresse, "de", { numeric: true }));
}
/** Die Adressen einer Einheit, in der Schreibweise des Bestands. */
function adressenDerEinheit(doc, name) {
	const n = name.trim().toUpperCase();
	return adressBestand(doc).filter((a) => a.einheit.toUpperCase() === n).map((a) => a.adresse);
}
/**
* Die Wohnungen einer Einheit - ueber die Adresse, wie die Abrechnung sie
* findet. Zeilen ohne Objektnummer sind Stellplaetze und bleiben draussen:
* fuer sie wird weder abgelesen noch abgerechnet.
*/
function objekteDerEinheit(doc, name) {
	const adressen = new Set(adressenDerEinheit(doc, name).map(nkNorm$1));
	return doc.sheets.OBJEKTE.rows.filter((o) => toText(o.col1).trim() && adressen.has(nkNorm$1(toText(o.Adresse)))).map((o) => ({
		objNr: toText(o.col1).trim(),
		haus: toText(o.Haus).trim(),
		adresse: toText(o.Adresse).trim(),
		flaeche: toNumber(o.Wohnflaeche_m2)
	})).sort((a, b) => a.objNr.localeCompare(b.objNr, "de", { numeric: true }));
}

// ../Portal-ki/lib/calc/weg/konto.ts
/**
* WEG-Verwaltung W3: Erhaltungsrücklage, Einnahmen und Vermögensbericht.
*
* Ein Blatt, das nur das Portal führt:
*
*   WEG_BUCHUNGEN: A WEG | B Datum | C Art | D Betrag | E Kostenzeile | F Notiz | G erfasst am
*
* Arten:
* - RUECKLAGE_ANFANG   Stand der Rücklage an einem Stichtag (Übernahme aus der Vorverwaltung).
* - RUECKLAGE_ENTNAHME Eine Ausgabe, die aus der Rücklage bezahlt wurde (Beschluss). Nennt sie die
*                      Kostenzeile (NEBENKOSTEN.Schluessel), steht diese in der Gesamtabrechnung,
*                      wird aber NICHT auf die Einheiten verteilt - bezahlt haben sie die Eigentümer
*                      schon über die Zuführungen.
* - RUECKLAGE_ZINSEN   Zinsen des Rücklagenkontos: fließen in die Rücklage.
* - EINNAHME           Sonstige Einnahme der Gemeinschaft (Versicherungsleistung, Stellplatzmiete):
*                      als Gutschrift nach MEA verteilt.
* - VERMOEGEN          Ein Posten des Vermögensberichts zum Datum (Bankguthaben, Forderung,
*                      Verbindlichkeit negativ), Bezeichnung in der Notiz.
*
* Die **Zuführung** zur Rücklage kommt aus dem Wirtschaftsplan (Soll je Monat). Mit dem
* Hausgeld-Import (W5) wird daraus das tatsächlich Gezahlte.
*/
const BUCHUNG_BLATT = "WEG_BUCHUNGEN";
const B = {
	weg: 1,
	datum: 2,
	art: 3,
	betrag: 4,
	kosten: 5,
	notiz: 6,
	erf: 7
};
const BUCHUNGSARTEN = [
	"RUECKLAGE_ANFANG",
	"RUECKLAGE_ENTNAHME",
	"RUECKLAGE_ZINSEN",
	"EINNAHME",
	"VERMOEGEN"
];
const rund$1 = (x) => Math.round(x * 100) / 100;
function wegBuchungen(doc, weg) {
	const tab = portalBlatt(doc, BUCHUNG_BLATT);
	if (!tab) return [];
	const aus = [];
	for (const r of tab.rows) {
		const w = toText(zelle$1(tab, r, B.weg)).trim();
		const datum = vbaDatum(zelle$1(tab, r, B.datum));
		const art = toText(zelle$1(tab, r, B.art)).trim().toUpperCase();
		if (!w || !datum || !BUCHUNGSARTEN.includes(art)) continue;
		if (weg && w.toUpperCase() !== weg.toUpperCase()) continue;
		aus.push({
			zeile: r._row,
			weg: w,
			datum,
			art,
			betrag: vbaZahl(zelle$1(tab, r, B.betrag)) ?? 0,
			kostenzeile: toText(zelle$1(tab, r, B.kosten)).trim(),
			notiz: toText(zelle$1(tab, r, B.notiz)).trim()
		});
	}
	return aus.sort((a, b) => dateKey(a.datum) - dateKey(b.datum));
}
/** Umlagezeilen, die aus der Rücklage bezahlt wurden - sie werden nicht verteilt. */
function ausRuecklageBezahlt(buchungen) {
	return new Set(buchungen.filter((b) => b.art === "RUECKLAGE_ENTNAHME" && b.kostenzeile).map((b) => b.kostenzeile.toUpperCase()));
}
/** Soll-Zuführung der ganzen Gemeinschaft in einem Monat, aus dem Plan (mit Fortgeltung). */
function zufuehrungImMonat(doc, weg, y, zeilen = planZeilen$1(doc, weg.name)) {
	return wegEinheiten(doc, weg).reduce((s, e) => s + planSoll(zeilen, weg.name, y, e.objNr).ruecklage, 0);
}
/**
* Stand der Rücklage an einem Tag: der letzte Anfangsbestand davor, dazu die
* Soll-Zuführungen der Monate danach, Zinsen, minus Entnahmen.
*/
function ruecklageStand(doc, weg, bis, buchungen = wegBuchungen(doc, weg.name)) {
	const anfang = buchungen.filter((b) => b.art === "RUECKLAGE_ANFANG" && dateKey(b.datum) <= dateKey(bis)).at(-1);
	const ab = anfang?.datum ?? null;
	let stand = anfang?.betrag ?? 0;
	const zeilen = planZeilen$1(doc, weg.name);
	const ersterPlan = zeilen.reduce((m, p) => Math.min(m, p.jahr), 9999);
	let y = ab ? ab.y : ersterPlan;
	let m = ab ? ab.m + (ab.d > 1 ? 1 : 0) : 1;
	if (m > 12) {
		y++;
		m = 1;
	}
	while (y * 100 + m <= bis.y * 100 + bis.m && y < 9999) {
		stand += zufuehrungImMonat(doc, weg, y, zeilen);
		if (m === 12) {
			y++;
			m = 1;
		} else m++;
	}
	for (const b of buchungen) {
		if (dateKey(b.datum) > dateKey(bis) || ab && dateKey(b.datum) <= dateKey(ab)) continue;
		if (b.art === "RUECKLAGE_ZINSEN") stand += b.betrag;
		if (b.art === "RUECKLAGE_ENTNAHME") stand -= b.betrag;
	}
	return {
		stand: rund$1(stand),
		anfangBekannt: ab
	};
}
function ruecklageImJahr(doc, weg, jahr) {
	const buchungen = wegBuchungen(doc, weg.name);
	const vorher = ruecklageStand(doc, weg, {
		y: jahr - 1,
		m: 12,
		d: 31
	}, buchungen);
	const ende = ruecklageStand(doc, weg, {
		y: jahr,
		m: 12,
		d: 31
	}, buchungen);
	const imJahr = (b) => b.datum.y === jahr;
	const entnahmen = buchungen.filter((b) => b.art === "RUECKLAGE_ENTNAHME" && imJahr(b));
	const zinsen = buchungen.filter((b) => b.art === "RUECKLAGE_ZINSEN" && imJahr(b)).reduce((s, b) => s + b.betrag, 0);
	const summeEntnahmen = entnahmen.reduce((s, b) => s + b.betrag, 0);
	const neuImJahr = buchungen.filter((b) => b.art === "RUECKLAGE_ANFANG" && imJahr(b)).at(-1);
	const anfang = neuImJahr ? neuImJahr.betrag : vorher.stand;
	const zufuehrung = rund$1(ende.stand - anfang - zinsen + summeEntnahmen);
	return {
		anfang: rund$1(anfang),
		zufuehrung,
		zinsen: rund$1(zinsen),
		entnahmen,
		summeEntnahmen: rund$1(summeEntnahmen),
		ende: ende.stand,
		anfangBekannt: ende.anfangBekannt
	};
}
/** Sonstige Einnahmen im Jahr - sie mindern die Kosten, verteilt nach MEA. */
function einnahmenImJahr(doc, weg, jahr) {
	return wegBuchungen(doc, weg.name).filter((b) => b.art === "EINNAHME" && b.datum.y === jahr);
}
/** Vermögensposten zum Jahresende: je Bezeichnung der letzte Stand bis zum 31.12. */
function vermoegenZum(doc, weg, jahr) {
	const bis = jahr * 1e4 + 1231;
	const letzte = /* @__PURE__ */ new Map();
	for (const b of wegBuchungen(doc, weg.name)) {
		if (b.art !== "VERMOEGEN" || dateKey(b.datum) > bis) continue;
		letzte.set((b.notiz || "Posten").toUpperCase(), b);
	}
	return [...letzte.values()];
}

// ../Portal-ki/lib/calc/weg/abrechnung.ts
const rund = (x) => Math.round(x * 100) / 100;
const posNummer = (pos) => {
	const m = /^\d+/.exec(pos.trim());
	return m ? Number(m[0]) : -1;
};
/** Die Wirtschaftseinheiten, deren Wohnungen (ganz oder teilweise) zur Gemeinschaft gehören. */
function einheitenDerGemeinschaft(doc, wegObj) {
	return nebenkostenDaten(doc).einheiten.map((e) => {
		const objekte = objekteDerEinheit(doc, e.name);
		const drin = objekte.filter((o) => wegObj.has(objektSchluessel(o.objNr)));
		const flaeche = objekte.reduce((s, o) => s + o.flaeche, 0);
		const flaecheDrin = drin.reduce((s, o) => s + o.flaeche, 0);
		return {
			name: e.name,
			heizart: e.heizart,
			objekte,
			drin,
			flaechenAnteil: flaeche > 0 ? flaecheDrin / flaeche : 0
		};
	}).filter((e) => e.drin.length > 0);
}
function wegAbrechnung(doc, weg, jahr, stichtag) {
	const von = {
		y: jahr,
		m: 1,
		d: 1
	};
	const bis = {
		y: jahr,
		m: 12,
		d: 31
	};
	const tag = stichtag ?? bis;
	const hinweise = [];
	const einheitenWeg = wegEinheiten(doc, weg);
	const wegObj = new Set(einheitenWeg.map((e) => objektSchluessel(e.objNr)));
	const index = eigentuemerIndex(doc);
	const tageJahr = (Date.UTC(jahr, 11, 31) - Date.UTC(jahr, 0, 1)) / 864e5 + 1;
	const mea = /* @__PURE__ */ new Map();
	for (const e of einheitenWeg) {
		let summe = 0;
		for (const z of eigentumszeiten(index, e.objNr, von, bis)) {
			const tage = (Date.UTC(z.bis.y, z.bis.m - 1, z.bis.d) - Date.UTC(z.von.y, z.von.m - 1, z.von.d)) / 864e5 + 1;
			summe += (z.eigentuemer?.mea ?? 0) * tage;
		}
		mea.set(objektSchluessel(e.objNr), summe / tageJahr);
	}
	const meaSumme = [...mea.values()].reduce((s, x) => s + x, 0);
	const ohneMea = einheitenWeg.filter((e) => !(mea.get(objektSchluessel(e.objNr)) ?? 0)).map((e) => e.objNr);
	if (ohneMea.length > 0) hinweise.push(`WARNUNG: Ohne Eigentümer/MEA im Jahr: ${ohneMea.join(", ")} – sie tragen nichts, ihr Anteil fehlt den anderen.`);
	if (weg.meaGesamt > 0 && Math.abs(meaSumme - weg.meaGesamt) > .01) hinweise.push(`WARNUNG: Die MEA ergeben ${meaSumme.toLocaleString("de-DE", { maximumFractionDigits: 4 })} statt ${weg.meaGesamt.toLocaleString("de-DE")}. Verteilt wird nach der tatsächlichen Summe.`);
	const anteile = /* @__PURE__ */ new Map();
	const extra = /* @__PURE__ */ new Map();
	for (const e of einheitenWeg) {
		anteile.set(objektSchluessel(e.objNr), /* @__PURE__ */ new Map());
		extra.set(objektSchluessel(e.objNr), {
			uml: 0,
			h: 0,
			w: 0
		});
	}
	const ausgaben = /* @__PURE__ */ new Map();
	const dazu = (objK, position, schluessel, gesamt, anteil, erl, u) => {
		const m = anteile.get(objK);
		if (!m || Math.abs(anteil) < 1e-5) return;
		const k = `${position}|${schluessel}`;
		const alt = m.get(k) ?? {
			schluessel,
			gesamt: 0,
			anteil: 0,
			erl
		};
		m.set(k, {
			schluessel,
			gesamt: alt.gesamt + gesamt,
			anteil: alt.anteil + anteil,
			erl
		});
		const x = extra.get(objK);
		if (u.umlagefaehig) x.uml += anteil;
		const lohnQuote = u.art35a && u.betrag ? Math.min(100, Math.max(0, u.lohn35a ?? 0)) / 100 : 0;
		if (u.art35a === "HAUSHALTSNAH") x.h += anteil * lohnQuote;
		if (u.art35a === "HANDWERKER") x.w += anteil * lohnQuote;
	};
	/** MEA-Verteilung eines Betrags auf die Einheiten der Gemeinschaft. */
	const nachMea = (betrag, position, u, gesamtAnzeige) => {
		for (const e of einheitenWeg) {
			const k = objektSchluessel(e.objNr);
			const m = mea.get(k) ?? 0;
			if (meaSumme > 0) dazu(k, position, "MEA", gesamtAnzeige, betrag * m / meaSumme, `nach MEA: ${fmtMea(m)} von ${fmtMea(meaSumme)}`, u);
		}
	};
	/** Kosten, die eine Regel je Einheit oder nach Wohnfläche verteilt, statt nach MEA. */
	const flaecheSumme = einheitenWeg.reduce((s, e) => s + e.flaeche, 0);
	const regeln = schluesselRegeln(doc, weg.name);
	const grund = (r) => r?.grundlage ? ` (${r.grundlage})` : "";
	const verteilen = (art, betrag, position, u, gesamtAnzeige, regel) => {
		if (art === "EINHEIT" && einheitenWeg.length > 0) {
			for (const e of einheitenWeg) dazu(objektSchluessel(e.objNr), position, "EINHEIT", gesamtAnzeige, betrag / einheitenWeg.length, `je Einheit: 1 von ${einheitenWeg.length}${grund(regel)}`, u);
			return "EINHEIT";
		}
		if (art === "FLAECHE" && flaecheSumme > 0) {
			for (const e of einheitenWeg) dazu(objektSchluessel(e.objNr), position, "FLAECHE", gesamtAnzeige, betrag * e.flaeche / flaecheSumme, `nach Wohnfläche: ${fmtMenge(e.flaeche)} von ${fmtMenge(flaecheSumme)} m²${grund(regel)}`, u);
			return "FLAECHE";
		}
		if (art === "FLAECHE") hinweise.push(`HINWEIS: „${position}“ soll nach Wohnfläche verteilt werden, die Einheiten haben aber keine Fläche – verteilt nach MEA.`);
		nachMea(betrag, position, u, gesamtAnzeige);
		return "MEA";
	};
	const we = einheitenDerGemeinschaft(doc, wegObj);
	const extern = nkBlatt(doc, "NK_EXTERN");
	const umlage = nebenkostenDaten(doc).umlage;
	const buchungen = wegBuchungen(doc, weg.name);
	const ausRuecklageK = ausRuecklageBezahlt(buchungen);
	const ausRuecklage = [];
	let heizNachMea = 0;
	for (const e of we) {
		if (e.flaechenAnteil < .999) hinweise.push(`HINWEIS: Die Wirtschaftseinheit „${e.name}“ gehört nur zum Teil zur Gemeinschaft (${Math.round(e.flaechenAnteil * 1e3) / 10} % der Fläche) – übernommen wird nur ihr Anteil.`);
		const heizQuote = e.heizart === "ZAEHLER_70" ? .7 : e.heizart === "ZAEHLER_50" ? .5 : 0;
		const flaecheEinheit = e.objekte.reduce((s, o) => s + o.flaeche, 0);
		for (const u of umlage) {
			if (u.einheit.trim().toUpperCase() !== e.name.toUpperCase()) continue;
			if (!u.tag || u.tag.y !== jahr) continue;
			if (ausRuecklageK.has(u.schluessel.toUpperCase())) {
				ausRuecklage.push({
					position: u.position || "(ohne Position)",
					betrag: rund(u.betrag * e.flaechenAnteil),
					kostenzeile: u.schluessel
				});
				continue;
			}
			const basisJahr = u.jahr ?? u.tag.y;
			const nr = posNummer(u.position);
			const art = u.umlageschluessel;
			const position = u.position || "(ohne Position)";
			let schl = "MEA";
			let wegBetrag = 0;
			if (art === "DIREKT" && u.objekt) {
				schl = "DIREKT";
				const k = objektSchluessel(u.objekt);
				if (einheitenWeg.find((x) => objektSchluessel(x.objNr) === k)) {
					wegBetrag = u.betrag;
					dazu(k, position, "DIREKT", u.betrag, u.betrag, "direkt dieser Einheit zugeordnet", u);
				}
			} else if (art === "EXTERN") {
				schl = "EXTERN";
				const jeObj = /* @__PURE__ */ new Map();
				let summe = 0;
				for (const r of extern?.rows ?? []) {
					if (toText(zelle$1(extern, r, 1)).trim().toUpperCase() !== e.name.toUpperCase() || vbaZahl(zelle$1(extern, r, 2)) !== basisJahr) continue;
					const b = vbaZahl(zelle$1(extern, r, 8)) ?? 0;
					const k = objektSchluessel(zelle$1(extern, r, 4));
					summe += b;
					jeObj.set(k, (jeObj.get(k) ?? 0) + b);
				}
				if (summe > .004) for (const [k, b] of jeObj) {
					if (!wegObj.has(k)) continue;
					const a = u.betrag * b / summe;
					wegBetrag += a;
					dazu(k, position, "EXTERN", u.betrag, a, `lt. Einzelabrechnung des Messdienstes ${basisJahr}`, u);
				}
				else {
					wegBetrag = u.betrag * e.flaechenAnteil;
					nachMea(wegBetrag, position, u, u.betrag);
					hinweise.push(`HINWEIS: Für „${position}“ (${e.name}) fehlt die Einzelabrechnung ${basisJahr} des Messdienstes – verteilt nach MEA.`);
				}
			} else if (art === "VERBRAUCH" || heizQuote > 0 && nr >= 4 && nr <= 6 && u.umlagefaehig) {
				const zArt = artFuerPosition(position);
				const menge = /* @__PURE__ */ new Map();
				let mengeGesamt = 0;
				for (const a of ablesungen(doc, e.name, basisJahr)) {
					if (a.art !== zArt || a.menge === null) continue;
					const k = objektSchluessel(a.objekt);
					menge.set(k, (menge.get(k) ?? 0) + a.menge);
					mengeGesamt += a.menge;
				}
				const heiz = art !== "VERBRAUCH";
				if (!zArt || mengeGesamt <= 0) {
					wegBetrag = u.betrag * e.flaechenAnteil;
					nachMea(wegBetrag, position, u, u.betrag);
					if (heiz) heizNachMea += wegBetrag;
					else hinweise.push(`HINWEIS: Für „${position}“ (${e.name}) fehlen Ablesewerte ${basisJahr} – verteilt nach MEA.`);
					continue;
				}
				const quote = heiz ? heizQuote : 1;
				schl = heiz ? "HEIZKOSTEN" : "VERBRAUCH";
				for (const x of e.drin) {
					const k = objektSchluessel(x.objNr);
					const aV = u.betrag * quote * (menge.get(k) ?? 0) / mengeGesamt;
					const aF = flaecheEinheit > 0 ? u.betrag * (1 - quote) * x.flaeche / flaecheEinheit : 0;
					wegBetrag += aV + aF;
					const erl = heiz ? `${Math.round(quote * 100)} % nach Verbrauch (${fmtMenge(menge.get(k) ?? 0)} von ${fmtMenge(mengeGesamt)}), ${Math.round((1 - quote) * 100)} % nach Fläche` : `nach Verbrauch: ${fmtMenge(menge.get(k) ?? 0)} von ${fmtMenge(mengeGesamt)}`;
					dazu(k, position, schl, u.betrag, aV + aF, erl, u);
				}
			} else {
				wegBetrag = u.betrag * e.flaechenAnteil;
				const regel = regelFuer(regeln, weg.name, jahr, position, `${u.empfaenger} ${u.zweck}`);
				schl = verteilen(regel?.schluessel ?? "MEA", wegBetrag, position, u, u.betrag, regel);
			}
			const ak = `${position}|${schl}|${u.umlagefaehig ? 1 : 0}`;
			const alt = ausgaben.get(ak) ?? {
				position,
				schluessel: schl,
				betrag: 0,
				umlagefaehig: u.umlagefaehig,
				zeilen: 0
			};
			alt.betrag += wegBetrag;
			alt.zeilen++;
			ausgaben.set(ak, alt);
		}
	}
	const einnahmen = einnahmenImJahr(doc, weg, jahr);
	for (const b of einnahmen) {
		const bez = `Einnahme: ${b.notiz || "ohne Bezeichnung"}`;
		const pseudo = {
			umlagefaehig: false,
			art35a: "",
			lohn35a: null,
			betrag: -b.betrag
		};
		nachMea(-b.betrag, bez, pseudo, -b.betrag);
	}
	if (heizNachMea > .005) hinweise.push(`WARNUNG HeizkostenV: ${fmtEuro(heizNachMea)} Heiz- und Warmwasserkosten sind nach MEA verteilt, weil Ablesewerte fehlen. Die HeizkostenV gilt auch in der Gemeinschaft (mindestens 50 % nach Verbrauch).`);
	const planE = planZeilen$1(doc, weg.name);
	const ruecklage = ruecklageImJahr(doc, weg, jahr);
	if (!ruecklage.anfangBekannt && (ruecklage.ende !== 0 || ruecklage.zufuehrung !== 0)) hinweise.push("HINWEIS: Für die Rücklage ist kein Anfangsbestand erfasst – gerechnet wird ab 0 mit den Zuführungen laut Plan (Rücklage & Vermögen → Anfangsbestand).");
	const unverknuepft = ruecklage.entnahmen.filter((b) => !b.kostenzeile);
	if (unverknuepft.length > 0) hinweise.push(`HINWEIS: ${unverknuepft.length} Entnahme(n) aus der Rücklage ohne Kostenzeile – ist die Ausgabe auch in der Umlage, wird sie zusätzlich verteilt.`);
	const einheiten = einheitenWeg.map((e) => {
		const k = objektSchluessel(e.objNr);
		const positionen = [...(anteile.get(k) ?? /* @__PURE__ */ new Map()).entries()].map(([pk, v]) => ({
			position: pk.split("|")[0],
			schluessel: v.schluessel,
			gesamt: rund(v.gesamt),
			anteil: rund(v.anteil),
			erlaeuterung: v.erl
		})).sort((a, b) => a.position.localeCompare(b.position, "de", { numeric: true }));
		const kosten = rund([...(anteile.get(k) ?? /* @__PURE__ */ new Map()).values()].reduce((s, v) => s + v.anteil, 0));
		const plan = planSoll(planE, weg.name, jahr, e.objNr);
		const sollHausgeld = rund(plan.hausgeld * 12);
		const sollRuecklage = rund(plan.ruecklage * 12);
		const sollBewirtschaftung = rund(sollHausgeld - sollRuecklage);
		const x = extra.get(k);
		const m = mea.get(k) ?? 0;
		return {
			objNr: e.objNr,
			lage: [
				e.haus,
				e.wohnung,
				e.lage
			].filter(Boolean).join(" · "),
			flaeche: e.flaeche,
			mea: Math.round((mea.get(k) ?? 0) * 1e4) / 1e4,
			meaGesamt: meaSumme,
			eigentuemer: eigentuemerAm(index, e.objNr, tag) ?? null,
			zeiten: eigentumszeiten(index, e.objNr, von, bis),
			positionen,
			kosten,
			umlagefaehig: rund(x.uml),
			haushaltsnah: rund(x.h),
			handwerker: rund(x.w),
			sollHausgeld,
			sollRuecklage,
			sollBewirtschaftung,
			ruecklageAnteil: meaSumme > 0 ? rund(ruecklage.ende * m / meaSumme) : 0,
			planAusJahr: plan.ausJahr,
			fortgeltung: plan.fortgeltung,
			spitze: rund(kosten - sollBewirtschaftung)
		};
	});
	const ohnePlan = einheiten.filter((e) => e.planAusJahr === null).map((e) => e.objNr);
	if (ohnePlan.length > 0) hinweise.push(`WARNUNG: Kein Wirtschaftsplan für ${ohnePlan.join(", ")} – ohne Soll ist die Abrechnungsspitze der ganze Kostenanteil.`);
	if (einheiten.some((e) => e.fortgeltung)) hinweise.push(`HINWEIS: Für ${jahr} gilt der Wirtschaftsplan eines Vorjahres fort – das setzt einen Fortgeltungsbeschluss voraus.`);
	const wechsel = einheiten.filter((e) => e.zeiten.length > 1);
	if (wechsel.length > 0) hinweise.push(`HINWEIS: Eigentümerwechsel im Jahr bei ${wechsel.map((e) => e.objNr).join(", ")}. Die Abrechnungsspitze schuldet, wer beim Beschluss Eigentümer ist; die Eigentumszeiten stehen zur Information in der Einzelabrechnung.`);
	const summeAusgaben = rund([...ausgaben.values()].reduce((s, a) => s + a.betrag, 0));
	const summeEinnahmen = rund(einnahmen.reduce((s, b) => s + b.betrag, 0));
	const summeKosten = rund(einheiten.reduce((s, e) => s + e.kosten, 0));
	if (summeAusgaben === 0) hinweise.push(`HINWEIS: ${jahr} sind keine Ausgaben bezahlt worden, die zu den Häusern der Gemeinschaft gehören – erst die Kosten unter Nebenkosten → Umlage übernehmen.`);
	return {
		weg: weg.name,
		jahr,
		von,
		bis,
		stichtag: tag,
		wirtschaftseinheiten: we.map((e) => e.name),
		ausgaben: [...ausgaben.values()].map((a) => ({
			...a,
			betrag: rund(a.betrag)
		})).sort((a, b) => a.position.localeCompare(b.position, "de", { numeric: true })),
		summeAusgaben,
		summeUmlagefaehig: rund([...ausgaben.values()].filter((a) => a.umlagefaehig).reduce((s, a) => s + a.betrag, 0)),
		ausRuecklage,
		summeAusRuecklage: rund(ausRuecklage.reduce((s, a) => s + a.betrag, 0)),
		einnahmen: einnahmen.map((b) => ({
			bezeichnung: b.notiz || "ohne Bezeichnung",
			datum: b.datum,
			betrag: b.betrag
		})),
		summeEinnahmen,
		ruecklage,
		vermoegen: [...vermoegenZum(doc, weg, jahr).map((b) => ({
			bezeichnung: b.notiz || "Posten",
			datum: b.datum,
			betrag: b.betrag
		})), ...hausgeldImVermoegen(doc, weg, jahr, bis)],
		einheiten,
		summeKosten,
		summeSpitze: rund(einheiten.reduce((s, e) => s + e.spitze, 0)),
		summeSollRuecklage: rund(einheiten.reduce((s, e) => s + e.sollRuecklage, 0)),
		probeBestanden: Math.abs(summeKosten - (summeAusgaben - summeEinnahmen)) <= .01 * Math.max(1, einheiten.length),
		hinweise
	};
}
/**
* Hausgeld zum 31.12. für den Vermögensbericht: Rückstände der Eigentümer als
* Forderung, Überzahlungen als Verbindlichkeit. Nur, wenn überhaupt Hausgeld
* zugeordnet ist - sonst sähe jedes Soll wie ein Rückstand aus.
*/
function hausgeldImVermoegen(doc, weg, jahr, bis) {
	if (!hausgeldZeilen(doc, weg.name).some((h) => h.jahr === jahr)) return [];
	const stand = hausgeldStand(doc, weg, jahr, bis);
	const forderung = rund(stand.filter((e) => e.rueckstand > 0).reduce((s, e) => s + e.rueckstand, 0));
	const zuViel = rund(stand.filter((e) => e.rueckstand < 0).reduce((s, e) => s - e.rueckstand, 0));
	return [...forderung > 0 ? [{
		bezeichnung: "Hausgeldrückstände der Eigentümer (Forderung)",
		datum: bis,
		betrag: forderung
	}] : [], ...zuViel > 0 ? [{
		bezeichnung: "Überzahltes Hausgeld (Verbindlichkeit)",
		datum: bis,
		betrag: -zuViel
	}] : []];
}
const fmtMea = (x) => x.toLocaleString("de-DE", { maximumFractionDigits: 4 });
const fmtMenge = (x) => x.toLocaleString("de-DE", { maximumFractionDigits: 2 });
const fmtEuro = (x) => `${x.toLocaleString("de-DE", {
	minimumFractionDigits: 2,
	maximumFractionDigits: 2
})} €`;

// ../Portal-ki/lib/calc/weg/lauf.ts
/**
* Jahresstatus der WEG-Abrechnung (W4): Entwurf → beschlossen → verschickt.
*
*   WEG_LAUF: A WEG | B Jahr | C Status | D beschlossen am | E verschickt am | F Stand (JSON) | G erfasst am
*
* Beim Beschluss wird die Abrechnung eingefroren - wie die Nebenkosten-
* abrechnung: der Stand steht als JSON in der Zeile. Ändert sich danach eine
* Kostenzeile, bleibt die beschlossene Abrechnung, wie sie war; die Vorschau
* zeigt nur die Abweichung. Zurücknehmen lässt sich ein Beschluss im Portal
* nur, solange nichts verschickt ist.
*/
const LAUF_BLATT = "WEG_LAUF";
const LAUF_KOEPFE = [
	"WEG",
	"Jahr",
	"Status",
	"beschlossen am",
	"verschickt am",
	"Stand",
	"erfasst am"
];
const L$1 = {
	weg: 1,
	jahr: 2,
	status: 3,
	beschlossen: 4,
	verschickt: 5,
	stand: 6,
	erf: 7
};
function wegLauf(doc, weg, jahr) {
	const tab = portalBlatt(doc, LAUF_BLATT);
	const r = tab?.rows.find((x) => toText(zelle$1(tab, x, L$1.weg)).trim().toUpperCase() === weg.trim().toUpperCase() && vbaZahl(zelle$1(tab, x, L$1.jahr)) === jahr);
	if (!tab || !r) return {
		zeile: null,
		status: "ENTWURF",
		beschlossen: null,
		verschickt: null,
		stand: null
	};
	const status = toText(zelle$1(tab, r, L$1.status)).trim().toUpperCase();
	let stand = null;
	try {
		const roh = toText(zelle$1(tab, r, L$1.stand));
		stand = roh ? JSON.parse(roh) : null;
	} catch {
		stand = null;
	}
	return {
		zeile: r._row,
		status: status === "BESCHLOSSEN" || status === "VERSCHICKT" ? status : "ENTWURF",
		beschlossen: vbaDatum(zelle$1(tab, r, L$1.beschlossen)),
		verschickt: vbaDatum(zelle$1(tab, r, L$1.verschickt)),
		stand
	};
}

// ../Portal-ki/lib/chat/kernWerkzeug.ts
function schreiben(id, titel, beschreibung, schema, vorbereiten) {
	return {
		id,
		titel,
		beschreibung,
		schema,
		art: "immerBestaetigen",
		nurPortalBetrieb: true,
		vorschauErneutPruefen: true,
		vorschau: (doc, args) => {
			const plan = vorbereiten(doc, args);
			if ("fehler" in plan) return plan;
			const probe = structuredClone(doc);
			const r = plan.anwenden(probe, {
				zeitstempel: "2000-01-01T00:00:00",
				benutzer: "Vorschau"
			});
			return "fehler" in r ? r : plan.vorschau(probe);
		},
		lauf: (args) => (doc, umgebung) => {
			const plan = vorbereiten(doc, args);
			return "fehler" in plan ? plan : plan.anwenden(doc, umgebung);
		}
	};
}

// ../Portal-ki/lib/kern/nkStammdaten.ts
/**
* Buchungskern: die Nebenkosten-Stammdaten bearbeiten - Nachbau der
* Bearbeitungswege aus Mod_Nebenkosten (VBA, Stand 19.09.2026):
* NkMenueKlick mit NkAktPosition/NkAktUmlage/NkAktSchluessel/NkAktObjekt/
* NkAktEinheit/NkAktJahr, NkVorausSchreiben und die Blaetter NK_REGELN,
* WIRTSCHAFTSEINHEIT und NK_EXTERN.
*
* Alles hier aendert nur Stammdaten und Zuordnungen - gerechnet wird davon
* nichts. Wirksam werden die Aenderungen in der naechsten Vorschau.
*/
/** Spalten in NEBENKOSTEN (NKK_C_*). */
const K$2 = {
	schl: 1,
	tag: 2,
	empf: 3,
	zweck: 4,
	betrag: 5,
	einheit: 6,
	pos: 7,
	uml: 8,
	schlart: 9,
	obj: 10,
	jahr: 11,
	erf: 12
};
/**
* Spalten in NK_REGELN (NKR_C_*). Spalte 7 „Einheit" fuehrt nur das Portal:
* damit haengt eine Regel eine Abbuchung auf die richtige Wirtschaftseinheit
* um, wenn sie ueber das Konto eines anderen Hauses lief.
*/
const R$1 = {
	such: 1,
	pos: 2,
	uml: 3,
	schl: 4,
	heiz: 5,
	notiz: 6,
	einheit: 7,
	nurEinheit: 8,
	nurBetrag: 9
};
/** Spalten in WIRTSCHAFTSEINHEIT (NKE_C_*). */
const E$1 = {
	name: 1,
	adr: 2,
	iban: 3,
	heiz: 4,
	notiz: 5,
	ab: 6,
	such: 7
};
/**
* Spalte 6 und 7 gibt es in aelteren Mappen und im leeren Bestand vor dem
* 22.09.2026 nicht - sie entstehen beim ersten Schreiben.
*/
const eSpalte = (tab, welche) => spalteSicher(tab, welche, welche === E$1.ab ? "ab" : "Suchbegriffe");
/** Spalten in NK_VORAUS (NKV_C_*). */
const V = {
	obj: 1,
	ab: 2,
	betrag: 3,
	mv: 4,
	erf: 5,
	grund: 6
};
/** Spalten in NK_PERSONEN (Mod_Nebenkosten.NkPersonen*). */
const PE = {
	mv: 1,
	ab: 2,
	anzahl: 3,
	grund: 4,
	erf: 5
};
/** NKX_LEER: die Kennung der Leerstandszeile in NK_EXTERN. */
const NKX_LEER = "LEER";
/** Spalten in NK_EXTERN (NKX_C_*). */
const X = {
	einheit: 1,
	jahr: 2,
	mv: 3,
	obj: 4,
	name: 5,
	von: 6,
	bis: 7,
	betrag: 8,
	quelle: 9,
	erf: 10
};
/** NkBetrKvListe: die Positionen nach § 2 BetrKV. */
const BETRKV_POSITIONEN = [
	"0 - nicht umlagefaehig",
	"1 - Grundsteuer",
	"2 - Wasserversorgung",
	"3 - Entwaesserung",
	"4 - Heizung",
	"5 - Warmwasser",
	"6 - Heizung und Warmwasser verbunden",
	"7 - Aufzug",
	"8 - Strassenreinigung und Muellbeseitigung",
	"9 - Gebaeudereinigung und Ungezieferbekaempfung",
	"10 - Gartenpflege",
	"11 - Beleuchtung",
	"12 - Schornsteinreinigung",
	"13 - Sach- und Haftpflichtversicherung",
	"14 - Hauswart",
	"15 - Gemeinschaftsantenne und Kabel",
	"16 - Waeschepflege",
	"17 - sonstige Betriebskosten"
];
/** NK_SCHLUESSELARTEN */
const SCHLUESSELARTEN = [
	"FLAECHE",
	"PERSONEN",
	"EINHEIT",
	"DIREKT",
	"VERBRAUCH",
	"EXTERN"
];
/** NK_HEIZARTEN */
const HEIZARTEN = [
	"EXTERN",
	"ZAEHLER_50",
	"ZAEHLER_70",
	"FLAECHE",
	"MIETER_SELBST",
	"OFFEN"
];
const nein$7 = (fehler) => ({ fehler });
const text$11 = (v) => toText(v).trim();
const datumText$6 = (d) => `${d.y}-${String(d.m).padStart(2, "0")}-${String(d.d).padStart(2, "0")}`;
/** Excel schreibt "TT.MM.JJJJ HH:MM" in die Spalten "erfasst am". */
function erfasstAm$4(umgebung) {
	const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(umgebung.zeitstempel);
	return m ? `${m[3]}.${m[2]}.${m[1]} ${m[4]}:${m[5]}` : umgebung.zeitstempel;
}
function tabelle$1(doc, name) {
	return nkBlatt(doc, name);
}
const zeileMitNummer$4 = (tab, nr) => tab.rows.find((r) => r._row === nr);
/**
* Die Zuordnung einer Umlagezeile aendern. Objekt und Schluessel haengen
* zusammen: DIREKT ist ohne Objekt sinnlos, und ein gesetztes Objekt heisst
* DIREKT - genau wie NkAktObjekt es in Excel macht.
*/
function nkUmlageSetzen(doc, zeilenNr, felder, umgebung) {
	const tab = tabelle$1(doc, "NEBENKOSTEN");
	if (!tab) return nein$7("Die Datei enthält noch keine Umlage – sie stammt vermutlich aus einer älteren ImmoLedger-Version.");
	const z = zeileMitNummer$4(tab, zeilenNr);
	if (!z) return nein$7("Die Zeile steht nicht mehr in der Umlage.");
	const prot = [];
	if (felder.einheit !== void 0) {
		const e = felder.einheit.trim();
		if (e && !einheitenNamen(doc).some((n) => n.toUpperCase() === e.toUpperCase())) return nein$7(`Die Wirtschaftseinheit "${e}" gibt es nicht.`);
		setze(tab, z, K$2.einheit, e);
		prot.push(`Einheit=${e || "--"}`);
	}
	if (felder.position !== void 0) {
		const p = felder.position.trim();
		if (p && !BETRKV_POSITIONEN.includes(p)) return nein$7(`Unbekannte BetrKV-Position: ${p}`);
		setze(tab, z, K$2.pos, p);
		prot.push(`Position=${p || "--"}`);
	}
	if (felder.umlagefaehig !== void 0) {
		const u = felder.umlagefaehig.trim().toUpperCase();
		if (u !== "JA" && u !== "NEIN") return nein$7("umlagefaehig kennt nur JA oder NEIN.");
		setze(tab, z, K$2.uml, u);
		prot.push(`umlagefaehig=${u}`);
	}
	if (felder.schluessel !== void 0) {
		const s = felder.schluessel.trim().toUpperCase();
		if (s && !SCHLUESSELARTEN.includes(s)) return nein$7(`Unbekannter Umlageschlüssel: ${s}`);
		setze(tab, z, K$2.schlart, s);
		prot.push(`Schluessel=${s || "--"}`);
	}
	if (felder.objekt !== void 0) {
		const o = felder.objekt.trim();
		if (o === "" || o === "-") {
			setze(tab, z, K$2.obj, "");
			if (text$11(zelle(tab, z, K$2.schlart)).toUpperCase() === "DIREKT") setze(tab, z, K$2.schlart, "FLAECHE");
			prot.push("Objekt=(ganze Einheit)");
		} else {
			setze(tab, z, K$2.obj, o);
			setze(tab, z, K$2.schlart, "DIREKT");
			prot.push(`Objekt=${o}`);
		}
	}
	if (felder.jahr !== void 0) {
		const j = Math.trunc(felder.jahr);
		if (!Number.isFinite(j) || j < 2e3 || j > 2100) return nein$7("Bitte ein Jahr zwischen 2000 und 2100 angeben.");
		setze(tab, z, K$2.jahr, j);
		prot.push(`Jahr=${j}`);
	}
	if (felder.art35a !== void 0) {
		const a = felder.art35a.trim().toUpperCase();
		if (a && !art35a(a)) return nein$7(`Unbekannte Art nach § 35a: ${a}`);
		const l = felder.lohn35a;
		if (a && (l === void 0 || !Number.isFinite(l) || l < 0 || l > 100)) return nein$7("Der Lohnanteil nach § 35a muss zwischen 0 und 100 Prozent liegen.");
		setze(tab, z, spalteMitKopf(tab, SPALTE_35A_ART), a);
		setze(tab, z, spalteMitKopf(tab, SPALTE_35A_LOHN), a ? l : "");
		prot.push(a ? `35a=${a} ${l} %` : "35a=--");
	}
	if (felder.ustSatz !== void 0) {
		const s = felder.ustSatz;
		if (s !== null && (!Number.isFinite(s) || s < 0 || s > 30)) return nein$7("Der Steuersatz der Rechnung muss zwischen 0 und 30 Prozent liegen.");
		setze(tab, z, spalteMitKopf(tab, SPALTE_RECHNUNG_UST), s === null ? "" : s);
		prot.push(`USt=${s === null ? "--" : `${s} %`}`);
	}
	if (prot.length === 0) return { bericht: "" };
	const schl = text$11(zelle(tab, z, K$2.schl));
	logAktion(doc, umgebung, "NEBENKOSTEN", "Zuordnung geaendert", "", `${schl} | ${prot.join(" ")}`);
	return { bericht: `Zeile ${schl || zeilenNr}: ${prot.join(", ")}` };
}
/**
* Eine Buchung auf mehrere Objekte aufteilen (NkAufteilen).
*
* Eine Rechnung betrifft oft mehrere Wohnungen oder sogar zwei Haeuser, auch
* wenn sie ueber ein Konto lief. Die Ursprungszeile wird der erste Teil, die
* uebrigen kommen als eigene Zeilen dazu - mit demselben Schluessel, Tag,
* Empfaenger, Zweck und derselben Position. Betrag, Einheit, Objekt und
* Abrechnungsjahr koennen sich unterscheiden - so laesst sich auch eine
* Jahresabrechnung, die zwei Jahre abdeckt, auf beide Jahre verteilen.
*
* Alles wird eingesammelt und geprueft, BEVOR etwas geschrieben wird: eine
* halbe Aufteilung, deren Summe nicht mehr stimmt, waere schlimmer als gar
* keine. Deshalb muessen die Teile zusammen genau den Betrag der Buchung
* ergeben.
*
* Anders als in Excel stehen die neuen Zeilen am Ende des Blattes statt direkt
* unter der Ursprungszeile: im Export traegt jede Zeile ihre Excel-Zeilennummer,
* und ein Einschieben mitten im Blatt wuerde sie doppelt vergeben. Fuer die
* Rechnung spielt die Reihenfolge keine Rolle, und `NkSortieren` in Excel
* raeumt die Zeilen ohnehin wieder zusammen.
*/
function nkUmlageAufteilen(doc, zeilenNr, teile, umgebung) {
	const tab = tabelle$1(doc, "NEBENKOSTEN");
	if (!tab) return nein$7("Die Datei enthält noch keine Umlage – sie stammt vermutlich aus einer älteren ImmoLedger-Version.");
	const z = zeileMitNummer$4(tab, zeilenNr);
	if (!z) return nein$7("Die Zeile steht nicht mehr in der Umlage.");
	const schl = text$11(zelle(tab, z, K$2.schl));
	if (!schl) return nein$7("In dieser Zeile steht keine Buchung.");
	if (teile.length < 2 || teile.length > 20) return nein$7("Bitte 2 bis 20 Teile angeben.");
	const gesamt = vbaZahl(zelle(tab, z, K$2.betrag)) ?? 0;
	const einheitAlt = text$11(zelle(tab, z, K$2.einheit));
	const alt = {
		schlart: text$11(zelle(tab, z, K$2.schlart)).toUpperCase(),
		pos: text$11(zelle(tab, z, K$2.pos)),
		uml: text$11(zelle(tab, z, K$2.uml)).toUpperCase()
	};
	const namen = einheitenNamen(doc);
	const jahrAlt = vbaZahl(zelle(tab, z, K$2.jahr));
	const geprueft = [];
	let summe = 0;
	for (const [i, t] of teile.entries()) {
		const betrag = vbaZahl(t.betrag);
		if (betrag === null) return nein$7(`Teil ${i + 1}: der Betrag ist keine Zahl.`);
		const einheit = (t.einheit ?? "").trim() || einheitAlt;
		if (einheit && !namen.some((n) => n.toUpperCase() === einheit.toUpperCase())) return nein$7(`Teil ${i + 1}: die Wirtschaftseinheit "${einheit}" gibt es nicht.`);
		const jahr = t.jahr === void 0 || !Number.isFinite(t.jahr) ? jahrAlt : Math.trunc(t.jahr);
		if (jahr !== null && (jahr < 2e3 || jahr > 2100)) return nein$7(`Teil ${i + 1}: bitte ein Jahr zwischen 2000 und 2100 angeben.`);
		const position = (t.position ?? "").trim();
		if (position && !BETRKV_POSITIONEN.includes(position)) return nein$7(`Teil ${i + 1}: unbekannte BetrKV-Position: ${position}`);
		const schluessel = (t.schluessel ?? "").trim().toUpperCase();
		if (schluessel && !SCHLUESSELARTEN.includes(schluessel)) return nein$7(`Teil ${i + 1}: unbekannter Umlageschlüssel: ${schluessel}`);
		const umlagefaehig = (t.umlagefaehig ?? "").trim().toUpperCase();
		if (umlagefaehig && umlagefaehig !== "JA" && umlagefaehig !== "NEIN") return nein$7(`Teil ${i + 1}: umlagefähig kennt nur JA oder NEIN.`);
		summe += betrag;
		geprueft.push({
			betrag,
			einheit,
			objekt: (t.objekt ?? "").trim(),
			jahr,
			position,
			schluessel,
			umlagefaehig
		});
	}
	if (Math.abs(rund$4(summe) - rund$4(gesamt)) > .005) return nein$7(`Die Summe der Teile ergibt ${rund$4(summe).toFixed(2)} €, die Buchung lautet aber über ${rund$4(gesamt).toFixed(2)} €. Es wurde nichts geändert.`);
	teilSchreiben(tab, z, geprueft[0], alt);
	const anhang = new Anhaenger(tab);
	for (const t of geprueft.slice(1)) {
		const neueZeile = anhang.neu();
		const portalSpalten = [
			SPALTE_35A_ART,
			SPALTE_35A_LOHN,
			SPALTE_RECHNUNG_UST,
			SPALTE_ZAHLUNGSWEG,
			SPALTE_NACHWEIS
		];
		for (const spalte of [
			K$2.schl,
			K$2.tag,
			K$2.empf,
			K$2.zweck,
			K$2.pos,
			K$2.uml,
			K$2.jahr,
			K$2.erf,
			...portalSpalten.map((k) => kopfSpalte(tab, k) ?? -1).filter((i) => i > 0)
		]) setze(tab, neueZeile, spalte, zelle(tab, z, spalte));
		teilSchreiben(tab, neueZeile, t, alt);
	}
	logAktion(doc, umgebung, "NEBENKOSTEN", "Buchung aufgeteilt", "", `${schl} | ${geprueft.length} Teile | ${rund$4(gesamt).toFixed(2)} €`);
	const mehrereJahre = new Set(geprueft.map((t) => t.jahr)).size > 1;
	return { bericht: `${schl}: in ${geprueft.length} Teile aufgeteilt (${geprueft.map((t) => `${t.betrag.toFixed(2)} €${t.objekt ? ` ${t.objekt}` : ""}${mehrereJahre && t.jahr ? ` für ${t.jahr}` : ""}`).join(", ")})` };
}
/**
* Ein Teil: Betrag, Einheit, Objekt, Jahr und - wo angegeben - Position,
* Schluessel und Umlagefaehigkeit. Ein Objekt heisst DIREKT; ohne Objekt faellt
* DIREKT auf FLAECHE zurueck - DIREKT ohne Objekt wuerde gar nicht gerechnet.
*/
function teilSchreiben(tab, z, t, alt) {
	setze(tab, z, K$2.betrag, t.betrag);
	setze(tab, z, K$2.einheit, t.einheit);
	setze(tab, z, K$2.obj, t.objekt);
	const schl = t.schluessel || alt.schlart;
	setze(tab, z, K$2.schlart, t.objekt ? "DIREKT" : schl === "DIREKT" ? "FLAECHE" : schl);
	if (t.jahr !== null) setze(tab, z, K$2.jahr, t.jahr);
	setze(tab, z, K$2.pos, t.position || alt.pos);
	setze(tab, z, K$2.uml, t.umlagefaehig || alt.uml);
}
/**
* Eine Vorbelegungsregel anlegen oder aendern. Die oberste passende Regel
* gewinnt beim Uebernehmen einer Abbuchung - deshalb zaehlt die Reihenfolge,
* und eine Regel wird an Ort und Stelle geaendert statt neu angehaengt.
*/
function nkRegelSetzen(doc, zeilenNr, felder, umgebung) {
	const tab = tabelle$1(doc, "NK_REGELN");
	if (!tab) return nein$7("Die Datei enthält noch keine Regeln – sie stammt vermutlich aus einer älteren ImmoLedger-Version.");
	const such = felder.such.trim();
	if (!such) return nein$7("Ohne Suchbegriff greift die Regel nie.");
	const pos = (felder.position ?? "").trim();
	if (pos && !BETRKV_POSITIONEN.includes(pos)) return nein$7(`Unbekannte BetrKV-Position: ${pos}`);
	const uml = (felder.umlagefaehig ?? "").trim().toUpperCase();
	if (uml && uml !== "JA" && uml !== "NEIN") return nein$7("umlagefaehig kennt nur JA oder NEIN.");
	const schl = (felder.schluessel ?? "").trim().toUpperCase();
	if (schl && !SCHLUESSELARTEN.includes(schl)) return nein$7(`Unbekannter Umlageschlüssel: ${schl}`);
	const heiz = (felder.nurHeizart ?? "").trim().toUpperCase();
	if (heiz && !HEIZARTEN.includes(heiz)) return nein$7(`Unbekannte Heizkostenart: ${heiz}`);
	const einheit = (felder.einheit ?? "").trim();
	if (einheit && !einheitenNamen(doc).some((n) => n.toUpperCase() === einheit.toUpperCase())) return nein$7(`Die Wirtschaftseinheit "${einheit}" gibt es nicht.`);
	const namen = einheitenNamen(doc);
	const gewuenscht = (felder.nurEinheiten ?? []).map((n) => n.trim()).filter(Boolean);
	const unbekannt = gewuenscht.filter((n) => !namen.some((e) => e.toUpperCase() === n.toUpperCase()));
	if (unbekannt.length > 0) return nein$7(`Diese Wirtschaftseinheit(en) gibt es nicht: ${unbekannt.join(", ")}`);
	const nur = namen.filter((e) => gewuenscht.some((n) => n.toUpperCase() === e.toUpperCase()));
	const betragText = (felder.nurBetraege ?? "").trim();
	const teile = betragText ? betragText.split(/[;|]/).map((t) => t.trim()).filter(Boolean) : [];
	const betraege = teile.map((t) => vbaZahl(t));
	const falsch = teile.filter((_, i) => betraege[i] === null || betraege[i] <= 0);
	if (falsch.length > 0) return nein$7(`Kein gültiger Betrag: ${falsch.join(", ")}. Mehrere Beträge mit Semikolon trennen, z. B. „916,30; 458,15“.`);
	const betragListe = betraege.map((b) => b.toLocaleString("de-DE", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	})).join("; ");
	const z = zeilenNr === null ? new Anhaenger(tab).neu() : zeileMitNummer$4(tab, zeilenNr);
	if (!z) return nein$7("Die Regel gibt es nicht mehr.");
	setze(tab, z, R$1.such, such);
	setze(tab, z, R$1.pos, pos);
	setze(tab, z, R$1.uml, uml);
	setze(tab, z, R$1.schl, schl);
	setze(tab, z, R$1.heiz, heiz);
	setze(tab, z, R$1.notiz, (felder.notiz ?? "").trim());
	setze(tab, z, spalteSicher(tab, R$1.einheit, "Einheit"), einheit);
	setze(tab, z, spalteSicher(tab, R$1.nurEinheit, "nur bei Einheit"), nur.join(", "));
	setze(tab, z, spalteSicher(tab, R$1.nurBetrag, "nur bei Betrag"), betragListe);
	logAktion(doc, umgebung, "NEBENKOSTEN", zeilenNr === null ? "Regel angelegt" : "Regel geaendert", "", `${such} | ${pos} | ${uml} | ${schl}${einheit ? ` | -> ${einheit}` : ""}`);
	return { bericht: `Regel "${such}" ${zeilenNr === null ? "angelegt" : "geändert"}` };
}
const einheitenNamen = (doc) => {
	const tab = tabelle$1(doc, "WIRTSCHAFTSEINHEIT");
	if (!tab) return [];
	const namen = /* @__PURE__ */ new Set();
	for (const r of tab.rows) {
		const n = text$11(zelle(tab, r, E$1.name));
		if (n) namen.add(n);
	}
	return [...namen];
};
/**
* Eine ganze Wirtschaftseinheit speichern: Name, Angaben und die Liste ihrer
* Adressen. Daran haengt, welche Wohnungen zur Einheit gehoeren - die
* Abrechnung findet sie ueber die Adresse (NkEinheitFuerObjekt).
*
* Eine Adresse gehoert immer nur zu einer Einheit: sonst entschiede die
* Zeilenreihenfolge im Blatt darueber, wer die Wohnungen bekommt, und die
* Flaeche fehlte still in der anderen Abrechnung.
*/
function nkEinheitSpeichern(doc, felder, umgebung) {
	const tab = tabelle$1(doc, "WIRTSCHAFTSEINHEIT");
	if (!tab) return nein$7("Die Datei enthält noch keine Wirtschaftseinheiten – sie stammt vermutlich aus einer älteren ImmoLedger-Version.");
	const name = felder.name.trim();
	if (!name) return nein$7("Ohne Namen lässt sich die Einheit nicht zuordnen.");
	const adressen = [...new Map(felder.adressen.map((a) => [nkNorm$1(a), a.trim()])).values()].filter(Boolean);
	if (adressen.length === 0) return nein$7("Ohne Adresse gehört keine Wohnung zur Einheit – bitte mindestens eine auswählen.");
	const heiz = (felder.heizart ?? "").trim().toUpperCase();
	if (heiz && !HEIZARTEN.includes(heiz)) return nein$7(`Unbekannte Heizkostenart: ${heiz}`);
	const ab = (felder.ab ?? "").trim();
	const abDatum = ab ? vbaDatum(ab) : null;
	if (ab && !abDatum) return nein$7("Das Datum für „Abrechnung ab“ ist unlesbar.");
	const alt = (felder.altName ?? "").trim();
	const istNeu = !alt;
	const gehoertMir = (r) => text$11(zelle(tab, r, E$1.name)).toUpperCase() === (alt || name).toUpperCase();
	const eigene = tab.rows.filter(gehoertMir);
	if (istNeu && eigene.length > 0) return nein$7(`Die Wirtschaftseinheit „${name}" gibt es schon – bitte sie dort bearbeiten.`);
	if (!istNeu && eigene.length === 0) return nein$7(`Die Wirtschaftseinheit „${alt}" gibt es nicht mehr.`);
	if (!istNeu && name.toUpperCase() !== alt.toUpperCase()) {
		if (tab.rows.some((r) => !gehoertMir(r) && text$11(zelle(tab, r, E$1.name)).toUpperCase() === name.toUpperCase())) return nein$7(`Die Wirtschaftseinheit „${name}" gibt es schon – zwei Einheiten werden nie zusammengelegt.`);
	}
	const fremd = adressen.map((a) => ({
		a,
		e: fremdeEinheit(tab, a, alt || name)
	})).filter((x) => x.e).map((x) => `${x.a} → ${x.e}`);
	if (fremd.length > 0) return nein$7(`Diese Adresse(n) gehören schon zu einer anderen Wirtschaftseinheit: ${fremd.join(", ")}. Dort zuerst entfernen.`);
	const uebrig = [...eigene];
	const genommen = [];
	for (const adresse of adressen) {
		const treffer = uebrig.findIndex((r) => nkNorm$1(zelle(tab, r, E$1.adr)) === nkNorm$1(adresse));
		const z = treffer >= 0 ? uebrig.splice(treffer, 1)[0] : new Anhaenger(tab).neu();
		setze(tab, z, E$1.name, name);
		setze(tab, z, E$1.adr, adresse);
		genommen.push(z);
	}
	for (const z of uebrig) tab.rows.splice(tab.rows.indexOf(z), 1);
	tab.rowCount = tab.rows.length;
	const erste = genommen[0];
	setze(tab, erste, E$1.iban, (felder.iban ?? "").replace(/\s/g, ""));
	setze(tab, erste, E$1.heiz, heiz);
	setze(tab, erste, E$1.notiz, (felder.notiz ?? "").trim());
	setze(tab, erste, eSpalte(tab, E$1.ab), abDatum ? datumText$6(abDatum) : "");
	setze(tab, erste, eSpalte(tab, E$1.such), (felder.suchbegriffe ?? "").trim());
	for (const z of genommen.slice(1)) for (const spalte of [
		E$1.iban,
		E$1.heiz,
		E$1.notiz,
		E$1.ab,
		E$1.such
	]) setze(tab, z, spalte, "");
	let umgehaengt = 0;
	if (!istNeu && name.toUpperCase() !== alt.toUpperCase()) {
		const nk = tabelle$1(doc, "NEBENKOSTEN");
		for (const r of nk?.rows ?? []) {
			if (text$11(zelle(nk, r, K$2.einheit)).toUpperCase() !== alt.toUpperCase()) continue;
			setze(nk, r, K$2.einheit, name);
			umgehaengt++;
		}
	}
	const was = istNeu ? "angelegt" : "geändert";
	logAktion(doc, umgebung, "NEBENKOSTEN", `Wirtschaftseinheit ${was}`, "", `${alt && alt !== name ? `${alt} -> ` : ""}${name} | ${adressen.join(" | ")} | ${heiz}`);
	const entfernt = uebrig.length;
	return { bericht: `${name} ${was}: ${adressen.length} Adresse(n)` + (entfernt > 0 ? `, ${entfernt} entfernt` : "") + (umgehaengt > 0 ? `, ${umgehaengt} Umlagezeile(n) umgehängt` : "") };
}
/** Gehoert die Adresse schon einer anderen Einheit? Dann deren Name. */
function fremdeEinheit(tab, adresse, eigene) {
	const a = nkNorm$1(adresse);
	for (const r of tab.rows) {
		const n = text$11(zelle(tab, r, E$1.name));
		if (!n || n.toUpperCase() === eigene.toUpperCase()) continue;
		if (nkNorm$1(zelle(tab, r, E$1.adr)) === a) return n;
	}
	return "";
}
/**
* NkVorausSchreiben: eine neue Stufe der Vorauszahlung. Die Historie wird nie
* ueberschrieben - jede Stufe gilt ab ihrem Datum, und die Rechnung nimmt die
* letzte, die am 15. des Monats schon galt.
*/
function nkVorauszahlungSetzen(doc, felder, umgebung) {
	const tab = tabelle$1(doc, "NK_VORAUS");
	if (!tab) return nein$7("Die Datei enthält noch keine Vorauszahlungs-Historie – sie stammt vermutlich aus einer älteren ImmoLedger-Version.");
	const objNr = felder.objNr.trim();
	if (!objNr) return nein$7("Ohne Objekt lässt sich die Vorauszahlung nicht zuordnen.");
	const ab = vbaDatum(felder.ab);
	if (!ab) return nein$7("Das Datum „gültig ab“ ist unlesbar.");
	const betrag = vbaZahl(felder.betrag);
	if (betrag === null || betrag < 0) return nein$7("Der Betrag muss eine Zahl ab 0 sein.");
	const z = tab.rows.find((r) => text$11(zelle(tab, r, V.obj)).toUpperCase() === objNr.toUpperCase() && vbaDatum(zelle(tab, r, V.ab)) !== null && datumsKey(vbaDatum(zelle(tab, r, V.ab))) === datumsKey(ab)) ?? new Anhaenger(tab).neu();
	setze(tab, z, V.obj, objNr);
	setze(tab, z, V.ab, datumText$6(ab));
	setze(tab, z, V.betrag, betrag);
	setze(tab, z, V.mv, (felder.mvId ?? "").trim());
	setze(tab, z, V.erf, erfasstAm$4(umgebung));
	setze(tab, z, V.grund, (felder.grund ?? "").trim() || "Portal");
	logAktion(doc, umgebung, "NEBENKOSTEN", "Vorauszahlung erfasst", (felder.mvId ?? "").trim(), `${objNr} | ab ${datumText$6(ab)} | ${betrag.toFixed(2)} €`);
	return { bericht: `${objNr}: ab ${datumText$6(ab)} ${betrag.toFixed(2)} €` };
}
/**
* NkPersonenSchreiben: eine datierte Stufe der Personenanzahl.
*
* Personen gehoeren zum Mietverhaeltnis, nicht zur Wohnung - die Umlage nach
* Personen rechnet in Personenmonaten (`personenAmStichtag`). Die Historie
* wird nie ueberschrieben: jede Stufe gilt ab ihrem Tag, und dieselbe Stufe
* zweimal waere eine stille Doppelung, deshalb gewinnt die zweite.
*
* Ist es die **erste** Stufe dieses Vertrags, kommt zuerst ein Ausgangsstand
* zum Vertragsbeginn dazu. Ohne ihn liefert `personenFuerTag` fuer alle
* Monate davor null Personen, und die Abrechnung der Vorjahre fiele still auf
* null - genau das macht auch `Mod_Neu.MvWebAendern` beim ersten Mal.
*/
function nkPersonenSetzen(doc, felder, umgebung) {
	const tab = tabelle$1(doc, "NK_PERSONEN");
	if (!tab) return nein$7("Die Datei enthält noch keine Personen-Historie – sie stammt vermutlich aus einer älteren ImmoLedger-Version.");
	const mvId = felder.mvId.trim();
	if (!mvId) return nein$7("Ohne Mietverhältnis lässt sich die Personenanzahl nicht zuordnen.");
	const ab = vbaDatum(felder.ab);
	if (!ab) return nein$7("Das Datum „gültig ab“ ist unlesbar.");
	const anzahl = vbaZahl(felder.anzahl);
	if (anzahl === null || anzahl < 1) return nein$7("Die Personenanzahl muss mindestens 1 sein.");
	if (anzahl !== Math.trunc(anzahl)) return nein$7("Die Personenanzahl ist eine ganze Zahl.");
	const bisher = tab.rows.some((r) => text$11(zelle(tab, r, PE.mv)).toUpperCase() === mvId.toUpperCase());
	let ausgangsstand = "";
	if (!bisher) {
		const mv = mvZeile(doc, mvId);
		const beginn = mv ? vbaDatum(mv.beginn) : null;
		const alt = Math.max(1, Math.trunc(vbaZahl(mv ? mv.pers : 0) ?? 0));
		if (beginn && datumsKey(beginn) < datumsKey(ab)) {
			personenZeileSchreiben(tab, mvId, beginn, alt, "Ausgangsstand bei Vertragsbeginn (Portal)", umgebung);
			ausgangsstand = ` (Ausgangsstand ${alt} ab ${datumText$6(beginn)} ergänzt)`;
		}
	}
	personenZeileSchreiben(tab, mvId, ab, Math.trunc(anzahl), (felder.grund ?? "").trim() || "Portal", umgebung);
	logAktion(doc, umgebung, "NEBENKOSTEN", "Personenanzahl erfasst", mvId, `ab ${datumText$6(ab)} | ${Math.trunc(anzahl)} Personen`);
	return { bericht: `${mvId}: ab ${datumText$6(ab)} ${Math.trunc(anzahl)} Personen${ausgangsstand}` };
}
/** Je Mietverhaeltnis und Stichtag genau eine Zeile. */
function personenZeileSchreiben(tab, mvId, ab, anzahl, grund, umgebung) {
	const z = tab.rows.find((r) => {
		if (text$11(zelle(tab, r, PE.mv)).toUpperCase() !== mvId.toUpperCase()) return false;
		const d = vbaDatum(zelle(tab, r, PE.ab));
		return d !== null && datumsKey(d) === datumsKey(ab);
	}) ?? new Anhaenger(tab).neu();
	setze(tab, z, PE.mv, mvId);
	setze(tab, z, PE.ab, datumText$6(ab));
	setze(tab, z, PE.anzahl, anzahl);
	setze(tab, z, PE.grund, grund);
	setze(tab, z, PE.erf, erfasstAm$4(umgebung));
}
/**
* Der Betrag aus der Einzelabrechnung des Dienstleisters je Nutzer. "LEER" in
* der Spalte Mietverhaeltnis steht fuer den Leerstand.
*/
function nkExternSetzen(doc, felder, umgebung) {
	const tab = tabelle$1(doc, "NK_EXTERN");
	if (!tab) return nein$7("Die Datei enthält noch keine Einzelabrechnung – sie stammt vermutlich aus einer älteren ImmoLedger-Version.");
	const einheit = felder.einheit.trim();
	if (!einheit) return nein$7("Ohne Einheit lässt sich der Betrag nicht zuordnen.");
	const jahr = Math.trunc(felder.jahr);
	if (!Number.isFinite(jahr) || jahr < 2e3 || jahr > 2100) return nein$7("Bitte ein Jahr zwischen 2000 und 2100 angeben.");
	const mvId = felder.mvId.trim();
	if (!mvId) return nein$7("Ohne Mietverhältnis (oder LEER für Leerstand) lässt sich der Betrag nicht zuordnen.");
	const betrag = vbaZahl(felder.betrag);
	if (betrag === null) return nein$7("Der Betrag ist keine Zahl.");
	const von = felder.von ? vbaDatum(felder.von) : null;
	const bis = felder.bis ? vbaDatum(felder.bis) : null;
	const vorhanden = tab.rows.find((r) => text$11(zelle(tab, r, X.einheit)).toUpperCase() === einheit.toUpperCase() && text$11(zelle(tab, r, X.jahr)) === String(jahr) && text$11(zelle(tab, r, X.mv)).toUpperCase() === mvId.toUpperCase());
	const z = vorhanden ?? new Anhaenger(tab).neu();
	setze(tab, z, X.einheit, einheit);
	setze(tab, z, X.jahr, jahr);
	setze(tab, z, X.mv, mvId.toUpperCase() === "LEER" ? "LEER" : mvId);
	setze(tab, z, X.obj, (felder.objekt ?? "").trim());
	setze(tab, z, X.name, (felder.name ?? "").trim());
	setze(tab, z, X.von, von ? datumText$6(von) : "");
	setze(tab, z, X.bis, bis ? datumText$6(bis) : "");
	setze(tab, z, X.betrag, betrag);
	setze(tab, z, X.quelle, (felder.quelle ?? "").trim() || "Portal");
	setze(tab, z, X.erf, erfasstAm$4(umgebung));
	logAktion(doc, umgebung, "NEBENKOSTEN", vorhanden ? "Einzelabrechnung geaendert" : "Einzelabrechnung erfasst", mvId, `${einheit} | ${jahr} | ${betrag.toFixed(2)} €`);
	return { bericht: `${mvId}: ${betrag.toFixed(2)} € für ${jahr}` };
}
/** Die Zeilen der Einzelabrechnung, wahlweise auf Einheit und Jahr begrenzt. */
function externZeilen(doc, einheit, jahr) {
	const tab = tabelle$1(doc, "NK_EXTERN");
	if (!tab) return [];
	return tab.rows.filter((r) => text$11(zelle(tab, r, X.einheit)) !== "").filter((r) => !einheit?.trim() || text$11(zelle(tab, r, X.einheit)).toUpperCase() === einheit.trim().toUpperCase()).filter((r) => jahr === void 0 || text$11(zelle(tab, r, X.jahr)) === String(jahr)).map((r) => ({
		zeile: r._row,
		einheit: text$11(zelle(tab, r, X.einheit)),
		jahr: vbaZahl(zelle(tab, r, X.jahr)) ?? 0,
		mvId: text$11(zelle(tab, r, X.mv)),
		objekt: text$11(zelle(tab, r, X.obj)),
		name: text$11(zelle(tab, r, X.name)),
		von: text$11(zelle(tab, r, X.von)),
		bis: text$11(zelle(tab, r, X.bis)),
		betrag: vbaZahl(zelle(tab, r, X.betrag)),
		quelle: text$11(zelle(tab, r, X.quelle)),
		erfasst: text$11(zelle(tab, r, X.erf))
	}));
}

// ../Portal-ki/lib/kern/weg.ts
/**
* Buchungskern: WEG-Stammdaten (W1) - Gemeinschaften, Eigentümer mit MEA und
* der Wirtschaftsplan. Die Blätter führt nur das Portal (siehe
* lib/calc/weg/stammdaten.ts); fehlen sie, entstehen sie beim ersten Speichern.
*/
const nein$6 = (fehler) => ({ fehler });
const text$10 = (v) => toText(v).trim();
const datumText$5 = (d) => `${d.y}-${String(d.m).padStart(2, "0")}-${String(d.d).padStart(2, "0")}`;
function erfasstAm$3(umgebung) {
	const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(umgebung.zeitstempel);
	return m ? `${m[3]}.${m[2]}.${m[1]} ${m[4]}:${m[5]}` : umgebung.zeitstempel;
}
const zeileMitNummer$3 = (rows, nr) => rows.find((r) => r._row === nr);
/**
* Eine Gemeinschaft anlegen oder ändern. Ein Haus gehört höchstens zu einer
* Gemeinschaft - sonst stünden seine Einheiten in zwei Abrechnungen. Beim
* Umbenennen ziehen die Zeilen des Wirtschaftsplans mit.
*/
function wegSetzen(doc, zeilenNr, felder, umgebung) {
	const name = felder.name.trim();
	if (!name) return nein$6("Die Gemeinschaft braucht einen Namen.");
	const haeuser = [...new Set(felder.haeuser.map((h) => h.trim()).filter(Boolean))];
	if (haeuser.length === 0) return nein$6("Zur Gemeinschaft gehört mindestens ein Haus.");
	const mea = vbaZahl(felder.meaGesamt);
	if (mea === null || mea <= 0) return nein$6("MEA gesamt muss größer als 0 sein – meist 1.000 oder 10.000 laut Teilungserklärung.");
	const flaeche = felder.flaeche === void 0 || toText(felder.flaeche).trim() === "" ? null : vbaZahl(felder.flaeche);
	if (flaeche !== null && flaeche < 0) return nein$6("Die Wohnfläche der Gemeinschaft kann nicht negativ sein.");
	if (felder.flaeche !== void 0 && toText(felder.flaeche).trim() !== "" && flaeche === null) return nein$6("Die Wohnfläche der Gemeinschaft ist keine Zahl.");
	const tab = portalBlattSicher(doc, "WEG", WEG_KOEPFE);
	const z = zeilenNr === null ? void 0 : zeileMitNummer$3(tab.rows, zeilenNr);
	if (zeilenNr !== null && !z) return nein$6("Die Gemeinschaft gibt es nicht mehr.");
	const andere = gemeinschaften(doc).filter((g) => g.zeile !== zeilenNr);
	if (andere.some((g) => g.name.toUpperCase() === name.toUpperCase())) return nein$6(`Eine Gemeinschaft „${name}“ gibt es schon.`);
	for (const h of haeuser) {
		const doppelt = andere.find((g) => g.haeuser.some((x) => objektSchluessel(x) === objektSchluessel(h)));
		if (doppelt) return nein$6(`Das Haus „${h}“ gehört schon zur Gemeinschaft „${doppelt.name}“.`);
	}
	const alterName = z ? text$10(zelle$1(tab, z, W.name)) : "";
	const zeile = z ?? new Anhaenger(tab).neu();
	setze(tab, zeile, W.name, name);
	setze(tab, zeile, W.haeuser, haeuser.join(", "));
	setze(tab, zeile, W.mea, mea);
	setze(tab, zeile, W.iban, (felder.iban ?? "").trim());
	setze(tab, zeile, W.notiz, (felder.notiz ?? "").trim());
	setze(tab, zeile, W.erf, erfasstAm$3(umgebung));
	if (felder.rolle || !z) setze(tab, zeile, spalteMitKopf(tab, "Rolle", W.rolle), felder.rolle ?? "VERWALTUNG");
	if (felder.flaeche !== void 0) setze(tab, zeile, spalteMitKopf(tab, "Wohnflaeche gesamt", W.flaeche), flaeche ?? "");
	if (alterName && alterName !== name) for (const [blatt, spalte] of [
		[PLAN_BLATT, P$2.weg],
		[BUCHUNG_BLATT, B.weg],
		[SCHLUESSEL_BLATT, S.weg]
	]) {
		const t = portalBlatt(doc, blatt);
		for (const r of t?.rows ?? []) if (text$10(zelle$1(t, r, spalte)).toUpperCase() === alterName.toUpperCase()) setze(t, r, spalte, name);
	}
	logAktion(doc, umgebung, "WEG", zeilenNr === null ? "Gemeinschaft angelegt" : "Gemeinschaft geaendert", "", `${name} | ${haeuser.join(", ")} | MEA ${mea}`);
	return { bericht: zeilenNr === null ? `Gemeinschaft „${name}“ angelegt.` : `Gemeinschaft „${name}“ gespeichert.` };
}
/**
* Eine Eigentümer-Stufe: ab diesem Tag gehört die Einheit diesem Eigentümer
* mit diesem MEA. Dieselbe Einheit am selben Tag zweimal wäre eine stille
* Doppelung - die neue Angabe ersetzt die alte.
*/
function eigentuemerSetzen(doc, zeilenNr, felder, umgebung) {
	const objNr = felder.objNr.trim();
	if (!objNr) return nein$6("Ohne Einheit lässt sich der Eigentümer nicht zuordnen.");
	if (!doc.sheets.OBJEKTE.rows.some((o) => objektSchluessel(o.col1) === objektSchluessel(objNr))) return nein$6(`Die Einheit ${objNr} gibt es nicht.`);
	const name = felder.name.trim();
	if (!name) return nein$6("Der Eigentümer braucht einen Namen.");
	const mea = vbaZahl(felder.mea);
	if (mea === null || mea <= 0) return nein$6("Der Miteigentumsanteil muss größer als 0 sein (laut Teilungserklärung, z. B. 38,5 von 1.000).");
	const ab = vbaDatum(felder.ab);
	if (!ab) return nein$6("Das Datum „gültig ab“ ist unlesbar – beim ersten Eigentümer der Tag der Teilung oder des Erwerbs.");
	const tab = portalBlattSicher(doc, EIGENTUEMER_BLATT, EIGENTUEMER_KOEPFE);
	let z = zeilenNr === null ? void 0 : zeileMitNummer$3(tab.rows, zeilenNr);
	if (zeilenNr !== null && !z) return nein$6("Die Eigentümer-Stufe gibt es nicht mehr.");
	if (!z) z = tab.rows.find((r) => {
		const d = vbaDatum(zelle$1(tab, r, E$2.ab));
		return objektSchluessel(zelle$1(tab, r, E$2.obj)) === objektSchluessel(objNr) && d !== null && datumsKey(d) === datumsKey(ab);
	});
	const zeile = z ?? new Anhaenger(tab).neu();
	setze(tab, zeile, E$2.obj, objNr);
	setze(tab, zeile, E$2.name, name);
	setze(tab, zeile, E$2.anschrift, (felder.anschrift ?? "").trim());
	setze(tab, zeile, E$2.mail, (felder.mail ?? "").trim());
	setze(tab, zeile, E$2.iban, (felder.iban ?? "").trim());
	setze(tab, zeile, E$2.mea, mea);
	setze(tab, zeile, E$2.ab, datumText$5(ab));
	setze(tab, zeile, E$2.notiz, (felder.notiz ?? "").trim());
	setze(tab, zeile, E$2.erf, erfasstAm$3(umgebung));
	logAktion(doc, umgebung, "WEG", "Eigentuemer erfasst", "", `${objNr} | ${name} | MEA ${mea} | ab ${datumText$5(ab)}`);
	return { bericht: `${objNr}: ${name} ab ${datumText$5(ab)}, MEA ${mea.toLocaleString("de-DE")}` };
}
/**
* Die Abrechnung beschließen: einfrieren mit dem Beschlussdatum als Stichtag
* (wer dann Eigentümer ist, schuldet die Spitze). Nicht, wenn die Probe nicht
* aufgeht oder schon verschickt ist.
*/
function wegAbrechnungBeschliessen(doc, weg, jahr, beschlossenAm, umgebung) {
	const g = gemeinschaften(doc).find((x) => x.name.toUpperCase() === weg.trim().toUpperCase());
	if (!g) return nein$6(`Die Gemeinschaft „${weg}“ gibt es nicht.`);
	const tag = vbaDatum(beschlossenAm);
	if (!tag) return nein$6("Das Beschlussdatum ist unlesbar.");
	const lauf = wegLauf(doc, g.name, jahr);
	if (lauf.status === "VERSCHICKT") return nein$6(`Die Abrechnung ${jahr} ist schon verschickt – sie bleibt, wie sie beschlossen wurde.`);
	const a = wegAbrechnung(doc, g, jahr, tag);
	if (!a.probeBestanden) return nein$6("Die Kostenanteile ergeben nicht die Ausgaben – erst MEA und Zuordnung prüfen.");
	if (a.einheiten.length === 0) return nein$6("Die Gemeinschaft hat keine Einheiten.");
	const tab = portalBlattSicher(doc, LAUF_BLATT, LAUF_KOEPFE);
	const z = (lauf.zeile !== null ? zeileMitNummer$3(tab.rows, lauf.zeile) : void 0) ?? new Anhaenger(tab).neu();
	setze(tab, z, L$1.weg, g.name);
	setze(tab, z, L$1.jahr, jahr);
	setze(tab, z, L$1.status, "BESCHLOSSEN");
	setze(tab, z, L$1.beschlossen, datumText$5(tag));
	setze(tab, z, L$1.verschickt, "");
	setze(tab, z, L$1.stand, JSON.stringify(a));
	setze(tab, z, L$1.erf, erfasstAm$3(umgebung));
	logAktion(doc, umgebung, "WEG", "Jahresabrechnung beschlossen", "", `${g.name} | ${jahr} | ${datumText$5(tag)} | Spitze gesamt ${a.summeSpitze.toFixed(2)}`);
	return { bericht: `Jahresabrechnung ${jahr} beschlossen am ${datumText$5(tag)} und eingefroren.` };
}

// ../Portal-ki/lib/chat/weg.ts
const text$9 = string().trim().min(1);
const auswahl$1 = object({
	weg: text$9,
	jahr: number().int().min(2e3).max(2100)
});
const fehlt = { fehler: "Die verwaltete WEG wurde nicht gefunden. Verwende den Namen aus weg_liste." };
const absprung = {
	art: "adresse",
	id: "/nebenkosten?bereich=weg"
};
const finden = (doc, name) => verwalteteGemeinschaften(doc).find((g) => g.name.toUpperCase() === name.toUpperCase());
function anteile(a) {
	return a.einheiten.map((e) => ({
		feld: [
			e.objNr,
			e.eigentuemer?.name,
			`${e.mea} MEA`
		].filter(Boolean).join(" · "),
		alt: "",
		neu: formatCurrency(e.kosten)
	}));
}
const WEG_WERKZEUGE = [
	schreiben("weg_anlegen", "Wohnungseigentümergemeinschaft anlegen", "Legt eine verwaltete WEG mit den exakten Hausbezeichnungen aus haeuser und MEA gesamt an. Lege danach Eigentümer mit weg_eigentuemer_setzen an.", object({
		name: text$9,
		haeuser: array(text$9).min(1).max(50),
		meaGesamt: number().finite().positive()
	}), (doc, a) => {
		const haeuser = a.haeuser.map((name) => {
			const treffer = new Set(doc.sheets.OBJEKTE.rows.map((o) => String(o.Haus ?? "").trim()).filter((h) => objektSchluessel(h) === objektSchluessel(name)));
			return treffer.size === 1 ? [...treffer][0] : null;
		});
		if (haeuser.some((h) => h === null)) return { fehler: "Mindestens ein Haus fehlt oder ist nicht eindeutig. Verwende die Namen aus haeuser." };
		return {
			anwenden: (d, u) => wegSetzen(d, null, {
				...a,
				haeuser: haeuser.filter((h) => h !== null)
			}, u),
			vorschau: () => ({
				titel: `WEG ${a.name} anlegen`,
				zeilen: [{
					feld: "Häuser",
					alt: "",
					neu: haeuser.join(", ")
				}, {
					feld: "MEA gesamt",
					alt: "",
					neu: String(a.meaGesamt)
				}]
			})
		};
	}),
	schreiben("weg_eigentuemer_setzen", "Eigentümer und MEA erfassen", "Erfasst für eine WEG-Wohnung den Namen des Eigentümers, seinen MEA und das Gültigkeitsdatum. Eine Stufe zum selben Datum wird ersetzt.", object({
		objNr: text$9,
		name: text$9,
		mea: number().finite().positive(),
		ab: text$9
	}), (_doc, a) => ({
		anwenden: (d, u) => eigentuemerSetzen(d, null, a, u),
		vorschau: () => ({
			titel: `Eigentümer · ${a.objNr}`,
			zeilen: [
				{
					feld: "Name",
					alt: "",
					neu: a.name
				},
				{
					feld: "MEA",
					alt: "",
					neu: String(a.mea)
				},
				{
					feld: "Gültig ab",
					alt: "",
					neu: a.ab
				}
			]
		})
	})),
	{
		id: "weg_liste",
		titel: "Wohnungseigentümergemeinschaften",
		art: "lesen",
		beschreibung: "Listet die vorhandenen WEG mit Häusern und MEA gesamt.",
		schema: object({}),
		lesen: (doc) => {
			const liste = gemeinschaften(doc).map((g) => ({
				titel: g.name,
				untertitel: g.haeuser.join(", "),
				wert: `${g.meaGesamt} MEA`,
				sprung: absprung
			}));
			const kurz = `${liste.length} Wohnungseigentümergemeinschaften.`;
			return {
				kurz,
				text: [kurz, ...liste.map((e) => `${e.titel}: ${e.untertitel} · ${e.wert}`)].join("\n"),
				liste
			};
		}
	},
	{
		id: "weg_abrechnung",
		titel: "WEG-Jahresabrechnung anzeigen",
		art: "lesen",
		beschreibung: "Zeigt die gespeicherte WEG-Abrechnung oder berechnet die Vorschau aus den über die NK-Wirtschaftseinheit erfassten Kosten. Enthält Kostenanteile der Eigentümer.",
		schema: auswahl$1,
		lesen: (doc, a) => {
			const g = finden(doc, a.weg);
			if (!g) return fehlt;
			const lauf = wegLauf(doc, g.name, a.jahr);
			const ergebnis = lauf.stand ?? wegAbrechnung(doc, g, a.jahr);
			const kurz = `${g.name} · ${a.jahr} · ${lauf.status} · ${formatCurrency(ergebnis.summeKosten)} verteilt.`;
			const liste = [...anteile(ergebnis).map((e) => ({
				titel: e.feld,
				wert: e.neu,
				sprung: absprung
			})), ...ergebnis.hinweise.map((titel) => ({
				titel,
				sprung: absprung
			}))];
			return {
				kurz,
				text: [kurz, ...liste.map((e) => "wert" in e ? `${e.titel}: ${e.wert}` : e.titel)].join("\n"),
				liste
			};
		}
	},
	schreiben("weg_abrechnung_beschliessen", "WEG-Jahresabrechnung einfrieren", "Erfasst einen bereits gefassten WEG-Beschluss zum angegebenen Datum und friert die Jahresabrechnung nach Kontrollrechnung ein. Kein Versand.", auswahl$1.extend({ datum: text$9 }), (doc, a) => {
		const g = finden(doc, a.weg);
		if (!g) return fehlt;
		const tag = vbaDatum(a.datum);
		if (!tag) return { fehler: "Bitte ein gültiges Beschlussdatum angeben." };
		const abrechnung = wegAbrechnung(doc, g, a.jahr, tag);
		return {
			anwenden: (d, u) => wegAbrechnungBeschliessen(d, g.name, a.jahr, a.datum, u),
			vorschau: () => ({
				titel: `WEG-Abrechnung · ${g.name} · ${a.jahr}`,
				zeilen: [{
					feld: "Beschlussdatum",
					alt: "",
					neu: a.datum
				}, ...anteile(abrechnung)],
				hinweis: [...abrechnung.hinweise, "Die Abrechnung wird gespeichert."].join(" ")
			})
		};
	})
];

// ../Portal-ki/lib/kern/nkZaehler.ts
/**
* Buchungskern: Zaehlerstaende erfassen (Blatt NK_ZAEHLER).
*
* Kein Nachbau - in der Mappe gibt es dafuer nichts. Ohne diese Werte bleibt
* jeder Betrag mit dem Umlageschluessel VERBRAUCH ungerechnet, und die
* verbrauchsabhaengigen Heizkosten der HeizkostenV sind gar nicht darstellbar.
*
* Eine Zeile ist eine Ablesung fuer einen Zeitraum. Sie traegt Stand alt und
* Stand neu; der Verbrauch ergibt sich daraus, laesst sich aber auch direkt
* eintragen - nach einem Zaehlerwechsel passen die Staende nicht aufeinander.
*/
const nein$5 = (fehler) => ({ fehler });
const datumText$4 = (d) => `${d.y}-${String(d.m).padStart(2, "0")}-${String(d.d).padStart(2, "0")}`;
function erfasstAm$2(umgebung) {
	const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(umgebung.zeitstempel);
	return m ? `${m[3]}.${m[2]}.${m[1]} ${m[4]}:${m[5]}` : umgebung.zeitstempel;
}
const zeileMitNummer$2 = (tab, nr) => tab.rows.find((r) => r._row === nr);
/**
* Eine Ablesung anlegen oder aendern.
*
* Ohne Objekt geht es nicht: der Verbrauch wird den Mietverhaeltnissen dieser
* Wohnung zugeteilt, ein Wert ohne Wohnung waere nicht verteilbar. Und eine
* Zeile ohne Menge nuetzt nichts - entweder beide Staende oder der Verbrauch.
*/
function nkZaehlerSetzen(doc, zeilenNr, felder, umgebung) {
	const tab = nkBlatt(doc, "NK_ZAEHLER");
	if (!tab) return nein$5("Die Datei enthält noch keine Zählerstände – sie stammt vermutlich aus einer älteren ImmoLedger-Version.");
	const einheit = felder.einheit.trim();
	if (!einheit) return nein$5("Ohne Einheit lässt sich die Ablesung nicht zuordnen.");
	if (!einheitenNamen(doc).some((n) => n.toUpperCase() === einheit.toUpperCase())) return nein$5(`Die Wirtschaftseinheit "${einheit}" gibt es nicht.`);
	const jahr = Math.trunc(felder.jahr);
	if (!Number.isFinite(jahr) || jahr < 2e3 || jahr > 2100) return nein$5("Bitte ein Jahr zwischen 2000 und 2100 angeben.");
	const objNr = felder.objNr.trim();
	if (!objNr) return nein$5("Ohne Wohnung lässt sich der Verbrauch keinem Mietverhältnis zuordnen.");
	const art = felder.art.trim().toUpperCase();
	if (!VERBRAUCH_ARTEN.includes(art)) return nein$5(`Unbekannte Zählerart: ${felder.art}. Möglich sind ${VERBRAUCH_ARTEN.join(", ")}.`);
	const alt = felder.standAlt === void 0 || felder.standAlt === "" ? null : vbaZahl(felder.standAlt);
	const neu = felder.standNeu === void 0 || felder.standNeu === "" ? null : vbaZahl(felder.standNeu);
	const roh = felder.verbrauch === void 0 || felder.verbrauch === "" ? null : vbaZahl(felder.verbrauch);
	if (felder.standAlt !== void 0 && felder.standAlt !== "" && alt === null) return nein$5("Der alte Zählerstand ist keine Zahl.");
	if (felder.standNeu !== void 0 && felder.standNeu !== "" && neu === null) return nein$5("Der neue Zählerstand ist keine Zahl.");
	if (felder.verbrauch !== void 0 && felder.verbrauch !== "" && roh === null) return nein$5("Der Verbrauch ist keine Zahl.");
	const menge = mengeDerZeile(roh, alt, neu);
	if (menge === null) return nein$5("Ohne Menge zählt die Ablesung nicht: entweder beide Zählerstände oder den Verbrauch eintragen.");
	if (menge < 0) return nein$5("Der Verbrauch ist negativ. Nach einem Zählerwechsel den Verbrauch direkt eintragen.");
	const von = felder.von?.trim() ? vbaDatum(felder.von) : null;
	const bis = felder.bis?.trim() ? vbaDatum(felder.bis) : null;
	if (felder.von?.trim() && !von) return nein$5("Das Datum „abgelesen von“ ist unlesbar.");
	if (felder.bis?.trim() && !bis) return nein$5("Das Datum „abgelesen bis“ ist unlesbar.");
	const z = zeilenNr === null ? new Anhaenger(tab).neu() : zeileMitNummer$2(tab, zeilenNr);
	if (!z) return nein$5("Die Ablesung gibt es nicht mehr.");
	setze(tab, z, Z$1.einheit, einheit);
	setze(tab, z, Z$1.jahr, jahr);
	setze(tab, z, Z$1.obj, objNr);
	setze(tab, z, Z$1.art, art);
	setze(tab, z, Z$1.nummer, (felder.nummer ?? "").trim());
	setze(tab, z, Z$1.von, von ? datumText$4(von) : "");
	setze(tab, z, Z$1.bis, bis ? datumText$4(bis) : "");
	setze(tab, z, Z$1.alt, alt);
	setze(tab, z, Z$1.neu, neu);
	setze(tab, z, Z$1.verbrauch, roh !== null ? roh : "");
	setze(tab, z, Z$1.masseinheit, (felder.masseinheit ?? "").trim() || MASSEINHEIT[art]);
	setze(tab, z, Z$1.notiz, (felder.notiz ?? "").trim());
	setze(tab, z, Z$1.erf, erfasstAm$2(umgebung));
	logAktion(doc, umgebung, "NEBENKOSTEN", zeilenNr === null ? "Ablesung erfasst" : "Ablesung geaendert", "", `${einheit} | ${jahr} | ${objNr} | ${art} | ${menge}`);
	return { bericht: `${objNr}: ${menge.toLocaleString("de-DE")} ${MASSEINHEIT[art]} ${art.toLowerCase()} für ${jahr}` };
}

// ../Portal-ki/lib/kern/nkBelege.ts
/**
* Buchungskern: Kosten ohne Kontobuchung in der Umlage erfassen (nur Portal).
*
* Warum es die Zeilen gibt und was nicht hineingehoert, steht in
* `lib/calc/nebenkosten/belege.ts`. Hier wird nur geschrieben: eine Zeile in
* NEBENKOSTEN wie aus einer Kontobuchung, mit Schluessel "BELEG|0001" und den
* Portal-Spalten Zahlungsweg und Nachweis.
*
* Danach ist sie eine gewoehnliche Umlagezeile - Zuordnung, § 35a, Steuersatz,
* Aufteilen und Entfernen laufen ueber dieselben Wege wie fuer jede andere.
* Nur Tag, Empfaenger, Zweck, Betrag, Zahlungsweg und Nachweis, die bei einer
* Kontobuchung aus dem Konto kommen, aendert `nkBelegAendern`.
*/
/** Spalten in NEBENKOSTEN (NKK_C_*). */
const K$1 = {
	schl: 1,
	tag: 2,
	empf: 3,
	zweck: 4,
	betrag: 5,
	einheit: 6,
	pos: 7,
	uml: 8,
	schlart: 9,
	obj: 10,
	jahr: 11,
	erf: 12
};
const nein$4 = (fehler) => ({ fehler });
const text$8 = (v) => toText(v).trim();
const datumText$3 = (d) => `${d.y}-${String(d.m).padStart(2, "0")}-${String(d.d).padStart(2, "0")}`;
/** Excel schreibt "TT.MM.JJJJ HH:MM" in die Spalte "erfasst am". */
function erfasstAm$1(umgebung) {
	const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(umgebung.zeitstempel);
	return m ? `${m[3]}.${m[2]}.${m[1]} ${m[4]}:${m[5]}` : umgebung.zeitstempel;
}
/** Prueft die angegebenen Kopffelder; fehlende bleiben unangetastet. */
function kopfPruefen(f) {
	const g = {};
	if (f.datum !== void 0) {
		const d = vbaDatum(f.datum.trim());
		if (!d) return nein$4("Bitte das Datum der Rechnung oder Abrechnung angeben.");
		g.datum = d;
	}
	if (f.empfaenger !== void 0) {
		g.empfaenger = f.empfaenger.trim();
		if (!g.empfaenger) return nein$4("Bitte angeben, wem die Kosten geschuldet waren – etwa den Versicherer.");
	}
	if (f.zweck !== void 0) {
		g.zweck = f.zweck.trim().slice(0, 200);
		if (!g.zweck) return nein$4("Bitte beschreiben, wofür die Kosten sind.");
	}
	if (f.betrag !== void 0) {
		const b = vbaZahl(f.betrag);
		if (b === null || Math.abs(b) <= .005) return nein$4("Der Betrag ist keine Zahl oder null.");
		g.betrag = rund$4(b);
	}
	if (f.zahlungsweg !== void 0) {
		const w = f.zahlungsweg.trim().toUpperCase();
		if (!istZahlungsweg(w)) return nein$4("Bitte angeben, wie die Kosten bezahlt wurden.");
		g.zahlungsweg = w;
	}
	if (f.nachweis !== void 0) {
		g.nachweis = f.nachweis.trim().slice(0, 200);
		if (g.nachweis.length < 3) return nein$4("Ohne Nachweis geht es nicht – der Mieter darf die Belege einsehen. Etwa: „Kaufpreisabrechnung vom 09.02.2024, Pos. 4“.");
	}
	return g;
}
/** Der naechste freie Schluessel "BELEG|0001", "BELEG|0002" … */
function naechsterSchluessel(tab) {
	let max = 0;
	for (const r of tab.rows) {
		const m = /^BELEG\|(\d+)$/i.exec(text$8(zelle(tab, r, K$1.schl)));
		if (m) max = Math.max(max, Number(m[1]));
	}
	return `${BELEG_PRAEFIX}${String(max + 1).padStart(4, "0")}`;
}
/**
* Kosten ohne Kontobuchung in die Umlage aufnehmen. Alles wird geprueft,
* bevor etwas geschrieben wird.
*/
function nkBelegAnlegen(doc, felder, umgebung) {
	const tab = nkBlatt(doc, "NEBENKOSTEN");
	if (!tab) return nein$4("Die Datei enthält noch keine Umlage – sie stammt vermutlich aus einer älteren ImmoLedger-Version.");
	const kopf = kopfPruefen(felder);
	if ("fehler" in kopf) return kopf;
	const einheit = felder.einheit.trim();
	const einheitRichtig = einheitenNamen(doc).find((n) => n.toUpperCase() === einheit.toUpperCase());
	if (!einheitRichtig) return nein$4(einheit ? `Die Wirtschaftseinheit "${einheit}" gibt es nicht.` : "Bitte die Wirtschaftseinheit wählen.");
	const position = felder.position.trim();
	if (!BETRKV_POSITIONEN.includes(position)) return nein$4(position ? `Unbekannte BetrKV-Position: ${position}` : "Bitte die Kostenart (BetrKV-Position) wählen.");
	const uml = (felder.umlagefaehig ?? "").trim().toUpperCase() || (position.startsWith("0 ") ? "NEIN" : "JA");
	if (uml !== "JA" && uml !== "NEIN") return nein$4("umlagefähig kennt nur JA oder NEIN.");
	const objekt = (felder.objekt ?? "").trim();
	let schlart = (felder.schluessel ?? "").trim().toUpperCase() || "FLAECHE";
	if (!SCHLUESSELARTEN.includes(schlart)) return nein$4(`Unbekannter Umlageschlüssel: ${schlart}`);
	if (objekt) schlart = "DIREKT";
	else if (schlart === "DIREKT") return nein$4("Der Schlüssel DIREKT braucht ein Objekt.");
	const jahr = felder.jahr === void 0 || !Number.isFinite(felder.jahr) ? kopf.datum.y : Math.trunc(felder.jahr);
	if (jahr < 2e3 || jahr > 2100) return nein$4("Bitte ein Jahr zwischen 2000 und 2100 angeben.");
	const schl = naechsterSchluessel(tab);
	const z = new Anhaenger(tab).neu();
	setze(tab, z, K$1.schl, schl);
	setze(tab, z, K$1.tag, datumText$3(kopf.datum));
	setze(tab, z, K$1.empf, kopf.empfaenger);
	setze(tab, z, K$1.zweck, kopf.zweck);
	setze(tab, z, K$1.betrag, kopf.betrag);
	setze(tab, z, K$1.einheit, einheitRichtig);
	setze(tab, z, K$1.pos, position);
	setze(tab, z, K$1.uml, uml);
	setze(tab, z, K$1.schlart, schlart);
	setze(tab, z, K$1.obj, objekt);
	setze(tab, z, K$1.jahr, jahr);
	setze(tab, z, K$1.erf, erfasstAm$1(umgebung));
	setze(tab, z, spalteMitKopf(tab, SPALTE_ZAHLUNGSWEG), kopf.zahlungsweg);
	setze(tab, z, spalteMitKopf(tab, SPALTE_NACHWEIS), kopf.nachweis);
	logAktion(doc, umgebung, "NEBENKOSTEN", "Kosten ohne Kontobuchung erfasst", "", `${schl} | ${einheitRichtig} | ${jahr} | ${kopf.betrag.toFixed(2)} € | ${kopf.zahlungsweg} | ${kopf.nachweis}`);
	return {
		bericht: `${kopf.betrag.toFixed(2)} € für ${einheitRichtig} ${jahr} erfasst (${zahlungswegText(kopf.zahlungsweg)}).`,
		zeile: z._row,
		schluessel: schl
	};
}

// ../Portal-ki/lib/kern/nebenkosten.ts
/**
* Buchungskern: eine Zahlung auf eine Nebenkostenabrechnung buchen und wieder
* loesen - Nachbau von Mod_Import.ImpWebNkAusgleich / ImpWebNkLoesen samt der
* Helfer aus Mod_Nebenkosten (VBA, Stand 19.09.2026).
*
* Gebucht wird nicht in der Abrechnung selbst, sondern als Bewegung in
* NK_META. Der Stand einer Abrechnung ist damit immer Ergebnis minus Summe
* ihrer Bewegungen (NkAbrOffen) - eine zurueckgenommene Zahlung macht den
* Status von allein wieder auf.
*/
/** Spalten in NK_ABRECHNUNG (NKA_C_*). */
const A$2 = {
	id: 1,
	mv: 2,
	jahr: 3,
	erg: 14,
	status: 15,
	ausgl: 18,
	notiz: 19
};
/** Spalten in NK_META (NKM_C_*). */
const M$1 = {
	mv: 1,
	dat: 2,
	betrag: 3,
	jahr: 4,
	richt: 5,
	abr: 6,
	schl: 7,
	erf: 8,
	notiz: 9
};
const text$7 = (v) => toText(v).trim();
const gleich$4 = (a, b) => text$7(a).toUpperCase() === b.trim().toUpperCase();
const datumText$2 = (d) => `${d.y}-${String(d.m).padStart(2, "0")}-${String(d.d).padStart(2, "0")}`;
const deutsch$2 = (d) => `${String(d.d).padStart(2, "0")}.${String(d.m).padStart(2, "0")}.${d.y}`;
const betragText$1 = (x) => x.toLocaleString("de-DE", {
	minimumFractionDigits: 2,
	maximumFractionDigits: 2
});
const abrZeilen$1 = (doc) => {
	const tab = nkBlatt(doc, "NK_ABRECHNUNG");
	return [tab, (tab?.rows ?? []).filter((r) => text$7(zelle(tab, r, A$2.id)) !== "")];
};
const metaZeilen = (doc) => {
	const tab = nkBlatt(doc, "NK_META");
	return [tab, (tab?.rows ?? []).filter((r) => text$7(zelle(tab, r, M$1.mv)) !== "")];
};
/** NkMetaSumme: Nachzahlungen positiv, Guthaben negativ. */
function nkMetaSumme(doc, abrId) {
	const [tab, zeilen] = metaZeilen(doc);
	if (!tab) return 0;
	let s = 0;
	for (const r of zeilen) {
		if (!gleich$4(zelle(tab, r, M$1.abr), abrId)) continue;
		const b = Math.abs(vbaZahl(zelle(tab, r, M$1.betrag)) ?? 0);
		s += gleich$4(zelle(tab, r, M$1.richt), "GUTHABEN") ? -b : b;
	}
	return rund$4(s);
}
/**
* NkAbrOffen: Ergebnis der Abrechnung minus das, was schon gebucht ist.
*
* Nur Portal: dazu, was von den offenen Vorauszahlungen der Abrechnung spaeter
* mit der Miete nachgezahlt wurde (`nkNachgezahlt`). Bei Abrechnungen aus der
* Mappe ist das immer 0.
*/
function nkAbrOffen(doc, abrId) {
	const [tab, zeilen] = abrZeilen$1(doc);
	if (!tab) return 0;
	const r = zeilen.find((x) => gleich$4(zelle(tab, x, A$2.id), abrId));
	if (!r) return 0;
	const nachgezahlt = nkNachgezahlt(doc).get(abrId.trim().toUpperCase()) ?? 0;
	return rund$4((vbaZahl(zelle(tab, r, A$2.erg)) ?? 0) - nkMetaSumme(doc, abrId) - nachgezahlt);
}
/**
* NkAbrNotiz: Frist nach 556 III BGB und der Stand der Zahlungen. Die Notiz
* wird immer neu gebildet, auch leer - sonst bliebe ein "noch offen" stehen,
* das nicht mehr stimmt.
*/
function nkAbrNotiz(doc, abrId, umgebung) {
	const [tab, zeilen] = abrZeilen$1(doc);
	if (!tab) return;
	const r = zeilen.find((x) => gleich$4(zelle(tab, x, A$2.id), abrId));
	if (!r) return;
	const erg = vbaZahl(zelle(tab, r, A$2.erg)) ?? 0;
	const jahr = vbaZahl(zelle(tab, r, A$2.jahr)) ?? 0;
	const status = text$7(zelle(tab, r, A$2.status)).toUpperCase();
	const gebucht = nkMetaSumme(doc, abrId);
	const nachgezahlt = nkNachgezahlt(doc).get(abrId.trim().toUpperCase()) ?? 0;
	const offen = rund$4(erg - gebucht - nachgezahlt);
	const heute = vbaDatum(umgebung.zeitstempel.slice(0, 10));
	let txt = "";
	if (jahr > 0 && erg > .005 && heute) {
		const frist = {
			y: jahr + 1,
			m: 12,
			d: 31
		};
		if (datumsKey(heute) > datumsKey(frist)) txt = `Frist 556 III BGB am ${deutsch$2(frist)} abgelaufen - Nachforderung ausgeschlossen`;
	}
	let tz = "";
	if (status === "STORNIERT") {
		if (Math.abs(gebucht) > .005) tz = `ACHTUNG: ${betragText$1(gebucht)} gebucht, obwohl storniert`;
	} else if (Math.abs(erg) <= .005 || Math.abs(gebucht) <= .005 && nachgezahlt <= .005) {} else if (Math.abs(offen) <= .01) tz = "ausgeglichen";
	else tz = `Teilzahlung ${betragText$1(gebucht)} - noch offen ${betragText$1(offen)}`;
	if (tz) txt = txt ? `${txt}  |  ${tz}` : tz;
	setze(tab, r, A$2.notiz, txt);
}
/** NkImportSchluessel: erkennt dieselbe Auszugszeile wieder. */
const nkImportSchluessel = (datum, betrag, zweck) => `IMP|${datum ? datumText$2(datum) : ""}|${betrag.toFixed(2)}|${zweck.trim().slice(0, 40)}`;
/**
* NkAbrFuerMv: die eine offene Abrechnung des Mietverhaeltnisses. Mehrere
* oder keine sind ein Fehler - das Portal nennt dann das Jahr.
*/
function nkAbrFuerMv(doc, mvId, jahr, richtung) {
	const [tab, zeilen] = abrZeilen$1(doc);
	if (!tab) return { fehler: "Es ist noch keine Nebenkostenabrechnung eingefroren" };
	const istNach = richtung.trim().toUpperCase() === "NACHZAHLUNG";
	const treffer = [];
	for (const r of zeilen) {
		if (!gleich$4(zelle(tab, r, A$2.mv), mvId)) continue;
		if (gleich$4(zelle(tab, r, A$2.status), "STORNIERT")) continue;
		const j = vbaZahl(zelle(tab, r, A$2.jahr));
		if (jahr !== 0 && j !== jahr) continue;
		const abrId = text$7(zelle(tab, r, A$2.id));
		const offen = nkAbrOffen(doc, abrId);
		if (istNach && offen > .005 || !istNach && offen < -.005) treffer.push(abrId);
	}
	if (treffer.length === 1) return { abrId: treffer[0] };
	if (treffer.length === 0) return { fehler: `Keine offene Abrechnung (${istNach ? "Nachzahlung" : "Guthaben"}) fuer ${mvId}${jahr > 0 ? ` im Jahr ${jahr}` : ""}` };
	return { fehler: `Mehrere offene Abrechnungen fuer ${mvId} (${treffer.join(", ")}) - bitte das Jahr angeben` };
}

// ../Portal-ki/lib/kern/nkAbrechnung.ts
/**
* Buchungskern: Nebenkostenabrechnung einfrieren - Nachbau von
* Mod_Nebenkosten.NkAbrechnungErstellen (VBA, Stand 19.09.2026).
*
* Gerechnet wird nicht neu: es ist dieselbe Rechnung wie in der Vorschau
* (lib/calc/nebenkosten/vorschau.ts, gegen Excel abgenommen). Hier wird sie
* nur festgeschrieben - je Mietverhaeltnis ein Kopf in NK_ABRECHNUNG mit
* seinen Positionen in NK_ABRECHNUNG_POS, dazu der Lauf in NK_LAUF und die
* Gesamtkosten je Kostenart in NK_LAUF_POS.
*
* Genau dafuer wird eingefroren: verschickte und erledigte Abrechnungen
* bleiben unangetastet, auch wenn sich die Kosten seitdem geaendert haben.
* Fuer die Kontrolle zaehlen sie mit ihren eingefrorenen Zahlen mit.
*/
/** Spalten in NK_ABRECHNUNG (NKA_C_*). */
const A$1 = {
	id: 1,
	mv: 2,
	jahr: 3,
	einheit: 4,
	obj: 5,
	name: 6,
	fl: 7,
	gesfl: 8,
	von: 9,
	bis: 10,
	tage: 11,
	kosten: 12,
	vz: 13,
	erg: 14,
	status: 15,
	erstellt: 16,
	notiz: 19
};
/** Spalten in NK_ABRECHNUNG_POS (NKP_C_*). */
const P = {
	id: 1,
	pos: 2,
	schl: 3,
	gesamt: 4,
	meigen: 5,
	mges: 6,
	tage: 7,
	tageges: 8,
	betrag: 9
};
/** Spalten in NK_LAUF (NKL_C_*). */
const L = {
	einheit: 1,
	jahr: 2,
	erstellt: 3,
	gesfl: 4,
	wohn: 5,
	heiz: 6,
	uml: 7,
	nichtUml: 8,
	nichtGer: 9,
	anteile: 10,
	leer: 11,
	vz: 12,
	anzMv: 13,
	probe: 14,
	hinweis: 15
};
/** Spalten in NK_LAUF_POS (NKLP_C_*). */
const LP = {
	einheit: 1,
	jahr: 2,
	pos: 3,
	schl: 4,
	betrag: 5
};
const text$6 = (v) => toText(v).trim();
const gleich$3 = (a, b) => text$6(a).toUpperCase() === b.trim().toUpperCase();
const datumText$1 = (d) => `${d.y}-${String(d.m).padStart(2, "0")}-${String(d.d).padStart(2, "0")}`;
const deutsch$1 = (d) => `${String(d.d).padStart(2, "0")}.${String(d.m).padStart(2, "0")}.${d.y}`;
const betragText = (x) => x.toLocaleString("de-DE", {
	minimumFractionDigits: 2,
	maximumFractionDigits: 2
});
/** Excel schreibt "TT.MM.JJJJ HH:MM" in die Spalten "erstellt am". */
function erstelltAm(umgebung) {
	const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(umgebung.zeitstempel);
	return m ? `${m[3]}.${m[2]}.${m[1]} ${m[4]}:${m[5]}` : umgebung.zeitstempel;
}
/** Blatt samt seiner Zeilen ohne die leeren. */
function blatt$2(doc, name, schluessel) {
	const tab = nkBlatt(doc, name);
	return [tab, (tab?.rows ?? []).filter((r) => text$6(zelle(tab, r, schluessel)) !== "")];
}
/** NkAbrNeueId: NKA-<Jahr>-0001, fortlaufend je Jahr. */
function neueAbrId(doc, jahr) {
	const [tab, zeilen] = blatt$2(doc, "NK_ABRECHNUNG", A$1.id);
	const praefix = `NKA-${jahr}-`;
	let hoch = 0;
	if (tab) for (const r of zeilen) {
		const s = text$6(zelle(tab, r, A$1.id));
		if (!s.startsWith(praefix)) continue;
		const n = Number(s.slice(praefix.length));
		if (Number.isFinite(n) && n > hoch) hoch = n;
	}
	return `${praefix}${String(hoch + 1).padStart(4, "0")}`;
}
/** NkAbrPosLoeschen: die Positionen einer neu gerechneten Abrechnung weg. */
function posLoeschen(doc, abrId) {
	const [tab, zeilen] = blatt$2(doc, "NK_ABRECHNUNG_POS", P.id);
	if (!tab) return;
	for (const r of zeilen.filter((x) => gleich$3(zelle(tab, x, P.id), abrId))) tab.rows.splice(tab.rows.indexOf(r), 1);
	tab.rowCount = tab.rows.length;
}
/** NkLaufSchreiben: ein Lauf je Einheit und Jahr, der letzte gilt. */
function laufSchreiben(doc, e, v, umgebung) {
	const [tab, zeilen] = blatt$2(doc, "NK_LAUF", L.einheit);
	if (!tab) return;
	const z = zeilen.find((r) => gleich$3(zelle(tab, r, L.einheit), e.einheit) && text$6(zelle(tab, r, L.jahr)) === String(e.jahr)) ?? new Anhaenger(tab).neu();
	setze(tab, z, L.einheit, e.einheit);
	setze(tab, z, L.jahr, e.jahr);
	setze(tab, z, L.erstellt, erstelltAm(umgebung));
	setze(tab, z, L.gesfl, rund$4(v.gesamtflaeche));
	setze(tab, z, L.wohn, v.wohnungen);
	setze(tab, z, L.heiz, v.heizart);
	setze(tab, z, L.uml, rund$4(e.umlagefaehig));
	setze(tab, z, L.nichtUml, rund$4(v.nichtUmlagefaehig));
	setze(tab, z, L.nichtGer, rund$4(v.nichtGerechnet));
	setze(tab, z, L.anteile, rund$4(e.anteile));
	setze(tab, z, L.leer, rund$4(e.umlagefaehig - e.anteile - v.vorsteuer));
	setze(tab, z, L.vz, rund$4(e.vorauszahlungen));
	setze(tab, z, L.anzMv, e.mietverhaeltnisse);
	setze(tab, z, L.probe, e.probe);
	setze(tab, z, L.hinweis, e.hinweis);
}
/** NkLaufPosSchreiben: die Gesamtkosten je Kostenart - erst damit steht fest, worauf die Anteile beruhen. */
function laufPosSchreiben(doc, einheit, jahr, v) {
	const [tab, zeilen] = blatt$2(doc, "NK_LAUF_POS", LP.einheit);
	if (!tab) return;
	for (const r of zeilen.filter((x) => gleich$3(zelle(tab, x, LP.einheit), einheit) && text$6(zelle(tab, x, LP.jahr)) === String(jahr))) tab.rows.splice(tab.rows.indexOf(r), 1);
	tab.rowCount = tab.rows.length;
	const anhang = new Anhaenger(tab);
	for (const k of v.kosten) {
		const z = anhang.neu();
		setze(tab, z, LP.einheit, einheit);
		setze(tab, z, LP.jahr, jahr);
		setze(tab, z, LP.pos, k.objekt ? `${k.position}  (direkt: ${k.objekt})` : k.position);
		setze(tab, z, LP.schl, k.schluessel);
		setze(tab, z, LP.betrag, rund$4(k.betrag));
	}
}
/** Kopf und Positionen eines Mietverhaeltnisses schreiben. */
function abrechnungSchreiben(doc, abrId, kopf, mv, v, umgebung) {
	const [posTab] = blatt$2(doc, "NK_ABRECHNUNG_POS", P.id);
	if (posTab) {
		const anhang = new Anhaenger(posTab);
		for (const p of mv.positionen) {
			const z = anhang.neu();
			setze(posTab, z, P.id, abrId);
			setze(posTab, z, P.pos, p.position);
			setze(posTab, z, P.schl, p.schluessel);
			setze(posTab, z, P.gesamt, p.gesamt);
			setze(posTab, z, P.meigen, p.massEigen);
			setze(posTab, z, P.mges, p.massGesamt);
			setze(posTab, z, P.tage, p.tage);
			setze(posTab, z, P.tageges, p.tageGesamt);
			setze(posTab, z, P.betrag, p.betrag);
			if (p.haushaltsnah || p.handwerker || kopfSpalte(posTab, "35a haushaltsnah") !== void 0) {
				setze(posTab, z, spalteMitKopf(posTab, SPALTE_POS_HAUSHALTSNAH), p.haushaltsnah || "");
				setze(posTab, z, spalteMitKopf(posTab, SPALTE_POS_HANDWERKER), p.handwerker || "");
			}
		}
	}
	const [abrTab] = blatt$2(doc, "NK_ABRECHNUNG", A$1.id);
	if (!abrTab) return;
	setze(abrTab, kopf, A$1.id, abrId);
	setze(abrTab, kopf, A$1.mv, mv.mvId);
	setze(abrTab, kopf, A$1.jahr, v.jahr);
	setze(abrTab, kopf, A$1.einheit, v.einheit);
	setze(abrTab, kopf, A$1.obj, mv.objekt);
	setze(abrTab, kopf, A$1.name, mv.mieter);
	setze(abrTab, kopf, A$1.fl, mv.flaeche);
	setze(abrTab, kopf, A$1.gesfl, v.gesamtflaeche);
	setze(abrTab, kopf, A$1.von, datumText$1(mv.von));
	setze(abrTab, kopf, A$1.bis, datumText$1(mv.bis));
	setze(abrTab, kopf, A$1.tage, mv.tage);
	setze(abrTab, kopf, A$1.kosten, rund$4(mv.anteil + mv.ust));
	setze(abrTab, kopf, A$1.vz, mv.vorauszahlung);
	setze(abrTab, kopf, A$1.erg, rund$4(mv.anteil + mv.ust - mv.vorauszahlung));
	if (mv.ust || kopfSpalte(abrTab, "USt") !== void 0) {
		setze(abrTab, kopf, spalteMitKopf(abrTab, "USt"), mv.ust || "");
		setze(abrTab, kopf, spalteMitKopf(abrTab, SPALTE_ABR_UST_SATZ), mv.ust ? mv.ustSatz : "");
	}
	setze(abrTab, kopf, spalteMitKopf(abrTab, SPALTE_VZ_SOLL), mv.vorauszahlungOffen > 0 ? mv.vorauszahlungSoll : "");
	setze(abrTab, kopf, spalteMitKopf(abrTab, SPALTE_VZ_OFFEN), offeneMonateText(v.jahr, mv.offeneMonate));
	setze(abrTab, kopf, A$1.status, "ERSTELLT");
	setze(abrTab, kopf, A$1.erstellt, erstelltAm(umgebung));
	setze(abrTab, kopf, A$1.notiz, "");
	nkAbrNotiz(doc, abrId, umgebung);
}
/**
* Die Abrechnung einer Einheit fuer ein Jahr einfrieren.
*
* `bestaetigt` entspricht Excels Rueckfrage: Warnungen (Frist abgelaufen,
* nicht gerechnete Betraege, EXTERN ohne Betrag) halten den Lauf an, bis die
* Person sie gesehen hat. Sperren (Heizkostenart OFFEN, keine Flaeche, keine
* Kosten) lassen sich dagegen nicht uebergehen.
*/
function nkAbrechnungEinfrieren(doc, einheit, jahr, umgebung, opt = {}) {
	const heuteK = vbaDatum(umgebung.zeitstempel.slice(0, 10));
	const v = nkVorschau(doc, einheit, jahr, opt.nkVoraus, heuteK ? { heute: heuteK } : {});
	if (v.heizart.toUpperCase() === "OFFEN") return { fehler: `Die Heizkostenart der Einheit "${v.einheit}" steht auf OFFEN. Solange nicht feststeht, wie Heizung und Warmwasser abgerechnet werden, darf keine Abrechnung entstehen.` };
	if (v.gesamtflaeche <= 0) return { fehler: `Für die Einheit "${v.einheit}" ist keine Gesamtfläche zu ermitteln.` };
	if (v.kosten.length === 0) return { fehler: `Für ${v.einheit} und ${jahr} ist keine umlagefähige Kostenzeile erfasst. Zuerst die Kosten übernehmen und die Zuordnung nacharbeiten.` };
	const heute = heuteK;
	const frist = {
		y: jahr + 1,
		m: 12,
		d: 31
	};
	const fristWeg = heute ? datumsKey(heute) > datumsKey(frist) : false;
	const warnungen = [...v.hinweise];
	if (fristWeg) warnungen.push(`Die Frist nach § 556 Abs. 3 BGB ist am ${deutsch$1(frist)} abgelaufen. Eine Nachforderung ist damit ausgeschlossen; ein Guthaben muss trotzdem ausgezahlt werden.`);
	if (warnungen.length > 0 && !opt.bestaetigt) return {
		fehler: "Bitte die Hinweise bestätigen.",
		warnungen
	};
	const [abrTab, abrZeilen] = blatt$2(doc, "NK_ABRECHNUNG", A$1.id);
	if (!abrTab) return { fehler: "Die Datei enthält noch keine Abrechnungen – sie stammt vermutlich aus einer älteren ImmoLedger-Version." };
	const e = {
		einheit: v.einheit,
		jahr,
		neu: 0,
		ersetzt: 0,
		gesperrt: 0,
		gesperrtListe: [],
		umlagefaehig: v.summeUmlagefaehig,
		anteile: 0,
		vorauszahlungen: 0,
		leerstand: 0,
		mietverhaeltnisse: 0,
		probe: "",
		hinweis: ""
	};
	for (const mv of v.mietverhaeltnisse) {
		const alt = abrZeilen.find((r) => gleich$3(zelle(abrTab, r, A$1.mv), mv.mvId) && text$6(zelle(abrTab, r, A$1.jahr)) === String(jahr));
		const status = alt ? text$6(zelle(abrTab, alt, A$1.status)).toUpperCase() : "";
		if (alt && (status === "VERSCHICKT" || status === "ERLEDIGT")) {
			e.gesperrt++;
			e.gesperrtListe.push({
				mvId: mv.mvId,
				status
			});
			e.anteile += vbaZahl(zelle(abrTab, alt, A$1.kosten)) ?? 0;
			e.vorauszahlungen += vbaZahl(zelle(abrTab, alt, A$1.vz)) ?? 0;
			e.mietverhaeltnisse++;
			continue;
		}
		let abrId;
		let kopf;
		if (alt) {
			abrId = text$6(zelle(abrTab, alt, A$1.id));
			posLoeschen(doc, abrId);
			kopf = alt;
			e.ersetzt++;
		} else {
			abrId = neueAbrId(doc, jahr);
			kopf = new Anhaenger(abrTab).neu();
			e.neu++;
		}
		abrechnungSchreiben(doc, abrId, kopf, mv, v, umgebung);
		e.anteile += mv.anteil;
		e.vorauszahlungen += mv.vorauszahlung;
		e.mietverhaeltnisse++;
	}
	e.anteile = rund$4(e.anteile);
	e.vorauszahlungen = rund$4(e.vorauszahlungen);
	e.leerstand = rund$4(e.umlagefaehig - e.anteile - v.vorsteuer);
	e.probe = e.leerstand < -.02 ? `PROBE FEHLGESCHLAGEN: die Mieteranteile uebersteigen die Gesamtkosten um ${betragText(-e.leerstand)} Euro.` : `PROBE BESTANDEN: Mieteranteile plus Leerstand ergeben die Gesamtkosten (${betragText(e.leerstand)} Euro Leerstand).`;
	let hinweis = "";
	if (fristWeg) hinweis += `Frist nach 556 Abs. 3 BGB am ${deutsch$1(frist)} abgelaufen - Nachforderung ausgeschlossen. `;
	if (Math.abs(v.nichtGerechnet) > .005) hinweis += `${betragText(v.nichtGerechnet)} Euro sind NICHT gerechnet (VERBRAUCH / PERSONEN / DIREKT ohne Objekt). `;
	if (e.gesperrt > 0) hinweis += `${e.gesperrt} Abrechnung(en) blieben unveraendert - sie waren schon verschickt oder erledigt.`;
	e.hinweis = hinweis;
	laufSchreiben(doc, e, v, umgebung);
	laufPosSchreiben(doc, v.einheit, jahr, v);
	logAktion(doc, umgebung, "NEBENKOSTEN", "Abrechnung eingefroren", "", `${v.einheit} | ${jahr} | ${e.neu} neu, ${e.ersetzt} ersetzt, ${e.gesperrt} gesperrt`);
	return e;
}

// ../Portal-ki/lib/kern/nkUebernahme.ts
/**
* Buchungskern: Kosten in die Umlage uebernehmen - Nachbau von
* Mod_Nebenkosten.NkKostenUebernehmen mit NkZeileAusKosten,
* NkRegelVorschlag und NkPositionVorschlag (VBA, Stand 19.09.2026).
*
* Uebernommen wird aus dem Tab KOSTEN in das Blatt NEBENKOSTEN. Was schon
* dort steht, erkennt der Lauf am Schluessel der Buchung - er laesst sich
* deshalb beliebig oft wiederholen und aendert nie eine vorhandene Zeile.
*
* Vorbelegt werden Einheit (ueber die IBAN, sonst ueber einen Suchbegriff im
* Buchungstext), BetrKV-Position, umlagefaehig und Umlageschluessel. Alles
* davon ist ein Vorschlag - entschieden wird in der Umlage.
*/
/** Spalten im Tab KOSTEN. */
const KO = {
	tag: 1,
	konto: 2,
	iban: 3,
	empf: 4,
	buchungstext: 5,
	zweck: 6,
	betrag: 7,
	kategorie: 8,
	schluessel: 9
};
/** Spalten in NEBENKOSTEN (NKK_C_*). */
const K = {
	schl: 1,
	tag: 2,
	empf: 3,
	zweck: 4,
	betrag: 5,
	einheit: 6,
	pos: 7,
	uml: 8,
	schlart: 9,
	obj: 10,
	jahr: 11,
	erf: 12
};
/** Spalten in WIRTSCHAFTSEINHEIT (NKE_C_*). */
const E = {
	name: 1,
	adr: 2,
	iban: 3,
	heiz: 4,
	such: 7
};
/** Spalten in NK_REGELN (NKR_C_*); 7 bis 9 fuehrt nur das Portal. */
const R = {
	such: 1,
	pos: 2,
	uml: 3,
	schl: 4,
	heiz: 5,
	einheit: 7,
	nurEinheit: 8,
	nurBetrag: 9
};
/**
* Die Betraege einer Regel ("916,30; 458,15"). Fuer Zahlungen, deren Text
* nichts hergibt - eine Ueberweisung nur mit Rechnungsnummer -, deren Betrag
* aber eindeutig ist, etwa die monatliche Pauschale des Hauswarts.
*/
function regelBetraege(text_) {
	return text_.split(/[;|]/).map((t) => vbaZahl(t.trim())).filter((n) => n !== null && n > 0);
}
/** Passt der Betrag? Leer heisst: jeder. Verglichen wird ohne Vorzeichen, auf den Cent. */
function betragPasst(tab, r, betrag) {
	const liste = text$5(zelle(tab, r, R.nurBetrag));
	if (!liste) return true;
	if (betrag === void 0) return false;
	return regelBetraege(liste).some((b) => Math.abs(Math.abs(betrag) - b) < .005);
}
/**
* Gilt die Regel fuer diese Einheit? Leer heisst: fuer alle. Sonst eine mit
* Komma getrennte Liste - "Stadtwerke ist nicht umlagefaehig" soll nicht still
* fuer jedes Haus gelten, das spaeter dazukommt.
*/
function gilt(tab, r, einheit) {
	const liste = text$5(zelle(tab, r, R.nurEinheit));
	if (!liste) return true;
	const e = einheit.trim().toUpperCase();
	return e !== "" && liste.split(/[,;~]/).some((n) => n.trim().toUpperCase() === e);
}
const text$5 = (v) => toText(v).trim();
/** NkNorm: gross, ohne Leerzeichen, Punkte und Kommas. */
const nkNorm = (v) => text$5(v).replace(/[ .,]/g, "").toUpperCase();
/** NkRegelNorm: zusaetzlich Umlaute aufgeloest, ohne Bindestrich und Schraegstrich. */
const regelNorm = (v) => nkNorm(text$5(v).toUpperCase().replace(/Ä/g, "AE").replace(/Ö/g, "OE").replace(/Ü/g, "UE").replace(/ß/g, "SS").replace(/[-/]/g, ""));
/** Excel schreibt "TT.MM.JJJJ HH:MM" in die Spalte "erfasst am". */
function erfasstAm(umgebung) {
	const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(umgebung.zeitstempel);
	return m ? `${m[3]}.${m[2]}.${m[1]} ${m[4]}:${m[5]}` : umgebung.zeitstempel;
}
/** NkEinheitCacheFuellen, soweit die Uebernahme es braucht. */
function einheitIndex(doc) {
	const idx = {
		iban: /* @__PURE__ */ new Map(),
		heizart: /* @__PURE__ */ new Map(),
		such: /* @__PURE__ */ new Map()
	};
	const tab = nkBlatt(doc, "WIRTSCHAFTSEINHEIT");
	if (!tab) return idx;
	for (const r of tab.rows) {
		const name = text$5(zelle(tab, r, E.name));
		if (!name) continue;
		const ib = nkNorm(zelle(tab, r, E.iban));
		if (ib && !idx.iban.has(ib)) idx.iban.set(ib, name);
		const hz = text$5(zelle(tab, r, E.heiz)).toUpperCase();
		if (hz && !idx.heizart.has(name.toUpperCase())) idx.heizart.set(name.toUpperCase(), hz);
		const begriffe = text$5(zelle(tab, r, E.such)).split(/[~,;]/).map((s) => nkNorm(s)).filter(Boolean);
		if (begriffe.length > 0) idx.such.set(name, [...idx.such.get(name) ?? [], ...begriffe]);
	}
	return idx;
}
/**
* NkEinheitAusText: leer, wenn kein Begriff trifft ODER Begriffe mehrerer
* Einheiten treffen - bei zwei Kandidaten entscheidet der Mensch.
*/
function einheitAusText(idx, t) {
	const tn = nkNorm(t);
	if (!tn) return "";
	const treffer = [...idx.such].filter(([, begriffe]) => begriffe.some((b) => tn.includes(b))).map(([name]) => name);
	return treffer.length === 1 ? treffer[0] : "";
}
/** Die mit + verbundenen Begriffe einer Regel: alle muessen im Text vorkommen. */
function regelTrifft(such, heu) {
	const teile = such.split("+").map((t) => regelNorm(t)).filter(Boolean);
	return teile.length > 0 && teile.every((t) => heu.includes(t));
}
/**
* Die oberste Regel, die eine Wirtschaftseinheit nennt und deren Begriffe im
* Buchungstext vorkommen - sonst leer.
*
* Damit laesst sich eine Abbuchung, die ueber das Konto des falschen Hauses
* lief, an einem Kuerzel im Verwendungszweck (etwa der Kunden- oder
* Vertragsnummer des Versorgers) erkennen und auf die richtige Einheit legen.
* Diese Regel schlaegt IBAN und Suchbegriffe der Einheit: genau das Konto ist
* ja das falsche.
*
* Die Bindung an eine Heizkostenart bleibt hier aussen vor - die Heizkostenart
* haengt an der Einheit, die diese Regel erst bestimmt. "nur bei Einheit"
* prueft gegen die Einheit, die Konto und Suchbegriffe ergeben (`bisher`).
*/
function regelEinheit(doc, empf, zweck, kategorie = "", bisher = "", betrag) {
	const tab = nkBlatt(doc, "NK_REGELN");
	if (!tab) return "";
	const heu = regelNorm(`${empf} ${zweck} ${kategorie}`);
	for (const r of tab.rows) {
		const e = text$5(zelle(tab, r, R.einheit));
		if (e && regelTrifft(text$5(zelle(tab, r, R.such)), heu) && gilt(tab, r, bisher) && betragPasst(tab, r, betrag)) return e;
	}
	return "";
}
/** NkPositionVorschlag: aus der Kostenkategorie die BetrKV-Position. */
function positionVorschlag(kategorie) {
	const k = kategorie.toUpperCase();
	const enthaelt = (...teile) => teile.some((t) => k.includes(t));
	let nr = -1;
	if (enthaelt("STROM")) nr = 11;
	else if (enthaelt("GAS", "HEIZ")) nr = 4;
	else if (enthaelt("WASSER", "STADTWERKE")) nr = 2;
	else if (enthaelt("MUELL", "ENTSORG")) nr = 8;
	else if (enthaelt("HAUSMEISTER")) nr = 14;
	else if (enthaelt("SCHAEDLING")) nr = 9;
	else if (enthaelt("VERSICHERUNG")) nr = 13;
	else if (enthaelt("STEUER", "ABGABE")) nr = 1;
	if (nr >= 1 && nr <= 17) return {
		position: BETRKV_POSITIONEN[nr],
		umlagefaehig: "JA"
	};
	return {
		position: "0 - nicht umlagefaehig",
		umlagefaehig: "NEIN"
	};
}
/**
* NkRegelVorschlag: die oberste passende Regel gewinnt. Mit + verbundene
* Begriffe muessen alle vorkommen; eine Regel kann an die Heizkostenart der
* Einheit gebunden sein. Passt keine, gilt der Vorschlag aus der Kategorie.
*/
function regelVorschlag(doc, empf, zweck, kategorie, einheit, idx = einheitIndex(doc), betrag) {
	const vorschlag = positionVorschlag(kategorie.toUpperCase().replace(/Ä/g, "AE").replace(/Ö/g, "OE").replace(/Ü/g, "UE"));
	let position = vorschlag.position;
	let umlagefaehig = vorschlag.umlagefaehig;
	const tab = nkBlatt(doc, "NK_REGELN");
	if (!tab) return {
		position,
		umlagefaehig,
		schluessel: ""
	};
	const heu = regelNorm(`${empf} ${zweck} ${kategorie}`);
	for (const r of tab.rows) {
		if (!regelTrifft(text$5(zelle(tab, r, R.such)), heu)) continue;
		if (!gilt(tab, r, einheit) || !betragPasst(tab, r, betrag)) continue;
		const hzR = text$5(zelle(tab, r, R.heiz)).toUpperCase();
		if (hzR && (idx.heizart.get(einheit.toUpperCase()) ?? "") !== hzR) continue;
		const pR = text$5(zelle(tab, r, R.pos));
		const uR = text$5(zelle(tab, r, R.uml)).toUpperCase();
		if (!pR && !uR && !text$5(zelle(tab, r, R.schl)) && text$5(zelle(tab, r, R.einheit))) continue;
		if (pR) position = pR;
		if (uR) umlagefaehig = uR;
		return {
			position,
			umlagefaehig,
			schluessel: text$5(zelle(tab, r, R.schl)).toUpperCase()
		};
	}
	return {
		position,
		umlagefaehig,
		schluessel: ""
	};
}
/**
* Das Abrechnungsjahr aus dem Verwendungszweck: nennt er das Jahr vor der
* Buchung, gehoert die Buchung dorthin - "HW 19 f. 12.2024", "Abr.2024",
* "Jahresabrechnung fuer 2024", "F122024", jeweils im Januar 2025 bezahlt.
*
* Bewusst nur das Vorjahr: Jahresabrechnungen, Nachzahlungen und Dezember-
* Rechnungen kommen im Folgejahr, der umgekehrte Fall kommt praktisch nicht
* vor. Die Jahreszahl muss fuer sich stehen (hoechstens mit vorangestelltem
* Monat wie in "F122024"), damit Ziffern aus IBAN, Kunden- oder
* Mandatsreferenz nicht zufaellig treffen.
*
* Ein Vorschlag wie alles beim Uebernehmen: das Jahr bleibt in der Umlage
* je Zeile aenderbar, und der Bericht nennt, wie viele Buchungen es betraf.
*/
function jahrAusText(zweck, buchungsjahr) {
	const vj = buchungsjahr - 1;
	return new RegExp(`(?<!\\d)(?:0[1-9]|1[0-2])?${vj}(?!\\d)`).test(zweck) ? vj : null;
}
/** Die Schluessel, die schon in der Umlage stehen. */
function umlageSchluessel(doc) {
	const tab = nkBlatt(doc, "NEBENKOSTEN");
	const s = /* @__PURE__ */ new Set();
	for (const r of tab?.rows ?? []) {
		const k = text$5(zelle(tab, r, K.schl));
		if (k) s.add(k);
	}
	return s;
}
/**
* Kosten in die Umlage uebernehmen.
*
* @param auswahl `jahr` nimmt alle Buchungen dieses Jahres (wie Excels Lauf),
*                `schluessel` nur diese Buchungen - so laeuft die Uebernahme
*                im Portal-Betrieb gleich nach dem Einlesen eines Auszugs mit.
*/
function nkKostenUebernehmen(doc, auswahl, umgebung) {
	const kosten = pflicht$1(doc, "KOSTEN");
	const ziel = nkBlatt(doc, "NEBENKOSTEN");
	if (!ziel) return { fehler: "Die Datei enthält noch keine Umlage – sie stammt vermutlich aus einer älteren ImmoLedger-Version." };
	if (auswahl.jahr !== void 0 && (auswahl.jahr < 2e3 || auswahl.jahr > 2100)) return { fehler: "Bitte ein Jahr zwischen 2000 und 2100 angeben." };
	const idx = einheitIndex(doc);
	const schonDa = umlageSchluessel(doc);
	const anhang = new Anhaenger(ziel);
	const e = {
		neu: 0,
		ohneEinheit: 0,
		umgehaengt: 0,
		gutschriften: 0,
		vorjahr: 0,
		bericht: ""
	};
	for (const r of kosten.rows) {
		const tag = vbaDatum(zelle(kosten, r, KO.tag));
		if (!tag) continue;
		const ausText = jahrAusText(text$5(zelle(kosten, r, KO.zweck)), tag.y);
		const jahr = ausText ?? tag.y;
		if (auswahl.jahr !== void 0 && jahr !== auswahl.jahr) continue;
		const schl = text$5(zelle(kosten, r, KO.schluessel));
		if (!schl || schonDa.has(schl)) continue;
		if (auswahl.schluessel && !auswahl.schluessel.has(schl)) continue;
		const betrag = vbaZahl(zelle(kosten, r, KO.betrag)) ?? 0;
		if (Math.abs(betrag) <= .005) continue;
		schonDa.add(schl);
		const empf = text$5(zelle(kosten, r, KO.empf));
		const zweck = text$5(zelle(kosten, r, KO.zweck)).slice(0, 200);
		const kategorie = text$5(zelle(kosten, r, KO.kategorie));
		const vomKonto = idx.iban.get(nkNorm(zelle(kosten, r, KO.iban))) ?? "";
		const ohneRegel = einheitAusText(idx, `${zweck} ${empf}`) || vomKonto;
		const einheit = regelEinheit(doc, empf, zweck, kategorie, ohneRegel, betrag) || ohneRegel;
		if (einheit && einheit.toUpperCase() !== vomKonto.toUpperCase()) e.umgehaengt++;
		if (!einheit) e.ohneEinheit++;
		if (betrag > 0) e.gutschriften++;
		const v = regelVorschlag(doc, empf, zweck, kategorie, einheit, idx, betrag);
		const z = anhang.neu();
		setze(ziel, z, K.schl, schl);
		setze(ziel, z, K.tag, `${tag.y}-${String(tag.m).padStart(2, "0")}-${String(tag.d).padStart(2, "0")}`);
		setze(ziel, z, K.empf, empf);
		setze(ziel, z, K.zweck, zweck);
		setze(ziel, z, K.betrag, -betrag);
		setze(ziel, z, K.einheit, einheit);
		setze(ziel, z, K.pos, v.position);
		setze(ziel, z, K.uml, v.umlagefaehig);
		const externVorschlag = einheit && (idx.heizart.get(einheit.toUpperCase()) ?? "") === "EXTERN" && kategorie.toUpperCase().includes("STADTWERKE");
		setze(ziel, z, K.schlart, v.schluessel || (externVorschlag ? "EXTERN" : "FLAECHE"));
		setze(ziel, z, K.jahr, jahr);
		setze(ziel, z, K.erf, erfasstAm(umgebung));
		if (ausText !== null) e.vorjahr++;
		e.neu++;
	}
	if (e.neu === 0) return {
		...e,
		bericht: ""
	};
	const was = auswahl.jahr !== void 0 ? String(auswahl.jahr) : "neue Kosten";
	logAktion(doc, umgebung, "NEBENKOSTEN", "Kosten uebernommen", "", `${was} | ${e.neu} Zeile(n)`);
	e.bericht = `${e.neu} Buchung(en) in die Umlage übernommen` + (e.ohneEinheit ? `, ${e.ohneEinheit} ohne Einheit` : "") + (e.umgehaengt ? `, ${e.umgehaengt} über ein fremdes Konto` : "") + (e.gutschriften ? `, ${e.gutschriften} Erstattung(en)` : "") + (e.vorjahr ? `, ${e.vorjahr} dem Vorjahr zugeordnet (Text nennt es)` : "");
	return e;
}

// ../Portal-ki/lib/chat/nebenkosten.ts
/** Nebenkosten im Assistenten. Die Berechnung und die Änderungen laufen über den vorhandenen Kern. */
const pflicht = string().trim().min(1);
const optional = string().trim().optional();
const jahr = number().int().min(2e3).max(2100);
const auswahl = object({
	einheit: pflicht,
	jahr
});
const position = _enum(BETRKV_POSITIONEN);
const schluessel = _enum(SCHLUESSELARTEN);
const jaNein = _enum(["JA", "NEIN"]);
const datum = pflicht.refine((wert) => {
	const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(wert);
	const de = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(wert);
	if (!iso && !de) return false;
	const s = iso ? wert : `${de[3]}-${de[2]}-${de[1]}`;
	const d = /* @__PURE__ */ new Date(s + "T00:00:00Z");
	return Number.isFinite(+d) && d.toISOString().slice(0, 10) === s;
}, "Bitte ein gültiges Datum als TT.MM.JJJJ angeben.");
const nein$3 = (fehler) => ({ fehler });
const lesen = (w) => w;
const sprung = (bereich) => ({
	art: "adresse",
	id: `/nebenkosten?bereich=${bereich}`
});
const zeit = (d) => d ? formatDate(toIsoDate(d)) : "";
const geld = (wert) => wert === null || wert === void 0 || !Number.isFinite(wert) ? "" : formatCurrency(wert);
const mietername = (mv) => [toText(mv.vorn), toText(mv.nach)].filter(Boolean).join(" ") || toText(mv.id);
function objektNr(doc, nr) {
	const key = objektSchluessel(nr);
	if (!key) return void 0;
	const treffer = (doc.sheets.OBJEKTE?.rows ?? []).filter((o) => toText(o.col1) && (objektSchluessel(o.col1) === key || objektSchluessel(objektAnzeige(o)) === key));
	return treffer.length === 1 ? treffer[0] : void 0;
}
const einheitFinden = (doc, name) => {
	const treffer = nebenkostenDaten(doc).einheiten.filter((e) => nkNorm$1(e.name) === nkNorm$1(name));
	return treffer.length === 1 ? treffer[0] : void 0;
};
const keineEinheit = (einheit) => nein$3(`„${einheit}“ ist keine eindeutige Wirtschaftseinheit. Zeige zuerst die Wirtschaftseinheiten an.`);
const aenderungsZeilen = (alt, neu) => Object.entries(neu).flatMap(([feld, wert]) => (alt[feld] ?? "") === wert ? [] : [{
	feld,
	alt: alt[feld] ?? "",
	neu: wert
}]);
/** Kennungen zeigen auf genau den gelesenen Stand der Zeile. Nach Änderungen muss sie erneut gelesen werden. */
function zeilenKennung(art, zeile) {
	let hash = 0x811c9dc5;
	for (const zeichen of JSON.stringify(zeile)) hash = Math.imul(hash ^ zeichen.codePointAt(0), 16777619);
	return `${art}${zeile.zeile}-${(hash >>> 0).toString(16).padStart(8, "0")}`;
}
const nkUmlageKennung = (u) => zeilenKennung("U", u);
const nkRegelKennung = (r) => zeilenKennung("R", r);
const umlagezeile = (doc, kennung) => nebenkostenDaten(doc).umlage.find((u) => nkUmlageKennung(u).toLowerCase() === kennung.toLowerCase());
const alteUmlage = () => nein$3("Die Umlagezeile hat sich geändert oder ist nicht mehr da. Zeige die Umlage erneut an und wähle dann die gewünschte Zeile.");
const betrag = number().finite().refine((n) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-6, "Bitte einen Betrag mit höchstens zwei Nachkommastellen angeben.");
const umlageFelder = object({
	einheit: optional,
	jahr: jahr.optional(),
	position: position.or(literal("")).optional(),
	schluessel: schluessel.or(literal("")).optional(),
	umlagefaehig: jaNein.optional(),
	objekt: optional
});
const uWerte = (u) => ({
	Wirtschaftseinheit: u.einheit,
	Jahr: u.jahr === null ? "" : String(u.jahr),
	Position: u.position,
	Umlageschlüssel: u.umlageschluessel,
	Umlagefähig: u.umlagefaehig ? "Ja" : "Nein",
	Objekt: u.objekt
});
const umlageTitel = (u) => [
	u.empfaenger || u.zweck || "Umlagezeile",
	zeit(u.tag),
	geld(u.betrag)
].filter(Boolean).join(" · ");
function nkUmlageAuskunft(doc, einheit, abrechnungsjahr, positionFilter) {
	const e = einheitFinden(doc, einheit);
	if (!e) return keineEinheit(einheit);
	const liste = nebenkostenDaten(doc).umlage.filter((u) => nkNorm$1(u.einheit) === nkNorm$1(e.name) && u.jahr === abrechnungsjahr && (!positionFilter || u.position === positionFilter));
	const z = liste.slice(0, 100);
	const summe = umlageSummen(liste);
	const gesamt = summe.reduce((s, p) => s + p.umlagefaehig, 0);
	const einleitung = `${e.name} · ${abrechnungsjahr}: ${liste.length} Umlagezeilen, davon ${geld(gesamt)} umlagefähig.${z.length < liste.length ? " Gezeigt werden 100 Zeilen. Für weitere Zeilen nach Position filtern." : ""}`;
	const zeilen = z.map((u) => [
		nkUmlageKennung(u),
		zeit(u.tag),
		u.empfaenger,
		u.zweck,
		u.position,
		u.umlageschluessel,
		u.objekt,
		geld(u.betrag)
	]);
	return {
		kurz: einleitung,
		text: [
			einleitung,
			...summe.map((p) => `${p.position}: ${geld(p.umlagefaehig)} umlagefähig, ${geld(p.nicht)} nicht umlagefähig`),
			...zeilen.map((r) => r.filter(Boolean).join(" · "))
		].join("\n"),
		liste: z.map((u, i) => ({
			titel: u.empfaenger || u.zweck || u.position || nkUmlageKennung(u),
			untertitel: zeilen[i].slice(0, 7).filter(Boolean).join(" · "),
			wert: geld(u.betrag),
			sprung: sprung("umlage")
		})),
		tabelle: {
			spalten: [
				"Kennung",
				"Tag",
				"Empfänger",
				"Zweck",
				"Position",
				"Schlüssel",
				"Objekt",
				"Betrag"
			].map((titel, i) => ({
				titel,
				...i === 7 ? { zahl: true } : {}
			})),
			zeilen: zeilen.map((zellen) => ({
				zellen,
				sprung: sprung("umlage")
			}))
		}
	};
}
const qaDatum = () => ({
	zeitstempel: zeitstempelLokal(/* @__PURE__ */ new Date()),
	benutzer: "Vorschau"
});
const belegeingabe = auswahl.extend({
	datum,
	empfaenger: pflicht,
	zweck: pflicht,
	betrag,
	nachweis: pflicht,
	zahlungsweg: pflicht.refine((v) => ZAHLUNGSWEGE.some((w) => w.value === v)),
	position,
	umlagefaehig: jaNein,
	schluessel
});
function kostenVorschau(doc, jahr) {
	if (!("KOSTEN" in doc.sheets)) return nein$3("Im Bestand fehlt die Kostentabelle.");
	const probe = structuredClone(doc);
	const vorhanden = umlageSchluessel(doc);
	const ergebnis = nkKostenUebernehmen(probe, { jahr }, qaDatum());
	if ("fehler" in ergebnis) return ergebnis;
	return { zeilen: nebenkostenDaten(probe).umlage.filter((u) => u.schluessel && !vorhanden.has(u.schluessel)) };
}
const kostenKennung = (u) => zeilenKennung("K", {
	...u,
	erfasst: ""
});
const kostenText = (u) => [
	zeit(u.tag),
	geld(u.betrag),
	u.einheit || "Einheit ungeklärt",
	u.position || "Position ungeklärt",
	u.umlagefaehig ? "umlagefähig" : "nicht umlagefähig",
	u.umlageschluessel
].join(" · ");
const einfrieren = (doc, a, u, bestaetigt = false) => {
	const e = einheitFinden(doc, a.einheit);
	if (!e) return keineEinheit(a.einheit);
	if (!e.heizart || e.heizart === "OFFEN") return nein$3(`Für „${e.name}“ fehlt die Heizkostenart. Gib an, wie Heizung und Warmwasser abgerechnet werden. Setze sie mit nk_einheit_setzen und starte das Einfrieren danach erneut.`);
	return nkAbrechnungEinfrieren(doc, e.name, a.jahr, u, { bestaetigt });
};
const NK_WERKZEUGE = [
	schreiben("nebenkosten_beleg_anlegen", "Beleg ohne Kontobuchung erfassen", "Erfasst einen Beleg ohne Kontobewegung in der Umlage. Benötigt Einheit, Jahr, Datum, Empfänger, Zweck, Betrag, Zahlungsweg, Nachweis, Position und Umlage. Zahlungswege: KAUFPREIS, VERWALTER, VERRECHNET, ANDERES_KONTO, BAR.", belegeingabe, (_doc, a) => ({
		anwenden: (d, u) => nkBelegAnlegen(d, a, u),
		vorschau: () => ({
			titel: `Beleg · ${a.einheit} · ${a.jahr}`,
			zeilen: aenderungsZeilen({}, {
				Datum: a.datum,
				Empfänger: a.empfaenger,
				Zweck: a.zweck,
				Betrag: geld(a.betrag),
				Zahlungsweg: a.zahlungsweg,
				Nachweis: a.nachweis,
				Position: a.position,
				Umlagefähig: a.umlagefaehig,
				Umlageschlüssel: a.schluessel
			})
		})
	})),
	lesen({
		id: "nk_konto_offen",
		titel: "Noch nicht übernommene Kosten",
		art: "lesen",
		beschreibung: "Listet für ein Abrechnungsjahr noch nicht in die Umlage übernommene Kosten mit Kennung K…, Betrag und vorgeschlagener Zuordnung. Ohne Kontodaten.",
		schema: object({ jahr }),
		lesen: (doc, a) => {
			const probe = kostenVorschau(doc, a.jahr);
			if ("fehler" in probe) return probe;
			const kurz = `${probe.zeilen.length} noch nicht übernommene Kosten für ${a.jahr}.`;
			const liste = probe.zeilen.slice(0, 100).map((u) => ({
				titel: kostenKennung(u),
				untertitel: kostenText(u)
			}));
			return {
				kurz,
				text: [kurz, ...liste.map((u) => `${u.titel}: ${u.untertitel}`)].join("\n"),
				liste
			};
		}
	}),
	schreiben("nk_kosten_uebernehmen", "Ausgewählte Kosten in die Umlage übernehmen", "Verwende nur ausdrücklich ausgewählte Kennungen aus nk_konto_offen. Keine Zuordnung erfinden, ungeklärte Zeilen offen lassen. Die Karte übernimmt bestätigte Kosten, führt aber keine Zahlung aus.", object({
		jahr,
		kennungen: array(pflicht).min(1).max(20)
	}), (doc, a) => {
		const probe = kostenVorschau(doc, a.jahr);
		if ("fehler" in probe) return probe;
		const kennungen = new Set(a.kennungen);
		const ausgewaehlt = probe.zeilen.filter((u) => kennungen.has(kostenKennung(u)));
		if (ausgewaehlt.length !== kennungen.size || ausgewaehlt.some((u) => !u.einheit || !u.position || !einheitFinden(doc, u.einheit))) return nein$3("Mindestens eine Auswahl ist überholt oder nicht eindeutig zugeordnet. Offene Kosten erneut prüfen; nichts übernommen.");
		const schluessel = new Set(ausgewaehlt.map((u) => u.schluessel));
		return {
			anwenden: (d, u) => nkKostenUebernehmen(d, {
				jahr: a.jahr,
				schluessel
			}, u),
			vorschau: () => ({
				titel: `Kosten übernehmen · ${a.jahr}`,
				zeilen: ausgewaehlt.map((u) => ({
					feld: kostenKennung(u),
					alt: "",
					neu: kostenText(u)
				}))
			})
		};
	}),
	{
		id: "nebenkosten_einfrieren",
		titel: "Nebenkostenabrechnung einfrieren",
		beschreibung: "Friert eine geprüfte Nebenkostenabrechnung für Einheit und Jahr ein. Nur mit Klick, kein Versand; Warnungen erscheinen vollständig auf der Bestätigungskarte.",
		schema: auswahl,
		art: "immerBestaetigen",
		nurPortalBetrieb: true,
		vorschauErneutPruefen: true,
		vorschau: (doc, a) => {
			const kopie = structuredClone(doc);
			const u = qaDatum();
			const probe = einfrieren(kopie, a, u);
			const warnungen = "fehler" in probe ? probe.warnungen ?? [] : [];
			const r = warnungen.length ? einfrieren(kopie, a, u, true) : probe;
			if ("fehler" in r) return r;
			if (r.neu + r.ersetzt === 0) return nein$3("Keine Abrechnung kann erstellt oder aktualisiert werden.");
			return {
				titel: `Abrechnung einfrieren · ${r.einheit} · ${a.jahr}`,
				zeilen: aenderungsZeilen({}, {
					Neu: String(r.neu),
					Ersetzt: String(r.ersetzt),
					Gesperrt: String(r.gesperrt),
					Umlagefähig: geld(r.umlagefaehig),
					Mieteranteile: geld(r.anteile),
					Vorauszahlungen: geld(r.vorauszahlungen),
					Leerstand: geld(r.leerstand),
					Kontrollrechnung: r.probe
				}),
				hinweis: [...warnungen, "Die Abrechnung wird gespeichert, aber nicht versendet."].join(" ")
			};
		},
		lauf: (a) => (d, u) => {
			const r = einfrieren(d, a, u, true);
			return "fehler" in r ? r : { bericht: `${r.neu} erstellt, ${r.ersetzt} ersetzt, ${r.gesperrt} unverändert.` };
		}
	},
	lesen({
		id: "nk_einheiten",
		titel: "Wirtschaftseinheiten",
		art: "lesen",
		beschreibung: "Listet vorhandene Wirtschaftseinheiten mit Namen, Adressen, Heizkostenart und Abrechnungsbeginn.",
		schema: object({}),
		lesen: (doc) => {
			const einheiten = nebenkostenDaten(doc).einheiten;
			const liste = einheiten.map((e) => ({
				titel: e.name,
				untertitel: [
					...e.adressen,
					e.heizart,
					e.abrechnungAb ? `ab ${zeit(e.abrechnungAb)}` : ""
				].filter(Boolean).join(" · "),
				sprung: sprung("einheiten")
			}));
			const kurz = einheiten.length ? `${einheiten.length} Wirtschaftseinheiten im Bestand.` : "Im Bestand gibt es noch keine Wirtschaftseinheiten.";
			return {
				kurz,
				text: [kurz, ...liste.map((e) => `${e.titel}: ${e.untertitel}`)].join("\n"),
				liste
			};
		}
	}),
	lesen({
		id: "nk_umlage",
		titel: "Umlage anzeigen",
		art: "lesen",
		beschreibung: "Listet Kosten und Beträge einer Wirtschaftseinheit für ein Jahr. Optional nach Position filtern. Die Kennung U… dient zur Änderung oder Aufteilung genau dieser Zeile.",
		schema: auswahl.extend({ position: position.optional() }),
		lesen: (doc, a) => nkUmlageAuskunft(doc, a.einheit, a.jahr, a.position)
	}),
	lesen({
		id: "nk_regeln",
		titel: "Umlageregeln anzeigen",
		art: "lesen",
		beschreibung: "Listet Umlageregeln in ihrer Reihenfolge mit Kennung R… für Änderungen. Die erste passende Regel gewinnt.",
		schema: object({}),
		lesen: (doc) => {
			const regeln = nebenkostenDaten(doc).regeln;
			const liste = regeln.map((r) => ({
				titel: `${r.such} · ${nkRegelKennung(r)}`,
				untertitel: [
					r.position,
					r.schluessel,
					r.umlagefaehig,
					r.nurHeizart,
					r.einheit ? `→ ${r.einheit}` : "",
					r.nurEinheiten.join(", "),
					r.nurBetraege,
					r.notiz
				].filter(Boolean).join(" · "),
				sprung: sprung("regeln")
			}));
			const kurz = regeln.length ? `${regeln.length} Umlageregeln. Die erste passende Regel gewinnt.` : "Im Bestand gibt es noch keine Umlageregeln.";
			return {
				kurz,
				text: [kurz, ...liste.map((r) => `${r.titel}: ${r.untertitel}`)].join("\n"),
				liste
			};
		}
	}),
	schreiben("nk_einheit_setzen", "Wirtschaftseinheit speichern", "Legt eine Wirtschaftseinheit mit Namen und Adressen an. Zum Bearbeiten den vorhandenen Namen als altName angeben. Angegebene Adressen ersetzen die bisherige Liste. Geänderte Adressen und eine mögliche Umbenennung zeigt die Karte.", object({
		name: pflicht,
		altName: optional,
		adressen: array(pflicht).min(1).max(100).optional(),
		heizart: _enum(HEIZARTEN).optional(),
		ab: datum.or(literal("")).optional(),
		suchbegriffe: optional,
		notiz: optional
	}), (doc, a) => {
		const alt = a.altName ? einheitFinden(doc, a.altName) : void 0;
		if (a.altName && !alt) return keineEinheit(a.altName);
		const adressen = a.adressen ?? alt?.adressen ?? [];
		const felder = {
			...a,
			altName: alt?.name,
			adressen,
			iban: alt?.iban,
			heizart: a.heizart ?? alt?.heizart,
			ab: a.ab ?? zeit(alt?.abrechnungAb ?? null),
			suchbegriffe: a.suchbegriffe ?? alt?.suchbegriffe,
			notiz: a.notiz ?? alt?.notiz
		};
		const werte = (e) => ({
			Wirtschaftseinheit: e?.name ?? "",
			Adressen: e?.adressen.join(" · ") ?? "",
			Heizkostenart: e?.heizart ?? "",
			"Abrechnung ab": zeit(e?.abrechnungAb ?? null),
			Suchbegriffe: e?.suchbegriffe ?? "",
			Notiz: e?.notiz ?? ""
		});
		return {
			anwenden: (d, u) => nkEinheitSpeichern(d, felder, u),
			vorschau: (probe) => ({
				titel: `${a.name} · Wirtschaftseinheit speichern`,
				zeilen: aenderungsZeilen(werte(alt), werte(einheitFinden(probe, a.name))),
				...alt && alt.name !== a.name ? { hinweis: "Umlagezeilen werden auf den neuen Namen der Wirtschaftseinheit umgestellt." } : {}
			})
		};
	}),
	schreiben("nk_umlage_setzen", "Umlagezeile zuordnen", "Ändert eine vorhandene Umlagezeile. kennung aus nk_umlage verwenden. Position, Umlagefähigkeit, Umlageschlüssel, Einheit, Objekt oder Jahr angeben. Ein Objekt muss zur Wirtschaftseinheit gehören.", umlageFelder.extend({ kennung: pflicht }), (doc, { kennung, ...a }) => {
		const alt = umlagezeile(doc, kennung);
		if (!alt) return alteUmlage();
		if (Object.keys(a).length === 0) return nein$3("Bitte gib an, welches Feld in der Umlage geändert werden soll.");
		const e = a.einheit ?? alt.einheit;
		const einheit = e ? einheitFinden(doc, e) : void 0;
		if (e && !einheit) return keineEinheit(e);
		const objekt = (a.objekt ?? alt.objekt).replace(/^-$/, "");
		if (a.schluessel === "DIREKT" && !objekt) return nein$3("Für den Schlüssel Direkt brauchst du eine Wohnung.");
		if (a.schluessel && a.schluessel !== "DIREKT" && objekt) return nein$3("Entferne in derselben Änderung die direkte Zuordnung zur Wohnung, wenn du den Betrag anders verteilen willst.");
		if (objekt && (a.objekt !== void 0 || a.einheit !== void 0) && !objektInEinheit(doc, objekt, e)) return nein$3(`Die Wohnung „${objekt}“ gehört nicht zu „${e}“. Wähle eine passende Wohnung oder die ganze Einheit.`);
		const felder = {
			...a,
			...a.einheit !== void 0 ? { einheit: einheit?.name ?? "" } : {}
		};
		return {
			anwenden: (d, u) => nkUmlageSetzen(d, alt.zeile, felder, u),
			vorschau: (probe) => {
				const neu = nebenkostenDaten(probe).umlage.find((x) => x.zeile === alt.zeile);
				return {
					titel: umlageTitel(alt),
					zeilen: aenderungsZeilen(uWerte(alt), uWerte(neu))
				};
			}
		};
	}),
	schreiben("nk_umlage_aufteilen", "Umlagezeile aufteilen", "Teilt eine Umlagezeile in 2–20 Teilbeträge. kennung aus nk_umlage. Je Teil betrag, optional einheit, objekt, jahr, position, schluessel, umlagefaehig. Die Teile müssen den ursprünglichen Betrag ergeben.", object({
		kennung: pflicht,
		teile: array(umlageFelder.extend({ betrag })).min(2).max(20)
	}), (doc, a) => {
		const alt = umlagezeile(doc, a.kennung);
		if (!alt) return alteUmlage();
		for (const t of a.teile) if (t.objekt && !objektInEinheit(doc, t.objekt, t.einheit || alt.einheit)) return nein$3(`Die Wohnung „${t.objekt}“ gehört nicht zu „${t.einheit || alt.einheit}“. Prüfe die Aufteilung.`);
		const bislang = new Set(nebenkostenDaten(doc).umlage.map((u) => u.zeile));
		return {
			anwenden: (d, u) => nkUmlageAufteilen(d, alt.zeile, a.teile, u),
			vorschau: (probe) => ({
				titel: `${umlageTitel(alt)} · aufteilen`,
				zeilen: nebenkostenDaten(probe).umlage.filter((u) => u.zeile === alt.zeile || !bislang.has(u.zeile)).map((u, i) => ({
					feld: `Teil ${i + 1}`,
					alt: i === 0 ? geld(alt.betrag) : "",
					neu: [
						geld(u.betrag),
						u.einheit,
						u.objekt,
						u.jahr,
						u.position,
						u.umlageschluessel,
						u.umlagefaehig ? "umlagefähig" : "nicht umlagefähig"
					].filter(Boolean).join(" · ")
				}))
			})
		};
	}),
	schreiben("nk_regel_setzen", "Umlageregel speichern", "Legt eine Regel für künftige Kosten an. Zum Bearbeiten kennung aus nk_regeln angeben. such ist der Suchbegriff. Die oberste passende Regel gewinnt. Bei Aktualisierung bleiben nicht genannte Werte erhalten.", umlageFelder.pick({
		einheit: true,
		position: true,
		schluessel: true,
		umlagefaehig: true
	}).extend({
		kennung: optional,
		such: optional,
		nurEinheiten: array(pflicht).max(100).optional(),
		nurBetraege: optional,
		nurHeizart: _enum(HEIZARTEN).or(literal("")).optional(),
		notiz: optional
	}), (doc, { kennung, ...a }) => {
		const regeln = nebenkostenDaten(doc).regeln;
		const alt = kennung ? regeln.find((r) => nkRegelKennung(r).toLowerCase() === kennung.toLowerCase()) : void 0;
		if (kennung && !alt) return nein$3("Die Regel hat sich geändert oder ist nicht mehr da. Zeige die Umlageregeln erneut an.");
		const felder = {
			...alt,
			...a,
			such: a.such ?? alt?.such ?? ""
		};
		if (!felder.such) return nein$3("Bitte gib einen Suchbegriff für die Umlageregel an.");
		const vergleich = (r) => [
			r.such.toLowerCase(),
			r.nurHeizart || "",
			[...r.nurEinheiten ?? []].map(nkNorm$1).sort().join(","),
			(r.nurBetraege || "").replace(/\s/g, "")
		].join("|");
		if (regeln.some((r) => r.zeile !== alt?.zeile && vergleich(r) === vergleich(felder))) return nein$3("Eine Regel mit demselben Suchbegriff und denselben Filtern ist schon vorhanden. Wähle sie aus den Umlageregeln aus.");
		const werte = (r) => ({
			Suchbegriff: r?.such ?? "",
			Position: r?.position ?? "",
			Umlageschlüssel: r?.schluessel ?? "",
			Umlagefähig: r?.umlagefaehig ?? "",
			"Nur Heizkostenart": r?.nurHeizart ?? "",
			"Umhängen auf": r?.einheit ?? "",
			"Nur Wirtschaftseinheiten": r?.nurEinheiten.join(", ") ?? "",
			"Nur Beträge": r?.nurBetraege ?? "",
			Notiz: r?.notiz ?? ""
		});
		return {
			anwenden: (d, u) => nkRegelSetzen(d, alt?.zeile ?? null, felder, u),
			vorschau: (probe) => {
				const danach = nebenkostenDaten(probe).regeln;
				const neu = alt ? danach.find((r) => r.zeile === alt.zeile) : danach.at(-1);
				return {
					titel: `${felder.such} · Umlageregel speichern`,
					zeilen: aenderungsZeilen(werte(alt), werte(neu)),
					hinweis: "Bei mehreren Treffern gilt die oberste Regel."
				};
			}
		};
	}),
	schreiben("nk_vorauszahlung_setzen", "Vorauszahlung erfassen", "Erfasst die monatliche Nebenkostenvorauszahlung für eine Wohnung ab einem Datum. objNr über suchen nachschlagen. Falls mvId genannt wird, muss sie zu dieser Wohnung gehören.", object({
		objNr: pflicht,
		ab: datum,
		betrag: betrag.refine((n) => n >= 0),
		mvId: optional,
		grund: optional
	}), (doc, a) => {
		const objekt = objektNr(doc, a.objNr);
		if (!objekt) return nein$3(`Die Wohnung „${a.objNr}“ gibt es nicht. Suche zuerst die genaue Objektnummer.`);
		const ab = vbaDatum(a.ab);
		const vertraege = [...doc.sheets.DATEN.rows, ...doc.sheets.ARCHIV.rows];
		const treffer = mvsFuerObjekt(objektMvIndex(vertraege), objekt).filter((v) => isActiveOn(tenancyStart(v), tenancyEnd(v), ab));
		const mv = a.mvId ? treffer.find((v) => toText(v.id).toUpperCase() === a.mvId.toUpperCase()) : treffer[0];
		if (a.mvId && !mv) return nein$3("Dieses Mietverhältnis passt am gewählten Datum nicht zur Wohnung. Prüfe Mietvertrag, Datum und Objektnummer.");
		if (!a.mvId && treffer.length > 1) return nein$3(`Für diese Wohnung laufen mehrere passende Mietverhältnisse: ${treffer.map((v) => `${mietername(v)} (${v.id})`).join(", ")}. Gib die gewünschte MV-ID an.`);
		const objNr = toText(mv?.obj || objekt.col1);
		const stufe = buildNkVorausIndex(doc).get(objNr.toUpperCase())?.findLast((v) => dateKey(v.ab) <= dateKey(ab));
		return {
			anwenden: (d, u) => nkVorauszahlungSetzen(d, {
				...a,
				objNr,
				mvId: mv ? toText(mv.id) : void 0
			}, u),
			vorschau: () => ({
				titel: `${mv ? mietername(mv) + " · " : ""}${objNr} · Vorauszahlung ab ${zeit(ab)}`,
				zeilen: [{
					feld: "Vorauszahlung pro Monat",
					alt: geld(stufe?.betrag ?? (mv ? Number(mv.nk) : void 0)),
					neu: geld(a.betrag)
				}],
				hinweis: "Die Historie gilt für die Wohnung. Weitere bereits gespeicherte Stufen behalten ihr Gültigkeitsdatum."
			})
		};
	}),
	schreiben("nk_personen_setzen", "Personenanzahl erfassen", "Erfasst die Personenanzahl eines Mietverhältnisses ab einem Datum für den Umlageschlüssel Personen. mvId zuerst über suchen nachschlagen.", object({
		mvId: pflicht,
		ab: datum,
		anzahl: number().int().positive(),
		grund: optional
	}), (doc, a) => {
		const mv = mvZeile(doc, a.mvId);
		if (!mv) return nein$3(`Das Mietverhältnis „${a.mvId}“ gibt es nicht. Suche zuerst nach dem Mieter.`);
		const ab = vbaDatum(a.ab);
		const beginn = vbaDatum(mv.beginn);
		const ende = vbaDatum(mv.ende);
		if (beginn && dateKey(ab) < dateKey(beginn) || ende && dateKey(ab) > dateKey(ende)) return nein$3("Das Datum liegt außerhalb des Mietverhältnisses. Prüfe den Gültigkeitsbeginn.");
		return {
			anwenden: (d, u) => nkPersonenSetzen(d, {
				...a,
				mvId: toText(mv.id)
			}, u),
			vorschau: () => ({
				titel: `${mietername(mv)} · ${toText(mv.obj)} · Personen ab ${zeit(ab)}`,
				zeilen: [{
					feld: "Personen",
					alt: String(personenAmStichtag(mv, ab, buildPersonenIndex(doc))),
					neu: String(a.anzahl)
				}]
			})
		};
	}),
	schreiben("nk_extern_setzen", "Externe Einzelabrechnung erfassen", "Erfasst einen Betrag aus der externen Einzelabrechnung je Wirtschaftseinheit, Jahr und Mietverhältnis. mvId aus nk_vorschau verwenden, oder ausdrücklich LEER für Leerstand. Optional Zeitraum und Quelle angeben.", auswahl.extend({
		mvId: pflicht,
		betrag,
		von: datum.optional(),
		bis: datum.optional(),
		quelle: optional
	}), (doc, a) => {
		const e = einheitFinden(doc, a.einheit);
		if (!e) return keineEinheit(a.einheit);
		if (a.von && a.bis && dateKey(vbaDatum(a.von)) > dateKey(vbaDatum(a.bis))) return nein$3("Das Ende des Zeitraums liegt vor dem Beginn.");
		const leer = a.mvId.toUpperCase() === NKX_LEER;
		const mv = leer ? void 0 : nkVorschau(doc, e.name, a.jahr, buildNkVorausIndex(doc)).mietverhaeltnisse.find((m) => m.mvId.toUpperCase() === a.mvId.toUpperCase());
		if (!leer && !mv) return nein$3("Dieses Mietverhältnis ist in der Abrechnung für die Wirtschaftseinheit und das Jahr nicht enthalten.");
		const mvId = mv?.mvId ?? "LEER";
		const alt = externZeilen(doc, e.name, a.jahr).find((x) => x.mvId.toUpperCase() === mvId.toUpperCase());
		const felder = {
			...a,
			einheit: e.name,
			mvId,
			objekt: mv?.objekt,
			name: mv?.mieter || "Leerstand",
			von: a.von ?? (alt?.von || zeit(mv?.von ?? null)),
			bis: a.bis ?? (alt?.bis || zeit(mv?.bis ?? null)),
			quelle: a.quelle ?? alt?.quelle
		};
		return {
			anwenden: (d, u) => nkExternSetzen(d, felder, u),
			vorschau: () => ({
				titel: `${felder.name} · ${e.name} · externe Abrechnung ${a.jahr}`,
				zeilen: aenderungsZeilen({
					Betrag: geld(alt?.betrag),
					Von: alt?.von ?? "",
					Bis: alt?.bis ?? "",
					Quelle: alt?.quelle ?? ""
				}, {
					Betrag: geld(a.betrag),
					Von: felder.von,
					Bis: felder.bis,
					Quelle: felder.quelle ?? ""
				})
			})
		};
	}),
	schreiben("nk_zaehler_setzen", "Verbrauch oder Zählerstände erfassen", "Erfasst je Wirtschaftseinheit, Jahr, Objektnummer und Art entweder den direkten Verbrauch oder beide Zählerstände. Ohne von/bis gilt der ganze Zeitraum. Für 70/30-Heizkosten muss die Einheit auf ZAEHLER_70 stehen.", auswahl.extend({
		objNr: pflicht,
		art: _enum(VERBRAUCH_ARTEN),
		nummer: optional,
		von: datum.optional(),
		bis: datum.optional(),
		verbrauch: number().finite().nonnegative().optional(),
		standAlt: number().finite().nonnegative().optional(),
		standNeu: number().finite().nonnegative().optional()
	}), (doc, a) => {
		const e = einheitFinden(doc, a.einheit);
		if (!e) return keineEinheit(a.einheit);
		const objekt = objektNr(doc, a.objNr);
		if (!objekt || !objektInEinheit(doc, a.objNr, e.name)) return nein$3("Die Wohnung gehört nicht eindeutig zu dieser Wirtschaftseinheit.");
		const von = a.von ? vbaDatum(a.von) : null;
		const bis = a.bis ? vbaDatum(a.bis) : null;
		if (von && bis && dateKey(von) > dateKey(bis)) return nein$3("Der Beginn der Ablesung liegt nach ihrem Ende.");
		const objNr = toText(objekt.col1);
		const gleicheAblesung = ablesungen(doc, e.name, a.jahr).filter((z) => objektSchluessel(z.objekt) === objektSchluessel(objNr) && z.art === a.art && z.nummer === (a.nummer ?? "") && (z.von ? dateKey(z.von) : null) === (von ? dateKey(von) : null) && (z.bis ? dateKey(z.bis) : null) === (bis ? dateKey(bis) : null));
		if (gleicheAblesung.length > 1) return nein$3("Mehrere Ablesungen passen. Bitte zuerst die doppelten Einträge prüfen.");
		const alt = gleicheAblesung[0];
		return {
			anwenden: (d, u) => nkZaehlerSetzen(d, alt?.zeile ?? null, {
				...a,
				einheit: e.name,
				objNr
			}, u),
			vorschau: () => ({
				titel: `Ablesung · ${e.name} · ${a.jahr} · ${objNr}`,
				zeilen: [
					{
						feld: "Zählerart",
						alt: "",
						neu: a.art
					},
					{
						feld: "Zählernummer",
						alt: alt?.nummer ?? "",
						neu: a.nummer ?? ""
					},
					{
						feld: "Zeitraum",
						alt: "",
						neu: `${a.von ?? "Abrechnungsbeginn"} bis ${a.bis ?? "Abrechnungsende"}`
					},
					{
						feld: "Verbrauch",
						alt: String(alt?.menge ?? ""),
						neu: String(a.verbrauch ?? a.standNeu - a.standAlt)
					}
				]
			})
		};
	}),
	lesen({
		id: "nk_vorschau",
		titel: "Nebenkosten berechnen",
		art: "lesen",
		beschreibung: "Berechnet die Nebenkosten-Vorschau je Wirtschaftseinheit und Jahr. Zeigt umlagefähige und ausgeschlossene Kosten, den Leerstandsanteil der Eigentümer, die Beträge je Mietverhältnis und die Kontrollrechnung.",
		schema: auswahl,
		lesen: (doc, a) => {
			const e = einheitFinden(doc, a.einheit);
			if (!e) return keineEinheit(a.einheit);
			const v = nkVorschau(doc, e.name, a.jahr, buildNkVorausIndex(doc));
			const kurz = `${v.einheit} · ${v.jahr}: Umlagefähige Kosten ${geld(v.summeUmlagefaehig)}, nicht umlagefähig ${geld(v.nichtUmlagefaehig)}, Leerstandsanteil ${geld(v.leerstand)}. ${geld(v.summeAnteile)} Mieteranteile, ${geld(v.summeVorauszahlungen)} Vorauszahlungen. ${v.probeBestanden ? "Kontrollrechnung bestanden." : "Kontrollrechnung mit Abweichung."}`;
			const ergebnis = (betrag) => betrag < 0 ? `${geld(-betrag)} Guthaben` : betrag > 0 ? `${geld(betrag)} Nachzahlung` : "0,00 € ausgeglichen";
			const liste = [
				...v.kosten.map((p) => ({
					titel: p.position,
					untertitel: [p.schluessel, p.objekt].filter(Boolean).join(" · "),
					wert: geld(p.betrag),
					sprung: sprung("vorschau")
				})),
				...v.mietverhaeltnisse.map((m) => ({
					titel: m.mieter,
					untertitel: `${m.mvId} · ${m.objekt} · ${geld(m.anteil)} Anteil · ${geld(m.vorauszahlung)} vorausgezahlt`,
					wert: ergebnis(m.ergebnis),
					sprung: sprung("vorschau")
				})),
				...v.hinweise.map((titel) => ({
					titel,
					untertitel: "Prüfhinweis",
					sprung: sprung("vorschau")
				}))
			];
			return {
				kurz,
				text: [kurz, ...liste.map((z) => [
					z.titel,
					z.untertitel,
					"wert" in z ? z.wert : ""
				].filter(Boolean).join(" · "))].join("\n"),
				liste
			};
		}
	})
];
function objektInEinheit(doc, nr, einheit) {
	const objekt = objektNr(doc, nr);
	const e = einheitFinden(doc, einheit);
	return !!objekt && !!e && e.adressen.some((a) => nkNorm$1(objekt.Adresse) === nkNorm$1(a));
}

// ../Portal-ki/lib/chat/hausUmbenennen.ts
function pruefen(doc, args) {
	const namen = [...new Set((doc.sheets.OBJEKTE?.rows ?? []).map((r) => String(r.Haus ?? "").trim()).filter(Boolean))];
	const alt = args.haus.trim();
	const neu = args.neuerName.trim();
	const altKey = objektSchluessel(alt);
	const neuKey = objektSchluessel(neu);
	if (!altKey || !neuKey) return { fehler: "Hausnamen brauchen mindestens einen Buchstaben oder eine Ziffer im Objektschlüssel." };
	if (!namen.includes(alt)) return { fehler: "Bitte den genauen Hausnamen aus der Häuserliste verwenden." };
	if (namen.some((name) => name !== alt && objektSchluessel(name) === altKey)) return { fehler: "Der bisherige Name ist nicht eindeutig. Keine Umbenennung vorgenommen." };
	if (alt === neu) return { fehler: "Der neue Name ist unverändert." };
	if (namen.some((name) => name !== alt && objektSchluessel(name) === neuKey)) return { fehler: "Den neuen Hausnamen gibt es schon." };
	return {
		alt,
		neu
	};
}
function hausUmbenennenVorschau(doc, args) {
	const p = pruefen(doc, args);
	if ("fehler" in p) return p;
	return {
		titel: "Haus umbenennen",
		zeilen: [{
			feld: "Hausname",
			alt: p.alt,
			neu: p.neu
		}],
		hinweis: "Die verknüpften Hausbezüge ziehen mit. Adresse und Objektnummern bleiben unverändert."
	};
}
const hausUmbenennenLauf = (args) => (doc, umgebung) => {
	const p = pruefen(doc, args);
	return "fehler" in p ? p : hausAendern(doc, p.alt, { haus: p.neu }, umgebung);
};

// ../Portal-ki/lib/calc/dokumente.ts
/**
* Dokumente (Vertraege, Pruefberichte, Rechnungen) - nur im Portal.
*
* Die Datei selbst liegt neben dem Datenbestand im Ordner „Dokumente“ (lokal
* auf der Festplatte, sonst im OneDrive-App-Ordner), geordnet nach Bereich und
* Frist. Im Datenbestand steht nur der Verweis: Blatt DOKUMENTE, eine Zeile je
* Datei. So bleibt die JSON-Datei klein, und die Dateien lassen sich auch ohne
* Portal im Explorer finden.
*
* Entfernen heisst: die Datei wandert nach „Dokumente/Papierkorb“, die Zeile
* bleibt mit „Entfernt am“ und dem alten Pfad („Ursprung“) stehen - so laesst
* sie sich zurueckholen. Geloescht wird im Portal nichts.
*/
const DOKUMENTE = "DOKUMENTE";
const BEZUG_NAME = {
	MV: "Mietverhältnis",
	WOHNUNG: "Wohnung / Stellplatz",
	HAUS: "Haus",
	KOSTEN: "Beleg zu Kosten",
	PRUEFUNG: "Prüffrist",
	VERTRAG: "Dienstleistervertrag"
};
/** Alle Zeilen, auch die im Papierkorb. Für Listen `aktiveDokumente` oder `dokumenteZu` nehmen. */
function dokumente(doc) {
	return (doc.sheets["DOKUMENTE"]?.rows ?? []).map((r) => ({
		id: toText(r["Dok-ID"]),
		bezug: toText(r.Bezug).toUpperCase(),
		bezugId: toText(r["Bezug-ID"]),
		art: toText(r.Art),
		titel: toText(r.Titel),
		datei: toText(r.Datei),
		datum: toText(r.Datum),
		hochgeladen: toText(r["Hochgeladen am"]),
		benutzer: toText(r.Benutzer),
		notiz: toText(r.Notiz),
		entfernt: toText(r["Entfernt am"]),
		ursprung: toText(r.Ursprung),
		zeile: r._row ?? 0
	})).filter((d) => d.datei).sort((a, b) => sortierDatum(b) - sortierDatum(a));
}
const sortierDatum = (d) => {
	const t = parseCellDate(d.datum) ?? parseCellDate(d.hochgeladen);
	return t ? dateKey(t) : 0;
};
const aktiveDokumente = (doc) => dokumente(doc).filter((d) => !d.entfernt);
/** Anzahl der Dokumente je Bezug-ID einer Art - für Zähler in Listen (eine Rechnung statt einer je Zeile). */
function dokumentAnzahlJe(doc, bezug) {
	const je = /* @__PURE__ */ new Map();
	for (const d of aktiveDokumente(doc)) {
		if (d.bezug !== bezug) continue;
		const k = d.bezugId.toUpperCase();
		je.set(k, (je.get(k) ?? 0) + 1);
	}
	return je;
}
/**
* Braucht diese Kostenzeile einen Beleg, der fehlt? Nur umlagefähige Kosten mit Betrag - die sieht der Mieter in der
* Abrechnung und darf die Rechnung dazu einsehen. Mit `anzahl` aus `dokumentAnzahlJe(doc, "KOSTEN")`.
*/
function belegFehlt(z, anzahl) {
	return z.umlagefaehig && Math.abs(z.betrag) >= .005 && !anzahl.get(z.schluessel.trim().toUpperCase());
}

// ../Portal-ki/lib/calc/vertragsende.ts
/**
* Anstehende Uebergaben - die Auswertung hinter dem VERTRAGSENDE-Tab
* (Mod_Vertragsende.VertragsendeAktualisieren).
*
* Zwei getrennte Listen, weil zwei verschiedene Fragen dahinter stehen:
*
* - **Auszug** (Status IN HOUSE oder AUSZUG): Wann ist die Wohnung wieder
*   frei, und ist die Kaution schon zurueck? Beim Auszug sagt "bezahlt"
*   naemlich wenig - bezahlt ist sie fast immer, offen ist die Rueckzahlung.
* - **Einzug** (Status EINZUG): Wann kommt der neue Mieter, und ist die
*   Kaution vorher da?
*
* Massgeblich ist das Uebergabedatum (ue_a/ue_e); fehlt es, rechnet Excel mit
* Vertragsende bzw. Vertragsbeginn. Ein unbefristeter Vertrag ohne
* Uebergabetermin ("ende": "OFFEN") taucht deshalb gar nicht auf.
*/
const FENSTER_STANDARD = 90;
function dringlichkeit(tage) {
	if (tage < 0) return "ueberfaellig";
	if (tage <= 30) return "dringend";
	if (tage <= 60) return "bald";
	return "planbar";
}
/**
* Kautionsspalte des Tabs.
*
* Beim Auszug zaehlt zuerst der Rueckzahlungsstatus (kbez), beim Einzug nur,
* ob das Geld da ist. TEILWEISE ist dabei *nicht* dasselbe wie
* TEILRUECKZAHLUNG: das eine heisst teilweise eingezahlt, das andere
* teilweise zurueckgezahlt (Mod_Import).
*/
function kautionsStand(mv, art) {
	const gesamt = toNumber(mv.kaut);
	const bezahlt = toNumber(mv.kbetrag);
	const offen = Math.max(0, gesamt - bezahlt);
	const kbez = toText(mv.kbez).toUpperCase();
	if (art === "auszug" && kbez === "ZURUECKGEZAHLT") return {
		lage: "zurueckgezahlt",
		gesamt,
		bezahlt,
		offen,
		label: "Zurückgezahlt"
	};
	if (art === "auszug" && kbez === "TEILRUECKZAHLUNG") return {
		lage: "teilrueckzahlung",
		gesamt,
		bezahlt,
		offen,
		label: "Teilrückzahlung"
	};
	if (gesamt <= 0) return {
		lage: "keine",
		gesamt,
		bezahlt,
		offen,
		label: "—"
	};
	if (offen <= .01) return {
		lage: "bezahlt",
		gesamt,
		bezahlt,
		offen,
		label: "Bezahlt"
	};
	return {
		lage: "offen",
		gesamt,
		bezahlt,
		offen,
		label: "offen"
	};
}
function baue(mv, art, heute) {
	const uebergabe = parseCellDate(art === "auszug" ? mv.ue_a : mv.ue_e);
	const vertragsdatum = parseCellDate(art === "auszug" ? mv.ende : mv.beginn);
	const stichtag = uebergabe ?? vertragsdatum;
	if (!stichtag) return null;
	const tage = daysBetween(heute, stichtag);
	return {
		art,
		mv,
		mvId: mv.id,
		mieter: mieterName(mv),
		objekt: toText(mv.obj),
		haus: toText(mv.haus),
		vertragsdatum,
		uebergabe,
		stichtag,
		tage,
		dringlichkeit: dringlichkeit(tage),
		kaution: kautionsStand(mv, art),
		notiz: toText(mv.not)
	};
}
/**
* Alle Uebergaben bis `fenster` Tage in der Zukunft, aufsteigend nach
* Restzeit. `fenster: null` = ALLE.
*
* Nach hinten gibt es bewusst keine Grenze: ein Termin, der vorbei ist und
* bei dem noch etwas offen steht, bleibt stehen, bis er erledigt ist.
*/
function uebergaben(doc, fenster = 90, heute = todayDate()) {
	const grenze = fenster ?? Number.POSITIVE_INFINITY;
	const auszuege = [];
	const einzuege = [];
	for (const mv of doc.sheets.DATEN.rows) {
		if (!toText(mv.id)) continue;
		const status = toText(mv.status).toUpperCase();
		const art = status === "IN HOUSE" || status === "AUSZUG" ? "auszug" : status === "EINZUG" ? "einzug" : null;
		if (!art) continue;
		const eintrag = baue(mv, art, heute);
		if (!eintrag || eintrag.tage > grenze) continue;
		if (art === "auszug") auszuege.push(eintrag);
		else einzuege.push(eintrag);
	}
	const nachRestzeit = (a, b) => a.tage - b.tage;
	return {
		auszuege: auszuege.sort(nachRestzeit),
		einzuege: einzuege.sort(nachRestzeit)
	};
}

// ../Portal-ki/lib/hilfe/artikel.ts
const IM_EXCEL_ANLEGEN = "Im Excel-Betrieb wird das in der Mappe angelegt – das Portal zeigt es nach dem nächsten Abgleich.";
const IM_EXCEL_VORMERKEN = "Im Excel-Betrieb merkt das Portal den Vorgang nur vor; gebucht wird beim nächsten Abgleich in der Mappe.";
const HILFE_ARTIKEL = [
	{
		id: "erste-schritte",
		titel: "Wie fange ich an?",
		fragen: [
			"Wie fange ich an?",
			"Was muss ich als Erstes machen?",
			"Wo starte ich?",
			"Einrichtung Schritt für Schritt"
		],
		stichworte: [
			"anfang",
			"start",
			"einrichten",
			"einführung",
			"reihenfolge",
			"neu",
			"leer",
			"loslegen",
			"tour"
		],
		antwort: "Die Reihenfolge ergibt sich aus den Daten: erst die Häuser mit ihren Wohnungen, dann die Mietverhältnisse, dann die Wirtschaftseinheit für die Nebenkosten. Danach liest du Kontoauszüge ein, ordnest die Zahlungen zu und kannst am Jahresende die Nebenkostenabrechnung erstellen. Im Assistenten (Knopf unten rechts oder Alt+C) siehst du unter „Erste Schritte“, was schon erledigt ist.",
		ziel: "objekte.haus-anlegen",
		weitere: [
			"haus-anlegen",
			"mv-anlegen",
			"wirtschaftseinheit"
		],
		seiten: ["/dashboard"]
	},
	{
		id: "speichern",
		titel: "Wie wird gespeichert?",
		fragen: [
			"Wie speichere ich?",
			"Wird automatisch gespeichert?",
			"Änderungen verwerfen",
			"Warum steht Erst die offenen Änderungen speichern?"
		],
		stichworte: [
			"speichern",
			"sichern",
			"automatisch",
			"verwerfen",
			"vorgemerkt",
			"offene änderungen",
			"strg+s",
			"rückgängig"
		],
		antwort: "Änderungen in Feldern und vorgemerkte Vorgänge werden etwa fünf Sekunden nach der letzten Eingabe von selbst gespeichert. Oben rechts zeigt „Speichern (n)“, wie viele noch offen sind – ein Klick darauf (oder Strg+S) speichert sofort, dort kannst du auch „Alle verwerfen“. Masken mit „Übernehmen“ oder „Anlegen“ speichern direkt; sie warten, bis offene Änderungen gespeichert sind („Erst die offenen Änderungen speichern.“).",
		ziel: "speichern",
		seiten: ["*"]
	},
	{
		id: "nichts-aendern",
		titel: "Warum kann ich nichts ändern?",
		fragen: [
			"Warum kann ich nichts ändern?",
			"Speichern wird abgelehnt",
			"Warum fehlen die Knöpfe zum Anlegen?",
			"Lesemodus"
		],
		stichworte: [
			"gesperrt",
			"nur lesen",
			"lesemodus",
			"abgelehnt",
			"fehlt",
			"rechte",
			"lizenz",
			"keine lizenz",
			"schreibschutz",
			"ausgegraut"
		],
		antwort: "Dafür gibt es drei Gründe: Dein Zugang ist „Nur lesen“ – mehr Rechte vergibt der Inhaber. Oder für diesen Bestand ist keine gültige Lizenz eingetragen – dann läuft das Portal im Lesemodus, der Streifen oben sagt es. Oder die Datei läuft nicht im Portal-Betrieb, dann fehlen die Knöpfe zum Anlegen.",
		ziel: "einstellungen.lizenz",
		weitere: ["lizenz", "nutzer"],
		seiten: ["*", "/einstellungen"],
		imExcelBetrieb: "Diese Datei läuft im Excel-Betrieb: Angelegt und gebucht wird in der Mappe. Umstellen geht unter Wartung & Protokoll → „Portal als Hauptsystem“."
	},
	{
		id: "lizenz",
		titel: "Lizenz eintragen",
		fragen: [
			"Wo trage ich die Lizenz ein?",
			"Lizenzschlüssel eingeben",
			"Was ist die Bestand-ID?",
			"Lizenz abgelaufen"
		],
		stichworte: [
			"lizenz",
			"schlüssel",
			"lizenzschlüssel",
			"bestand-id",
			"freischalten",
			"aktivieren",
			"il1",
			"abgelaufen",
			"verlängern"
		],
		antwort: "Unter Einstellungen → „Lizenz“. Hat der Bestand noch keine Bestand-ID, klickst du zuerst „Bestand-ID vergeben“ und schickst sie mit „Kopieren“ an uns. Den Lizenzschlüssel aus unserer Mail fügst du dann in das Feld ein und klickst „Lizenz eintragen“. Arbeitest du mit Kundenkonto, kommt die Lizenz über die Anmeldung – dann steht dort „Jetzt verbinden“.",
		schritte: [
			"Einstellungen öffnen (Taste G)",
			"„Bestand-ID vergeben“ und „Kopieren“",
			"Schlüssel aus der Mail einfügen",
			"„Lizenz eintragen“"
		],
		ziel: "einstellungen.lizenz",
		seiten: ["/einstellungen"]
	},
	{
		id: "absender",
		titel: "Absender und Bankverbindung",
		fragen: [
			"Wo trage ich meinen Absender ein?",
			"Bankverbindung für Schreiben",
			"Briefkopf ändern",
			"Steuernummer eintragen"
		],
		stichworte: [
			"absender",
			"briefkopf",
			"bank",
			"iban",
			"bic",
			"firma",
			"adresse",
			"steuernummer",
			"ust-idnr",
			"schreiben",
			"mahnung"
		],
		antwort: "Unter Einstellungen → „Absender und Bankverbindung“. Firma, Straße sowie PLZ und Ort sind Pflicht – ohne sie geht kein Schreiben heraus. Die Steuernummer brauchst du nur, wenn ein Gewerbemieter zur Umsatzsteuer optiert hat. Unten „Speichern“ nicht vergessen: Die Angaben gelten für den geöffneten Datenbestand und liegen in diesem Browser – ein neuer Bestand beginnt leer, auf einem zweiten Rechner trägst du sie dort einmal neu ein.",
		ziel: "einstellungen.absender",
		weitere: ["email-versand"],
		seiten: ["/einstellungen"]
	},
	{
		id: "email-versand",
		titel: "E-Mail-Versand einstellen",
		fragen: [
			"Wie verschicke ich E-Mails?",
			"Antwortadresse ändern",
			"Betreff der Mails",
			"Kopie an mich selbst"
		],
		stichworte: [
			"mail",
			"e-mail",
			"versand",
			"betreff",
			"antwortadresse",
			"kopie",
			"blindkopie",
			"grußformel",
			"gesendete"
		],
		antwort: "Unter Einstellungen → „E-Mail-Versand“ legst du Antwortadresse, Kopie und Blindkopie, die Betreffzeile und die Grußformel fest. Verschickt wird über das angemeldete Microsoft-Konto – es ist auch der Absender. Per Mail gehen heute Mahnbriefe und Terminanfragen an Firmen.",
		ziel: "einstellungen.mail",
		weitere: [
			"absender",
			"mahnen",
			"nachrichten"
		],
		seiten: ["/einstellungen"]
	},
	{
		id: "nachrichten",
		titel: "Wo sehe ich, was ich verschickt habe?",
		fragen: [
			"Wo sind meine verschickten Mahnungen?",
			"Was habe ich dem Mieter geschickt?",
			"Gesendete Schreiben ansehen",
			"Nachrichten"
		],
		stichworte: [
			"nachrichten",
			"verschickt",
			"gesendet",
			"postausgang",
			"kopie",
			"schreiben",
			"briefe",
			"mitteilungen"
		],
		antwort: "Unter Nachrichten (Taste M) steht alles, was hinausging: Mahnungen per Mail oder Brief, Nebenkostenabrechnungen (sobald „Als verschickt setzen“ gedrückt ist), Hausgeld-Mahnungen und Terminanfragen – mit Weg, Empfänger und einer Kopie zum Ansehen. Beim Mietverhältnis zeigt der Reiter „Nachrichten“ nur dessen Schreiben. Wurde ein Entwurf nur im Mailprogramm geöffnet, steht er als „nicht bestätigt“ da, bis du „Verschickt“ oder „Nicht verschickt“ klickst. Nach dem Drucken einer Mahnung fragt das Portal, ob sie per Post hinausgeht. Festgehalten wird im Portal-Betrieb; Antworten der Mieter kommen später dazu.",
		ziel: "nachrichten",
		weitere: ["mahnen", "email-versand"],
		seiten: ["/nachrichten"]
	},
	{
		id: "einstellungen",
		titel: "Was steht in den Einstellungen?",
		fragen: ["Wo sind die Einstellungen?", "Was kann ich einstellen?"],
		stichworte: [
			"einstellungen",
			"einstellen",
			"konfiguration",
			"optionen"
		],
		antwort: "Unter Einstellungen (Taste G) stehen Lizenz, Absender und Bankverbindung, E-Mail-Versand und – im Online-Portal – „Mein Zugang“ sowie „Nutzer & Freigaben“. Absender und E-Mail gelten je Datenbestand und liegen in diesem Browser; unten „Speichern“.",
		ziel: "einstellungen.absender",
		weitere: [
			"lizenz",
			"absender",
			"email-versand",
			"mein-zugang"
		],
		seiten: ["/einstellungen"]
	},
	{
		id: "mein-zugang",
		titel: "Passwort und Zwei-Faktor-Anmeldung",
		fragen: [
			"Passwort ändern",
			"Zwei-Faktor-Anmeldung einrichten",
			"Abmelden",
			"Authenticator-App verbinden"
		],
		stichworte: [
			"passwort",
			"kennwort",
			"zwei-faktor",
			"2fa",
			"authenticator",
			"abmelden",
			"anmeldung",
			"zugang",
			"ersatzcodes"
		],
		antwort: "Im Online-Portal unter Einstellungen → „Mein Zugang“: „Passwort ändern“, die Zwei-Faktor-Anmeldung mit einer Authenticator-App einrichten oder ausschalten und abmelden (auch mit F8). Ein vergessenes Passwort setzt du auf der Anmeldeseite zurück.",
		ziel: "einstellungen.zugang",
		seiten: ["/einstellungen"]
	},
	{
		id: "nutzer",
		titel: "Weitere Nutzer anlegen",
		fragen: [
			"Wie lege ich weitere Nutzer an?",
			"Mitarbeiter hinzufügen",
			"Zugang für Kollegen",
			"Nur-Lesen-Zugang vergeben"
		],
		stichworte: [
			"nutzer",
			"benutzer",
			"mitarbeiter",
			"kollege",
			"zugang",
			"freigabe",
			"rolle",
			"bearbeiten",
			"nur lesen",
			"einladen"
		],
		antwort: "Nutzer legt der Inhaber im Kundenbereich an – unter Einstellungen → „Nutzer & Freigaben“ führt „Nutzer verwalten“ dorthin. Jeder Nutzer bekommt „Bearbeiten“ oder „Nur lesen“. Damit er die Daten öffnen kann, gibt das Portal ihm den Ordner frei: Der Abschnitt zeigt, wer schon freigegeben ist, und „Jetzt freigeben“ holt fehlende Freigaben nach.",
		ziel: "einstellungen.nutzer",
		seiten: ["/einstellungen"]
	},
	{
		id: "tasten",
		titel: "Tastenkürzel",
		fragen: [
			"Welche Tastenkürzel gibt es?",
			"Geht das auch mit der Tastatur?",
			"Shortcuts"
		],
		stichworte: [
			"taste",
			"tasten",
			"tastatur",
			"kürzel",
			"shortcut",
			"hotkey",
			"schnell"
		],
		antwort: "Das Fragezeichen „?“ zeigt alle Tasten, die gerade gelten. Buchstaben springen in die Bereiche: D Dashboard, V Mietverhältnisse, O Objekte, N Mahnwesen, K Kaution, Z Zahlungen, B Nebenkosten, U Umsätze, I Instandhaltung, F Firmen, T Kalender, E Vertragsende, W Wartung, P Änderungsprotokoll, G Einstellungen. Strg+S speichert, Strg+K sucht über alles, Alt+C öffnet den Assistenten, F1 oder H zeigt dort die Hilfe zur aktuellen Seite.",
		seiten: ["*"]
	},
	{
		id: "assistent",
		titel: "Was kann der Assistent?",
		fragen: [
			"Was kann der Assistent?",
			"Wo ist die Hilfe?",
			"Wie funktioniert der Chat?",
			"Kann ich das Portal per Chat bedienen?",
			"Was heißt Bestätigen und Auto?"
		],
		stichworte: [
			"assistent",
			"chat",
			"hilfe",
			"fragen",
			"ki",
			"bestätigen",
			"auto",
			"rückgängig",
			"leiste",
			"sprechblase",
			"fenster",
			"unten rechts",
			"andocken"
		],
		antwort: "Der Assistent (Knopf unten rechts, Sprechblase in der Kopfzeile oder Alt+C) beantwortet Fragen zur Bedienung, zeigt Auswertungen wie offene Mieten, Leerstand, Termine oder fällige Prüfungen und öffnet Mieter, Wohnungen und Seiten. Er ändert auch Daten – etwa Notizen, Mahnungen oder Zahlungszuordnungen. Bei „Bestätigen“ zeigt er jede Änderung erst mit Alt → Neu und wartet auf deinen Klick; bei „Auto“ führt er gewöhnliche Änderungen sofort aus. Löschen und Versenden brauchen immer deinen Klick, und ausgeführte Änderungen lassen sich oft mit „Rückgängig“ zurücknehmen. „Chat“ oben in der Kopfzeile zeigt das Gespräch groß, Listen dann als Tabelle. Springst du von dort zu einer Seite, läuft dasselbe Gespräch im Fenster unten rechts weiter; der Knopf neben dem X dockt es als Leiste am rechten Rand an.",
		imExcelBetrieb: "Im Excel-Betrieb merkt der Assistent Änderungen als Vorgänge vor – gebucht wird beim nächsten Abgleich in der Mappe.",
		ziel: "assistent",
		weitere: ["tasten", "erste-schritte"],
		seiten: ["*", "/chat"]
	},
	{
		id: "hauptsystem",
		titel: "Portal oder Excel-Mappe als Hauptsystem",
		fragen: [
			"Wie stelle ich auf das Portal um?",
			"Portal als Hauptsystem",
			"Excel-Betrieb beenden",
			"Wer bucht, Excel oder Portal?"
		],
		stichworte: [
			"hauptsystem",
			"excel",
			"mappe",
			"umstellen",
			"betrieb",
			"portal-betrieb",
			"excel-betrieb",
			"abgleich"
		],
		antwort: "Diese Datei läuft im Excel-Betrieb: Die Mappe bucht, das Portal merkt Vorgänge nur vor. Unter Wartung & Protokoll → „Portal als Hauptsystem“ stellst du um – danach bucht das Portal selbst, und Anlegen, Bearbeiten und Einfrieren gehen direkt hier.",
		ziel: "wartung.hauptsystem",
		seiten: ["/wartung"],
		nurExcelBetrieb: true
	},
	{
		id: "unterlagen-mitbringen",
		titel: "Mieterlisten und Verträge einlesen lassen",
		fragen: [
			"Kann ich meine Excel-Dateien hochladen?",
			"Kann ich dir meine Mieterliste geben?",
			"Mieterdaten importieren",
			"Datenmigration",
			"Mietverträge hochladen und anlegen lassen",
			"CSV mit Mietern einlesen"
		],
		stichworte: [
			"excel",
			"csv",
			"pdf",
			"xlsx",
			"mieterliste",
			"mieterdaten",
			"mietvertrag",
			"verträge",
			"import",
			"importieren",
			"migration",
			"datenmigration",
			"hochladen",
			"einlesen",
			"unterlagen",
			"liste",
			"tabelle",
			"automatisch",
			"übernehmen"
		],
		antwort: "Im Assistenten über die Büroklammer – oder einfach hineinziehen – Listen als Tabelle (.xlsx, .xlsm, .csv) und Mietverträge als PDF hinzufügen; sie bleiben auf diesem Gerät. Mit einer gewählten KI macht „Vorschlag erstellen“ daraus Häuser, Wohnungen und Mietverhältnisse, jeden Eintrag mit seiner Quelle. IBAN, Geburtsdaten, Telefonnummern und Steuer-IDs gehen dabei verdeckt an die KI. Angelegt wird erst nach „Alles anlegen“. Gescannte Verträge und Fotos kann das Portal noch nicht lesen.",
		schritte: [
			"Assistent öffnen (Alt+C)",
			"Büroklammer: Dateien wählen",
			"Oben eine KI wählen",
			"„Vorschlag erstellen“",
			"Vorschlag prüfen, dann „Alles anlegen“"
		],
		ziel: "chat.unterlagen",
		weitere: [
			"erste-schritte",
			"haus-anlegen",
			"mv-anlegen"
		],
		seiten: ["/dashboard"]
	},
	{
		id: "bestand-ersetzen",
		titel: "Datenbestand ersetzen oder übernehmen",
		fragen: [
			"Wie importiere ich meine Daten?",
			"Bestand ersetzen",
			"Andere Datei laden",
			"Sicherung einspielen"
		],
		stichworte: [
			"importieren",
			"übernehmen",
			"datei",
			"bestand",
			"ersetzen",
			"json",
			"xlsm",
			"xlsx",
			"sicherung",
			"einspielen",
			"laden"
		],
		antwort: "Unter Wartung & Protokoll → „Datenbestand ersetzen“ wählst du eine Sicherungsdatei (.json) oder eine ImmoLedger-Mappe (.xlsm/.xlsx). Vorher legt das Portal eine Kopie des bisherigen Stands im Ordner „Sicherungen“ ab.",
		ziel: "wartung.ersetzen",
		weitere: ["sicherungen"],
		seiten: ["/wartung"]
	},
	{
		id: "sicherungen",
		titel: "Sicherungen",
		fragen: [
			"Wo sind meine Sicherungen?",
			"Backup wiederherstellen",
			"Alten Stand zurückholen"
		],
		stichworte: [
			"sicherung",
			"backup",
			"wiederherstellen",
			"zurückholen",
			"alter stand",
			"version"
		],
		antwort: "Eine Liste der Sicherungen mit „Wiederherstellen“ gibt es im Portal noch nicht. Beim Ersetzen des Bestands legt das Portal eine Kopie im Ordner „Sicherungen“ neben der Datei ab; die kannst du über „Datenbestand ersetzen“ wieder einspielen. Einzelne gelöschte Mietverhältnisse holt der Papierkorb unter Wartung & Protokoll zurück.",
		ziel: "wartung.ersetzen",
		weitere: ["bestand-ersetzen", "mv-loeschen"],
		seiten: ["/wartung"],
		gibtEsNicht: true
	},
	{
		id: "datenpruefung",
		titel: "Datenprüfung und Änderungsprotokoll",
		fragen: [
			"Wer hat was geändert?",
			"Stimmen meine Daten?",
			"Wo sehe ich das Änderungsprotokoll?",
			"Fehler in der Datei finden"
		],
		stichworte: [
			"protokoll",
			"änderungsprotokoll",
			"wer",
			"geändert",
			"prüfung",
			"datenprüfung",
			"widerspruch",
			"meldung",
			"fehler",
			"wartung"
		],
		antwort: "Unter Wartung & Protokoll prüft „Datenprüfung“ Protokoll, Belege, Kosten und Nebenkosten auf Widersprüche und sagt bei jeder Meldung, wie sie sich beheben lässt. Der Reiter „Änderungsprotokoll“ zeigt, wer wann was geändert hat (Taste P).",
		ziel: "wartung.protokoll",
		seiten: ["/wartung"]
	},
	{
		id: "haus-anlegen",
		titel: "Haus mit Wohnungen anlegen",
		fragen: [
			"Wie lege ich ein Haus an?",
			"Objekt hinzufügen",
			"Wo kann ich Objekte anlegen?",
			"Neues Gebäude erfassen",
			"Immobilie anlegen"
		],
		stichworte: [
			"haus",
			"objekt",
			"gebäude",
			"immobilie",
			"anlegen",
			"hinzufügen",
			"neu",
			"erfassen",
			"geschoss",
			"etage",
			"wohnungen"
		],
		antwort: "Unter Objekte → „Haus anlegen“. Zuerst wählst du die Art (ganzes Haus, Wohnungen in einer WEG oder eine WEG, die du verwaltest), dann Bezeichnung, Kürzel, die Wohnungen je Geschoss und die Adresse. Die Adresse ist wichtig: über sie findet die Nebenkostenabrechnung später die Wirtschaftseinheit. Zum Schluss legt „… Wohnungen anlegen“ alles auf einmal an.",
		schritte: [
			"Objekte öffnen (Taste O)",
			"„Haus anlegen“",
			"Art wählen, „Weiter“",
			"Geschosse, Wohnungen und Adresse eintragen",
			"„… Wohnungen anlegen“"
		],
		ziel: "objekte.haus-anlegen",
		weitere: [
			"wohnung-bearbeiten",
			"stellplaetze",
			"wirtschaftseinheit"
		],
		seiten: ["/objekte"],
		imExcelBetrieb: IM_EXCEL_ANLEGEN
	},
	{
		id: "haus-entfernen",
		titel: "Haus oder Wohnung entfernen",
		fragen: [
			"Wie lösche ich ein Haus?",
			"Objekt löschen",
			"Doppelt angelegtes Haus entfernen",
			"Wohnung löschen",
			"Haus entfernen mit allen leeren Wohnungen"
		],
		stichworte: [
			"löschen",
			"entfernen",
			"haus",
			"objekt",
			"wohnung",
			"doppelt",
			"duplikat",
			"weg",
			"falsch angelegt"
		],
		antwort: "Am schnellsten im Assistenten: „Haus <Name> entfernen“ bzw. „Wohnung <Objektnummer> entfernen“ – du siehst vorher, was wegfällt, und bestätigst mit „Ausführen“. Entfernt werden nur Wohnungen ohne Mietverhältnis und Stellplätze, die nichts mehr verwendet; was noch gebraucht wird, bleibt stehen. „Häuser“ zeigt alle Häuser mit Belegung und nennt fast gleich geschriebene, die doppelt sein könnten. Einzelne Wohnungen gehen auch unter Objekte → Wohnung bearbeiten → „Entfernen“.",
		schritte: [
			"Assistent öffnen (Alt+C)",
			"„Häuser“ – genauen Namen nachsehen",
			"„Haus <Name> entfernen“",
			"Karte prüfen, „Ausführen“"
		],
		ziel: "objekte",
		weitere: ["haus-anlegen", "wohnung-neu"],
		seiten: ["/objekte"]
	},
	{
		id: "wohnung-neu",
		titel: "Einzelne Wohnung anlegen",
		fragen: [
			"Wie lege ich eine einzelne Wohnung an?",
			"Wohnung hinzufügen",
			"Einheit anlegen",
			"Weitere Wohnung zum Haus"
		],
		stichworte: [
			"wohnung",
			"einheit",
			"anlegen",
			"neu",
			"hinzufügen",
			"einzeln",
			"geschoss hinzufügen"
		],
		antwort: "Unter Objekte → „Neue Wohnung“ legst du eine einzelne Wohnung an. Mehrere auf einmal oder ein ganzes Geschoss gehen am Kopf des Hauses mit „Wohnungen / Geschoss hinzufügen“.",
		ziel: "objekte.wohnung-neu",
		weitere: ["haus-anlegen", "wohnung-bearbeiten"],
		seiten: ["/objekte"],
		imExcelBetrieb: IM_EXCEL_ANLEGEN
	},
	{
		id: "wohnung-bearbeiten",
		titel: "Wohnfläche, Zimmer und Zähler einer Wohnung",
		fragen: [
			"Wo trage ich die Wohnfläche ein?",
			"Wohnung bearbeiten",
			"Zählernummer eintragen",
			"Wohnung als Gewerbe kennzeichnen"
		],
		stichworte: [
			"wohnfläche",
			"fläche",
			"qm",
			"m²",
			"zimmer",
			"zähler",
			"zählernummer",
			"balkon",
			"gewerbe",
			"nutzungsart",
			"bearbeiten",
			"verfügbar ab"
		],
		antwort: "Unter Objekte an der Wohnung „Bearbeiten“. Dort stehen Wohnfläche, Balkon, Zimmer, Zähler-Nr., der Stellplatz an der Wohnung, „Verfügbar ab“ und die „Nutzungsart“. Die Wohnfläche brauchst du für Sollmiete und Nebenkosten – ohne sie fehlt der Abrechnung die Gesamtfläche. „Gewerbe“ ist nötig, wenn der Mieter zur Umsatzsteuer optieren soll.",
		ziel: "objekte.wohnung-bearbeiten",
		weitere: ["ust-option", "haus-bearbeiten"],
		seiten: ["/objekte"],
		imExcelBetrieb: IM_EXCEL_ANLEGEN
	},
	{
		id: "haus-bearbeiten",
		titel: "Haus umbenennen oder Art ändern",
		fragen: [
			"Haus umbenennen",
			"Adresse des Hauses ändern",
			"Haus als WEG führen",
			"Kaufdatum eintragen"
		],
		stichworte: [
			"haus",
			"umbenennen",
			"bezeichnung",
			"adresse",
			"weg",
			"art",
			"kaufpreis",
			"kaufdatum",
			"hausgeldkonto"
		],
		antwort: "Am Kopf des Hauses unter Objekte → „Haus bearbeiten“. Dort änderst du Bezeichnung, Adresse, Kaufdatum und Kaufpreis und die Art des Objekts – etwa „WEG, die Sie verwalten“ oder „Wohnungen in einer WEG“ mit Gemeinschaft, MEA und Hausgeldkonto.",
		ziel: "objekte.haus-bearbeiten",
		weitere: ["weg-eigentuemer", "weg-abrechnung"],
		seiten: ["/objekte"],
		imExcelBetrieb: IM_EXCEL_ANLEGEN
	},
	{
		id: "stellplaetze",
		titel: "Stellplätze und Garagen",
		fragen: [
			"Wie lege ich Stellplätze an?",
			"Garage anlegen",
			"Tiefgaragenplatz vermieten",
			"Stellplatz wechseln"
		],
		stichworte: [
			"stellplatz",
			"garage",
			"tiefgarage",
			"tg",
			"parkplatz",
			"tg-platz",
			"stellplätze",
			"wechseln"
		],
		antwort: "Am Kopf des Hauses unter Objekte → „Stellplätze anlegen“. Ein Platz, der fest zu einer Wohnung gehört, steht dort in „TG-Platz an dieser Wohnung“. Vermietet wird er im Mietverhältnis im Schritt „Stellplatz“; einen Wechsel machst du im geöffneten Mietverhältnis unter „Stellplatz“ → „Stellplatz wechseln“ – die bezahlten Monate ziehen dabei mit um.",
		ziel: "objekte.stellplaetze",
		weitere: ["mv-anlegen"],
		seiten: ["/objekte"],
		imExcelBetrieb: IM_EXCEL_ANLEGEN
	},
	{
		id: "leerstand",
		titel: "Leerstand sehen",
		fragen: [
			"Welche Wohnungen stehen leer?",
			"Wo sehe ich den Leerstand?",
			"Freie Wohnungen"
		],
		stichworte: [
			"leerstand",
			"leer",
			"frei",
			"unvermietet",
			"belegung",
			"belegt"
		],
		antwort: "Unter Objekte zeigt die Kachel „Leerstand“ die Zahl, und der Filter „Belegung“ → „Leerstand“ listet die Wohnungen ohne laufenden Vertrag. Auf dem Dashboard gibt es dazu auch einen Baustein.",
		ziel: "objekte.leerstand",
		seiten: ["/objekte"]
	},
	{
		id: "weg-eigentuemer",
		titel: "WEG: Eigentümer und MEA",
		fragen: [
			"Wo trage ich die Eigentümer ein?",
			"Miteigentumsanteile erfassen",
			"MEA eintragen",
			"Eigentümerwechsel"
		],
		stichworte: [
			"weg",
			"eigentümer",
			"mea",
			"miteigentumsanteil",
			"gemeinschaft",
			"eigentümerwechsel"
		],
		antwort: "Bei einem Haus, das als WEG geführt wird, steht am Kopf unter Objekte „Eigentümer & MEA“. Dort trägst du je Einheit Eigentümer und Miteigentumsanteil ein und speicherst mit „Neue Stufe speichern“ – so bleibt ein Eigentümerwechsel mit Datum nachvollziehbar.",
		ziel: "objekte.eigentuemer",
		weitere: ["haus-bearbeiten", "weg-abrechnung"],
		seiten: ["/objekte"]
	},
	{
		id: "mv-anlegen",
		titel: "Mietvertrag anlegen",
		fragen: [
			"Wo kann ich Verträge anlegen?",
			"Wie lege ich einen Mietvertrag an?",
			"Neuen Mieter anlegen",
			"Mietverhältnis erfassen",
			"Mieter hinzufügen",
			"Wohnung vermieten"
		],
		stichworte: [
			"vertrag",
			"mietvertrag",
			"verträge",
			"mietverhältnis",
			"mieter",
			"anlegen",
			"neu",
			"einzug",
			"vermieten",
			"erfassen"
		],
		antwort: "Unter Mietverhältnisse verwalten → „Neues Mietverhältnis“ (oder Alt+N). Die Maske führt durch „Einheit & Beginn“, „Mieter“, „Miete“, „Kaution“ und „Stellplatz“ bis „Prüfen & anlegen“. Die Wohnung muss es schon geben und ab dem Beginn frei sein; die MV-ID vergibt das Portal beim Speichern.",
		schritte: [
			"Mietverhältnisse öffnen (Taste V)",
			"„Neues Mietverhältnis“",
			"Wohnung und Beginn wählen",
			"Mieter, Miete, Kaution eintragen",
			"„Mietverhältnis anlegen“"
		],
		ziel: "mv.neu",
		weitere: [
			"staffelmiete",
			"kaution-raten",
			"mehrere-mieter"
		],
		seiten: ["/mietverhaeltnisse"],
		imExcelBetrieb: IM_EXCEL_VORMERKEN
	},
	{
		id: "mv-aendern",
		titel: "Mietvertrag ändern",
		fragen: [
			"Wie ändere ich einen Mietvertrag?",
			"Miete erhöhen",
			"Mieterhöhung",
			"Mieterhöhung eintragen",
			"Mieterdaten ändern",
			"Vertrag bearbeiten"
		],
		stichworte: [
			"ändern",
			"bearbeiten",
			"mieterhöhung",
			"miete erhöhen",
			"stammdaten",
			"korrigieren",
			"anpassen",
			"nebenkosten erhöhen"
		],
		antwort: "Unter Mietverhältnisse das Mietverhältnis anklicken – der Reiter „Stammdaten“ führt durch Mieter, Vertrag, Objekt, Miete, Kaution, Stellplatz und Notiz. Am Ende „Zur Prüfung“ und die Änderungen vormerken; gespeichert wird wie immer automatisch. Rückwirkende Mietänderungen fragt das Portal extra ab.",
		ziel: "mv",
		weitere: [
			"staffelmiete",
			"kontakt-notiz",
			"personen-vorauszahlung"
		],
		seiten: ["/mietverhaeltnisse"],
		imExcelBetrieb: IM_EXCEL_VORMERKEN
	},
	{
		id: "mehrere-mieter",
		titel: "Zweiten Mieter hinzufügen",
		fragen: [
			"Zweiten Mieter eintragen",
			"Mehrere Mieter in einem Vertrag",
			"Ehepartner hinzufügen"
		],
		stichworte: [
			"zweiter mieter",
			"mitmieter",
			"ehepartner",
			"partner",
			"mehrere",
			"weiteren mieter"
		],
		antwort: "Im Schritt „Mieter“ – beim Anlegen wie beim Bearbeiten – fügt „Weiteren Mieter hinzufügen“ bis zu vier Mieter an. Einen eigenen Personen-Datensatz gibt es nicht; die Mieter gehören zum Mietverhältnis.",
		ziel: "mv",
		weitere: ["mv-anlegen", "mv-aendern"],
		seiten: ["/mietverhaeltnisse"]
	},
	{
		id: "staffelmiete",
		titel: "Staffelmiete",
		fragen: [
			"Wie lege ich eine Staffelmiete an?",
			"Mieterhöhung jedes Jahr",
			"Staffel eintragen"
		],
		stichworte: [
			"staffel",
			"staffelmiete",
			"staffelstufe",
			"jährlich",
			"3 %",
			"erhöhung",
			"stufen"
		],
		antwort: "Im Schritt „Miete“ wählst du beim „Staffelmodus“ „3% jaehrlich automatisch“ oder „Manuell“ und trägst die Stufen unter „Staffelmiete“ ein („Weitere Staffelstufe“). Beim Bearbeiten rechnet „Stufen aus 3 % neu berechnen“ die Staffel neu.",
		ziel: "mv.neu",
		weitere: ["mv-anlegen", "indexmiete"],
		seiten: ["/mietverhaeltnisse"]
	},
	{
		id: "indexmiete",
		titel: "Indexmiete",
		fragen: [
			"Gibt es eine Indexmiete?",
			"Miete an Verbraucherpreisindex koppeln",
			"Indexmietvertrag"
		],
		stichworte: [
			"index",
			"indexmiete",
			"verbraucherpreisindex",
			"vpi",
			"indexiert"
		],
		antwort: "Eine Indexmiete kennt das Portal nicht – es gibt nur die Staffelmiete. Eine Anpassung nach dem Index trägst du beim Bearbeiten des Mietverhältnisses als neue Miete mit Gültigkeitsdatum ein.",
		ziel: "mv",
		weitere: ["staffelmiete", "mv-aendern"],
		seiten: [],
		gibtEsNicht: true
	},
	{
		id: "kaution-raten",
		titel: "Kaution und Ratenzahlung",
		fragen: [
			"Wo trage ich die Kaution ein?",
			"Kaution in Raten",
			"Kautionshöhe ändern"
		],
		stichworte: [
			"kaution",
			"sicherheit",
			"raten",
			"ratenzahlung",
			"kautionsstatus",
			"kautionshöhe"
		],
		antwort: "Im Mietverhältnis im Schritt „Kaution“. Vorgeschlagen werden drei Nettokaltmieten; du kannst den Betrag ändern. Mit dem Status „RATENZAHLUNG“ entstehen drei Raten, „Neu berechnen“ verteilt sie neu. Den Stand aller Kautionen siehst du unter Mahnwesen & Kaution → „Kaution“ (Taste K).",
		ziel: "mahnungen.kaution",
		weitere: ["kaution-eingang", "kaution-rueckzahlung"],
		seiten: ["/mietverhaeltnisse", "/mahnungen?bereich=kaution"]
	},
	{
		id: "auszug",
		titel: "Kündigung und Auszug",
		fragen: [
			"Mieter zieht aus – was tun?",
			"Kündigung eintragen",
			"Vertragsende eintragen",
			"Auszug erfassen"
		],
		stichworte: [
			"kündigung",
			"auszug",
			"ausziehen",
			"vertragsende",
			"ende",
			"übergabe",
			"kündigen",
			"beenden"
		],
		antwort: "Im Mietverhältnis unter „Stammdaten“ → „Vertrag“ trägst du „Vertragsende“ und „Übergabe Auszug“ ein; der Status springt dann auf AUSZUG. Unter Kalender & Übergaben → „Vertragsende & Übergaben“ (Taste E) siehst du alle anstehenden Auszüge. Ein Kündigungsschreiben erstellt das Portal nicht.",
		ziel: "kalender.uebergaben",
		weitere: ["mv-aendern", "zeitanteile"],
		seiten: ["/mietverhaeltnisse", "/kalender?bereich=uebergaben"]
	},
	{
		id: "umzug",
		titel: "Mieter zieht in eine andere Wohnung",
		fragen: [
			"Mieter zieht innerhalb des Hauses um",
			"Wohnungswechsel",
			"Objektwechsel"
		],
		stichworte: [
			"umzug",
			"umziehen",
			"wohnungswechsel",
			"objektwechsel",
			"andere wohnung"
		],
		antwort: "Im Mietverhältnis unter „Stammdaten“ → „Objekt“ → „In eine andere Wohnung umziehen“ und „Umzug vorbereiten“. Das Portal öffnet ein neues Mietverhältnis mit den Mieterdaten; das alte endet am Tag davor. Die Kaution zieht nicht automatisch mit.",
		ziel: "mv",
		weitere: ["mv-anlegen"],
		seiten: ["/mietverhaeltnisse"]
	},
	{
		id: "minderung",
		titel: "Mietminderung",
		fragen: [
			"Mietminderung eintragen",
			"Mieter mindert die Miete",
			"Wo erfasse ich eine Minderung?"
		],
		stichworte: [
			"minderung",
			"mietminderung",
			"mindern",
			"mangel",
			"kürzung"
		],
		antwort: "Im Mietverhältnis den Reiter „Mietminderung“ öffnen (Umschalt+M), Zeitraum, Betrag und Grund eintragen und „Minderung vormerken“. Alle Minderungen stehen unter Mahnwesen & Kaution → „Minderungen“.",
		ziel: "mahnungen.minderungen",
		seiten: ["/mietverhaeltnisse", "/mahnungen?bereich=minderungen"],
		imExcelBetrieb: IM_EXCEL_VORMERKEN
	},
	{
		id: "kontakt-notiz",
		titel: "Telefon, E-Mail und Notiz",
		fragen: [
			"Telefonnummer des Mieters ändern",
			"E-Mail-Adresse des Mieters",
			"Notiz zum Mieter"
		],
		stichworte: [
			"telefon",
			"handy",
			"e-mail",
			"mail",
			"notiz",
			"kontakt",
			"akte"
		],
		antwort: "Im Mietverhältnis unter „Akte“ → „Kontakt & Notiz“ und dann „Übernehmen“. Die Akte zeigt dazu Zahlungen, Mahnungen und Kaution des Mietverhältnisses.",
		ziel: "mv",
		seiten: ["/mietverhaeltnisse"]
	},
	{
		id: "ust-option",
		titel: "Umsatzsteuer bei Gewerbe",
		fragen: [
			"Gewerbemieter mit Umsatzsteuer",
			"Option zur Umsatzsteuer",
			"§ 9 UStG"
		],
		stichworte: [
			"umsatzsteuer",
			"ust",
			"mehrwertsteuer",
			"gewerbe",
			"option",
			"§ 9",
			"netto",
			"vorsteuer"
		],
		antwort: "Zuerst die Wohnung unter Objekte → „Bearbeiten“ auf die Nutzungsart „Gewerbe“ stellen. Dann im Mietverhältnis unter „Akte“ → „Umsatzsteuer (§ 9 UStG)“ die Option ab einem Datum eintragen („Stufe speichern“). Für die Nebenkosten braucht es danach den Steuersatz der Rechnungen – „USt-Sätze vorbelegen“ unter Nebenkosten → „Umlage“ hilft dabei.",
		ziel: "objekte.wohnung-bearbeiten",
		weitere: ["ust-saetze", "absender"],
		seiten: ["/mietverhaeltnisse"]
	},
	{
		id: "mv-loeschen",
		titel: "Mietverhältnis löschen",
		fragen: [
			"Mietverhältnis löschen",
			"Falsch angelegten Vertrag entfernen",
			"Gelöschten Vertrag wiederherstellen"
		],
		stichworte: [
			"löschen",
			"entfernen",
			"fehleingabe",
			"papierkorb",
			"wiederherstellen"
		],
		antwort: "Nur für Fehleingaben: im Mietverhältnis unter „Stammdaten“ ganz unten „Mietverhältnis löschen…“, die MV-ID und einen Grund eingeben, „Endgültig löschen“. Unter Wartung & Protokoll holt der Papierkorb es mit „Wiederherstellen“ zurück. Ein beendetes Mietverhältnis löschst du nicht – dafür gibt es das Vertragsende.",
		ziel: "wartung.papierkorb",
		weitere: ["auszug"],
		seiten: ["/mietverhaeltnisse", "/wartung"]
	},
	{
		id: "vorgaenge",
		titel: "Vorgemerkte Vorgänge",
		fragen: [
			"Was sind offene Vorgänge?",
			"Vorgang zurücknehmen",
			"Vorgemerktes rückgängig machen"
		],
		stichworte: [
			"vorgang",
			"vorgänge",
			"offene vorgänge",
			"vorgemerkt",
			"zurücknehmen",
			"wartet"
		],
		antwort: "Vorgemerkte Vorgänge – neue Mietverhältnisse, Änderungen, Zuordnungen – stehen unter Zahlungen → „Offene Vorgänge“ und auf der Seite Mietverhältnisse. Mit dem Papierkorb-Symbol daneben nimmst du einen zurück, solange er noch nicht gebucht ist.",
		ziel: "zahlungen.wartet",
		seiten: ["/mietverhaeltnisse", "/zahlungen?bereich=wartet"],
		imExcelBetrieb: "Im Excel-Betrieb heißt der Reiter „Wartet auf Excel“: gebucht wird beim nächsten Abgleich in der Mappe."
	},
	{
		id: "kontoauszug",
		titel: "Kontoauszug einlesen",
		fragen: [
			"Wie lese ich einen Kontoauszug ein?",
			"Kontoauszug importieren",
			"Bankdaten hochladen",
			"CSV von der Bank"
		],
		stichworte: [
			"kontoauszug",
			"auszug",
			"bank",
			"csv",
			"import",
			"einlesen",
			"hochladen",
			"umsätze",
			"bankdaten"
		],
		antwort: "Unter Zahlungen → „Kontoauszug einlesen“ ziehst du die CSV-Datei deiner Bank in das Feld (oder „Datei auswählen“). Das Portal ordnet jede Zeile über IBAN und Namen zu; bei Bedarf änderst du einzelne Zeilen mit „Zuordnung festlegen“. Zum Schluss „Buchungen übernehmen“. Mieten erkennt es nur, wenn die Mietverhältnisse schon angelegt sind.",
		schritte: [
			"Zahlungen öffnen (Taste Z)",
			"Reiter „Kontoauszug einlesen“",
			"CSV hineinziehen",
			"Zuordnungen prüfen",
			"„Buchungen übernehmen“"
		],
		ziel: "zahlungen.einlesen",
		weitere: ["import-regeln", "zahlung-zuordnen"],
		seiten: ["/zahlungen?bereich=einlesen"],
		imExcelBetrieb: "Im Excel-Betrieb heißt der letzte Knopf „An Excel übergeben“ – gebucht wird dann in der Mappe."
	},
	{
		id: "import-regeln",
		titel: "Erkennung beim Import",
		fragen: [
			"Eigene Konten beim Import erkennen",
			"Kostenkategorie automatisch zuordnen",
			"Umbuchungen erkennen",
			"Import-Regeln"
		],
		stichworte: [
			"erkennung",
			"import-regeln",
			"regeln",
			"eigenes konto",
			"umbuchung",
			"kostenkategorie",
			"automatisch",
			"namen"
		],
		antwort: "Unter Zahlungen → „Kontoauszug einlesen“ klappst du „Erkennung beim Import“ auf. Unter „Eigene Konten“ trägst du deine Konten ein – Überweisungen zwischen ihnen gelten dann als Umbuchung. Unter „Namen je Kostenkategorie“ ordnest du Empfänger wie Stadtwerke oder Versicherung einer Kategorie zu. „Übernehmen“ legt die Vorschläge an.",
		ziel: "zahlungen.import-regeln",
		weitere: ["kontoauszug", "nk-regeln"],
		seiten: ["/zahlungen?bereich=einlesen"]
	},
	{
		id: "zahlung-zuordnen",
		titel: "Offene Zahlung zuordnen",
		fragen: [
			"Wie ordne ich eine Zahlung zu?",
			"Zahlung einem Mieter zuweisen",
			"Wie buche ich die Miete?",
			"Offene Zahlungen bearbeiten",
			"Zahlung falsch zugeordnet"
		],
		stichworte: [
			"zuordnen",
			"zuweisen",
			"buchen",
			"mieteingang",
			"offen",
			"unsicher",
			"zahlung",
			"miete",
			"korrigieren",
			"umbuchen",
			"aufteilen",
			"zurücknehmen",
			"iban"
		],
		antwort: "Unter Zahlungen → „Zahlungsprotokoll“ zeigt der Filter „Offen“ alles, was noch keinem Mietverhältnis gehört. Zeile anklicken, bei „Was soll passieren?“ wählen – etwa „Einem Mietverhältnis zuweisen“, „Auf mehrere Monate aufteilen“ oder „IBAN dauerhaft zuordnen“ – und bestätigen. Falsch Gebuchtes nimmst du dort mit „Buchung zurücknehmen“ oder „Umbuchen …“ zurück.",
		ziel: "zahlungen.offen",
		weitere: ["kontoauszug", "zahlung-von-hand"],
		seiten: ["/zahlungen", "/zahlungen?bereich=protokoll"],
		imExcelBetrieb: IM_EXCEL_VORMERKEN
	},
	{
		id: "zahlung-von-hand",
		titel: "Zahlung von Hand buchen",
		fragen: [
			"Kann ich eine Zahlung von Hand eintragen?",
			"Barzahlung buchen",
			"Zahlung ohne Kontoauszug"
		],
		stichworte: [
			"von hand",
			"manuell",
			"bar",
			"barzahlung",
			"ohne kontoauszug",
			"eintippen",
			"händisch"
		],
		antwort: "Nein – jede Mietzahlung und jede Kautionsbewegung braucht einen Beleg aus einem eingelesenen Kontoauszug, sonst ließe sie sich später nicht nachvollziehen. Kosten, die nicht über ein erfasstes Konto liefen, erfasst du dagegen unter Nebenkosten → „Umlage“ → „Kosten ohne Kontobuchung erfassen“.",
		ziel: "zahlungen.einlesen",
		weitere: ["kontoauszug", "kosten-ohne-konto"],
		seiten: ["/zahlungen"],
		gibtEsNicht: true
	},
	{
		id: "zahlungsuebersicht",
		titel: "Wer hat gezahlt?",
		fragen: [
			"Wer hat diesen Monat gezahlt?",
			"Zahlungsübersicht",
			"Mietrückstände sehen",
			"Was bedeuten die Briefkästen?"
		],
		stichworte: [
			"übersicht",
			"briefkasten",
			"briefkästen",
			"umschlag",
			"gezahlt",
			"monat",
			"rückstand",
			"soll",
			"ist",
			"zahlungseingang"
		],
		antwort: "Unter Zahlungen → „Briefkästen“ hat jeder Mieter einen Kasten: Steckt ein Umschlag darin, ist die Miete da, ein roter Kasten heißt, sie fehlt ganz oder zum Teil. Oben wechselst du den Monat, ein Klick auf den Kasten zeigt die Einzelheiten. In der „Zahlungsübersicht“ steht je Mietverhältnis und Monat, was gezahlt ist – „groß anzeigen“ öffnet die Tabelle über den ganzen Bildschirm. Rückstände mit Mahnstufe zeigt Mahnwesen & Kaution → „Verzug“.",
		ziel: "zahlungen.briefkaesten",
		weitere: [
			"mahnen",
			"zahlung-zuordnen",
			"zahlung-von-hand"
		],
		seiten: ["/zahlungen?bereich=briefkaesten", "/zahlungen?bereich=uebersicht"]
	},
	{
		id: "zeitraum-zuruecknehmen",
		titel: "Zahlungen eines Zeitraums zurücknehmen",
		fragen: [
			"Import rückgängig machen",
			"Kontoauszug falsch eingelesen",
			"Buchungen eines Monats zurücknehmen"
		],
		stichworte: [
			"rückgängig",
			"zurücknehmen",
			"falsch eingelesen",
			"zeitraum",
			"import löschen"
		],
		antwort: "Unter Wartung & Protokoll nimmt „Zeitraum wählen…“ die Zahlungen eines Zeitraums zurück – etwa nach einem falsch eingelesenen Kontoauszug. Einzelne Buchungen nimmst du im Zahlungsprotokoll mit „Buchung zurücknehmen“ zurück.",
		ziel: "wartung.zeitraum",
		weitere: ["zahlung-zuordnen"],
		seiten: ["/wartung"]
	},
	{
		id: "kaution-eingang",
		titel: "Kautionszahlung buchen",
		fragen: [
			"Wie buche ich die Kaution?",
			"Kaution ist eingegangen",
			"Miete und Kaution in einer Zahlung"
		],
		stichworte: [
			"kaution",
			"eingang",
			"buchen",
			"kautionszahlung",
			"miete und kaution"
		],
		antwort: "Die Kaution kommt wie jede Zahlung über den Kontoauszug. Im Zahlungsprotokoll die Zeile anklicken, „Einem Mietverhältnis zuweisen“ und bei „Wofür ist die Zahlung?“ „Kaution“ wählen – oder „Miete UND Kaution aufteilen“. Schon beim Einlesen geht das mit der Festlegung „Kaution“.",
		ziel: "zahlungen.offen",
		weitere: ["kaution-raten", "kaution-rueckzahlung"],
		seiten: ["/mahnungen?bereich=kaution"]
	},
	{
		id: "kaution-rueckzahlung",
		titel: "Kaution zurückzahlen",
		fragen: [
			"Kaution zurückzahlen",
			"Kaution teilweise einbehalten",
			"Kautionsabrechnung"
		],
		stichworte: [
			"kaution",
			"rückzahlung",
			"zurückzahlen",
			"einbehalt",
			"einbehalten",
			"auszahlung"
		],
		antwort: "Die Rückzahlung ist eine ausgehende Zahlung auf dem Kontoauszug: beim Einlesen mit der Festlegung „Kautionsrückzahlung“ oder später im Zahlungsprotokoll als Kaution zuweisen. Behältst du einen Teil ein, fragt das Portal nach der „Begründung für den Einbehalt“.",
		ziel: "zahlungen.einlesen",
		weitere: ["kaution-eingang"],
		seiten: ["/mahnungen?bereich=kaution"]
	},
	{
		id: "mahnen",
		titel: "Mahnen",
		fragen: [
			"Wie mahne ich einen Mieter?",
			"Mahnung schreiben",
			"Mieter zahlt nicht",
			"Zahlungserinnerung"
		],
		stichworte: [
			"mahnen",
			"mahnung",
			"mahnbrief",
			"rückstand",
			"verzug",
			"erinnerung",
			"zahlt nicht",
			"mahnstufe",
			"kündigung wegen zahlungsverzug"
		],
		antwort: "Unter Mahnwesen & Kaution → „Verzug“ stehen alle Rückstände nach Stufen mit dem nächsten Schritt als Vorschlag. Zeile anklicken: „Mahnung vormerken“ hält die Mahnung fest, darunter öffnet der Knopf der Stufe den Mahnbrief zum „Drucken“ oder „Per E-Mail senden“. Für den Mailversand braucht es einen vollständigen Absender.",
		schritte: [
			"Mahnwesen öffnen (Taste N)",
			"Reiter „Verzug“",
			"Zeile anklicken",
			"„Mahnung vormerken“",
			"Mahnbrief drucken oder mailen"
		],
		ziel: "mahnungen.verzug",
		weitere: ["absender", "zahlungsuebersicht"],
		seiten: [
			"/mahnungen",
			"/mahnungen?bereich=faelligkeiten",
			"/mahnungen?bereich=mahnungen"
		]
	},
	{
		id: "nk-ablauf",
		titel: "Nebenkostenabrechnung – der Ablauf",
		fragen: [
			"Wie erstelle ich die Nebenkostenabrechnung?",
			"Betriebskostenabrechnung machen",
			"Nebenkosten abrechnen",
			"NK-Abrechnung"
		],
		stichworte: [
			"nebenkostenabrechnung",
			"betriebskostenabrechnung",
			"nk",
			"abrechnung",
			"abrechnen",
			"betrkv",
			"jahresabrechnung",
			"ablauf"
		],
		antwort: "Die Abrechnung läuft je Wirtschaftseinheit und Jahr: Kosten kommen über den Kontoauszug in die „Umlage“, dort prüfst du Position, Umlageschlüssel und Jahr. Dazu Zählerstände oder die Einzelabrechnung des Messdienstes. In der „Vorschau“ siehst du jede Einzelabrechnung mit Hinweisen; „Abrechnung einfrieren“ schreibt sie fest, und unter „Abrechnungen“ druckst du die Schreiben.",
		schritte: [
			"Wirtschaftseinheit anlegen („Einheiten & Läufe“)",
			"Kosten in der „Umlage“ prüfen",
			"Zählerstände oder Einzelabrechnung",
			"„Vorschau“ → „Abrechnung einfrieren“",
			"„Abrechnungen“ → „Schreiben für diese Auswahl“"
		],
		ziel: "nk.vorschau",
		weitere: [
			"wirtschaftseinheit",
			"umlage",
			"einfrieren",
			"nk-schreiben",
			"nk-assistent-stammdaten"
		],
		seiten: [
			"/nebenkosten",
			"/nebenkosten?bereich=abrechnungen",
			"/nebenkosten?bereich=vorschau"
		],
		imExcelBetrieb: "Im Excel-Betrieb wird in der Mappe erfasst und eingefroren – das Portal zeigt Umlage und Vorschau nur an."
	},
	{
		id: "nk-haus",
		titel: "Was kostet das Haus?",
		fragen: [
			"Was kostet die Heizung?",
			"Nebenkosten am Haus ansehen",
			"Welche Kosten sind am höchsten?",
			"Nebenkosten mit dem Vorjahr vergleichen"
		],
		stichworte: [
			"haus",
			"bild",
			"kosten",
			"heizung",
			"wasser",
			"aufzug",
			"müll",
			"vorjahr",
			"vergleich",
			"anteil"
		],
		antwort: "Unter Nebenkosten → „Am Haus“ siehst du das Haus im Schnitt mit den umlagefähigen Kosten eines Jahres. Ein Klick auf ein Teil, etwa die Heizung, zeigt die Kosten, den Vergleich zum Vorjahr, die Buchungen dahinter und den Anteil jedes Mieters. Gezeichnet wird nur, wozu es Kosten, Prüfungen oder Mängel gibt; geändert wird wie bisher in der „Umlage“.",
		ziel: "nk.haus",
		weitere: ["nk-ablauf", "umlage"],
		seiten: ["/nebenkosten?bereich=haus"]
	},
	{
		id: "nk-assistent-stammdaten",
		titel: "Umlage und Vorauszahlungen im Assistenten prüfen",
		fragen: [
			"Welche Nebenkostenbefehle versteht der Assistent?",
			"Wie ändere ich den Umlageschlüssel im Assistenten?",
			"Wie zeige ich die Jahresvorschau im Chat?"
		],
		stichworte: [
			"assistent",
			"chat",
			"umlageregeln",
			"wirtschaftseinheiten",
			"umlage",
			"vorauszahlung",
			"personen",
			"jahresvorschau"
		],
		antwort: "Du kannst Wirtschaftseinheiten, Kosten, Regeln und die Jahresvorschau im Chat öffnen. Änderungen im Portal-Betrieb erscheinen als Karte. Lies zuerst die betreffende Einheit oder Zeile und bestätige danach die Angaben auf der Karte.",
		schritte: [
			"Schreib „Wirtschaftseinheiten anzeigen“ oder „Umlage Am Park 2025“. Verwende den Namen deiner Einheit.",
			"Schreib zum Beispiel „Position Müll in Am Park 2025 nach Personen“. Bei mehreren Treffern nenne die Kennung der Zeile.",
			"Schreib „Nebenkosten-Vorschau Am Park 2025“, um die Berechnung je Mieter und Position zu prüfen."
		],
		ziel: "nk.vorschau",
		seiten: [
			"/chat",
			"/nebenkosten",
			"/nebenkosten?bereich=umlage",
			"/nebenkosten?bereich=vorschau"
		],
		imExcelBetrieb: "Im Excel-Betrieb nimmt die Mappe die Änderungen vor. Die Auskünfte kannst du im Assistenten aufrufen."
	},
	{
		id: "nk-probe",
		titel: "Musterabrechnung nachrechnen und Abweichungen beheben",
		fragen: [
			"Stimmt meine Nebenkostenabrechnung mit der der Hausverwaltung überein?",
			"Wie vergleiche ich die Musterabrechnung mit dem Portal?",
			"Warum ist eine Zeile in der Probe rot?"
		],
		stichworte: [
			"probe",
			"musterabrechnung",
			"nachrechnen",
			"abgleich",
			"ampel",
			"abweichung",
			"hausverwaltung",
			"vergleich"
		],
		antwort: "Unter dem NK-Vorschlag rechnet „Musterjahr nachrechnen“ das Jahr der Musterabrechnung mit deinem Bestand nach – ohne KI. Je Position und je Mieter siehst du Muster und Portal nebeneinander: grün passt auf den Cent, gelb bis 1 €, rot darüber mit dem Grund (Schlüssel, fehlende Kosten, Personen, Fläche, Vorauszahlung, Zeitraum, Leerstand). Wo ein Werkzeug hilft, belegt ein Knopf die Karte vor; geändert wird erst nach deiner Bestätigung, danach springt die Ampel um.",
		schritte: [
			"Musterabrechnung in den Assistenten legen und „NK-Vorschlag erstellen“",
			"Auf der Karte „Musterjahr nachrechnen“",
			"Rote Zeilen lesen und den Korrekturknopf nutzen oder die Kosten von Hand nachtragen",
			"Bestätigen, bis alles grün ist"
		],
		ziel: "chat.unterlagen",
		weitere: ["nk-assistent-stammdaten", "nk-ablauf"],
		seiten: ["/chat"],
		imExcelBetrieb: "Die Probe rechnet auch im Excel-Betrieb. Die Korrekturen nimmst du dort in der Mappe vor."
	},
	{
		id: "nk-besonderheiten",
		titel: "Besonderheiten in den Nebenkosten",
		fragen: [
			"Nebenkosten Besonderheiten hinzufügen",
			"Sonderfälle in der Nebenkostenabrechnung",
			"Eine Position anders umlegen",
			"Besondere Kosten in der Abrechnung"
		],
		stichworte: [
			"besonderheit",
			"sonderfall",
			"ausnahme",
			"speziell",
			"anders",
			"abweichend",
			"sonderregel"
		],
		antwort: "Die meisten Besonderheiten legst du je Kostenzeile unter Nebenkosten → „Umlage“ fest: Position, umlagefähig ja/nein, Umlageschlüssel und Jahr, dazu „Aufteilen“ auf Objekte, Einheiten oder zwei Jahre. Weitere Fälle haben ihren eigenen Ort – siehe die Vorschläge unten.",
		schritte: [
			"Andere Umlage einer Rechnung: „Umlage“ → Zeile anklicken",
			"Wiederkehrende Sonderfälle: „Regeln“ → „Neue Regel“",
			"Verbrauch und Zwischenablesung: „Zählerstände“",
			"Heizkosten vom Messdienst: „Einzelabrechnung“",
			"Kosten ohne Bankbuchung, § 35a, USt: Knöpfe unter „Umlage“"
		],
		ziel: "nk.umlage",
		weitere: [
			"umlage",
			"nk-regeln",
			"zeitanteile",
			"einzelabrechnung",
			"kosten-ohne-konto",
			"p35a",
			"ust-saetze",
			"versicherung-aufteilen"
		],
		seiten: ["/nebenkosten?bereich=umlage", "/nebenkosten?bereich=regeln"]
	},
	{
		id: "wirtschaftseinheit",
		titel: "Wirtschaftseinheit anlegen",
		fragen: [
			"Was ist eine Wirtschaftseinheit?",
			"Wirtschaftseinheit anlegen",
			"Heizkostenart festlegen",
			"Nebenkosten einrichten"
		],
		stichworte: [
			"wirtschaftseinheit",
			"einheit",
			"heizkostenart",
			"heizart",
			"abrechnungseinheit",
			"einrichten",
			"läufe",
			"adressen"
		],
		antwort: "Die Wirtschaftseinheit fasst die Häuser zusammen, die gemeinsam abgerechnet werden. Unter Nebenkosten → „Einheiten & Läufe“ → „Neue Wirtschaftseinheit“ wählst du die Adressen aus den Objekten, die Heizkostenart, das Konto (IBAN), über das die Kosten laufen, und „Abrechnung ab“. Sie entsteht nicht von selbst beim Anlegen eines Hauses, und ohne festgelegte Heizkostenart lässt sich nichts einfrieren.",
		ziel: "nk.einheit-neu",
		weitere: ["nk-ablauf", "haus-anlegen"],
		seiten: ["/nebenkosten?bereich=einheiten"],
		imExcelBetrieb: IM_EXCEL_ANLEGEN
	},
	{
		id: "umlage",
		titel: "Kosten in der Umlage prüfen",
		fragen: [
			"Wie kommen Kosten in die Nebenkosten?",
			"Umlageschlüssel ändern",
			"Kosten nach Personen oder Fläche verteilen",
			"Grundsteuer auf die Mieter umlegen",
			"Kosten als nicht umlagefähig markieren",
			"Kosten einem anderen Jahr zuordnen"
		],
		stichworte: [
			"umlage",
			"umlegen",
			"umlageschlüssel",
			"schlüssel",
			"umlagefähig",
			"position",
			"kosten",
			"fläche",
			"personen",
			"verbrauch",
			"jahr",
			"zuordnung",
			"grundsteuer",
			"müll",
			"wasser",
			"abwasser",
			"versicherung",
			"allgemeinstrom",
			"hausmeister",
			"gartenpflege",
			"reinigung"
		],
		antwort: "Ausgaben vom Kontoauszug landen beim Speichern von selbst in der Umlage. Unter Nebenkosten → „Umlage“ klickst du eine Zeile an und legst in „Zuordnung bearbeiten“ Position, umlagefähig, Umlageschlüssel (Fläche, Personen, Einheit, direkt, Verbrauch, extern), Objekt und Jahr fest. „Aufteilen“ verteilt eine Rechnung auf Objekte, Einheiten oder zwei Jahre.",
		ziel: "nk.umlage",
		weitere: [
			"kosten-ohne-konto",
			"kosten-nachholen",
			"nk-regeln",
			"versicherung-aufteilen"
		],
		seiten: ["/nebenkosten?bereich=umlage"],
		imExcelBetrieb: "Im Excel-Betrieb wird die Umlage in der Mappe gepflegt – das Portal zeigt sie hier nur an."
	},
	{
		id: "kosten-ohne-konto",
		titel: "Kosten ohne Kontobuchung",
		fragen: [
			"Kosten ohne Kontoauszug erfassen",
			"Rechnung bar bezahlt",
			"Kosten von der Hausverwaltung bezahlt",
			"Beleg ohne Bankbuchung"
		],
		stichworte: [
			"ohne kontobuchung",
			"beleg",
			"bar",
			"rechnung",
			"hausverwaltung",
			"kaufpreis",
			"erstattet",
			"extern bezahlt"
		],
		antwort: "Unter Nebenkosten → „Umlage“ → „Kosten ohne Kontobuchung erfassen“ – für Kosten, die nicht über ein erfasstes Konto liefen, etwa mit dem Kaufpreis erstattet oder von der Hausverwaltung bezahlt. Zahlungsweg und Nachweis gehören dazu, damit die Abrechnung prüfbar bleibt.",
		ziel: "nk.kosten-ohne-konto",
		weitere: ["umlage"],
		seiten: ["/nebenkosten?bereich=umlage"]
	},
	{
		id: "kosten-nachholen",
		titel: "Kosten eines Jahres nachholen",
		fragen: [
			"Kosten aus dem Vorjahr fehlen",
			"Alte Kosten in die Umlage übernehmen",
			"Kosten nachholen"
		],
		stichworte: [
			"nachholen",
			"fehlen",
			"vorjahr",
			"übernehmen",
			"alte kosten"
		],
		antwort: "Unter Nebenkosten → „Umlage“ Jahr wählen und „Kosten aus … nachholen“ – das übernimmt Ausgaben des Jahres, die noch nicht in der Umlage stehen.",
		ziel: "nk.kosten-nachholen",
		weitere: ["umlage"],
		seiten: ["/nebenkosten?bereich=umlage"]
	},
	{
		id: "versicherung-aufteilen",
		titel: "Rechnung auf zwei Jahre verteilen",
		fragen: [
			"Versicherung zeitanteilig abrechnen",
			"Rechnung auf zwei Jahre aufteilen",
			"Kosten auf mehrere Häuser verteilen"
		],
		stichworte: [
			"aufteilen",
			"zeitanteilig",
			"zwei jahre",
			"versicherung",
			"versicherungsjahr",
			"mehrere häuser",
			"verteilen"
		],
		antwort: "In der Umlage die Zeile anklicken und in „Zuordnung bearbeiten“ „Aufteilen – auf Objekte, Einheiten oder zwei Jahre“ wählen. So verteilst du etwa eine Versicherungsprämie, deren Versicherungsjahr nicht im Januar beginnt, anteilig auf beide Kalenderjahre.",
		ziel: "nk.umlage",
		weitere: ["umlage"],
		seiten: ["/nebenkosten?bereich=umlage"]
	},
	{
		id: "nk-regeln",
		titel: "Regeln für die Kostenzuordnung",
		fragen: [
			"Kosten automatisch einer Position zuordnen",
			"Regel für Nebenkosten anlegen",
			"Zuordnung prüfen"
		],
		stichworte: [
			"regel",
			"regeln",
			"automatisch",
			"zuordnung",
			"position",
			"suchbegriff"
		],
		antwort: "Unter Nebenkosten → „Regeln“ → „Neue Regel“: Ein Suchbegriff im Verwendungszweck bestimmt Position, umlagefähig und Umlageschlüssel – wahlweise nur für bestimmte Einheiten oder Beträge. „Zuordnung prüfen“ zeigt Zeilen, die anders zugeordnet sind, als die Regeln sagen.",
		ziel: "nk.regeln",
		weitere: ["umlage", "import-regeln"],
		seiten: ["/nebenkosten?bereich=regeln"]
	},
	{
		id: "personen-vorauszahlung",
		titel: "Personen und Vorauszahlung ändern",
		fragen: [
			"Personenzahl ändern",
			"Vorauszahlung anpassen",
			"Nebenkostenvorauszahlung erhöhen",
			"Wie viele Personen wohnen in der Wohnung?"
		],
		stichworte: [
			"personen",
			"personenzahl",
			"vorauszahlung",
			"abschlag",
			"nebenkostenvorauszahlung",
			"stufe",
			"gültig ab"
		],
		antwort: "Unter Nebenkosten → „Vorauszahlungen & Personen“ steht je Mietverhältnis der Verlauf. „+ Stufe“ in der Spalte Personen oder Vorauszahlung trägt einen neuen Wert mit Datum ein – so rechnet die Abrechnung Monat für Monat richtig. Eine Anpassung nach § 560 BGB kannst du auch direkt im Abrechnungsschreiben mitschicken.",
		ziel: "nk.vorauszahlung",
		weitere: ["nk-schreiben"],
		seiten: ["/nebenkosten?bereich=voraus"]
	},
	{
		id: "zaehler",
		titel: "Zählerstände erfassen",
		fragen: [
			"Wo trage ich Zählerstände ein?",
			"Verbrauch erfassen",
			"Wasserzähler ablesen",
			"Ableseprotokoll drucken"
		],
		stichworte: [
			"zähler",
			"zählerstand",
			"ablesung",
			"ablesen",
			"verbrauch",
			"wasser",
			"warmwasser",
			"strom",
			"heizung",
			"ableseliste",
			"ableseprotokoll"
		],
		antwort: "Unter Nebenkosten → „Zählerstände“ Einheit, Jahr und Zählerart wählen und „Ableseliste anlegen“ – das legt je Wohnung eine Zeile an und übernimmt den Vorjahresstand. Neue Stände eintragen und „Ablesungen übernehmen“. „Ableseprotokoll“ druckt eine Liste zum Mitnehmen.",
		ziel: "nk.zaehler",
		weitere: ["zeitanteile", "heizkosten"],
		seiten: ["/nebenkosten?bereich=zaehler"]
	},
	{
		id: "zeitanteile",
		titel: "Mieterwechsel im Abrechnungsjahr",
		fragen: [
			"Zeitanteile bei Mieterwechsel",
			"Mieterwechsel in der Nebenkostenabrechnung",
			"Auszug mitten im Jahr abrechnen",
			"Zwischenablesung"
		],
		stichworte: [
			"zeitanteil",
			"zeitanteile",
			"mieterwechsel",
			"wechsel",
			"zwischenablesung",
			"tage",
			"anteilig",
			"leerstand",
			"unterjährig"
		],
		antwort: "Das rechnet das Portal von selbst: Kosten nach Fläche, Personen oder Einheit werden nach Tagen auf die Mieter verteilt, der Leerstand trägt seinen Anteil selbst. Für Kosten nach Verbrauch trägst du unter „Zählerstände“ beim Wechsel eine „Zwischenablesung“ ein.",
		ziel: "nk.zaehler",
		weitere: ["zaehler", "auszug"],
		seiten: ["/nebenkosten?bereich=zaehler", "/nebenkosten?bereich=vorschau"]
	},
	{
		id: "heizkosten",
		titel: "Heizkosten und CO₂-Kosten",
		fragen: [
			"Heizkostenabrechnung",
			"CO2-Kosten aufteilen",
			"Angaben zur Heizanlage",
			"Heizkostenverordnung"
		],
		stichworte: [
			"heizung",
			"heizkosten",
			"heizanlage",
			"co2",
			"co₂",
			"kohlendioxid",
			"heizkostenv",
			"warmwasser",
			"brennstoff"
		],
		antwort: "Die Heizkostenart legst du an der Wirtschaftseinheit fest. Unter Nebenkosten → „Zählerstände“ speicherst du im Kasten „Heizanlage“ die Angaben für die Aufteilung nach Heizkostenverordnung und CO₂-Kostenaufteilungsgesetz. Rechnet ein Messdienst ab, übernimmst du dessen Beträge unter „Einzelabrechnung“.",
		ziel: "nk.zaehler",
		weitere: ["einzelabrechnung", "wirtschaftseinheit"],
		seiten: ["/nebenkosten?bereich=zaehler"]
	},
	{
		id: "einzelabrechnung",
		titel: "Einzelabrechnung des Messdienstes",
		fragen: [
			"Abrechnung vom Messdienst übernehmen",
			"Heizkosten von Techem oder Ista",
			"Externe Heizkostenabrechnung"
		],
		stichworte: [
			"einzelabrechnung",
			"messdienst",
			"extern",
			"techem",
			"ista",
			"brunata",
			"minol",
			"heizkostenabrechnung"
		],
		antwort: "Unter Nebenkosten → „Einzelabrechnung“ Einheit und Jahr wählen und „Zeilen vorbereiten“ – das legt je Mietverhältnis eine Zeile an, dazu eine für den Leerstand. Die Beträge aus der Abrechnung des Messdienstes eintragen und übernehmen.",
		ziel: "nk.extern",
		weitere: ["heizkosten"],
		seiten: ["/nebenkosten?bereich=extern"]
	},
	{
		id: "p35a",
		titel: "§ 35a – haushaltsnahe Dienstleistungen",
		fragen: [
			"Haushaltsnahe Dienstleistungen ausweisen",
			"§ 35a Bescheinigung",
			"Handwerkerleistungen für die Steuer"
		],
		stichworte: [
			"35a",
			"§ 35a",
			"haushaltsnah",
			"handwerker",
			"lohnanteil",
			"steuer",
			"bescheinigung"
		],
		antwort: "Unter Nebenkosten → „Umlage“ Einheit und Jahr wählen und „§ 35a vorbelegen“ – das kennzeichnet Reinigung, Gartenpflege und Hauswart als haushaltsnah und Aufzug und Schornsteinfeger als Handwerker, jeweils nur Zeilen ohne Kennzeichen. Einzelne Zeilen änderst du in „Zuordnung bearbeiten“. Die Abrechnung weist die Beträge dann aus.",
		ziel: "nk.35a",
		weitere: ["umlage"],
		seiten: ["/nebenkosten?bereich=umlage"]
	},
	{
		id: "ust-saetze",
		titel: "Umsatzsteuer in der Nebenkostenabrechnung",
		fragen: [
			"Nebenkosten netto abrechnen",
			"USt-Satz der Rechnung",
			"Vorsteuer aus Nebenkosten"
		],
		stichworte: [
			"ust-satz",
			"umsatzsteuer",
			"steuersatz",
			"netto",
			"vorsteuer",
			"19 %",
			"7 %",
			"rechnung"
		],
		antwort: "Hat ein Mieter zur Umsatzsteuer optiert, trägt er die Kosten netto plus Umsatzsteuer. Dafür braucht jede Kostenzeile den Steuersatz ihrer Rechnung: „USt-Sätze vorbelegen“ unter Nebenkosten → „Umlage“ belegt ihn nach Position vor, einzelne Zeilen änderst du bei „Umsatzsteuer in der Rechnung“.",
		ziel: "nk.ust",
		weitere: ["ust-option", "umlage"],
		seiten: ["/nebenkosten?bereich=umlage"]
	},
	{
		id: "einfrieren",
		titel: "Abrechnung einfrieren",
		fragen: [
			"Wie schließe ich die Abrechnung ab?",
			"Abrechnung einfrieren",
			"Was bedeutet einfrieren?",
			"Warum kann ich nicht einfrieren?"
		],
		stichworte: [
			"einfrieren",
			"abschließen",
			"festschreiben",
			"vorschau",
			"fertig",
			"erstellen"
		],
		antwort: "Unter Nebenkosten → „Vorschau“ Einheit und Jahr wählen, die Hinweise durchgehen und „Abrechnung einfrieren“. Damit ist die Abrechnung festgeschrieben und steht unter „Abrechnungen“. Gesperrt ist der Knopf, solange die Heizkostenart offen ist, eine Gesamtfläche oder umlagefähige Kosten fehlen oder noch Änderungen gespeichert werden.",
		ziel: "nk.einfrieren",
		weitere: ["nk-schreiben", "wirtschaftseinheit"],
		seiten: ["/nebenkosten?bereich=vorschau"]
	},
	{
		id: "nk-schreiben",
		titel: "Abrechnungsschreiben drucken",
		fragen: [
			"Abrechnung ausdrucken",
			"Nebenkostenabrechnung als PDF",
			"Abrechnung an Mieter schicken",
			"Abrechnung als verschickt markieren"
		],
		stichworte: [
			"schreiben",
			"drucken",
			"pdf",
			"verschicken",
			"verschickt",
			"brief",
			"abrechnungsschreiben",
			"status"
		],
		antwort: "Unter Nebenkosten → „Abrechnungen“ öffnet „Schreiben für diese Auswahl“ die Schreiben – oder eine Zeile und dann „Abrechnungsschreiben“. „Drucken“ druckt sie oder speichert sie als PDF. Danach „Als verschickt setzen“; den Status für mehrere Abrechnungen setzt „Status für eine Auswahl setzen“.",
		ziel: "nk.schreiben",
		weitere: [
			"nk-per-mail",
			"nk-nachzahlung",
			"personen-vorauszahlung"
		],
		seiten: ["/nebenkosten", "/nebenkosten?bereich=abrechnungen"]
	},
	{
		id: "nk-per-mail",
		titel: "Abrechnung per E-Mail verschicken",
		fragen: ["Nebenkostenabrechnung per Mail schicken", "Abrechnung als E-Mail versenden"],
		stichworte: [
			"mail",
			"e-mail",
			"versenden",
			"abrechnung per mail"
		],
		antwort: "Einen Mailversand für die Nebenkostenabrechnung gibt es im Portal noch nicht. Speichere das Schreiben über „Drucken“ als PDF und hänge es an eine Mail an; danach „Als verschickt setzen“.",
		ziel: "nk.schreiben",
		weitere: ["nk-schreiben"],
		seiten: [],
		gibtEsNicht: true
	},
	{
		id: "nk-nachzahlung",
		titel: "Nachzahlung oder Guthaben buchen",
		fragen: [
			"Nachzahlung aus der Nebenkostenabrechnung buchen",
			"Guthaben ausgezahlt",
			"Abrechnung erledigt"
		],
		stichworte: [
			"nachzahlung",
			"guthaben",
			"erstattung",
			"ausgleichen",
			"erledigt",
			"bezahlt"
		],
		antwort: "Die Zahlung kommt über den Kontoauszug. Im Zahlungsprotokoll die Zeile anklicken und „Auf eine Nebenkostenabrechnung buchen“. Ist sie ausgeglichen, setzt du den Status der Abrechnung auf ERLEDIGT.",
		ziel: "zahlungen.offen",
		weitere: ["nk-schreiben"],
		seiten: ["/nebenkosten?bereich=abrechnungen"]
	},
	{
		id: "weg-abrechnung",
		titel: "WEG-Abrechnung",
		fragen: [
			"WEG-Jahresabrechnung erstellen",
			"Wirtschaftsplan",
			"Hausgeld abrechnen",
			"Verwalterabrechnung erfassen"
		],
		stichworte: [
			"weg",
			"jahresabrechnung",
			"wirtschaftsplan",
			"hausgeld",
			"rücklage",
			"verteilerschlüssel",
			"verwalter",
			"eigentümergemeinschaft"
		],
		antwort: "Verwaltest du eine WEG, stehen unter Nebenkosten → „WEG-Abrechnung“ Jahresabrechnung, Wirtschaftsplan, Rücklage & Vermögen und Verteilerschlüssel. Besitzt du Wohnungen in einer fremden WEG, trägst du dort die „Verwalterabrechnung“ ein. Das Hausgeld ordnest du unter Zahlungen → „Hausgeld“ zu. Beides erscheint, sobald ein Haus als WEG geführt wird.",
		ziel: "nk.weg",
		weitere: ["haus-bearbeiten", "weg-eigentuemer"],
		seiten: ["/nebenkosten?bereich=weg", "/zahlungen?bereich=hausgeld"]
	},
	{
		id: "ih-haus",
		titel: "Wo ist am Haus etwas zu tun?",
		fragen: [
			"Was ist am Haus zu tun?",
			"Welche Reparaturen sind offen?",
			"Was bedeuten die Farben am Haus?"
		],
		stichworte: [
			"haus",
			"bild",
			"schild",
			"rot",
			"gelb",
			"blau",
			"grün",
			"dringend",
			"offen",
			"reparatur"
		],
		antwort: "Unter Instandhaltung & Firmen → „Am Haus“ hängen offene Mängel und Prüffristen dort, wo sie hingehören. Rot heißt: überfällig oder noch ohne Termin. Gelb: steht bald an oder ist erst angefragt. Blau: Termin steht. Grün: hat Zeit. Den Ort liest das Portal aus der Bezeichnung und dem Gewerk; was sich nicht zuordnen lässt, steht in der Liste daneben.",
		ziel: "ih.haus",
		weitere: ["pruefung", "mangel"],
		seiten: ["/instandhaltung?bereich=haus"]
	},
	{
		id: "pruefung",
		titel: "Prüffristen und Wartung",
		fragen: [
			"Prüffrist anlegen",
			"Rauchmelder prüfen lassen",
			"Wartung eintragen",
			"Prüfung erledigt"
		],
		stichworte: [
			"prüfung",
			"prüffrist",
			"wartung",
			"turnus",
			"rauchmelder",
			"heizungswartung",
			"legionellen",
			"frist",
			"katalog",
			"prüfbericht"
		],
		antwort: "Unter Instandhaltung & Firmen → „Neue Prüfung / Wartung“; „Aus dem Katalog“ schlägt gängige Prüfungen mit Turnus vor. Ist eine Prüfung gemacht, trägst du sie im Detail mit „Prüfung erledigen“ ein und hängst den Prüfbericht an – die nächste Frist rechnet das Portal selbst.",
		ziel: "ih.pruefung-neu",
		weitere: ["termin", "firma"],
		seiten: ["/instandhaltung", "/instandhaltung?bereich=pruefungen"],
		imExcelBetrieb: IM_EXCEL_ANLEGEN
	},
	{
		id: "wartungsvertrag",
		titel: "Wartungs- und Dienstleisterverträge",
		fragen: [
			"Wartungsvertrag anlegen",
			"Kündigungsfrist eines Dienstleisters",
			"Hausmeistervertrag erfassen"
		],
		stichworte: [
			"vertrag",
			"wartungsvertrag",
			"dienstleister",
			"kündigungsfrist",
			"hausmeister",
			"laufzeit",
			"verlängert"
		],
		antwort: "Unter Instandhaltung & Firmen → „Neuer Vertrag“ mit Laufzeit und Kündigungsfrist. Im Detail trägst du mit „Verlängert / beendet eintragen“ ein, wie es weitergeht; die Frist erscheint im Kalender.",
		ziel: "ih.vertrag-neu",
		weitere: ["firma"],
		seiten: ["/instandhaltung?bereich=vertraege"],
		imExcelBetrieb: IM_EXCEL_ANLEGEN
	},
	{
		id: "mangel",
		titel: "Mängel und Aufträge",
		fragen: [
			"Mangel erfassen",
			"Auftrag an Handwerker",
			"Reparatur beauftragen"
		],
		stichworte: [
			"mangel",
			"mängel",
			"auftrag",
			"reparatur",
			"schaden",
			"handwerker",
			"beauftragen"
		],
		antwort: "Unter Instandhaltung & Firmen → „Neuer Mangel / Auftrag“: Wohnung, Beschreibung und die ausführende Firma. Die Historie zeigt erledigte Aufträge.",
		ziel: "ih.mangel-neu",
		weitere: ["firma", "termin"],
		seiten: ["/instandhaltung?bereich=maengel", "/instandhaltung?bereich=historie"],
		imExcelBetrieb: IM_EXCEL_ANLEGEN
	},
	{
		id: "firma",
		titel: "Firmen und Handwerker",
		fragen: [
			"Handwerker anlegen",
			"Firma hinzufügen",
			"Dienstleister erfassen",
			"Firma löschen"
		],
		stichworte: [
			"firma",
			"firmen",
			"handwerker",
			"dienstleister",
			"gewerk",
			"ansprechpartner",
			"inaktiv"
		],
		antwort: "Unter Instandhaltung & Firmen → „Neue Firma“ (Taste F springt zu den Firmen). Mit E-Mail-Adresse kannst du Termine direkt anfragen. Eine Firma mit Aufträgen löschst du nicht, sondern setzt „Aktiv“ auf NEIN.",
		ziel: "ih.firma-neu",
		weitere: ["termin", "mangel"],
		seiten: ["/instandhaltung?bereich=firmen"],
		imExcelBetrieb: IM_EXCEL_ANLEGEN
	},
	{
		id: "dokumente",
		titel: "Dokumente hochladen",
		fragen: [
			"Wo lade ich Dokumente hoch?",
			"Mietvertrag ablegen",
			"Prüfbericht speichern",
			"Vertrag als PDF ablegen",
			"Foto von der Wohnung speichern"
		],
		stichworte: [
			"dokument",
			"dokumente",
			"hochladen",
			"datei",
			"pdf",
			"foto",
			"mietvertrag",
			"übergabeprotokoll",
			"prüfbericht",
			"anhang",
			"ablegen",
			"ablage",
			"energieausweis"
		],
		antwort: "Abgelegt wird dort, wo das Dokument hingehört: beim Mietverhältnis im Reiter „Dokumente“ (Mietvertrag, Übergabeprotokoll, Kündigung), an der Wohnung unter Objekte (Fotos, Grundriss), am Haus über „Dokumente“ neben dem Hausnamen (Energieausweis, Versicherung), an Prüfungen und Verträgen in der Instandhaltung und als Beleg über die Büroklammer in der Umlage. Art und Datum wählen, dann „Datei oder Foto hochladen“ – am Handy auch direkt mit der Kamera. Alles liegt in deinem eigenen Speicher im Ordner „Dokumente“, sortiert nach Bereich. Unter Dokumente (Taste A) findest du alles an einer Stelle, mit Suche.",
		schritte: [
			"Datensatz öffnen (Mietverhältnis, Wohnung, Haus …)",
			"Bereich „Dokumente“",
			"Art und Datum wählen",
			"„Datei oder Foto hochladen“"
		],
		ziel: "dokumente",
		weitere: ["belege", "papierkorb"],
		seiten: [
			"/dokumente",
			"/instandhaltung",
			"/objekte",
			"/mietverhaeltnisse"
		]
	},
	{
		id: "belege",
		titel: "Belege zu den Nebenkosten",
		fragen: [
			"Wo hänge ich die Rechnung an?",
			"Welche Belege fehlen?",
			"Belegeinsicht für den Mieter",
			"Belegliste drucken"
		],
		stichworte: [
			"beleg",
			"belege",
			"rechnung",
			"quittung",
			"belegeinsicht",
			"belegliste",
			"nachweis",
			"büroklammer",
			"fehlt"
		],
		antwort: "In Nebenkosten → Umlage hat jede Buchung eine Büroklammer: Sie öffnet die Belege der Buchung, dort hängst du die Rechnung als PDF oder Foto an. „fehlt“ heißt: Die Kosten sind umlagefähig, aber es liegt noch keine Rechnung ab – die Zeile „davon umlagefähig ohne Beleg“ und der Filter „Beleg“ zeigen genau diese. „Belegliste“ druckt alle umlagefähigen Kosten des Jahres mit ihren Belegen – für die Belegeinsicht, die dem Mieter zusteht. Ein Beleg gilt für die ganze Buchung, auch wenn sie aufgeteilt ist.",
		schritte: [
			"Nebenkosten (Taste B) → Reiter „Umlage“",
			"Jahr wählen",
			"Büroklammer an der Buchung",
			"Rechnung hochladen",
			"„Belegliste“ zum Drucken"
		],
		ziel: "nk.belegliste",
		weitere: ["dokumente"],
		seiten: ["/nebenkosten?bereich=umlage", "/dokumente"]
	},
	{
		id: "papierkorb",
		titel: "Dokument entfernen und zurückholen",
		fragen: [
			"Wie lösche ich ein Dokument?",
			"Falsche Datei hochgeladen",
			"Dokument zurückholen",
			"Wo ist der Papierkorb?"
		],
		stichworte: [
			"löschen",
			"entfernen",
			"papierkorb",
			"zurückholen",
			"wiederherstellen",
			"falsche datei"
		],
		antwort: "Der Mülleimer neben einem Dokument legt es in den Papierkorb: Die Datei wandert in den Ordner „Dokumente/Papierkorb“ und erscheint in keiner Liste mehr. Unter Dokumente → „Papierkorb“ holt „Zurückholen“ sie an ihren alten Platz zurück. Endgültig gelöscht wird im Portal nichts – das kannst nur du selbst im Ordner.",
		ziel: "dokumente.papierkorb",
		weitere: ["dokumente"],
		seiten: ["/dokumente"]
	},
	{
		id: "termin",
		titel: "Termin anlegen oder anfragen",
		fragen: [
			"Termin anlegen",
			"Handwerkertermin anfragen",
			"Termin mit Firma vereinbaren",
			"Wartungstermin eintragen"
		],
		stichworte: [
			"termin",
			"kalender",
			"handwerkertermin",
			"anfragen",
			"vereinbaren",
			"absagen",
			"bestätigt"
		],
		antwort: "Unter Kalender & Übergaben → „Termin anlegen“ (Alt+N oder Doppelklick auf einen Tag). Du wählst „Wartung / Prüfung“ oder „Handwerkertermin“ und dann „Per E-Mail anfragen“ oder „Schon vereinbart“. Am Termin selbst stehen „Bestätigt“, „Termin absagen“ und „Erledigt + Bericht“.",
		ziel: "kalender.termin",
		weitere: ["firma", "pruefung"],
		seiten: ["/kalender"],
		imExcelBetrieb: "Termine lassen sich nur im Portal-Betrieb anlegen."
	},
	{
		id: "kalender",
		titel: "Was steht im Kalender?",
		fragen: [
			"Was zeigt der Kalender?",
			"Fristen im Blick",
			"Übergabetermine sehen"
		],
		stichworte: [
			"kalender",
			"frist",
			"fristen",
			"übergabe",
			"einzug",
			"auszug",
			"farbig",
			"monat"
		],
		antwort: "Der Kalender zeigt Ein- und Auszüge, Prüf-, Mahn- und Kündigungsfristen und Handwerkertermine, farbig nach Handlungsbedarf. „Vertragsende & Übergaben“ listet alle anstehenden Auszüge mit Übergabe. Bild auf/ab blättert die Monate.",
		ziel: "kalender.uebergaben",
		weitere: ["termin", "auszug"],
		seiten: ["/kalender"]
	},
	{
		id: "dashboard",
		titel: "Dashboard anpassen",
		fragen: [
			"Dashboard anpassen",
			"Kachel hinzufügen",
			"Eigene Ansicht speichern",
			"Rendite anzeigen"
		],
		stichworte: [
			"dashboard",
			"anpassen",
			"baustein",
			"kachel",
			"ansicht",
			"rendite",
			"investor",
			"diagramm",
			"startseite"
		],
		antwort: "Auf dem Dashboard „Anpassen“ klicken: „Baustein hinzufügen“ wählt Zahlen, Diagramme und Listen, dazu „Neue Ansicht“, „Umbenennen“, „Zurücksetzen“ und „Exportieren“/„Importieren“. Vorlagen gibt es für Verwaltung, Investor, Zahlungen & Buchhaltung sowie Nebenkosten & Fristen. Die Ansichten liegen in diesem Browser.",
		ziel: "dashboard.anpassen",
		seiten: ["/dashboard"]
	},
	{
		id: "reports",
		titel: "Reports und Auswertungen",
		fragen: [
			"Report erstellen",
			"Mieterliste drucken",
			"Auswertung für die Steuer",
			"Export nach Excel"
		],
		stichworte: [
			"report",
			"reports",
			"auswertung",
			"mieterliste",
			"kautionsliste",
			"csv",
			"export",
			"statistik",
			"umsatz",
			"jahresbericht",
			"anlage v"
		],
		antwort: "Unter Umsätze & Statistiken → „Reports“ stehen fertige Vorlagen wie Jahresbericht, Mieteinnahmen, Leerstand, Offene Posten, Kautions- und Mieterliste. Per Haken wählst du Abschnitte und Spalten, „Als eigenen Report …“ speichert die Auswahl. Ausgabe über „CSV für Excel“ oder „Drucken / PDF“.",
		ziel: "umsatz.reports",
		weitere: ["dashboard"],
		seiten: ["/umsatz", "/umsatz?bereich=reports"]
	}
];
const NACH_ID$2 = new Map(HILFE_ARTIKEL.map((a) => [a.id, a]));
function hilfeArtikel(id) {
	return NACH_ID$2.get(id);
}

// ../Portal-ki/lib/hilfe/suche.ts
/**
* Die lokale Suche des Hilfe-Assistenten: eine Frage in Alltagssprache → die
* passenden Artikel (artikel.ts). Läuft ganz im Browser, ohne Server.
*
* Bewusst einfach und nachvollziehbar statt „intelligent":
* - Wörter vereinheitlichen (klein, ä → a, ß → ss), Füllwörter weg, gängige
*   Endungen kürzen („Verträge" → „vertrag"); wer „ae" statt „ä" tippt, wird
*   in beiden Lesarten gesucht („Zaehler" wie „Zähler", „zuerst" bleibt);
* - Synonyme aus einer festen Liste (Vertrag ↔ Mietverhältnis, Objekt ↔ Haus …);
* - Treffer in Beispielfragen und Titel zählen mehr als in Stichworten und
*   diese mehr als in der Antwort; seltene Wörter mehr als häufige;
* - ein Tippfehler je Wort ab fünf Buchstaben wird verziehen.
*
* Die erwarteten Treffer für echte Fragen stehen in __tests__/suche.test.ts -
* wer hier etwas ändert, sieht dort, ob es besser oder schlechter wird.
*/
const FUELLWOERTER$1 = new Set("wie wo was wann warum wieso weshalb wer welche welcher welches welchen ich du man mein meine meinen meinem meiner mir mich dein deine der die das den dem des ein eine einen einem einer und oder im in ins am an auf zu zum zur mit von vom fur ist sind bin kann konnen muss mussen soll sollen will mochte gibt es da hier dort auch noch bitte mal dann so sich bei beim aus als wird werden habe hat haben tun mache machen geht gehen finde finden sehe sehen stelle stellen lasst lassen ob dazu etwas jetzt immer schon denn doch uber unter nach vor bis".split(" "));
/** Klein, Umlaute und ß vereinheitlicht, nur Buchstaben und Ziffern. */
function normalisieren(text) {
	return text.toLowerCase().replace(/₂/g, "2").replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, " ").trim();
}
/** „zaehler" → „zahler": die Lesart für Umlaute, die als ae/oe/ue getippt sind. */
function ohneUmschreibung$1(wort) {
	return wort.replace(/ae/g, "a").replace(/oe/g, "o").replace(/ue/g, "u");
}
const ENDUNGEN = [
	"ungen",
	"en",
	"er",
	"es",
	"em",
	"e",
	"n",
	"s"
];
/** Grober Wortstamm: die häufigsten Endungen weg, der Rest bleibt mindestens vier Zeichen lang. */
function stamm(wort) {
	for (const e of ENDUNGEN) if (wort.endsWith(e) && wort.length - e.length >= 4) return e === "ungen" ? wort.slice(0, -5) + "ung" : wort.slice(0, -e.length);
	return wort;
}
function woerter(text) {
	return normalisieren(text).split(" ").filter((w) => w.length > 1 && !FUELLWOERTER$1.has(w)).map(stamm);
}
/** Die Wörter einer Frage, je Wort seine Lesarten (mit und ohne ae/oe/ue-Umschreibung). */
function frageWoerter(text) {
	const gesehen = /* @__PURE__ */ new Set();
	const ergebnis = [];
	for (const w of normalisieren(text).split(" ")) {
		if (w.length <= 1 || FUELLWOERTER$1.has(w)) continue;
		const lesarten = [.../* @__PURE__ */ new Set([stamm(w), stamm(ohneUmschreibung$1(w))])];
		const schluessel = lesarten.join("|");
		if (gesehen.has(schluessel)) continue;
		gesehen.add(schluessel);
		ergebnis.push(lesarten);
	}
	return ergebnis;
}
/** Wörter, die dasselbe meinen. Stämme werden beim Laden gebildet. */
const SYNONYME = [
	[
		"vertrag",
		"mietvertrag",
		"mietverhaltnis",
		"mv"
	],
	[
		"haus",
		"gebaude",
		"objekt",
		"immobilie",
		"liegenschaft"
	],
	[
		"wohnung",
		"einheit",
		"apartment",
		"whg"
	],
	[
		"mieter",
		"bewohner",
		"mietpartei"
	],
	[
		"nebenkosten",
		"betriebskosten",
		"nk"
	],
	[
		"nebenkostenabrechnung",
		"betriebskostenabrechnung",
		"nka",
		"jahresabrechnung"
	],
	[
		"zahler",
		"zahlerstand",
		"ablesung",
		"ablesen",
		"verbrauch"
	],
	["kaution", "mietsicherheit"],
	[
		"kundigung",
		"kundigen",
		"auszug",
		"ausziehen",
		"vertragsende"
	],
	[
		"mahnung",
		"mahnen",
		"mahnbrief",
		"zahlungserinnerung",
		"verzug",
		"ruckstand"
	],
	[
		"kontoauszug",
		"bankauszug",
		"umsatze",
		"csv",
		"bankdaten"
	],
	[
		"anlegen",
		"hinzufugen",
		"erstellen",
		"erfassen",
		"eintragen",
		"neu"
	],
	[
		"andern",
		"bearbeiten",
		"korrigieren",
		"anpassen"
	],
	["loschen", "entfernen"],
	[
		"drucken",
		"ausdrucken",
		"pdf"
	],
	[
		"firma",
		"handwerker",
		"dienstleister"
	],
	[
		"prufung",
		"prufrist",
		"wartung"
	],
	[
		"lizenz",
		"lizenzschlussel",
		"freischalten"
	],
	["speichern", "sichern"],
	[
		"umsatzsteuer",
		"mehrwertsteuer",
		"ust",
		"mwst"
	],
	[
		"garage",
		"stellplatz",
		"tiefgarage",
		"parkplatz"
	]
];
const SYNONYM_GRUPPE = /* @__PURE__ */ new Map();
SYNONYME.forEach((gruppe, i) => {
	for (const w of gruppe) for (const s of woerter(w)) SYNONYM_GRUPPE.set(s, i);
});
function abstandHoechstensEins(a, b) {
	if (a === b) return true;
	if (Math.abs(a.length - b.length) > 1) return false;
	let i = 0;
	let j = 0;
	let fehler = 0;
	while (i < a.length && j < b.length) {
		if (a[i] === b[j]) {
			i++;
			j++;
			continue;
		}
		if (++fehler > 1) return false;
		if (a.length > b.length) i++;
		else if (a.length < b.length) j++;
		else {
			if (a[i + 1] === b[j] && a[i] === b[j + 1]) {
				i += 2;
				j += 2;
				continue;
			}
			i++;
			j++;
		}
	}
	return fehler + (a.length - i) + (b.length - j) <= 1;
}
/** Wie gut passt ein Wort der Frage zu einem Wort des Artikels? 0 = gar nicht. */
function aehnlichkeit(frage, wort) {
	if (frage === wort) return 1;
	const g = SYNONYM_GRUPPE.get(frage);
	if (g !== void 0 && g === SYNONYM_GRUPPE.get(wort)) return .8;
	const kurz = frage.length <= wort.length ? frage : wort;
	const lang = frage.length <= wort.length ? wort : frage;
	if (kurz.length >= 4 && (lang.startsWith(kurz) || lang.endsWith(kurz))) return .7;
	if (kurz.length >= 5 && abstandHoechstensEins(frage, wort)) return .6;
	return 0;
}
const GEWICHT = {
	fragen: 3,
	titel: 3,
	stichworte: 2.5,
	antwort: 1
};
function indexieren(a) {
	const fragen = a.fragen.map((f) => new Set(woerter(f)));
	return {
		artikel: a,
		felder: {
			fragen: new Set(fragen.flatMap((f) => [...f])),
			titel: new Set(woerter(a.titel)),
			stichworte: new Set(a.stichworte.flatMap(woerter)),
			antwort: new Set(woerter(a.antwort))
		},
		saetze: [...fragen, new Set(woerter(a.titel))]
	};
}
let cache = null;
function daten() {
	if (cache) return cache;
	const index = HILFE_ARTIKEL.map(indexieren);
	const vorkommen = /* @__PURE__ */ new Map();
	for (const i of index) {
		const alle = /* @__PURE__ */ new Set([
			...i.felder.fragen,
			...i.felder.titel,
			...i.felder.stichworte
		]);
		for (const w of alle) vorkommen.set(w, (vorkommen.get(w) ?? 0) + 1);
	}
	const n = index.length;
	cache = {
		index,
		seltenheit: new Map([...vorkommen].map(([w, k]) => [w, Math.log(1 + n / k)]))
	};
	return cache;
}
/** Ab so vielen Punkten gilt ein Artikel als Antwort - darunter heißt es „nichts gefunden". */
const SCHWELLE = 2.5;
function suchen(frage, { excelBetrieb, hoechstens = 3 }) {
	const q = frageWoerter(frage);
	if (q.length === 0) return [];
	const { index, seltenheit } = daten();
	const maxSelten = Math.log(1 + index.length);
	const treffer = [];
	for (const i of index) {
		if (i.artikel.nurExcelBetrieb && !excelBetrieb) continue;
		let punkte = 0;
		let getroffen = 0;
		for (const lesarten of q) {
			let bester = 0;
			for (const feld of Object.keys(GEWICHT)) for (const wort of i.felder[feld]) {
				const a = Math.max(...lesarten.map((w) => aehnlichkeit(w, wort)));
				if (a === 0 || feld === "antwort" && a < .7) continue;
				const wert = a * GEWICHT[feld] * ((seltenheit.get(wort) ?? maxSelten) / maxSelten);
				if (wert > bester) bester = wert;
			}
			punkte += bester;
			if (bester > 0) getroffen++;
		}
		punkte *= .5 + .5 * getroffen / q.length;
		let zuschlag = 0;
		for (const satz of i.saetze) {
			if (satz.size === 0) continue;
			let gleich = 0;
			for (const w of satz) gleich += Math.max(0, ...q.map((lesarten) => Math.max(...lesarten.map((x) => aehnlichkeit(x, w)))));
			const anteil = gleich / Math.max(satz.size, q.length);
			if (anteil >= .6) zuschlag = Math.max(zuschlag, 3 * anteil);
		}
		punkte += zuschlag;
		if (punkte > 0) treffer.push({
			artikel: i.artikel,
			punkte
		});
	}
	return treffer.sort((a, b) => b.punkte - a.punkte).slice(0, hoechstens);
}

// ../Portal-ki/lib/hilfe/ziele.ts
const Z = (z) => z;
const HILFE_ZIELE = [
	Z({
		id: "start.leer",
		anker: "start-leer",
		knopf: "Leeren Bestand anlegen",
		erst: "Den Knopf gibt es nur, solange noch kein Datenbestand angelegt ist."
	}),
	Z({
		id: "chat.unterlagen",
		anker: "chat-unterlagen",
		knopf: "Büroklammer im Assistenten",
		erst: "Die Büroklammer steht unten im Assistenten – erst den Assistenten öffnen (Alt+C)."
	}),
	Z({
		id: "start.uebernehmen",
		anker: "start-uebernehmen",
		knopf: "Datei auswählen…",
		erst: "Den Knopf gibt es nur, solange noch kein Datenbestand angelegt ist."
	}),
	Z({
		id: "objekte",
		pfad: "/objekte",
		knopf: "Objekte"
	}),
	Z({
		id: "objekte.haus-anlegen",
		pfad: "/objekte",
		anker: "haus-anlegen",
		knopf: "Haus anlegen",
		nurPortalBetrieb: true
	}),
	Z({
		id: "objekte.wohnung-neu",
		pfad: "/objekte",
		anker: "wohnung-neu",
		knopf: "Neue Wohnung",
		nurPortalBetrieb: true
	}),
	Z({
		id: "objekte.wohnung-bearbeiten",
		pfad: "/objekte",
		anker: "wohnung-bearbeiten",
		knopf: "Bearbeiten (an der Wohnung)",
		nurPortalBetrieb: true,
		erst: "Der Knopf steht an jeder Wohnung – zuerst muss es eine geben."
	}),
	Z({
		id: "objekte.haus-bearbeiten",
		pfad: "/objekte",
		anker: "haus-bearbeiten",
		knopf: "Haus bearbeiten",
		nurPortalBetrieb: true,
		erst: "Der Knopf steht am Kopf jedes Hauses – zuerst muss es eins geben."
	}),
	Z({
		id: "objekte.wohnungen-hinzufuegen",
		pfad: "/objekte",
		anker: "wohnungen-hinzufuegen",
		knopf: "Wohnungen / Geschoss hinzufügen",
		nurPortalBetrieb: true,
		erst: "Der Knopf steht am Kopf jedes Hauses – zuerst muss es eins geben."
	}),
	Z({
		id: "objekte.stellplaetze",
		pfad: "/objekte",
		anker: "stellplaetze-anlegen",
		knopf: "Stellplätze anlegen",
		nurPortalBetrieb: true,
		erst: "Der Knopf steht am Kopf jedes Hauses – zuerst muss es eins geben."
	}),
	Z({
		id: "objekte.eigentuemer",
		pfad: "/objekte",
		anker: "eigentuemer-mea",
		knopf: "Eigentümer & MEA",
		nurWeg: true
	}),
	Z({
		id: "objekte.leerstand",
		pfad: "/objekte",
		params: { belegung: "leer" },
		knopf: "Objekte · Leerstand"
	}),
	Z({
		id: "mv",
		pfad: "/mietverhaeltnisse",
		knopf: "Mietverhältnisse verwalten"
	}),
	Z({
		id: "mv.neu",
		pfad: "/mietverhaeltnisse",
		anker: "mv-neu",
		knopf: "Neues Mietverhältnis"
	}),
	Z({
		id: "zahlungen",
		pfad: "/zahlungen",
		bereich: "protokoll",
		knopf: "Zahlungsprotokoll"
	}),
	Z({
		id: "zahlungen.offen",
		pfad: "/zahlungen",
		bereich: "protokoll",
		anker: "protokoll-offen",
		knopf: "Offen"
	}),
	Z({
		id: "zahlungen.einlesen",
		pfad: "/zahlungen",
		bereich: "einlesen",
		anker: "auszug-datei",
		knopf: "Kontoauszug als CSV hierher ziehen"
	}),
	Z({
		id: "zahlungen.import-regeln",
		pfad: "/zahlungen",
		bereich: "einlesen",
		anker: "import-regeln",
		knopf: "Erkennung beim Import"
	}),
	Z({
		id: "zahlungen.uebernehmen",
		pfad: "/zahlungen",
		bereich: "einlesen",
		anker: "buchungen-uebernehmen",
		knopf: "Buchungen übernehmen",
		erst: "Der Knopf erscheint, sobald ein Kontoauszug eingelesen ist."
	}),
	Z({
		id: "zahlungen.briefkaesten",
		pfad: "/zahlungen",
		bereich: "briefkaesten",
		knopf: "Briefkästen"
	}),
	Z({
		id: "zahlungen.wartet",
		pfad: "/zahlungen",
		bereich: "wartet",
		knopf: "Offene Vorgänge"
	}),
	Z({
		id: "zahlungen.uebersicht",
		pfad: "/zahlungen",
		bereich: "uebersicht",
		knopf: "Zahlungsübersicht"
	}),
	Z({
		id: "zahlungen.hausgeld",
		pfad: "/zahlungen",
		bereich: "hausgeld",
		knopf: "Hausgeld",
		nurWeg: true
	}),
	Z({
		id: "nachrichten",
		pfad: "/nachrichten",
		knopf: "Nachrichten"
	}),
	Z({
		id: "dokumente",
		pfad: "/dokumente",
		knopf: "Dokumente"
	}),
	Z({
		id: "dokumente.papierkorb",
		pfad: "/dokumente",
		bereich: "papierkorb",
		knopf: "Papierkorb"
	}),
	Z({
		id: "objekte.haus-dokumente",
		pfad: "/objekte",
		anker: "haus-dokumente",
		knopf: "Dokumente (am Haus)"
	}),
	Z({
		id: "mahnungen.verzug",
		pfad: "/mahnungen",
		bereich: "faelligkeiten",
		knopf: "Verzug"
	}),
	Z({
		id: "mahnungen.mahnungen",
		pfad: "/mahnungen",
		bereich: "mahnungen",
		knopf: "Mahnungen"
	}),
	Z({
		id: "mahnungen.minderungen",
		pfad: "/mahnungen",
		bereich: "minderungen",
		knopf: "Minderungen"
	}),
	Z({
		id: "mahnungen.kaution",
		pfad: "/mahnungen",
		bereich: "kaution",
		knopf: "Kaution"
	}),
	Z({
		id: "nk.haus",
		pfad: "/nebenkosten",
		bereich: "haus",
		knopf: "Am Haus"
	}),
	Z({
		id: "nk.abrechnungen",
		pfad: "/nebenkosten",
		bereich: "abrechnungen",
		knopf: "Abrechnungen"
	}),
	Z({
		id: "nk.schreiben",
		pfad: "/nebenkosten",
		bereich: "abrechnungen",
		anker: "nk-schreiben",
		knopf: "Schreiben für diese Auswahl"
	}),
	Z({
		id: "nk.status",
		pfad: "/nebenkosten",
		bereich: "abrechnungen",
		anker: "nk-status",
		knopf: "Status für eine Auswahl setzen",
		nurPortalBetrieb: true
	}),
	Z({
		id: "nk.vorschau",
		pfad: "/nebenkosten",
		bereich: "vorschau",
		knopf: "Vorschau"
	}),
	Z({
		id: "nk.einfrieren",
		pfad: "/nebenkosten",
		bereich: "vorschau",
		anker: "nk-einfrieren",
		knopf: "Abrechnung einfrieren",
		nurPortalBetrieb: true,
		erst: "Der Knopf erscheint, wenn oben eine Einheit und ein Jahr gewählt sind."
	}),
	Z({
		id: "nk.umlage",
		pfad: "/nebenkosten",
		bereich: "umlage",
		knopf: "Umlage"
	}),
	Z({
		id: "nk.kosten-nachholen",
		pfad: "/nebenkosten",
		bereich: "umlage",
		anker: "kosten-nachholen",
		knopf: "Kosten aus … nachholen",
		nurPortalBetrieb: true
	}),
	Z({
		id: "nk.kosten-ohne-konto",
		pfad: "/nebenkosten",
		bereich: "umlage",
		anker: "kosten-ohne-konto",
		knopf: "Kosten ohne Kontobuchung erfassen",
		nurPortalBetrieb: true
	}),
	Z({
		id: "nk.belegliste",
		pfad: "/nebenkosten",
		bereich: "umlage",
		anker: "belegliste",
		knopf: "Belegliste"
	}),
	Z({
		id: "nk.35a",
		pfad: "/nebenkosten",
		bereich: "umlage",
		anker: "p35a-vorbelegen",
		knopf: "§ 35a vorbelegen",
		nurPortalBetrieb: true
	}),
	Z({
		id: "nk.ust",
		pfad: "/nebenkosten",
		bereich: "umlage",
		anker: "ust-vorbelegen",
		knopf: "USt-Sätze vorbelegen",
		nurPortalBetrieb: true,
		erst: "Der Knopf erscheint erst, wenn ein Mieter zur Umsatzsteuer optiert hat."
	}),
	Z({
		id: "nk.extern",
		pfad: "/nebenkosten",
		bereich: "extern",
		anker: "extern-zeilen",
		knopf: "Zeilen vorbereiten",
		nurPortalBetrieb: true
	}),
	Z({
		id: "nk.zaehler",
		pfad: "/nebenkosten",
		bereich: "zaehler",
		anker: "ableseliste",
		knopf: "Ableseliste anlegen",
		nurPortalBetrieb: true
	}),
	Z({
		id: "nk.einheit-neu",
		pfad: "/nebenkosten",
		bereich: "einheiten",
		anker: "einheit-neu",
		knopf: "Neue Wirtschaftseinheit",
		nurPortalBetrieb: true
	}),
	Z({
		id: "nk.personen",
		pfad: "/nebenkosten",
		bereich: "voraus",
		anker: "personen-stufe",
		knopf: "+ Stufe (Personen)",
		nurPortalBetrieb: true,
		erst: "Die Knöpfe stehen je Mietverhältnis – zuerst muss es eins geben."
	}),
	Z({
		id: "nk.vorauszahlung",
		pfad: "/nebenkosten",
		bereich: "voraus",
		anker: "voraus-stufe",
		knopf: "+ Stufe (Vorauszahlung)",
		nurPortalBetrieb: true,
		erst: "Die Knöpfe stehen je Mietverhältnis – zuerst muss es eins geben."
	}),
	Z({
		id: "nk.regeln",
		pfad: "/nebenkosten",
		bereich: "regeln",
		anker: "regel-neu",
		knopf: "Neue Regel",
		nurPortalBetrieb: true
	}),
	Z({
		id: "nk.weg",
		pfad: "/nebenkosten",
		bereich: "weg",
		knopf: "WEG-Abrechnung",
		nurWeg: true
	}),
	Z({
		id: "nk.verwalter",
		pfad: "/nebenkosten",
		bereich: "weg",
		params: { teil: "verwalter" },
		knopf: "Verwalterabrechnung",
		nurWeg: true
	}),
	Z({
		id: "umsatz",
		pfad: "/umsatz",
		bereich: "statistik",
		knopf: "Statistik"
	}),
	Z({
		id: "umsatz.reports",
		pfad: "/umsatz",
		bereich: "reports",
		knopf: "Reports"
	}),
	Z({
		id: "ih.haus",
		pfad: "/instandhaltung",
		bereich: "haus",
		knopf: "Am Haus"
	}),
	Z({
		id: "ih.pruefung-neu",
		pfad: "/instandhaltung",
		anker: "neu-pruefung",
		knopf: "Neue Prüfung / Wartung",
		nurPortalBetrieb: true
	}),
	Z({
		id: "ih.vertrag-neu",
		pfad: "/instandhaltung",
		anker: "neu-vertrag",
		knopf: "Neuer Vertrag",
		nurPortalBetrieb: true
	}),
	Z({
		id: "ih.mangel-neu",
		pfad: "/instandhaltung",
		anker: "neu-mangel",
		knopf: "Neuer Mangel / Auftrag",
		nurPortalBetrieb: true
	}),
	Z({
		id: "ih.firma-neu",
		pfad: "/instandhaltung",
		anker: "neu-firma",
		knopf: "Neue Firma",
		nurPortalBetrieb: true
	}),
	Z({
		id: "ih.firmen",
		pfad: "/instandhaltung",
		bereich: "firmen",
		knopf: "Firmen"
	}),
	Z({
		id: "ih.historie",
		pfad: "/instandhaltung",
		bereich: "historie",
		knopf: "Historie"
	}),
	Z({
		id: "kalender.termin",
		pfad: "/kalender",
		anker: "termin-neu",
		knopf: "Termin anlegen"
	}),
	Z({
		id: "kalender.uebergaben",
		pfad: "/kalender",
		bereich: "uebergaben",
		knopf: "Vertragsende & Übergaben"
	}),
	Z({
		id: "dashboard",
		pfad: "/dashboard",
		knopf: "Dashboard"
	}),
	Z({
		id: "dashboard.anpassen",
		pfad: "/dashboard",
		anker: "dashboard-anpassen",
		knopf: "Anpassen"
	}),
	Z({
		id: "assistent",
		anker: "chat",
		knopf: "Assistent (Sprechblase)",
		erst: "Im Chat-Modus ist der Assistent schon offen – der Knopf erscheint auf den anderen Seiten."
	}),
	Z({
		id: "einstellungen.lizenz",
		pfad: "/einstellungen",
		anker: "lizenz",
		knopf: "Lizenz"
	}),
	Z({
		id: "einstellungen.lizenz-eintragen",
		pfad: "/einstellungen",
		anker: "lizenz-eintragen",
		knopf: "Lizenz eintragen",
		erst: "Zuerst unter „Lizenz“ die Bestand-ID vergeben – dann erscheint das Feld für den Schlüssel."
	}),
	Z({
		id: "einstellungen.bestand-id",
		pfad: "/einstellungen",
		anker: "bestand-id",
		knopf: "Bestand-ID vergeben",
		erst: "Der Bestand hat schon eine Bestand-ID."
	}),
	Z({
		id: "einstellungen.absender",
		pfad: "/einstellungen",
		anker: "absender",
		knopf: "Absender und Bankverbindung"
	}),
	Z({
		id: "einstellungen.mail",
		pfad: "/einstellungen",
		anker: "mail-versand",
		knopf: "E-Mail-Versand"
	}),
	Z({
		id: "einstellungen.speichern",
		pfad: "/einstellungen",
		anker: "einstellungen-speichern",
		knopf: "Speichern"
	}),
	Z({
		id: "einstellungen.nutzer",
		pfad: "/einstellungen",
		anker: "nutzer-freigaben",
		knopf: "Nutzer & Freigaben",
		erst: "Den Abschnitt gibt es im Online-Portal, und nur für den Inhaber."
	}),
	Z({
		id: "einstellungen.zugang",
		pfad: "/einstellungen",
		anker: "mein-zugang",
		knopf: "Mein Zugang",
		erst: "Den Abschnitt gibt es nur im Online-Portal."
	}),
	Z({
		id: "wartung",
		pfad: "/wartung",
		bereich: "pruefung",
		knopf: "Datenprüfung"
	}),
	Z({
		id: "wartung.protokoll",
		pfad: "/wartung",
		bereich: "protokoll",
		knopf: "Änderungsprotokoll"
	}),
	Z({
		id: "wartung.hauptsystem",
		pfad: "/wartung",
		bereich: "pruefung",
		anker: "hauptsystem",
		knopf: "Portal als Hauptsystem"
	}),
	Z({
		id: "wartung.ersetzen",
		pfad: "/wartung",
		bereich: "pruefung",
		anker: "bestand-ersetzen",
		knopf: "Datenbestand ersetzen"
	}),
	Z({
		id: "wartung.zeitraum",
		pfad: "/wartung",
		bereich: "pruefung",
		anker: "zeitraum-zuruecknehmen",
		knopf: "Zeitraum wählen…",
		nurPortalBetrieb: true
	}),
	Z({
		id: "wartung.papierkorb",
		pfad: "/wartung",
		bereich: "pruefung",
		anker: "papierkorb",
		knopf: "Papierkorb"
	}),
	Z({
		id: "speichern",
		anker: "speichern",
		knopf: "Speichern"
	})
];
const NACH_ID$1 = new Map(HILFE_ZIELE.map((z) => [z.id, z]));
function hilfeZiel(id) {
	return NACH_ID$1.get(id);
}
/** Die Adresse eines Ziels, ohne /app davor (das setzt der Router). */
function zielAdresse(z, aktuell) {
	const pfad = z.pfad ?? aktuell;
	const params = new URLSearchParams();
	if (z.bereich) params.set("bereich", z.bereich);
	for (const [k, v] of Object.entries(z.params ?? {})) params.set(k, v);
	return params.size ? `${pfad}?${params}` : pfad;
}

// ../Portal-ki/lib/kern/firmen.ts
/**
* Buchungskern: Dienstleister im Blatt FIRMEN anlegen, aendern und entfernen.
*
* In Excel entsteht eine Firma von Hand im Tab FIRMEN; gelesen wird sie ueber
* `Mod_Maengel.FirmaSpalte`, und das sucht **ueber den Namen** - die erste
* Zeile, deren Spalte A passt, gewinnt. Genau daran haengen Mangel und
* Prueffrist: beide speichern nur den Firmennamen, nicht etwa eine Nummer.
*
* Daraus folgen die beiden Regeln hier:
*   - Ein Name darf sich nicht wiederholen. Zwei Zeilen "Aufzug Service GmbH"
*     hiesse, dass Gewerk und Telefonnummer je nach Zeilenreihenfolge aus der
*     einen oder der anderen kaemen.
*   - Wird eine Firma umbenannt, ziehen die Verweise in MAENGEL_DATEN und
*     INSTANDHALTUNG_DATEN mit. Excel kennt kein Umbenennen; ohne das
*     Nachziehen zeigten alle bisherigen Auftraege ins Leere.
*
* Geschrieben wird nur im Portal-Betrieb. Im Excel-Betrieb sind die
* Kontaktfelder zwar einzeln editierbar (DATA_CONTRACT §3), eine neue Zeile
* ist es nicht - dafuer gibt es keinen Web-Kanal.
*/
/** Die Koepfe des Blattes FIRMEN, in der Reihenfolge von `EnsureFirmen`. */
const FIRMEN_KOEPFE = [
	"Firma",
	"Gewerk",
	"Ansprechpartner",
	"Telefon",
	"E-Mail",
	"Adresse",
	"Notiz",
	"Aktiv"
];
/** Die Blaetter, die eine Firma ueber ihren Namen ansprechen. */
const VERWEISE = ["MAENGEL_DATEN", "INSTANDHALTUNG_DATEN"];
const nein$2 = (fehler) => ({ fehler });
const text$4 = (v) => toText(v).trim();
const gleich$2 = (a, b) => text$4(a).toLowerCase() === text$4(b).toLowerCase();
function tabelle(doc) {
	return doc.sheets.FIRMEN;
}
const blatt$1 = (doc, name) => doc.sheets[name];
const zeileMitNummer$1 = (tab, nr) => tab.rows.find((r) => r._row === nr);
/**
* FirmaSpalte: ein Feld der Firma mit diesem Namen, erster Treffer. Damit
* uebernimmt ein neuer Mangel Gewerk und Telefonnummer, ohne dass man sie
* abtippt.
*/
function firmaFeld(doc, name, kopf) {
	const tab = tabelle(doc);
	if (!tab || !name.trim()) return "";
	const treffer = tab.rows.find((r) => gleich$2(zelleKopf(tab, r, "Firma"), name));
	return treffer ? text$4(zelleKopf(tab, treffer, kopf)) : "";
}
/** Wie oft eine Firma in Auftraegen und Prueffristen vorkommt. */
function verweise(doc, name) {
	const zaehle = (blattName) => {
		const tab = blatt$1(doc, blattName);
		if (!tab) return 0;
		return tab.rows.filter((r) => gleich$2(zelleKopf(tab, r, "Firma"), name)).length;
	};
	return {
		maengel: zaehle("MAENGEL_DATEN"),
		fristen: zaehle("INSTANDHALTUNG_DATEN")
	};
}
/** Nach dem Umbenennen: alle Verweise auf den alten Namen umschreiben. */
function verweiseUmbenennen(doc, alt, neu) {
	let n = 0;
	for (const blattName of VERWEISE) {
		const tab = blatt$1(doc, blattName);
		if (!tab) continue;
		for (const r of tab.rows) {
			if (!gleich$2(zelleKopf(tab, r, "Firma"), alt)) continue;
			setzeKopf(tab, r, "Firma", neu);
			n++;
		}
	}
	return n;
}
/**
* Eine Firma anlegen (zeilenNr = null) oder aendern.
*
* Der Name ist der Schluessel (DATA_CONTRACT §3: `Firma` mit `_row` als
* Tiebreaker) - deshalb wird er gegen den Bestand geprueft und beim Aendern
* in die Verweise nachgezogen.
*/
function firmaSetzen(doc, zeilenNr, felder, umgebung) {
	const tab = tabelle(doc);
	if (!tab) return nein$2(blattFehlt("FIRMEN"));
	const fehlt = fehlendeSpalten(tab, FIRMEN_KOEPFE);
	if (fehlt.length > 0) return nein$2(spaltenFehlen("FIRMEN", fehlt));
	const name = felder.firma.trim();
	if (!name) return nein$2("Ohne Namen lässt sich die Firma nicht zuordnen – Mängel und Prüffristen verweisen über ihn.");
	const z = zeilenNr === null ? void 0 : zeileMitNummer$1(tab, zeilenNr);
	if (zeilenNr !== null && !z) return nein$2(zeileWeg("FIRMEN"));
	if (tab.rows.some((r) => r !== z && gleich$2(zelleKopf(tab, r, "Firma"), name))) return nein$2(`Die Firma „${name}" steht schon im Blatt. Zwei Zeilen mit demselben Namen hieße, dass Gewerk und Telefonnummer je nach Zeilenreihenfolge aus der einen oder der anderen kämen.`);
	const alt = z ? text$4(zelleKopf(tab, z, "Firma")) : "";
	const zeile = z ?? new Anhaenger(tab).neu();
	setzeKopf(tab, zeile, "Firma", name);
	setzeKopf(tab, zeile, "Gewerk", (felder.gewerk ?? "").trim());
	setzeKopf(tab, zeile, "Ansprechpartner", (felder.ansprechpartner ?? "").trim());
	setzeKopf(tab, zeile, "Telefon", (felder.telefon ?? "").trim());
	setzeKopf(tab, zeile, "E-Mail", (felder.mail ?? "").trim());
	setzeKopf(tab, zeile, "Adresse", (felder.adresse ?? "").trim());
	setzeKopf(tab, zeile, "Notiz", (felder.notiz ?? "").trim());
	setzeKopf(tab, zeile, "Aktiv", (felder.aktiv ?? "").trim().toUpperCase() === "NEIN" ? "NEIN" : "JA");
	const umbenannt = alt && !gleich$2(alt, name) ? verweiseUmbenennen(doc, alt, name) : 0;
	logAktion(doc, umgebung, "FIRMEN", zeilenNr === null ? "Firma angelegt" : "Firma geaendert", "", `${name}${alt && !gleich$2(alt, name) ? ` (vorher ${alt})` : ""} | ${(felder.gewerk ?? "").trim()}`);
	if (umbenannt > 0) return { bericht: `${alt} heißt jetzt ${name} – ${umbenannt} Verweis(e) in Aufträgen und Prüffristen mitgezogen` };
	return { bericht: zeilenNr === null ? `${name} angelegt` : `${name} geändert` };
}
/**
* Eine Firma entfernen. Haengen Auftraege oder Prueffristen daran, bleibt sie
* stehen: deren Spalte "Firma" zeigte sonst auf einen Namen, zu dem es keine
* Telefonnummer mehr gibt. Fuer den Fall gibt es das Kennzeichen Aktiv.
*/
function firmaEntfernen(doc, zeilenNr, umgebung) {
	const tab = tabelle(doc);
	if (!tab) return nein$2(blattFehlt("FIRMEN"));
	const z = zeileMitNummer$1(tab, zeilenNr);
	if (!z) return nein$2(zeileWeg("FIRMEN"));
	const name = text$4(zelleKopf(tab, z, "Firma"));
	const { maengel, fristen } = verweise(doc, name);
	if (maengel + fristen > 0) {
		const teile = [maengel > 0 ? `${maengel} Auftrag/Aufträge` : "", fristen > 0 ? `${fristen} Prüffrist(en)` : ""].filter(Boolean);
		return nein$2(`An „${name}" hängen noch ${teile.join(" und ")}. Setzen Sie die Firma stattdessen auf Aktiv: NEIN – dann bleiben die Kontaktdaten der alten Aufträge lesbar.`);
	}
	tab.rows.splice(tab.rows.indexOf(z), 1);
	tab.rowCount = tab.rows.length;
	logAktion(doc, umgebung, "FIRMEN", "Firma entfernt", "", name);
	return { bericht: `${name} entfernt` };
}

// ../Portal-ki/lib/kern/instandhaltung.ts
/**
* Buchungskern: Prueffristen (INSTANDHALTUNG_DATEN) und Auftraege
* (MAENGEL_DATEN) anlegen und aendern - Nachbau von
* `Mod_Instandhaltung.InstFristAnlegen` samt `InstAuftraegeAnlegenKern` und
* von `Mod_Maengel.NeuenMangelErfassen` (VBA, Stand 20.09.2026).
*
* Die beiden Blaetter haengen ueber die PF-ID zusammen: eine Frist der
* Kategorie PRUEFUNG erzeugt im Vorlauffenster einen Auftrag im Maengel-Tab,
* und wird dieser Auftrag geschlossen, ruecken Letzte und Naechste um den
* Turnus weiter. Deshalb legt `pruefristSetzen` denselben Auftrag gleich mit
* an, wenn die neue Frist schon im Vorlauf liegt - im Portal-Betrieb laeuft
* Excel nie, und der Auftrag entstuende sonst nie.
*
* Geschrieben wird ueber den **Kopftext**, nicht ueber die Spaltennummer:
* MAENGEL_DATEN traegt in neueren Mappen auf Spalte 13 die Telefonnummer der
* Firma und die PF-ID erst auf 14, in aelteren die PF-ID auf 13.
*/
const KATEGORIE_TEXT = {
	PRUEFUNG: "Prüfung",
	VERTRAG: "Vertrag",
	AUSWEIS: "Energieausweis"
};
/** Der Status einer Frist (InstFristBeenden setzt BEENDET). */
const FRIST_STATUS = ["AKTIV", "BEENDET"];
const MANGEL_KOEPFE = [
	"MV-ID",
	"ObjNr",
	"Datum",
	"Art",
	"Gewerk",
	"Firma",
	"Kosten",
	"Re-Nr",
	"Termin",
	"Status",
	"Notiz"
];
/**
* Excel legt die Telefonnummer der Firma auf M_TEL (Spalte 13), gibt der
* Spalte in `EnsureMaengelDaten` aber keinen Kopf - im Export heisst sie
* darum `col13`. Fehlt sie (aeltere Mappen tragen dort die PF-ID), bleibt die
* Nummer weg; im Blatt FIRMEN steht sie ohnehin.
*/
const TELEFON_KOEPFE = ["Telefon", "col13"];
const nein$1 = (fehler) => ({ fehler });
const text$3 = (v) => toText(v).trim();
const gleich$1 = (a, b) => text$3(a).toLowerCase() === text$3(b).toLowerCase();
const blatt = (doc, name) => doc.sheets[name];
const zeileMitNummer = (tab, nr) => tab.rows.find((r) => r._row === nr);
/** Eine Zahl aus dem Formular; leer bleibt leer, damit sich eine Zelle raeumen laesst. */
function zahlOderLeer(wert, feld) {
	if (typeof wert === "number") return Number.isFinite(wert) ? wert : nein$1(`${feld}: keine Zahl.`);
	const t = (wert ?? "").trim();
	if (t === "") return "";
	const n = vbaZahl(t);
	if (n === null) return nein$1(`${feld}: „${t}" ist keine Zahl.`);
	return n;
}
/** InstErsteObjNr: die erste Objektnummer des Hauses - ein Auftrag braucht eine Wohnung. */
function ersteObjNr(doc, haus) {
	const tab = blatt(doc, "OBJEKTE");
	if (!tab || !haus) return "";
	const treffer = tab.rows.find((r) => gleich$1(zelleKopf(tab, r, "Haus"), haus) && text$3(zelleKopf(tab, r, "col1")) !== "");
	return treffer ? text$3(zelleKopf(tab, treffer, "col1")) : "";
}
/** Nur das Portal fuehrt sie; die Mappe kennt am Auftrag nur das Datum. */
const SPALTE_UHRZEIT = "Uhrzeit";
/** "9:30", "09.30", "0930" -> "09:30"; leer bleibt leer; alles andere null. */
function uhrzeitNormal(wert) {
	const t = (wert ?? "").trim();
	if (!t) return "";
	const m = /^(\d{1,2})[:.]?(\d{2})$/.exec(t);
	if (!m) return null;
	const h = Number(m[1]);
	const min = Number(m[2]);
	if (h > 23 || min > 59) return null;
	return `${String(h).padStart(2, "0")}:${m[2]}`;
}
/**
* Nur das Portal: ANGEFRAGT, solange die Firma den Termin nicht bestaetigt hat,
* BESTAETIGT danach. Leer (alle Auftraege aus der Mappe) gilt als bestaetigt.
*/
const SPALTE_TERMINSTATUS = "Terminstatus";
function terminstatusSetzen(tab, zeile, status) {
	const s = status.trim().toUpperCase();
	if (s !== "ANGEFRAGT" && kopfSpalte(tab, "Terminstatus") === void 0) return;
	setze(tab, zeile, spalteMitKopf(tab, SPALTE_TERMINSTATUS), s === "ANGEFRAGT" ? "ANGEFRAGT" : s ? "BESTAETIGT" : "");
}
/** Die Uhrzeit schreiben - die Spalte entsteht erst, wenn es eine Uhrzeit gibt. */
function uhrzeitSetzen(tab, zeile, uhrzeit) {
	if (!uhrzeit && kopfSpalte(tab, "Uhrzeit") === void 0) return;
	setze(tab, zeile, spalteMitKopf(tab, SPALTE_UHRZEIT), uhrzeit);
}
function telefonSetzen(tab, zeile, tel) {
	if (!tel) return;
	for (const kopf of TELEFON_KOEPFE) if (fehlendeSpalten(tab, [kopf]).length === 0) {
		setzeKopf(tab, zeile, kopf, tel);
		return;
	}
}
/** InstErgText: die Ergebniscodes und was sie im Klartext heissen. */
const ERGEBNIS_TEXT = {
	OHNE_BEFUND: "ohne Befund",
	MAENGEL: "Mängel festgestellt",
	NICHT_BESTANDEN: "nicht bestanden",
	VERLAENGERT: "verlängert",
	BEENDET: "beendet",
	NEU_AUSGESTELLT: "neu ausgestellt"
};
/** Die Ergebnisse, die zu einer Kategorie passen - Excel fragt sie je Kategorie anders ab. */
const ERGEBNISSE = {
	PRUEFUNG: [
		"OHNE_BEFUND",
		"MAENGEL",
		"NICHT_BESTANDEN"
	],
	VERTRAG: ["VERLAENGERT", "BEENDET"],
	AUSWEIS: ["NEU_AUSGESTELLT"]
};
const HIST_KOEPFE = [
	"PF-ID",
	"Durchgefuehrt",
	"Ergebnis",
	"Befund / Messwerte",
	"Bericht-Nr",
	"Firma",
	"Kosten",
	"Quelle",
	"Folgeauftrag",
	"Naechste danach",
	"Erfasst am",
	"Art",
	"Haus"
];
/**
* Eine Durchfuehrung protokollieren und die Frist fortschreiben - Nachbau von
* `InstFristErledigtKern` und `InstNachMangelGeschlossen`. Beide Excel-Wege
* tun dasselbe, sie unterscheiden sich nur im Einstieg; hier gibt es deshalb
* eine Routine fuer beide.
*
* Drei Dinge passieren zusammen, und genau deshalb gehoeren sie in einen Lauf:
*   1. Letzte wird der Prueftag, Naechste ruecken um den Turnus weiter. Ist
*      der Turnus 0 (einmalig) oder der Vertrag gekuendigt, gilt die Frist als
*      BEENDET statt ewig faellig zu bleiben.
*   2. Ein offener Auftrag zu dieser PF-ID wird mitgeschlossen; seine Kosten
*      und sein Termin wandern in die Historie - dort stehen sie beim Befund,
*      nicht in einer Auftragszeile, die spaeter niemand mehr sucht.
*   3. Die Zeile in INSTANDHALTUNG_HIST entsteht. Ohne sie waere nach dem
*      Fortschreiben nicht mehr zu sehen, was die Pruefung ergeben hat.
*/
function pruefungErledigen(doc, felder, umgebung) {
	const fristen = blatt(doc, "INSTANDHALTUNG_DATEN");
	if (!fristen) return nein$1(blattFehlt("INSTANDHALTUNG_DATEN"));
	const pfId = felder.pfId.trim();
	const frist = fristen.rows.find((r) => gleich$1(zelleKopf(fristen, r, "PF-ID"), pfId));
	if (!frist) return nein$1(`Die Prüffrist ${pfId || "(ohne Nummer)"} steht nicht unter „Prüfungen & Verträge“.`);
	text$3(zelleKopf(fristen, frist, "Kategorie")).toUpperCase();
	const ergebnis = felder.ergebnis.trim().toUpperCase();
	if (!ERGEBNIS_TEXT[ergebnis]) return nein$1(`Unbekanntes Ergebnis „${felder.ergebnis}".`);
	const tag = heute(umgebung) ?? todayDate();
	const naechsteBisher = vbaDatum(zelleKopf(fristen, frist, "Naechste"));
	const angegeben = felder.durchgefuehrt?.trim() ? vbaDatum(felder.durchgefuehrt) : null;
	if (felder.durchgefuehrt?.trim() && !angegeben) return nein$1(`„${felder.durchgefuehrt}" ist kein Datum (TT.MM.JJJJ oder JJJJ-MM-TT).`);
	const beendet = ergebnis === "BEENDET";
	const datum = angegeben ?? (ergebnis === "VERLAENGERT" ? naechsteBisher ?? tag : null);
	if (!datum && !beendet) return nein$1("Ohne Datum lässt sich die Frist nicht fortschreiben – bitte den Tag der Durchführung angeben.");
	const vorher = `${text$3(zelleKopf(fristen, frist, "Letzte")) || "?"} / ${text$3(zelleKopf(fristen, frist, "Naechste")) || "?"}`;
	let naechsteDanach = null;
	if (beendet) setzeKopf(fristen, frist, "Status", "BEENDET");
	else {
		const turnus = Math.trunc(vbaZahl(zelleKopf(fristen, frist, "Turnus Monate")) ?? 0);
		setzeKopf(fristen, frist, "Letzte", toIsoDate(datum));
		if (turnus > 0) {
			naechsteDanach = addMonths(datum, turnus);
			if (ergebnis === "VERLAENGERT" && !angegeben) {
				const km = Math.trunc(vbaZahl(zelleKopf(fristen, frist, "Kuendigungsfrist Monate")) ?? 0);
				let letzteDerPeriode = datum;
				for (let n = 0; n < 200 && datumsKey(addMonths(naechsteDanach, -km)) < datumsKey(tag); n++) {
					letzteDerPeriode = naechsteDanach;
					naechsteDanach = addMonths(naechsteDanach, turnus);
				}
				setzeKopf(fristen, frist, "Letzte", toIsoDate(letzteDerPeriode));
			}
			setzeKopf(fristen, frist, "Naechste", toIsoDate(naechsteDanach));
		} else setzeKopf(fristen, frist, "Status", "BEENDET");
	}
	const auftrag = offeneAuftragsZeile(doc, pfId);
	const maengel = blatt(doc, "MAENGEL_DATEN");
	let kosten = "";
	let termin = "";
	let objNr = "";
	if (auftrag && maengel) {
		kosten = vbaZahl(zelleKopf(maengel, auftrag, "Kosten")) ?? "";
		const t = vbaDatum(zelleKopf(maengel, auftrag, "Termin"));
		termin = t ? toIsoDate(t) : "";
		objNr = text$3(zelleKopf(maengel, auftrag, "ObjNr"));
		setzeKopf(maengel, auftrag, "Status", "Geschlossen");
		setzeKopf(maengel, auftrag, "Behoben", toIsoDate(datum ?? tag));
		logAktion(doc, umgebung, "MAENGEL", "Pruefauftrag geschlossen", "", `${pfId} | ${text$3(zelleKopf(maengel, auftrag, "Art"))} | ${objNr}`);
	}
	const firma = text$3(zelleKopf(fristen, frist, "Firma"));
	historieSchreiben(doc, fristen, frist, {
		datum: datum ?? tag,
		ergebnis,
		befund: (felder.befund ?? "").trim(),
		berichtNr: (felder.berichtNr ?? "").trim(),
		firma,
		kosten,
		quelle: (felder.quelle ?? "").trim() || "Portal",
		folge: Boolean(felder.folgeauftrag),
		naechsteDanach,
		termin,
		umgebung
	});
	let folgeText = "";
	if (felder.folgeauftrag) folgeText = folgeauftragAnlegen(doc, fristen, frist, objNr, (felder.befund ?? "").trim(), ergebnis, umgebung) ? "; Folgeauftrag angelegt" : "; Folgeauftrag ging nicht – keine Objektnummer am Haus";
	const nachher = beendet || !naechsteDanach ? "beendet" : `nächster Termin ${toIsoDate(naechsteDanach)}`;
	logAktion(doc, umgebung, "INSTANDHALTUNG", "Pruefung erledigt", "", `${pfId} | ${ERGEBNIS_TEXT[ergebnis]} | ${vorher} -> ${nachher}`);
	return { bericht: `${pfId}: ${ERGEBNIS_TEXT[ergebnis]}, ${nachher}` + (auftrag ? "; der offene Auftrag wurde mitgeschlossen" : "") + folgeText };
}
/** Die erste offene Auftragszeile zu dieser PF-ID. */
function offeneAuftragsZeile(doc, pfId) {
	const tab = blatt(doc, "MAENGEL_DATEN");
	if (!tab || !pfId) return void 0;
	return tab.rows.find((r) => gleich$1(zelleKopf(tab, r, "PF-ID"), pfId) && text$3(zelleKopf(tab, r, "Status")).toUpperCase() === "OFFEN");
}
/**
* InstHistSchreiben: eine Zeile in INSTANDHALTUNG_HIST.
*
* Datum und Zeitpunkt stehen hier als echte Werte in der Mappe und kommen
* darum als ISO-Text aus dem Export - anders als das Feld „erfasst am" der
* Nebenkosten-Blaetter, das Excel als Text "TT.MM.JJJJ HH:MM" schreibt.
*/
function historieSchreiben(doc, fristen, frist, w) {
	const tab = blatt(doc, "INSTANDHALTUNG_HIST");
	if (!tab || fehlendeSpalten(tab, HIST_KOEPFE).length > 0) return;
	const zeile = new Anhaenger(tab).neu();
	setzeKopf(tab, zeile, "PF-ID", text$3(zelleKopf(fristen, frist, "PF-ID")));
	setzeKopf(tab, zeile, "Durchgefuehrt", toIsoDate(w.datum));
	setzeKopf(tab, zeile, "Ergebnis", w.ergebnis);
	setzeKopf(tab, zeile, "Befund / Messwerte", w.befund);
	setzeKopf(tab, zeile, "Bericht-Nr", w.berichtNr);
	setzeKopf(tab, zeile, "Firma", w.firma);
	setzeKopf(tab, zeile, "Kosten", w.kosten);
	setzeKopf(tab, zeile, "Quelle", w.quelle);
	setzeKopf(tab, zeile, "Folgeauftrag", w.folge ? "ja" : "nein");
	setzeKopf(tab, zeile, "Naechste danach", w.naechsteDanach ? toIsoDate(w.naechsteDanach) : "");
	setzeKopf(tab, zeile, "Erfasst am", w.umgebung.zeitstempel);
	setzeKopf(tab, zeile, "Art", text$3(zelleKopf(fristen, frist, "Art")));
	setzeKopf(tab, zeile, "Haus", text$3(zelleKopf(fristen, frist, "Haus")));
	setzeKopf(tab, zeile, "Termin", w.termin);
}
/**
* InstFolgeMangel: der Befund wird ein gewoehnlicher Auftrag **ohne** PF-ID.
* Das ist Absicht - sein Schliessen soll die Frist nicht ein zweites Mal
* fortschreiben, die Pruefung selbst ist ja erledigt.
*/
function folgeauftragAnlegen(doc, fristen, frist, objNrAuftrag, befund, ergebnis, umgebung) {
	const tab = blatt(doc, "MAENGEL_DATEN");
	if (!tab || fehlendeSpalten(tab, MANGEL_KOEPFE).length > 0) return false;
	const hausV = text$3(zelleKopf(fristen, frist, "Haus"));
	const objNr = objNrAuftrag || text$3(zelleKopf(fristen, frist, "ObjNr")) || ersteObjNr(doc, hausV.split("|")[0].trim());
	if (!objNr) return false;
	const pfId = text$3(zelleKopf(fristen, frist, "PF-ID"));
	const firma = text$3(zelleKopf(fristen, frist, "Firma"));
	const notiz = befund ? `${ERGEBNIS_TEXT[ergebnis] ?? ergebnis}: ${befund}` : ERGEBNIS_TEXT[ergebnis] ?? ergebnis;
	const zeile = new Anhaenger(tab).neu();
	setzeKopf(tab, zeile, "MV-ID", "KEIN_MV");
	setzeKopf(tab, zeile, "ObjNr", objNr);
	setzeKopf(tab, zeile, "Datum", toIsoDate(heute(umgebung) ?? todayDate()));
	setzeKopf(tab, zeile, "Art", `Befund ${pfId}: ${text$3(zelleKopf(fristen, frist, "Art"))}`);
	setzeKopf(tab, zeile, "Gewerk", firmaFeld(doc, firma, "Gewerk"));
	setzeKopf(tab, zeile, "Firma", firma);
	setzeKopf(tab, zeile, "Status", "Offen");
	setzeKopf(tab, zeile, "Notiz", notiz);
	telefonSetzen(tab, zeile, firmaFeld(doc, firma, "Telefon"));
	logAktion(doc, umgebung, "MAENGEL", "Folgeauftrag aus Pruefung angelegt", "", `${pfId} | ${objNr} | ${notiz}`);
	return true;
}
/**
* Einen Mangel oder Auftrag anlegen (zeilenNr = null) oder aendern - wie
* `NeuenMangelErfassen`: Meldedatum ist heute, der Status "Offen", und Gewerk
* und Telefonnummer kommen aus dem Blatt FIRMEN, sobald eine Firma gewaehlt
* ist.
*
* Ein Mangel ohne Mietverhaeltnis traegt "KEIN_MV", nicht etwa nichts - der
* Excel-Tab unterscheidet daran, ob er zur Wohnung oder zum Haus gehoert.
*/
function mangelSetzen(doc, zeilenNr, felder, umgebung) {
	const tab = blatt(doc, "MAENGEL_DATEN");
	if (!tab) return nein$1(blattFehlt("MAENGEL_DATEN"));
	const fehlt = fehlendeSpalten(tab, MANGEL_KOEPFE);
	if (fehlt.length > 0) return nein$1(spaltenFehlen("MAENGEL_DATEN", fehlt));
	const objNr = felder.objNr.trim();
	if (!objNr) return nein$1("Ohne Objektnummer lässt sich der Mangel keiner Wohnung zuordnen.");
	const art = felder.art.trim();
	if (!art) return nein$1("Ohne Bezeichnung lässt sich der Mangel nicht wiederfinden.");
	const kosten = zahlOderLeer(felder.kosten, "Kosten");
	if (typeof kosten === "object") return kosten;
	const z = zeilenNr === null ? void 0 : zeileMitNummer(tab, zeilenNr);
	if (zeilenNr !== null && !z) return nein$1(zeileWeg("MAENGEL_DATEN"));
	const tag = heute(umgebung) ?? todayDate();
	const datum = felder.datum?.trim() ? vbaDatum(felder.datum) : null;
	if (felder.datum?.trim() && !datum) return nein$1(`„${felder.datum}" ist kein Datum (TT.MM.JJJJ oder JJJJ-MM-TT).`);
	const termin = felder.termin?.trim() ? vbaDatum(felder.termin) : null;
	if (felder.termin?.trim() && !termin) return nein$1(`„${felder.termin}" ist kein Termin (TT.MM.JJJJ oder JJJJ-MM-TT).`);
	const uhrzeit = uhrzeitNormal(felder.uhrzeit);
	if (uhrzeit === null) return nein$1(`„${felder.uhrzeit}" ist keine Uhrzeit (HH:MM).`);
	const firma = (felder.firma ?? "").trim();
	const status = (felder.status ?? "").trim().toLowerCase().startsWith("gesch") ? "Geschlossen" : "Offen";
	const zeile = z ?? new Anhaenger(tab).neu();
	const altesDatum = z ? vbaDatum(zelleKopf(tab, z, "Datum")) : null;
	setzeKopf(tab, zeile, "MV-ID", (felder.mvId ?? "").trim() || "KEIN_MV");
	setzeKopf(tab, zeile, "ObjNr", objNr);
	setzeKopf(tab, zeile, "Datum", toIsoDate(datum ?? altesDatum ?? tag));
	setzeKopf(tab, zeile, "Art", art);
	setzeKopf(tab, zeile, "Gewerk", (felder.gewerk ?? "").trim() || firmaFeld(doc, firma, "Gewerk"));
	setzeKopf(tab, zeile, "Firma", firma);
	setzeKopf(tab, zeile, "Kosten", kosten === "" ? 0 : kosten);
	setzeKopf(tab, zeile, "Re-Nr", (felder.reNr ?? "").trim());
	setzeKopf(tab, zeile, "Termin", termin ? toIsoDate(termin) : "");
	if (felder.uhrzeit !== void 0) uhrzeitSetzen(tab, zeile, termin ? uhrzeit : "");
	if (felder.terminstatus !== void 0) terminstatusSetzen(tab, zeile, termin ? felder.terminstatus : "");
	setzeKopf(tab, zeile, "Status", status);
	setzeKopf(tab, zeile, "Behoben", status === "Geschlossen" ? toIsoDate(tag) : "");
	setzeKopf(tab, zeile, "Notiz", (felder.notiz ?? "").trim());
	telefonSetzen(tab, zeile, firmaFeld(doc, firma, "Telefon"));
	setzeKopf(tab, zeile, "PF-ID", (felder.pfId ?? "").trim());
	logAktion(doc, umgebung, "MAENGEL", zeilenNr === null ? "Mangel erfasst" : "Mangel geaendert", (felder.mvId ?? "").trim(), `${objNr} | ${art} | ${firma}`);
	const bericht = zeilenNr === null ? `Mangel „${art}" an ${objNr} erfasst` : `Mangel „${art}" geändert`;
	if (status === "Geschlossen" && (felder.pfId ?? "").trim()) return { bericht: `${bericht}. Die Prüffrist ${(felder.pfId ?? "").trim()} ist damit noch nicht fortgeschrieben – dafür „Prüfung erledigen".` };
	return { bericht };
}
/**
* Einen Termin an eine Prueffrist haengen (Kalender): Gibt es schon einen offenen
* Auftrag zur Frist - Excel legt ihn im Vorlauf automatisch an -, bekommt der
* Termin und Firma. Sonst entsteht der Auftrag jetzt, genau wie
* `pruefauftraegeAnlegen` ihn anlegen wuerde, nur gleich mit Termin.
* Die Frist selbst bleibt, wie sie ist: fortgeschrieben wird sie erst mit
* „Pruefung erledigen".
*/
function wartungsterminSetzen(doc, felder, umgebung) {
	const fristen = blatt(doc, "INSTANDHALTUNG_DATEN");
	const tab = blatt(doc, "MAENGEL_DATEN");
	if (!fristen || !tab) return nein$1(`${blattFehlt("INSTANDHALTUNG_DATEN")} Gebraucht wird auch ${blattName("MAENGEL_DATEN")}.`);
	const fehlt = fehlendeSpalten(tab, MANGEL_KOEPFE);
	if (fehlt.length > 0) return nein$1(spaltenFehlen("MAENGEL_DATEN", fehlt));
	const pfId = felder.pfId.trim();
	const frist = fristen.rows.find((r) => gleich$1(zelleKopf(fristen, r, "PF-ID"), pfId));
	if (!frist) return nein$1(zeileWeg("INSTANDHALTUNG_DATEN", `Die Frist ${pfId}`));
	const termin = felder.termin.trim() ? vbaDatum(felder.termin) : null;
	if (!termin) return nein$1("Ohne Datum gibt es keinen Termin.");
	const uhrzeit = uhrzeitNormal(felder.uhrzeit);
	if (uhrzeit === null) return nein$1(`„${felder.uhrzeit}" ist keine Uhrzeit (HH:MM).`);
	const wann = uhrzeit ? `${toIsoDate(termin)} ${uhrzeit}` : toIsoDate(termin);
	const firma = (felder.firma ?? "").trim() || text$3(zelleKopf(fristen, frist, "Firma"));
	const notiz = (felder.notiz ?? "").trim();
	const offen = tab.rows.filter((r) => gleich$1(zelleKopf(tab, r, "PF-ID"), pfId) && text$3(zelleKopf(tab, r, "Status")).toUpperCase() === "OFFEN");
	const art = text$3(zelleKopf(fristen, frist, "Art"));
	if (offen.length > 0) {
		const z = offen[0];
		setzeKopf(tab, z, "Termin", toIsoDate(termin));
		uhrzeitSetzen(tab, z, uhrzeit);
		terminstatusSetzen(tab, z, felder.terminstatus ?? "");
		if (firma) {
			setzeKopf(tab, z, "Firma", firma);
			if (!text$3(zelleKopf(tab, z, "Gewerk"))) setzeKopf(tab, z, "Gewerk", firmaFeld(doc, firma, "Gewerk"));
			telefonSetzen(tab, z, firmaFeld(doc, firma, "Telefon"));
		}
		if (notiz) setzeKopf(tab, z, "Notiz", [text$3(zelleKopf(tab, z, "Notiz")), notiz].filter(Boolean).join(" | "));
		logAktion(doc, umgebung, "MAENGEL", "Termin zu Pruefung vereinbart", "", `${pfId} | ${art} | ${wann} | ${firma}`);
		return { bericht: `Termin ${wann} für „${art}" eingetragen${firma ? ` (${firma})` : ""}` };
	}
	const hausV = text$3(zelleKopf(fristen, frist, "Haus"));
	const eigenesObj = text$3(zelleKopf(fristen, frist, "ObjNr"));
	const objNr = eigenesObj || ersteObjNr(doc, hausV.split("|")[0].trim());
	if (!objNr) return nein$1(`Das Haus „${hausV}" hat keine Wohnung – ohne Objektnummer lässt sich kein Auftrag anlegen.`);
	let bezeichnung = `Prüfung: ${art}`;
	if (hausV.includes("|")) bezeichnung += ` (${hausV.split("|").map((h) => h.trim()).filter(Boolean).join(", ")})`;
	else if (!eigenesObj) bezeichnung += " (ganzes Haus)";
	const zeile = new Anhaenger(tab).neu();
	setzeKopf(tab, zeile, "MV-ID", "KEIN_MV");
	setzeKopf(tab, zeile, "ObjNr", objNr);
	setzeKopf(tab, zeile, "Datum", toIsoDate(heute(umgebung) ?? todayDate()));
	setzeKopf(tab, zeile, "Art", bezeichnung);
	setzeKopf(tab, zeile, "Gewerk", firmaFeld(doc, firma, "Gewerk"));
	setzeKopf(tab, zeile, "Firma", firma);
	setzeKopf(tab, zeile, "Kosten", 0);
	setzeKopf(tab, zeile, "Termin", toIsoDate(termin));
	setzeKopf(tab, zeile, "Status", "Offen");
	setzeKopf(tab, zeile, "Notiz", notiz || `Aus Prüffrist ${pfId} - Kosten laufen über Kontoauszug / Nebenkosten`);
	telefonSetzen(tab, zeile, firmaFeld(doc, firma, "Telefon"));
	setzeKopf(tab, zeile, "PF-ID", pfId);
	uhrzeitSetzen(tab, zeile, uhrzeit);
	terminstatusSetzen(tab, zeile, felder.terminstatus ?? "");
	logAktion(doc, umgebung, "MAENGEL", "Pruefauftrag mit Termin angelegt", "", `${pfId} | ${bezeichnung} | ${objNr} | ${wann} | ${firma}`);
	return { bericht: `Auftrag „${bezeichnung}" mit Termin ${wann} angelegt${firma ? ` (${firma})` : ""}` };
}
/**
* Terminkollision wie `KoordinierungspruefungAnzeigen`: ein zweiter offener
* Auftrag am selben Tag in derselben Wohnung heisst, dass ein Handwerker
* vergeblich anreist oder der Mieter zweimal frei nehmen muss. Die Maske
* warnt damit vor dem Speichern - verboten ist es nicht.
*/
function terminWarnung(doc, objNr, termin, eigeneZeile) {
	const tab = blatt(doc, "MAENGEL_DATEN");
	const tag = termin.trim() ? vbaDatum(termin) : null;
	if (!tab || !tag || !objNr.trim()) return "";
	const andere = tab.rows.filter((r) => {
		if (r._row === eigeneZeile) return false;
		if (!gleich$1(zelleKopf(tab, r, "ObjNr"), objNr)) return false;
		if (text$3(zelleKopf(tab, r, "Status")).toUpperCase() !== "OFFEN") return false;
		const t = vbaDatum(zelleKopf(tab, r, "Termin"));
		return t !== null && datumsKey(t) === datumsKey(tag);
	});
	if (andere.length === 0) return "";
	return `Am ${toIsoDate(tag)} ist an ${objNr} schon ein Auftrag offen: ${andere.map((r) => text$3(zelleKopf(tab, r, "Art"))).join(", ")}.`;
}

// ../Portal-ki/lib/calc/kalender.ts
/**
* Kalender: alles mit Datum an einem Ort - Ein- und Auszuege, Prueffristen,
* Kuendigungsstichtage der Dienstleistervertraege und Handwerkertermine.
*
* Nichts davon ist neu gespeichert: der Kalender liest DATEN,
* INSTANDHALTUNG_DATEN und MAENGEL_DATEN. Die Ampel sagt, wo noch etwas zu tun
* ist - eine Wartungsfrist ohne vereinbarten Termin, ein Einzug ohne
* Uebergabetermin. Sobald der Termin steht (ein offener Auftrag mit derselben
* PF-ID und einem Termin), wird die Frist gruen.
*/
const ART_TEXT = {
	einzug: "Einzug",
	auszug: "Auszug",
	wartung: "Wartung / Prüfung",
	kuendigung: "Kündigungsfrist",
	vertrag: "Vertragsverlängerung",
	ausweis: "Energieausweis",
	termin: "Handwerkertermin",
	mahnung: "Mahnfrist"
};
/** Fehlt ein Uebergabetermin so lange vorher, ist es Zeit zu handeln. */
const UEBERGABE_VORLAUF = 30;
const text$2 = (v) => toText(v).trim();
const gross = (v) => text$2(v).toUpperCase();
/** Offene Auftraege je Pruffrist - der mit Termin zuerst, sonst der juengste. */
function auftraegeJeFrist(doc) {
	const index = /* @__PURE__ */ new Map();
	for (const r of doc.sheets.MAENGEL_DATEN.rows) {
		const pf = gross(r["PF-ID"]);
		if (!pf || gross(r.Status) !== "OFFEN") continue;
		index.set(pf, [...index.get(pf) ?? [], r]);
	}
	return index;
}
/**
* `offenJeMv`: offener Rueckstand je MV-ID (gross) - fuer die Mahnfristen. Ohne
* Angabe rechnet der Kalender ihn selbst aus dem Verzug, sobald es Mahnungen gibt.
*/
function kalenderEintraege(doc, heute = todayDate(), offenJeMv) {
	const liste = [];
	if ((doc.sheets.MAHNUNG?.rows.length ?? 0) > 0) {
		const offen = offenJeMv ?? new Map(verzugAlleAuswerten(doc, heute).map((v) => [v.mvId.toUpperCase(), v.offen]));
		liste.push(...mahnfristen(doc, heute, offen));
	}
	const nahe = (tag, vorlauf) => daysBetween(heute, tag) <= vorlauf;
	for (const mv of doc.sheets.DATEN.rows) {
		const id = text$2(mv.id);
		if (!id) continue;
		const mieter = [text$2(mv.vorn), text$2(mv.nach)].filter(Boolean).join(" ");
		const obj = text$2(mv.obj);
		const unter = [obj, mieter].filter(Boolean).join(" · ");
		const haus = text$2(mv.haus);
		const beginn = parseCellDate(mv.beginn);
		const ueE = parseCellDate(mv.ue_e);
		if (beginn || ueE) {
			const tag = ueE ?? beginn;
			const anstehend = gross(mv.status) === "EINZUG" || beginn !== null && dateKey(beginn) >= dateKey(heute);
			const fehlt = !ueE && anstehend;
			liste.push({
				id: `einzug-${id}`,
				tag,
				art: "einzug",
				titel: fehlt ? "Einzug – Übergabe fehlt" : "Einzug",
				unter,
				ampel: fehlt ? nahe(tag, UEBERGABE_VORLAUF) ? "handeln" : "offen" : "info",
				hinweis: fehlt ? "Vertragsbeginn steht, aber noch kein Termin für die Übergabe Einzug." : ueE ? "Übergabe Einzug vereinbart." : "Vertragsbeginn (ohne eingetragene Übergabe).",
				haus,
				objNr: obj,
				mvId: id
			});
		}
		const ende = parseCellDate(mv.ende);
		const ueA = parseCellDate(mv.ue_a);
		if (ende || ueA) {
			const tag = ueA ?? ende;
			const fehlt = !ueA && ende !== null && daysBetween(heute, ende) >= -30;
			liste.push({
				id: `auszug-${id}`,
				tag,
				art: "auszug",
				titel: fehlt ? "Auszug – Übergabe fehlt" : "Auszug",
				unter,
				ampel: fehlt ? nahe(tag, UEBERGABE_VORLAUF) ? "handeln" : "offen" : "info",
				hinweis: fehlt ? "Vertragsende steht, aber noch kein Termin für die Übergabe Auszug." : ueA ? "Übergabe Auszug vereinbart." : "Vertragsende.",
				haus,
				objNr: obj,
				mvId: id
			});
		}
	}
	const auftraege = auftraegeJeFrist(doc);
	for (const f of doc.sheets.INSTANDHALTUNG_DATEN.rows) {
		const pfId = text$2(f["PF-ID"]);
		const naechste = parseCellDate(f.Naechste);
		if (!pfId || !naechste || gross(f.Status) === "BEENDET") continue;
		const kategorie = gross(f.Kategorie);
		const art = text$2(f.Art);
		const firma = text$2(f.Firma);
		const haus = haeuserDerFrist(f).join(", ");
		const ort = text$2(f.ObjNr) || haus;
		const vorlauf = toNumber(f["Vorlauf Tage"]) || 60;
		if (kategorie === "VERTRAG") {
			const s = vertragStand(f, heute);
			if (!s.laufzeitBis || !s.kuendigenBis) continue;
			const unter = [firma, ort].filter(Boolean).join(" · ");
			const seit = s.verlaengert > 0 ? ` Seit dem ${fmt(naechste)} hat er sich ${s.verlaengert === 1 ? "einmal" : `${s.verlaengert}-mal`} automatisch verlängert.` : "";
			if (s.kuendigungsfrist > 0 && s.zustand !== "abgelaufen") liste.push({
				id: `kuendigung-${pfId}`,
				tag: s.kuendigenBis,
				art: "kuendigung",
				titel: `Kündigen bis: ${art}`,
				unter,
				ampel: s.zustand === "bald" ? "handeln" : "offen",
				hinweis: (s.danachBis ? `Laufzeit bis ${fmt(s.laufzeitBis)}. Ohne Kündigung bis hier verlängert sich der Vertrag bis ${fmt(s.danachBis)} (${s.kuendigungsfrist} Monate Frist).` : `Laufzeit bis ${fmt(s.laufzeitBis)}, danach endet der Vertrag (${s.kuendigungsfrist} Monate Frist).`) + seit,
				haus,
				objNr: text$2(f.ObjNr) || void 0,
				pfId
			});
			liste.push({
				id: `vertrag-${pfId}`,
				tag: s.laufzeitBis,
				art: "vertrag",
				titel: s.danachBis ? `Verlängerung: ${art}` : `Vertragsende: ${art}`,
				unter,
				ampel: "info",
				hinweis: s.danachBis ? `Ende der laufenden Periode – ohne Kündigung weiter bis ${fmt(s.danachBis)}.${seit}` : `Der Vertrag endet hier (keine automatische Verlängerung).${seit}`,
				haus,
				objNr: text$2(f.ObjNr) || void 0,
				pfId
			});
			continue;
		}
		if (kategorie === "AUSWEIS") {
			liste.push({
				id: `ausweis-${pfId}`,
				tag: naechste,
				art: "ausweis",
				titel: `Läuft ab: ${art}`,
				unter: ort,
				ampel: nahe(naechste, vorlauf) ? "handeln" : "offen",
				hinweis: "Neuen Ausweis rechtzeitig ausstellen lassen.",
				haus,
				objNr: text$2(f.ObjNr) || void 0,
				pfId
			});
			continue;
		}
		const offene = auftraege.get(pfId.toUpperCase()) ?? [];
		const mitTermin = offene.find((r) => parseCellDate(r.Termin));
		const termin = mitTermin ? parseCellDate(mitTermin.Termin) : null;
		const zeit = mitTermin ? text$2(mitTermin.Uhrzeit) : "";
		const angefragt = mitTermin ? istAngefragt(mitTermin) : false;
		const zuSpaet = termin !== null && dateKey(termin) > dateKey(naechste);
		const auftragFirma = mitTermin ? text$2(mitTermin.Firma) : "";
		liste.push({
			id: `wartung-${pfId}`,
			tag: naechste,
			art: "wartung",
			titel: termin ? angefragt ? `${art} – Termin angefragt` : art : `${art} – kein Termin`,
			unter: [auftragFirma || firma, ort].filter(Boolean).join(" · "),
			ampel: termin ? zuSpaet ? "handeln" : angefragt ? "offen" : "geplant" : nahe(naechste, vorlauf) ? "handeln" : "offen",
			angefragt,
			ohneTermin: !termin,
			hinweis: termin ? `Termin am ${fmt(termin)}${zeit ? ` um ${zeit} Uhr` : ""}${auftragFirma ? ` mit ${auftragFirma}` : ""}${angefragt ? " angefragt – noch nicht bestätigt" : ""}${zuSpaet ? " – liegt nach der Fälligkeit." : "."}` : dateKey(naechste) < dateKey(heute) ? "Überfällig und noch kein Termin vereinbart." : "Fällig, aber noch kein Termin mit einer Firma vereinbart.",
			haus,
			objNr: text$2(f.ObjNr) || void 0,
			pfId,
			auftragZeile: (mitTermin ?? offene[0])?._row
		});
	}
	for (const r of doc.sheets.MAENGEL_DATEN.rows) {
		const termin = parseCellDate(r.Termin);
		if (!termin) continue;
		const offen = gross(r.Status) === "OFFEN";
		const firma = text$2(r.Firma);
		const obj = text$2(r.ObjNr);
		const uhrzeit = text$2(r.Uhrzeit) || void 0;
		const angefragt = offen && istAngefragt(r);
		const vorbei = dateKey(termin) < dateKey(heute);
		liste.push({
			id: `termin-${r._row}`,
			tag: termin,
			art: "termin",
			uhrzeit,
			angefragt,
			titel: `${angefragt ? "angefragt: " : ""}${uhrzeit ? `${uhrzeit} ` : ""}${text$2(r.Art) || "Auftrag"}`,
			unter: [firma, obj].filter(Boolean).join(" · "),
			ampel: !offen ? "info" : angefragt ? vorbei || nahe(termin, 2) ? "handeln" : "offen" : "geplant",
			hinweis: !offen ? "Erledigt." : angefragt ? `Bei ${firma || "der Firma"} angefragt – noch nicht bestätigt. Zusage eintragen oder den Termin korrigieren.` : firma ? `Termin mit ${firma} (bestätigt).` : "Termin – noch ohne Firma.",
			haus: hausDesObjekts(doc, obj),
			objNr: obj,
			mvId: gross(r["MV-ID"]) === "KEIN_MV" ? void 0 : text$2(r["MV-ID"]) || void 0,
			pfId: text$2(r["PF-ID"]) || void 0,
			auftragZeile: r._row
		});
	}
	return liste.sort((a, b) => dateKey(a.tag) - dateKey(b.tag) || AMPEL_RANG[a.ampel] - AMPEL_RANG[b.ampel] || (a.uhrzeit ?? "99").localeCompare(b.uhrzeit ?? "99"));
}
const istAngefragt = (r) => gross(r.Terminstatus) === "ANGEFRAGT";
/**
* Mahnfristen: je Mietverhaeltnis die juengste offene Mahnung mit „Frist bis“.
* Aeltere Stufen sind von ihr abgeloest. Ist der Rueckstand inzwischen
* beglichen, bleibt der Eintrag zur Info; ist die Frist verstrichen und noch
* etwas offen, ist die naechste Stufe zu pruefen.
*/
function mahnfristen(doc, heute, offenJeMv) {
	const juengste = /* @__PURE__ */ new Map();
	for (const r of doc.sheets.MAHNUNG?.rows ?? []) {
		const mv = gross(r["MV-ID"]);
		const datum = parseCellDate(r.Datum);
		if (!mv || !datum || gross(r.Status) === "ZURUECKGENOMMEN") continue;
		const bisher = juengste.get(mv);
		const bisherDatum = bisher ? parseCellDate(bisher.Datum) : null;
		if (!bisherDatum || dateKey(datum) >= dateKey(bisherDatum)) juengste.set(mv, r);
	}
	const mvs = new Map(doc.sheets.DATEN.rows.map((m) => [gross(m.id), m]));
	const liste = [];
	for (const [mvId, r] of juengste) {
		const frist = parseCellDate(r["Frist bis"]);
		if (!frist) continue;
		const mv = mvs.get(mvId);
		const offen = offenJeMv.get(mvId) ?? 0;
		const bezahlt = offen < .01;
		const vorbei = dateKey(frist) < dateKey(heute);
		const stufe = mahnStufeText(r.Stufe) || "Mahnung";
		const mieter = mv ? [text$2(mv.vorn), text$2(mv.nach)].filter(Boolean).join(" ") : "";
		liste.push({
			id: `mahnung-${mvId}`,
			tag: frist,
			art: "mahnung",
			titel: bezahlt ? `${stufe} – bezahlt` : vorbei ? `${stufe} – Frist abgelaufen` : `${stufe} – Frist läuft`,
			unter: [text$2(mv?.obj), mieter].filter(Boolean).join(" · "),
			ampel: bezahlt ? "info" : vorbei ? "handeln" : "offen",
			hinweis: bezahlt ? `Zahlungsfrist aus der ${stufe} vom ${fmt(parseCellDate(r.Datum))} – der Rückstand ist inzwischen beglichen.` : vorbei ? `Frist verstrichen, noch ${offen.toFixed(2).replace(".", ",")} € offen – nächste Stufe prüfen (Mahnungen).` : `Zahlungsfrist aus der ${stufe} vom ${fmt(parseCellDate(r.Datum))} – offen ${offen.toFixed(2).replace(".", ",")} €.`,
			haus: text$2(mv?.haus),
			objNr: text$2(mv?.obj) || void 0,
			mvId: mv ? text$2(mv.id) : void 0
		});
	}
	return liste;
}
const AMPEL_RANG = {
	handeln: 0,
	offen: 1,
	geplant: 2,
	info: 3
};
function hausDesObjekts(doc, objNr) {
	if (!objNr) return "";
	const o = doc.sheets.OBJEKTE.rows.find((r) => gross(r.col1) === objNr.toUpperCase());
	return o ? text$2(o.Haus) : "";
}
function fmt(d) {
	return `${String(d.d).padStart(2, "0")}.${String(d.m).padStart(2, "0")}.${d.y}`;
}

// ../Portal-ki/lib/kern/stammdaten.ts
/** Datumsfelder in DATEN - Text "YYYY-MM-DD" wie im Export. */
const DATUMSFELDER = /* @__PURE__ */ new Set([
	"beginn",
	"ende",
	"ue_e",
	"ue_a",
	"kr1d",
	"kr2d",
	"kr3d",
	"tgbeg",
	"tgend",
	"tgbeg2",
	"tgend2",
	...Array.from({ length: 12 }, (_, i) => `s${i + 1}d`)
]);
/**
* MvFormularFeld: welche Spalten das Portal setzen darf. Die Feldnamen sind
* dieselben wie im Blatt DATEN. Bewusst nicht dabei:
*   haus                - leitet der Kern aus OBJEKTE ab
*   obj, tgnr, tgnr2    - Wechsel muss die Belegung bzw. bezahlte Monate umziehen (nur beim Anlegen erlaubt)
*   tgkst2              - setzt der Kern selbst (60 bei belegtem Platz 2)
*   mail2               - liegt im Formular auf der Zelle der Ausweis-Nr.
*   erst, geaen, ezst   - setzt der Kern selbst
*/
const ERLAUBT = /* @__PURE__ */ new Set([
	"status",
	"vorn",
	"nach",
	"tel",
	"mail",
	"stid",
	"ausweis",
	"pers",
	"adr1",
	"adr2",
	"plz",
	"land",
	"beginn",
	"ende",
	"ue_e",
	"ue_a",
	"lage",
	"fl",
	"bal",
	"zimmer",
	"zaeh",
	"qmpr",
	"nkqm",
	"nk",
	"netto",
	"brutto",
	"smodus",
	"kaut",
	"kbez",
	"kbetrag",
	"kr1d",
	"kr2d",
	"kr3d",
	"kr1b",
	"kr2b",
	"kr3b",
	"park",
	"tgkst",
	"tgbeg",
	"tgend",
	"tgbeg2",
	"tgend2",
	"not",
	...[
		2,
		3,
		4
	].flatMap((n) => [
		`vorn${n}`,
		`nach${n}`,
		`tel${n}`,
		`adr1_${n}`,
		`adr2_${n}`,
		`ausweis${n}`
	]),
	...Array.from({ length: 12 }, (_, i) => [`s${i + 1}d`, `s${i + 1}e`]).flat()
]);

// ../Portal-ki/lib/kern/webBetrieb.ts
const imPortalBetrieb = (doc) => doc?.meta.hauptsystem === "web";

// ../Portal-ki/lib/kern/nkStatus.ts
/**
* Buchungskern: den Status einer eingefrorenen Abrechnung setzen - Nachbau von
* Mod_Nebenkosten.NkAbrStatusSetzen (eine Abrechnung), NkAbrStatusAlle
* (Sammellauf) und NkAusgleichLoesen (VBA, Stand 19.09.2026).
*
* Der Status ist die Sperre des Einfrierens: ERSTELLT und STORNIERT darf ein
* neuer Lauf neu rechnen, VERSCHICKT und ERLEDIGT nicht. Deshalb dieselben
* zwei Rueckfragen wie in Excel:
*
*  - ERLEDIGT heisst bezahlt. Steht nach NK_META noch etwas offen, ist das
*    eine Behauptung - der Sammellauf laesst solche Zeilen aus, einzeln wird
*    gefragt.
*  - Stornieren loescht keine Buchung. Haengen welche daran, gehen sie nur
*    mit, wenn es jemand sagt; sonst meldet die Wartungsliste den Widerspruch.
*/
/** NK_ABR_STATUS: die vier Stati einer eingefrorenen Abrechnung. */
const NK_ABR_STATUS = [
	"ERSTELLT",
	"VERSCHICKT",
	"ERLEDIGT",
	"STORNIERT"
];
/** Spalten in NK_ABRECHNUNG (NKA_C_*). */
const A = {
	id: 1,
	mv: 2,
	jahr: 3,
	einheit: 4,
	name: 6,
	erg: 14,
	status: 15,
	verschickt: 17,
	ausgl: 18
};
/** Spalten in NK_META (NKM_C_*). */
const M = {
	mv: 1,
	abr: 6,
	schl: 7
};
const text$1 = (v) => toText(v).trim();
const gleich = (a, b) => text$1(a).toUpperCase() === b.trim().toUpperCase();
const deutsch = (d) => `${String(d.d).padStart(2, "0")}.${String(d.m).padStart(2, "0")}.${d.y}`;
const abrZeilen = (doc) => {
	const tab = nkBlatt(doc, "NK_ABRECHNUNG");
	return [tab, (tab?.rows ?? []).filter((r) => text$1(zelle(tab, r, A.id)) !== "")];
};
const heuteText = (umgebung) => {
	const d = vbaDatum(umgebung.zeitstempel.slice(0, 10));
	return d ? deutsch(d) : "";
};
/**
* Die Rueckfragen zu einem Statuswechsel, ohne etwas zu aendern. Genau die
* beiden Faelle, die Excel per MsgBox stellt.
*/
function nkAbrStatusProbe(doc, abrId, ziel) {
	const [tab, zeilen] = abrZeilen(doc);
	if (!tab) return { fehler: "Es ist noch keine Abrechnung eingefroren." };
	const r = zeilen.find((x) => gleich(zelle(tab, x, A.id), abrId));
	if (!r) return { fehler: `Die Abrechnung ${abrId} gibt es nicht mehr.` };
	const z = ziel.trim().toUpperCase();
	if (!NK_ABR_STATUS.includes(z)) return { fehler: `Unbekannter Status: ${ziel}` };
	const gebucht = nkMetaSumme(doc, abrId);
	const offen = nkAbrOffen(doc, abrId);
	const warnungen = [];
	if (z === "ERLEDIGT" && Math.abs(offen) > .01) warnungen.push(`Laut den Buchungen sind auf dieser Abrechnung noch ${betragText$1(offen)} € offen. Sauberer ist es, die Zahlung als Ausgleich zu buchen – dann geht der Status von selbst auf ERLEDIGT und der Betrag ist belegt.`);
	if (z === "STORNIERT" && Math.abs(gebucht) > .005) warnungen.push(`Auf dieser Abrechnung sind ${betragText$1(gebucht)} € gebucht. Stornieren löscht davon nichts – die Buchungen bleiben stehen, solange sie nicht ausdrücklich mit aufgelöst werden.`);
	return {
		abrId: text$1(zelle(tab, r, A.id)),
		mvId: text$1(zelle(tab, r, A.mv)),
		mieter: text$1(zelle(tab, r, A.name)),
		jahr: vbaZahl(zelle(tab, r, A.jahr)) ?? 0,
		einheit: text$1(zelle(tab, r, A.einheit)),
		alt: text$1(zelle(tab, r, A.status)).toUpperCase(),
		ergebnis: vbaZahl(zelle(tab, r, A.erg)) ?? 0,
		gebucht,
		offen,
		warnungen
	};
}
/**
* Den Status einer Abrechnung setzen.
*
* `bestaetigt` entspricht Excels Rueckfrage: die Warnungen aus `nkAbrStatusProbe`
* halten den Lauf an, bis die Person sie gesehen hat. `buchungenLoesen` nimmt
* beim Stornieren die Bewegungen mit - die zugehoerigen IMPORT-Zeilen sind
* danach wieder offen.
*/
function nkAbrStatusSetzen(doc, abrId, ziel, umgebung, opt = {}) {
	const probe = nkAbrStatusProbe(doc, abrId, ziel);
	if ("fehler" in probe) return probe;
	if (probe.warnungen.length > 0 && !opt.bestaetigt) return {
		fehler: "Bitte die Hinweise bestätigen.",
		warnungen: probe.warnungen
	};
	const [tab, zeilen] = abrZeilen(doc);
	if (!tab) return { fehler: "Die Datei enthält noch keine Abrechnungen – sie stammt vermutlich aus einer älteren ImmoLedger-Version." };
	const r = zeilen.find((x) => gleich(zelle(tab, x, A.id), abrId));
	if (!r) return { fehler: `Die Abrechnung ${abrId} gibt es nicht mehr.` };
	const neu = ziel.trim().toUpperCase();
	statusSchreiben(tab, r, neu, heuteText(umgebung));
	let geloest = {
		bewegungen: 0,
		importZeilen: 0
	};
	if (neu === "STORNIERT" && opt.buchungenLoesen && Math.abs(probe.gebucht) > .005) geloest = nkAusgleichLoesen(doc, probe.abrId, umgebung);
	nkAbrNotiz(doc, probe.abrId, umgebung);
	logAktion(doc, umgebung, "NEBENKOSTEN", "Abrechnungsstatus", probe.mvId, `${probe.abrId} | ${probe.alt || "(ohne)"} -> ${neu}`);
	let bericht = `${probe.abrId} (${probe.mvId}): ${probe.alt || "ohne Status"} → ${neu}`;
	if (geloest.bewegungen > 0) bericht += ` · ${geloest.bewegungen} Buchung(en) aufgelöst, ${geloest.importZeilen} IMPORT-Zeile(n) wieder offen`;
	return { bericht };
}
/** Status und die beiden Datumsspalten - dieselbe Weiche wie in Excel. */
function statusSchreiben(tab, r, neu, heute) {
	setze(tab, r, A.status, neu);
	if (neu === "VERSCHICKT") {
		if (!text$1(zelle(tab, r, A.verschickt)) && heute) setze(tab, r, A.verschickt, heute);
	} else if (neu === "ERLEDIGT") {
		if (!text$1(zelle(tab, r, A.ausgl)) && heute) setze(tab, r, A.ausgl, heute);
	} else if (neu === "ERSTELLT") {
		setze(tab, r, A.verschickt, "");
		setze(tab, r, A.ausgl, "");
	}
}
/**
* NkAusgleichLoesen: alle Bewegungen einer Abrechnung entfernen. Stammt eine
* aus dem Kontoauszug (Schluessel "IMP|..."), wird die Protokollzeile wieder
* geoeffnet - sie will dann neu eingeordnet werden.
*/
function nkAusgleichLoesen(doc, abrId, umgebung) {
	const tab = nkBlatt(doc, "NK_META");
	if (!tab || !abrId.trim()) return {
		bewegungen: 0,
		importZeilen: 0
	};
	const weg = tab.rows.filter((r) => text$1(zelle(tab, r, M.mv)) !== "" && gleich(zelle(tab, r, M.abr), abrId));
	let importZeilen = 0;
	for (const r of weg) {
		const schluessel = text$1(zelle(tab, r, M.schl));
		tab.rows.splice(tab.rows.indexOf(r), 1);
		if (schluessel.startsWith("IMP|") && importZeileLoesen(doc, schluessel, umgebung)) importZeilen++;
	}
	tab.rowCount = tab.rows.length;
	return {
		bewegungen: weg.length,
		importZeilen
	};
}
/**
* ImportNkZeileLoesen: die Protokollzeile zu diesem Schluessel wieder oeffnen.
* Nur, was auch als Nebenkostenabrechnung gebucht ist - sonst setzte eine
* gleich aussehende Mietzahlung mit zurueck.
*/
function importZeileLoesen(doc, schluessel, umgebung) {
	const imp = doc.sheets.IMPORT;
	if (!imp) return false;
	const treffer = imp.rows.find((z) => {
		const tag = zelle(imp, z, P$1.tag);
		const d = typeof tag === "number" ? null : parseCellDate(tag);
		if (!d) return false;
		const betrag = vbaZahl(zelle(imp, z, P$1.betrag)) ?? 0;
		return nkImportSchluessel(d, betrag, String(zelle(imp, z, P$1.zweck) ?? "")).toUpperCase() === schluessel.trim().toUpperCase();
	});
	if (!treffer) return false;
	if (!text$1(zelle(imp, treffer, P$1.art)).toLowerCase().includes("nebenkosten")) return false;
	setze(imp, treffer, P$1.mv, "");
	setze(imp, treffer, P$1.art, "");
	setze(imp, treffer, P$1.status, "offen");
	detailAnhaengen(imp, treffer, "Nebenkostenabrechnung aufgelöst – Zeile ist wieder offen", umgebung);
	protokollZeileAktualisieren(doc, imp, treffer);
	return true;
}

// ../Portal-ki/lib/suche/index.ts
/**
* Globale Suche (Strg+K): ein Index über den geladenen Datenbestand und die
* Sprungziele der Hilfe. Rein rechnend, ohne React - dieselbe Suche nutzt das
* Werkzeug `suchen` des Chats (lib/chat/werkzeuge.ts).
*
* Gesucht wird wortweise: jedes Wort der Eingabe muss im Eintrag vorkommen
* (ganz, als Anfang, als Teil oder mit einem Tippfehler). Umlaute dürfen als
* ae/oe/ue getippt sein.
*/
const wortliste = (...teile) => [...new Set(teile.flatMap((t) => normalisieren(toText(t)).split(" ")).filter(Boolean))];
const adresseMit = (pfad, params) => `${pfad}?${new URLSearchParams(params)}`;
/**
* Wer für ein Mietverhältnis zahlt, auch wenn er nicht Mieter ist (Eltern, Partner, Jobcenter): bestätigte Zahler aus
* IBAN_ZUORDNUNG und aus gebuchten Zahlungen. Vorschläge an offenen Zahlungen zählen nicht – sonst stünde eine
* Vermutung als Tatsache in der Suche.
*/
function zahlerJeMv(doc) {
	const schluessel = doc.sheets.IMPORT ?? doc.sheets;
	const gemerkt = zahlerGemerkt.get(schluessel);
	if (gemerkt && gemerkt.iban === doc.sheets.IBAN_ZUORDNUNG) return gemerkt.wert;
	const je = /* @__PURE__ */ new Map();
	const merke = (mvId, roh) => {
		const name = roh.split("\n")[0].replace(/↳.*$/, "").trim();
		if (!mvId || mvId === "-" || !name) return;
		if (!je.has(mvId)) je.set(mvId, /* @__PURE__ */ new Map());
		const schreibweise = normalisieren(name).replace(/\s+/g, "");
		if (!je.get(mvId).has(schreibweise)) je.get(mvId).set(schreibweise, name);
	};
	for (const r of doc.sheets.IBAN_ZUORDNUNG?.rows ?? []) merke(toText(r["MV-ID"]).trim(), toText(r.Zahlername));
	for (const z of protokollZeilen(doc)) if (z.gruppe === "gebucht" || z.gruppe === "geprueft" || z.gruppe === "kaution") merke(z.mvId, z.name);
	const wert = new Map([...je].map(([mvId, namen]) => [mvId, [...namen.values()]]));
	zahlerGemerkt.set(schluessel, {
		iban: doc.sheets.IBAN_ZUORDNUNG,
		wert
	});
	return wert;
}
const zahlerGemerkt = /* @__PURE__ */ new WeakMap();
/** Wörter, an denen man keinen fremden Zahler erkennt („Jörg und Cordula Heuwagen"). */
const FUELLWOERTER = /* @__PURE__ */ new Set([
	"und",
	"oder",
	"herr",
	"frau",
	"eheleute",
	"familie",
	"fam"
]);
function mvEintrag(mv, alt, zahler = []) {
	const wo = [toText(mv.haus), toText(mv.obj)].filter(Boolean).join(" · ");
	const eigene = wortliste(mv.vorn, mv.nach, mv.vorn2, mv.nach2, mv.id, mv.obj, mv.haus, mv.mail, mv.mail2, mv.tel, mv.tel2, mv.tgnr, mv.adr1);
	const fremde = zahler.filter((z) => wortliste(z).some((w) => w.length > 2 && !FUELLWOERTER.has(w) && !eigene.includes(w)));
	return {
		art: "mieter",
		id: mv.id,
		titel: mieterName(mv),
		untertitel: [
			wo,
			mv.id,
			alt ? "beendet" : "",
			fremde.length ? `zahlt: ${fremde.slice(0, 2).join(", ")}${fremde.length > 2 ? " …" : ""}` : ""
		].filter(Boolean).join(" · "),
		adresse: adresseMit("/mietverhaeltnisse", { mv: mv.id }),
		alt,
		woerter: [.../* @__PURE__ */ new Set([...eigene, ...wortliste(...zahler)])]
	};
}
function firmaEintrag(f) {
	const name = toText(f.Firma).trim();
	if (!name) return null;
	const alt = toText(f.Aktiv).trim().toUpperCase() === "NEIN";
	return {
		art: "firma",
		id: name,
		titel: name,
		untertitel: [
			toText(f.Gewerk),
			toText(f.Ansprechpartner),
			alt ? "nicht aktiv" : ""
		].filter(Boolean).join(" · "),
		adresse: adresseMit("/instandhaltung", {
			bereich: "firmen",
			firma: name
		}),
		alt,
		woerter: wortliste(name, f.Gewerk, f.Ansprechpartner, f.Telefon, f["E-Mail"], f.Adresse)
	};
}
/** Der Index eines Datenbestands. Ohne `doc` (noch nichts geladen) nur Seiten und Knöpfe. */
function suchIndex(doc) {
	const eintraege = [];
	const portalBetrieb = imPortalBetrieb(doc);
	if (doc) {
		const zahler = zahlerJeMv(doc);
		for (const mv of doc.sheets.DATEN?.rows ?? []) if (mv.id) eintraege.push(mvEintrag(mv, false, zahler.get(mv.id)));
		for (const mv of doc.sheets.ARCHIV?.rows ?? []) if (mv.id) eintraege.push(mvEintrag(mv, true, zahler.get(mv.id)));
		for (const o of doc.sheets.OBJEKTE?.rows ?? []) {
			const nr = toText(o.col1).trim();
			if (!nr) continue;
			eintraege.push({
				art: "objekt",
				id: nr,
				titel: [toText(o.Haus), toText(o["Wohnungs-Nr"])].filter(Boolean).join(" · ") || nr,
				untertitel: [
					nr,
					toText(o.Lage),
					toText(o.Adresse)
				].filter(Boolean).join(" · "),
				adresse: adresseMit("/objekte", { wohnung: nr }),
				woerter: wortliste(nr, o.Haus, o["Wohnungs-Nr"], o.Lage, o.Adresse, o.col13, o.TG_Platz, o.Zaehler_Nr)
			});
		}
		for (const f of doc.sheets.FIRMEN?.rows ?? []) {
			const e = firmaEintrag(f);
			if (e) eintraege.push(e);
		}
		const mvNamen = new Map([...doc.sheets.DATEN?.rows ?? [], ...doc.sheets.ARCHIV?.rows ?? []].filter((m) => m.id).map((m) => [m.id.toUpperCase(), mieterName(m)]));
		for (const d of aktiveDokumente(doc)) {
			if (!d.id) continue;
			const mieter = d.bezug === "MV" ? mvNamen.get(d.bezugId.toUpperCase()) ?? "" : "";
			const zu = BEZUG_NAME[d.bezug] ?? d.bezug;
			eintraege.push({
				art: "dokument",
				id: d.id,
				titel: d.titel || d.datei.split("/").at(-1) || d.id,
				untertitel: [
					d.art,
					`${zu}: ${mieter || d.bezugId}`,
					d.datum ? formatCellDate(d.datum) : ""
				].filter(Boolean).join(" · "),
				adresse: adresseMit("/dokumente", { dok: d.id }),
				woerter: wortliste(d.titel, d.art, d.id, d.datei.split("/").at(-1), d.bezugId, mieter, d.notiz, zu)
			});
		}
	}
	for (const z of HILFE_ZIELE) {
		if (!z.pfad) continue;
		if (z.nurPortalBetrieb && doc && !portalBetrieb) continue;
		eintraege.push({
			art: "seite",
			id: z.id,
			titel: z.knopf,
			untertitel: zielAdresse(z, z.pfad),
			adresse: zielAdresse(z, z.pfad),
			zielId: z.id,
			woerter: wortliste(z.knopf, z.id.replace(/[.-]/g, " "))
		});
	}
	return eintraege;
}
/** „mueller" → „muller": die Lesart für Umlaute, die als ae/oe/ue getippt sind. */
const ohneUmschreibung = (w) => w.replace(/ae/g, "a").replace(/oe/g, "o").replace(/ue/g, "u");
function wortPunkte(frage, wort) {
	if (wort === frage) return 3;
	if (wort.startsWith(frage)) return 2;
	if (frage.length >= 3 && wort.includes(frage)) return 1;
	return frage.length >= 5 && /^[a-z]+$/.test(frage) && aehnlichkeit(frage, wort) >= .6 ? .8 : 0;
}
function eintragPunkte(frage, e) {
	let summe = 0;
	for (const lesarten of frage) {
		let bester = 0;
		for (const w of e.woerter) for (const f of lesarten) bester = Math.max(bester, wortPunkte(f, w));
		if (bester === 0) return 0;
		summe += bester;
	}
	return summe / frage.length - (e.alt ? .4 : 0);
}
function sucheGlobal(index, eingabe, { hoechstens = 24, jeArt = 6, excelBetrieb = false, ohneHilfe = false } = {}) {
	const frage = normalisieren(eingabe).split(" ").filter(Boolean).map((w) => [.../* @__PURE__ */ new Set([w, ohneUmschreibung(w)])]);
	if (frage.length === 0) return [];
	const treffer = [];
	for (const eintrag of index) {
		const punkte = eintragPunkte(frage, eintrag);
		if (punkte > 0) treffer.push({
			eintrag,
			punkte
		});
	}
	treffer.sort((a, b) => b.punkte - a.punkte || a.eintrag.titel.localeCompare(b.eintrag.titel, "de"));
	const jeArtGezaehlt = /* @__PURE__ */ new Map();
	const gekuerzt = treffer.filter((t) => {
		const n = jeArtGezaehlt.get(t.eintrag.art) ?? 0;
		jeArtGezaehlt.set(t.eintrag.art, n + 1);
		return n < jeArt;
	});
	if (!ohneHilfe) for (const h of suchen(eingabe, {
		excelBetrieb,
		hoechstens: 3
	})) {
		if (h.punkte < 2.5) continue;
		gekuerzt.push({
			eintrag: {
				art: "hilfe",
				id: h.artikel.id,
				titel: h.artikel.titel,
				untertitel: "Erklärung öffnen",
				artikelId: h.artikel.id,
				woerter: []
			},
			punkte: h.punkte / 10
		});
	}
	return gekuerzt.slice(0, hoechstens);
}

// ../Portal-ki/lib/chat/werkzeuge.ts
/**
* Aktionsregister: was sich im Portal per Befehl oder Chat tun lässt.
*
* Jedes Werkzeug umhüllt etwas, das es schon gibt - die Suche (lib/suche),
* die Auswertungen (lib/calc, lib/dashboard) und die Kern-Änderungen
* (lib/kern). Hier wird nichts neu gerechnet und nichts gespeichert. Ein
* Werkzeug, das ändert, liefert eins von beiden:
*   lauf     einen Kern-Lauf, den `hooks/useKernAktion.ts` ausführt (Kopie,
*            Zusammenführen, Änderungsprotokoll, Lesemodus) - nur Portal-Betrieb
*   entwurf  Feldänderungen und Vorgänge für den Entwurf (`stores/draftStore.ts`),
*            genau wie die Masken der Oberfläche; gespeichert wird automatisch.
*            Im Excel-Betrieb gehen Vorgänge an die Mappe, im Portal-Betrieb
*            bucht der Kern sie beim Speichern.
*
* Arten:
*   lesen             Auskunft aus dem geladenen Bestand, ändert nichts
*   zeigen            führt zu einer Seite, einem Datensatz oder einem Knopf
*   aendern           ändert den Bestand - im Modus „Bestätigen" erst nach Klick, im Modus „Auto" sofort
*   immerBestaetigen  ändert den Bestand und braucht immer einen Klick, egal welcher Modus
*                     (Löschen, Versenden, Bank, Bestand ersetzen, Abrechnung einfrieren, Nutzer und Lizenz)
*
* Ob ein Aufruf laufen darf, entscheidet allein `freigabe()` - nicht der Prompt
* und nicht das Modell.
*/
const werkzeug = (w) => w;
const nein = (fehler) => ({ fehler });
const kurz = (s) => toText(s).trim();
const firmaFelderSchema = object({
	gewerk: string().optional(),
	ansprechpartner: string().optional(),
	telefon: string().optional(),
	mail: string().optional(),
	adresse: string().optional(),
	notiz: string().optional(),
	aktiv: _enum(["JA", "NEIN"]).optional()
});
const FELD_KOPF = {
	gewerk: "Gewerk",
	ansprechpartner: "Ansprechpartner",
	telefon: "Telefon",
	mail: "E-Mail",
	adresse: "Adresse",
	notiz: "Notiz",
	aktiv: "Aktiv"
};
function firmaZeile(doc, name) {
	const n = name.trim().toLowerCase();
	return doc.sheets.FIRMEN?.rows.find((r) => kurz(r.Firma).toLowerCase() === n);
}
const firmaFehlt = (name) => nein(`Eine Firma „${name}" gibt es im Bestand nicht. Über die Suche findest du den genauen Namen.`);
const pad = (n) => String(n).padStart(2, "0");
const datumText = (d) => `${pad(d.d)}.${pad(d.m)}.${d.y}`;
const isoDatum = (d) => `${d.y}-${pad(d.m)}-${pad(d.d)}`;
const MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Nur laufende Mietverhältnisse (Blatt DATEN) lassen sich hier ändern - beendete stehen im Archiv und bleiben lesbar. */
function laufendesMv(doc, mvId) {
	const mv = doc.sheets.DATEN?.rows.find((r) => r.id === mvId);
	if (mv) return { mv };
	if (doc.sheets.ARCHIV?.rows.some((r) => r.id === mvId)) return nein(`${mvId} ist beendet und steht im Archiv – dort ändert der Assistent nichts.`);
	return nein(`Ein Mietverhältnis „${mvId}" gibt es nicht. Über die Suche findest du die MV-ID.`);
}
const zweiterMieter = (mv) => !!(kurz(mv.vorn2) || kurz(mv.nach2));
const KONTAKT = [
	{
		arg: "telefon",
		feld: "tel",
		name: "Telefon"
	},
	{
		arg: "mail",
		feld: "mail",
		name: "E-Mail"
	},
	{
		arg: "telefon2",
		feld: "tel2",
		name: "Telefon (2. Mieter)"
	},
	{
		arg: "mail2",
		feld: "mail2",
		name: "E-Mail (2. Mieter)"
	}
];
function kontaktPruefen(doc, args) {
	const lauf = laufendesMv(doc, args.mvId);
	if ("fehler" in lauf) return lauf;
	const { mv } = lauf;
	const zeilen = [];
	const felder = [];
	for (const k of KONTAKT) {
		const roh = args[k.arg];
		if (roh === void 0) continue;
		const neu = roh.trim();
		if ((k.arg === "telefon2" || k.arg === "mail2") && !zweiterMieter(mv)) return nein(`${mieterName(mv)} hat keinen zweiten Mieter – dafür gibt es keine Kontaktdaten.`);
		if ((k.arg === "mail" || k.arg === "mail2") && neu && !MAIL.test(neu)) return nein(`„${neu}" ist keine gültige E-Mail-Adresse.`);
		const alt = kurz(mv[k.feld]);
		if (alt === neu) continue;
		zeilen.push({
			feld: k.name,
			alt,
			neu: neu || "(leer)"
		});
		felder.push({
			sheet: "DATEN",
			rowKey: getRowKey("DATEN", mv),
			field: k.feld,
			wert: neu
		});
	}
	if (zeilen.length === 0) return nein(`Bei ${mieterName(mv)} steht schon alles so drin.`);
	return {
		mv,
		zeilen,
		felder
	};
}
const STUFEN = [
	"0",
	"1",
	"2",
	"3",
	"S"
];
function mahnungPruefen(doc, args, heute) {
	const lauf = laufendesMv(doc, args.mvId);
	if ("fehler" in lauf) return lauf;
	const { mv } = lauf;
	if (args.datum !== void 0 || args.monat !== void 0) {
		const datum = args.datum === void 0 ? heute : parseCellDate(terminLesen(args.datum));
		if (!gueltigesBriefdatum(datum, heute)) return nein("Bitte ein gültiges Briefdatum angeben, das nicht in der Zukunft liegt.");
		const monat = args.monat === void 0 ? null : parseMonat(args.monat);
		if (args.monat !== void 0 && !monat) return nein("Bitte den Sollmonat als MM.JJJJ angeben.");
		const kontext = buildVerzugKontext(doc);
		const stand = verzugStandFuerMv(mv, kontext, datum);
		if (!stand.bundesland) return nein(stand.kalenderHinweis);
		const sollmonat = monat ? `${MONTH_LABELS[monat.monat - 1]} ${monat.jahr}` : null;
		const positionen = mietforderungen(doc, mv, kontext, datum, heute).filter((z) => !sollmonat || z.monat === sollmonat);
		if (positionen.some((z) => z.offen === null)) return nein("Der Zahlungsstand zum Briefdatum ist für mindestens einen gewählten Monat nicht belegbar.");
		const betrag = positionen.reduce((summe, z) => summe + cent(z.offen ?? 0), 0) / 100;
		if (betrag <= 0) return nein("Zum Briefdatum ist im gewählten Zeitraum keine fällige Miete offen.");
		if (args.betrag !== void 0 && cent(args.betrag) !== cent(betrag)) return nein("Der genannte Betrag weicht vom belegten Mietrückstand ab.");
		const mahnungen = leseMahnungen(doc).filter((m) => !m.datum || daysBetween(m.datum, datum) >= 0);
		const basis = monat ? {
			...stand,
			kuendigungsgrund: "",
			aeltesteFaelligkeit: faelligAm(monat.jahr, monat.monat, stand.bundesland),
			tage: daysBetween(faelligAm(monat.jahr, monat.monat, stand.bundesland), datum)
		} : stand;
		const vorschlag = mahnVorschlag(basis, mahnungen);
		const stufe = args.stufe ?? vorschlag.naechster.stufe;
		if (!stufe || stufe !== vorschlag.naechster.stufe) return nein(`Zum Briefdatum schlägt das Mahnwesen vor: ${vorschlag.naechster.text}.`);
		if ((doc.meta.webActions ?? []).filter(istMahnung).some((a) => a.mvId === mv.id && a.stufe === stufe && a.status === "pending")) return nein(`Für ${mieterName(mv)} ist schon eine ${mahnStufeText(stufe)} vorgemerkt.`);
		return {
			mv,
			stufe,
			betrag,
			monate: positionen.map((z) => z.monat).join(", "),
			notiz: (args.notiz ?? "").trim(),
			heute: datum
		};
	}
	const stand = verzugAlleAuswerten(doc, heute).find((v) => v.mvId === args.mvId && !v.archiviert);
	if (!stand || stand.offen <= .005) return nein(`Bei ${mieterName(mv)} ist keine Miete offen – es gibt nichts zu mahnen.`);
	const vorschlag = mahnVorschlag(stand, leseMahnungen(doc));
	const stufe = args.stufe ?? vorschlag.naechster.stufe;
	if (!stufe || !istMahnStufe(stufe)) return nein(`Laut Mahnwesen ist bei ${mieterName(mv)} gerade keine Mahnung fällig (${vorschlag.naechster.text}). Nenne die Stufe ausdrücklich, wenn trotzdem gemahnt werden soll.`);
	if ((doc.meta.webActions ?? []).filter(istMahnung).some((a) => a.mvId === args.mvId && a.stufe === stufe && a.status === "pending")) return nein(`Für ${mieterName(mv)} ist schon eine ${mahnStufeText(stufe)} vorgemerkt.`);
	const betrag = Math.round((args.betrag ?? stand.offen) * 100) / 100;
	if (!(betrag > 0)) return nein("Der Betrag muss größer als 0 sein.");
	return {
		mv,
		stand,
		stufe,
		betrag,
		monate: monateText(stand),
		notiz: (args.notiz ?? "").trim(),
		heute,
		vorschlag
	};
}
function minderungPruefen(doc, args) {
	const lauf = laufendesMv(doc, args.mvId);
	if ("fehler" in lauf) return lauf;
	const { mv } = lauf;
	const von = parseMonat(args.von);
	const bis = args.bis ? parseMonat(args.bis) : von;
	if (!von) return nein(`„${args.von}" ist kein Monat. Bitte als MM.JJJJ angeben, z. B. 03.2026.`);
	if (!bis) return nein(`„${args.bis}" ist kein Monat. Bitte als MM.JJJJ angeben.`);
	const eingabe = {
		von,
		bis,
		betragMiete: args.betragMiete,
		betragTg: args.betragTg ?? 0,
		grund: args.grund
	};
	const fehler = pruefeEingabe(eingabe);
	if (fehler) return nein(fehler);
	if ((args.betragTg ?? 0) > 0 && toNumber(mv.tgkst) <= 0) return nein(`${mieterName(mv)} hat keinen Stellplatz – eine Minderung der Tiefgarage geht nicht.`);
	const belegt = belegteMonate(minderungenDesMv(doc, mv.id), von, bis);
	if (belegt.length) return nein(`In ${belegt.map((z) => monatName(z)).join(", ")} ist bei ${mieterName(mv)} schon eine Minderung eingetragen.`);
	if ((doc.meta.webActions ?? []).filter(istMinderung).filter((a) => a.mvId === mv.id && a.status === "pending").length) return nein(`Für ${mieterName(mv)} wartet schon eine Minderung auf die Buchung – erst danach eine weitere.`);
	return {
		mv,
		eingabe,
		wirkung: gesamtWirkung(eingabe),
		kommentar: (args.kommentar ?? "").trim()
	};
}
function mangelZeile(doc, schluessel) {
	const z = doc.sheets.MAENGEL_DATEN?.rows.find((r) => getRowKey("MAENGEL_DATEN", r) === schluessel);
	return z ? { z } : nein(`Einen Mangel mit dem Schlüssel „${schluessel}" gibt es nicht. Mit „offene_maengel" bekommst du die Schlüssel.`);
}
/** „15.11.2026" oder „2026-11-15" → „2026-11-15"; leer bleibt leer (löscht den Termin). */
function terminLesen(text) {
	const t = text.trim();
	if (!t) return "";
	const de = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(t);
	const d = de ? {
		y: Number(de[3]),
		m: Number(de[2]),
		d: Number(de[1])
	} : /^\d{4}-\d{2}-\d{2}$/.test(t) ? parseCellDate(t) : null;
	if (!d) return null;
	const probe = new Date(Date.UTC(d.y, d.m - 1, d.d));
	return probe.getUTCMonth() === d.m - 1 && probe.getUTCDate() === d.d ? isoDatum(d) : null;
}
/** Status in der Schreibweise, die im Blatt schon vorkommt („erledigt" → „Erledigt"). */
function vorhandeneSchreibweise(doc, wert) {
	return doc.sheets.MAENGEL_DATEN?.rows.map((r) => kurz(r.Status)).find((v) => v.toLowerCase() === wert.toLowerCase()) || wert;
}
const MANGEL_FELDER = [
	{
		arg: "status",
		feld: "Status",
		name: "Status"
	},
	{
		arg: "termin",
		feld: "Termin",
		name: "Termin"
	},
	{
		arg: "firma",
		feld: "Firma",
		name: "Firma"
	},
	{
		arg: "behoben",
		feld: "Behoben",
		name: "Behoben"
	},
	{
		arg: "notiz",
		feld: "Notiz",
		name: "Notiz"
	}
];
function mangelPruefen(doc, args) {
	const zeile = mangelZeile(doc, args.mangel);
	if ("fehler" in zeile) return zeile;
	const { z } = zeile;
	const zeilen = [];
	const felder = [];
	for (const f of MANGEL_FELDER) {
		const roh = args[f.arg];
		if (roh === void 0) continue;
		let neu = roh.trim();
		if (f.arg === "termin") {
			const t = terminLesen(neu);
			if (t === null) return nein(`„${roh}" ist kein Datum. Bitte als TT.MM.JJJJ angeben.`);
			neu = t;
		}
		if (f.arg === "firma" && neu && !firmaZeile(doc, neu)) return firmaFehlt(neu);
		if (f.arg === "firma" && neu) neu = kurz(firmaZeile(doc, neu).Firma);
		if (f.arg === "status" && neu) neu = vorhandeneSchreibweise(doc, neu);
		const alt = kurz(z[f.feld]);
		if (alt === neu || f.arg === "termin" && neu && alt && isoDatum(parseCellDate(alt) ?? {
			y: 0,
			m: 0,
			d: 0
		}) === neu) continue;
		zeilen.push({
			feld: f.name,
			alt: f.arg === "termin" && alt ? formatCellDate(alt) : alt,
			neu: f.arg === "termin" && neu ? formatCellDate(neu) : neu || "(leer)"
		});
		felder.push({
			sheet: "MAENGEL_DATEN",
			rowKey: args.mangel,
			field: f.feld,
			wert: neu
		});
	}
	if (zeilen.length === 0) return nein("Bei diesem Mangel steht schon alles so drin.");
	return {
		z,
		zeilen,
		felder
	};
}
/** Status einer Mahnung: OFFEN, ZURUECKGENOMMEN (zählt dann nicht mehr) oder was im Blatt schon vorkommt. */
function mahnungStatus(doc, wert) {
	const w = wert.trim().toUpperCase();
	return (/* @__PURE__ */ new Set([
		"OFFEN",
		"ZURUECKGENOMMEN",
		...(doc.sheets.MAHNUNG?.rows ?? []).map((r) => kurz(r.Status).toUpperCase()).filter(Boolean)
	])).has(w) ? w : null;
}
function mahnungAenderungPruefen(doc, args) {
	const tag = args.datum ? terminLesen(args.datum) : "";
	if (tag === null) return nein(`„${args.datum}" ist kein Datum. Bitte als TT.MM.JJJJ angeben.`);
	const alle = leseMahnungen(doc).filter((m) => m.mvId.toUpperCase() === args.mvId.trim().toUpperCase()).filter((m) => !tag || m.datum && isoDatum(m.datum) === tag).filter((m) => !args.stufe || m.stufe === args.stufe.trim().toUpperCase()).sort((a, b) => (b.datum ? isoDatum(b.datum) : "").localeCompare(a.datum ? isoDatum(a.datum) : ""));
	const m = alle[0];
	if (!m) return nein(`Zu ${args.mvId} finde ich ${tag || args.stufe ? "keine passende" : "keine"} Mahnung.`);
	const zeilen = [];
	const felder = [];
	const rowKey = getRowKey("MAHNUNG", m.row);
	if (args.status !== void 0) {
		const neu = mahnungStatus(doc, args.status);
		if (!neu) return nein(`Den Status „${args.status}" kennt das Mahnwesen nicht. Üblich: OFFEN, ZURUECKGENOMMEN.`);
		if (neu !== m.status) {
			zeilen.push({
				feld: "Status",
				alt: m.status,
				neu
			});
			felder.push({
				sheet: "MAHNUNG",
				rowKey,
				field: "Status",
				wert: neu
			});
		}
	}
	if (args.notiz !== void 0 && args.notiz.trim() !== m.notiz) {
		zeilen.push({
			feld: "Notiz",
			alt: m.notiz,
			neu: args.notiz.trim() || "(leer)"
		});
		felder.push({
			sheet: "MAHNUNG",
			rowKey,
			field: "Notiz",
			wert: args.notiz.trim()
		});
	}
	if (zeilen.length === 0) return nein("Bei dieser Mahnung steht schon alles so drin.");
	return {
		m,
		zeilen,
		felder,
		titel: `${mahnStufeText(m.stufe) || `Stufe ${m.stufe}`} vom ${m.datum ? datumText(m.datum) : "?"} über ${formatCurrency(m.betrag)}`,
		mehrere: alle.length > 1 && !tag
	};
}
/** Eine Wohnung über ihre Objektnummer (col1) oder Anzeige („A (1) EG.001"); null = keine. */
function wohnung(doc, eingabe) {
	const e = eingabe.trim().toUpperCase().replace(/\s+/g, " ");
	return doc.sheets.OBJEKTE?.rows.find((o) => kurz(o.col1) && (kurz(o.col1).toUpperCase() === e || objektAnzeige(o).toUpperCase() === e)) ?? null;
}
const wohnungFehlt = (eingabe) => nein(`Eine Wohnung „${eingabe}" gibt es nicht. Bitte die Objektnummer nennen (z. B. aus „leerstand" oder „suchen").`);
function mvVorbereitenPruefen(doc, args) {
	const o = wohnung(doc, args.objekt);
	if (!o) return wohnungFehlt(args.objekt);
	const beginn = terminLesen(args.beginn);
	if (!beginn) return nein(`„${args.beginn}" ist kein Datum. Bitte den Vertragsbeginn als TT.MM.JJJJ angeben.`);
	const anzeige = objektAnzeige(o);
	const stand = objekteMitBelegung(doc, parseCellDate(beginn), null).find((x) => x.anzeige === anzeige);
	if (stand?.belegtVon) return nein(`${anzeige} ist ab dem ${formatCellDate(beginn)} noch ${stand.belegtVon} zugeordnet – dort endet erst das bisherige Mietverhältnis, oder es ist ein anderer Beginn gemeint.`);
	if (stand?.nochNichtVerfuegbar) return nein(`${anzeige} ist erst ab ${datumText(stand.nochNichtVerfuegbar)} verfügbar – der Beginn liegt davor.`);
	if (args.mail?.trim() && !MAIL.test(args.mail.trim())) return nein(`„${args.mail}" ist keine gültige E-Mail-Adresse.`);
	const werte = {
		obj: anzeige,
		beginn,
		vorn: args.vorname.trim(),
		nach: args.nachname.trim()
	};
	if (args.telefon?.trim()) werte.tel = args.telefon.trim();
	if (args.mail?.trim()) werte.mail = args.mail.trim();
	if (args.personen) werte.pers = String(args.personen);
	return {
		anzeige,
		werte
	};
}
function mangelAnlegenPruefen(doc, args) {
	const o = wohnung(doc, args.wohnung);
	if (!o) return wohnungFehlt(args.wohnung);
	const termin = args.termin?.trim() ? terminLesen(args.termin) : "";
	if (termin === null) return nein(`„${args.termin}" ist kein Datum. Bitte als TT.MM.JJJJ angeben.`);
	const uhrzeit = uhrzeitNormal(args.uhrzeit);
	if (uhrzeit === null) return nein(`„${args.uhrzeit}" ist keine Uhrzeit. Bitte als HH:MM angeben.`);
	const firma = args.firma?.trim() ? firmaZeile(doc, args.firma) : void 0;
	if (args.firma?.trim() && !firma) return firmaFehlt(args.firma);
	const objNr = kurz(o.col1);
	const mv = objekteMitMv(doc, todayDate()).find((x) => x.objNr === objNr)?.aktuell;
	return {
		objNr,
		mv,
		felder: {
			mvId: mv?.id ?? "",
			objNr,
			art: args.art.trim(),
			firma: firma ? kurz(firma.Firma) : "",
			termin,
			uhrzeit,
			terminstatus: termin ? args.angefragt ? "ANGEFRAGT" : "BESTAETIGT" : "",
			notiz: (args.notiz ?? "").trim()
		}
	};
}
const mangelName = (z) => [kurz(z.Art) || "Mangel", kurz(z.ObjNr)].filter(Boolean).join(" · ");
const VERWENDUNG_TEXT = {
	AUTO: "automatisch (Miete / Stellplatz)",
	MIETE: "Miete",
	TG: "Stellplatz",
	KAUTION: "Kaution",
	MIETE_KAUTION: "Miete und Kaution"
};
const VERWENDUNGEN = Object.keys(VERWENDUNG_TEXT);
/** Kennung einer Protokollzeile für das Gespräch - gilt, solange der Bestand nicht neu sortiert wird. */
const zahlungsKennung = (z) => `Z${z._row}`;
/**
* Die neuesten Zahlungen nach Buchungstag, nicht nach der Reihenfolge im Blatt: nachträglich eingelesene
* Altauszüge stehen unten im Protokoll (in echten Daten Ende 2022 hinter September 2026). Gleicher Tag: die
* spätere Zeile zuerst.
*/
function neuesteZahlungen(zeilen, anzahl) {
	const tag = (z) => z.datum ? z.datum.y * 1e4 + z.datum.m * 100 + z.datum.d : 0;
	return [...zeilen].sort((a, b) => tag(b) - tag(a) || b._row - a._row).slice(0, anzahl);
}
const zahlungText = (z) => [
	z.datum ? datumText(z.datum) : "",
	formatCurrency(z.betrag),
	z.name
].filter(Boolean).join(" · ");
function wartenderVorgang(doc, z) {
	return (vorgaengeJeZeile(doc.meta.webActions ?? []).get(refSchluessel(zeilenRef(z))) ?? []).some((v) => v.status === "pending");
}
const mvName = (ctx, mvId) => {
	const e = ctx.mvNachId.get(mvId.trim().toUpperCase());
	return e ? mieterName(e.mv) : mvId;
};
/** Eine Protokollzeile, für die diese Aktion im Menü steht (wie in der Maske) und an der noch kein Vorgang wartet. */
function zahlungFuer(doc, kennung, aktion) {
	const z = protokollZeilen(doc).find((x) => zahlungsKennung(x) === kennung.trim().toUpperCase());
	if (!z) return nein(`Eine Zahlung „${kennung}" gibt es nicht. Mit „offene_zahlungen" bekommst du die Kennungen.`);
	if (!menueFuer(z).includes(aktion)) {
		if (aktion === "NK_AUSGLEICH" || aktion === "NK_LOESEN") return nein(`Diese Zahlung erlaubt keinen ${aktion === "NK_LOESEN" ? "Rückzug der Nebenkostenbuchung" : "Nebenkostenausgleich"} (${z.status || "ohne Status"}). Bitte die Zuordnung unter „Zahlungen“ prüfen.`);
		return nein(aktion === "ZUWEISEN" || aktion === "AUFTEILEN" ? `Diese Zahlung ist nicht offen (${z.status || "ohne Status"}). Gebuchte Zahlungen lassen sich umbuchen oder zurücknehmen.` : `Diese Zahlung ist nicht gebucht (${z.status || "ohne Status"}). Offene Zahlungen werden zugewiesen oder aufgeteilt.`);
	}
	if (wartenderVorgang(doc, z)) return nein("Für diese Zahlung wartet schon ein Vorgang auf die Buchung.");
	return { z };
}
function zuweisungPruefen(doc, args, aktion = "ZUWEISEN") {
	const gefunden = zahlungFuer(doc, args.zahlung, aktion);
	if ("fehler" in gefunden) return gefunden;
	const { z } = gefunden;
	const ctx = baueZuordnungsKontext(doc);
	const vorschlag = aktion === "UMBUCHEN" ? z.mvId : zahlungsMvVorschlag(ctx, z);
	const mvId = (args.mvId ?? vorschlag).trim();
	if (!mvId) return nein(`Zu „${z.name || z.zweck}" finde ich kein passendes Mietverhältnis. Bitte das Mietverhältnis nennen (über „suchen").`);
	const verwendung = args.verwendung ?? (z.art.toLowerCase().includes("kaution") ? "KAUTION" : "AUTO");
	const angegeben = args.monat ? parseMonat(args.monat) : null;
	if (args.monat && !angegeben) return nein(`„${args.monat}" ist kein Monat. Bitte als MM.JJJJ angeben.`);
	const monat = angegeben ? {
		jahr: angegeben.jahr,
		monat: angegeben.monat
	} : zahlungsMonat(z);
	const felder = {
		verwendung,
		jahr: verwendung === "KAUTION" ? 0 : monat.jahr,
		monat: verwendung === "KAUTION" ? 0 : monat.monat,
		kautionAnteil: verwendung === "MIETE_KAUTION" ? Math.round((args.kautionAnteil ?? 0) * 100) / 100 : 0,
		ueberzahlung: args.ueberzahlung ?? "",
		grund: (args.grund ?? "").trim()
	};
	const pruefung = pruefeZuweisung(doc, ctx, mvId, felder, z.betrag);
	if (pruefung.fehler) return nein(pruefung.fehler);
	if (pruefung.ueberzahlung && !felder.ueberzahlung) return nein(`Der Monat ist schon bezahlt (${pruefung.text}). Soll zusätzlich gebucht werden (ueberzahlung ZUSAETZLICH, echte Mehrzahlung) oder der bisherige Stand ersetzt (ERSETZEN, Korrektur)?`);
	if (verwendung === "KAUTION" && z.betrag < 0) {
		const k = kautionsStand$1(doc, mvId);
		const rueckzahlbar = Math.max(0, k.bezahlt - k.zurueck);
		if (rueckzahlbar > .01 && Math.abs(z.betrag) < rueckzahlbar - .01 && !felder.grund) return nein(`Zurückgezahlt werden ${formatCurrency(Math.abs(z.betrag))} von ${formatCurrency(rueckzahlbar)} – für den Einbehalt fehlt die Begründung (grund).`);
	}
	return {
		z,
		mvId,
		felder,
		pruefung,
		vorschlag: !args.mvId,
		name: mvName(ctx, mvId)
	};
}
function nkZahlungPruefen(doc, args) {
	const p = zahlungFuer(doc, args.zahlung, "NK_AUSGLEICH");
	if ("fehler" in p) return p;
	if (!p.z.datum || Math.abs(p.z.betrag) < .005) return nein("Für den Nebenkostenausgleich braucht die Zahlung ein Datum und einen Betrag ungleich null.");
	if (!mvIndex(doc).has(args.mvId.trim().toUpperCase())) return nein(`Das Mietverhältnis „${args.mvId}“ gibt es nicht. Bitte mit „suchen“ nachschlagen.`);
	if (!imPortalBetrieb(doc) && !nkBlatt(doc, "NK_ABRECHNUNG")) return {
		z: p.z,
		abrId: ""
	};
	const a = nkAbrFuerMv(doc, args.mvId, args.jahr ?? 0, p.z.betrag > 0 ? "NACHZAHLUNG" : "GUTHABEN");
	return "fehler" in a ? a : {
		z: p.z,
		abrId: a.abrId
	};
}
/** Verteilplan wie „Auf Monate aufteilen“: gewählte offene Monate in Reihenfolge, Rest in den Überschussmonat. */
function aufteilungPruefen(doc, args, aktion) {
	const gefunden = zahlungFuer(doc, args.zahlung, aktion);
	if ("fehler" in gefunden) return gefunden;
	const { z } = gefunden;
	if (!z.datum) return nein("Die Zahlung hat kein Buchungsdatum – aufteilen geht nur in der Maske.");
	const ctx = baueZuordnungsKontext(doc);
	const mvId = (args.mvId ?? (aktion === "UMBUCHEN" ? z.mvId : zahlungsMvVorschlag(ctx, z))).trim();
	const eintrag = ctx.mvNachId.get(mvId.toUpperCase());
	if (!eintrag) return nein(mvId ? `Ein Mietverhältnis „${mvId}" gibt es nicht.` : "Bitte das Mietverhältnis nennen (über „suchen“).");
	const auszahlung = z.betrag < 0;
	const offen = monateFuerAufteilung(ctx, eintrag.mv, z.datum, auszahlung);
	if (offen.length === 0) return nein(`Bei ${mvName(ctx, mvId)} ${auszahlung ? "gibt es keinen Monat mit Guthaben" : "ist kein Monat offen"} – es gibt nichts aufzuteilen.`);
	const gewaehlt = [];
	for (const roh of args.monate ?? []) {
		const m = parseMonat(roh);
		const i = m ? offen.findIndex((o) => o.jahr === m.jahr && o.monat === m.monat) : -1;
		if (i < 0) return nein(`${m ? monatKlartext(m.jahr, m.monat) : `„${roh}"`} ist bei ${mvName(ctx, mvId)} nicht ${auszahlung ? "im Guthaben" : "offen"}. Offen: ${offen.map((o) => monatKlartext(o.jahr, o.monat)).join(", ")}.`);
		gewaehlt.push(i);
	}
	const ue = args.ueberschuss ? parseMonat(args.ueberschuss) : {
		jahr: z.datum.y,
		monat: z.datum.m
	};
	if (!ue) return nein(`„${args.ueberschuss}" ist kein Monat. Bitte als MM.JJJJ angeben.`);
	const plan = aufteilPlan(z.betrag, offen, gewaehlt.length ? gewaehlt : offen.map((_, i) => i), {
		jahr: ue.jahr,
		monat: ue.monat
	});
	if (!planStimmt(z.betrag, plan)) return nein("Der Verteilplan geht nicht auf – bitte in der Maske aufteilen.");
	return {
		z,
		mvId,
		plan,
		name: mvName(ctx, mvId)
	};
}
const planZeilen = (plan, vorzeichen) => plan.map((t) => ({
	feld: monatKlartext(t.jahr, t.monat),
	alt: "",
	neu: formatCurrency(vorzeichen * t.betrag)
}));
function mvAenderungPruefen(doc, args) {
	const lauf = laufendesMv(doc, args.mvId);
	if ("fehler" in lauf) return lauf;
	const { mv } = lauf;
	const werte = {};
	for (const [key, roh] of Object.entries(args.felder ?? {})) {
		const feld = mvFeld(key);
		if (!feld) return nein(`Ein Feld „${key}" gibt es nicht. Mit „mv_felder" bekommst du die Feldnamen.`);
		if (feld.gesperrt) return nein(`„${feld.label}" lässt sich hier nicht ändern: ${feld.gesperrt}`);
		let wert = String(roh ?? "").trim();
		if (feld.typ === "datum" && wert) {
			const iso = terminLesen(wert);
			if (!iso) return nein(`„${wert}" ist kein Datum für „${feld.label}". Bitte als TT.MM.JJJJ angeben.`);
			wert = iso;
		}
		if (feld.typ === "euro" || feld.typ === "zahl") {
			const zahl = typeof roh === "number" ? roh : eingabeZahl(wert);
			if (wert && (zahl === null || !Number.isFinite(zahl))) return nein(`„${wert}" ist keine Zahl für „${feld.label}".`);
			wert = zahl === null ? "" : String(zahl).replace(".", ",");
		}
		if (feld.typ === "email" && wert && !MAIL.test(wert)) return nein(`„${wert}" ist keine gültige E-Mail-Adresse.`);
		werte[key] = wert;
	}
	let personenAb = "";
	if (args.personen) {
		const ab = terminLesen(args.personen.ab);
		if (!ab) return nein(`„${args.personen.ab}" ist kein Datum. Ab wann gilt die neue Personenanzahl (TT.MM.JJJJ)?`);
		personenAb = ab;
		werte.pers = String(args.personen.anzahl);
	}
	const geaendert = aenderungen(mv, werte);
	if (geaendert.length === 0) return nein(`Bei ${mieterName(mv)} steht schon alles so drin.`);
	const befunde = pruefe(doc, mv, werte, geaendert, personenAb);
	const fehler = befunde.filter((b) => b.art === "fehler");
	if (fehler.length) return nein(fehler.map((b) => b.text).join(" "));
	const warnung = befunde.filter((b) => b.art === "warnung");
	if (warnung.length && !args.mieteBestaetigt) return nein(`${warnung.map((b) => b.text).join(" ")} Frag nach, ob das so gewollt ist – dann mit mieteBestaetigt=true noch einmal.`);
	const felder = {};
	for (const a of geaendert) if (a.key !== "pers") felder[a.key] = a.nach;
	const anzeigen = (key, wert) => {
		const typ = mvFeld(key)?.typ;
		if (wert === "" || wert === void 0 || wert === null) return "";
		return typ === "datum" ? formatCellDate(wert) : typ === "euro" ? formatCurrency(toNumber(wert)) : toText(wert);
	};
	return {
		mv,
		geaendert,
		felder,
		personen: args.personen ? {
			ab: personenAb,
			anzahl: args.personen.anzahl,
			grund: "Änderung über den Assistenten"
		} : void 0,
		mieteBestaetigt: warnung.length > 0,
		zeilen: geaendert.map((a) => ({
			feld: a.label + (a.key === "pers" ? ` (ab ${formatCellDate(personenAb)})` : ""),
			alt: anzeigen(a.key, a.von),
			neu: anzeigen(a.key, a.nach) || "(leer)"
		})),
		hinweise: befunde.filter((b) => b.art !== "fehler").map((b) => b.text)
	};
}
const ERGEBNIS_IDS = Object.keys(ERGEBNIS_TEXT);
function frist(doc, pfId) {
	const f = doc.sheets.INSTANDHALTUNG_DATEN?.rows.find((r) => kurz(r["PF-ID"]).toUpperCase() === pfId.trim().toUpperCase());
	return f ? { f } : nein(`Eine Prüffrist „${pfId}" gibt es nicht. Mit „pruefungen" bekommst du die PF-IDs.`);
}
const fristName = (f) => [kurz(f.Art) || "Prüffrist", kurz(f.ObjNr) || kurz(f.Haus)].filter(Boolean).join(" · ");
const kategorieText = (f) => KATEGORIE_TEXT[kurz(f.Kategorie).toUpperCase() || "PRUEFUNG"] ?? kurz(f.Kategorie);
const erledigtFelder = (a) => ({
	pfId: a.pfId.trim(),
	durchgefuehrt: a.durchgefuehrt?.trim() || void 0,
	ergebnis: a.ergebnis,
	befund: a.befund?.trim() || void 0,
	berichtNr: a.berichtNr?.trim() || void 0,
	folgeauftrag: a.folgeauftrag,
	quelle: "Assistent"
});
const FRIST_FELDER = [
	{
		arg: "status",
		feld: "Status",
		name: "Status"
	},
	{
		arg: "naechste",
		feld: "Naechste",
		name: "Nächste Fälligkeit"
	},
	{
		arg: "firma",
		feld: "Firma",
		name: "Firma"
	},
	{
		arg: "notiz",
		feld: "Notiz",
		name: "Notiz"
	}
];
function wartungsterminPruefen(doc, args) {
	const gefunden = frist(doc, args.pfId);
	if ("fehler" in gefunden) return gefunden;
	const { f } = gefunden;
	if (kurz(f.Status).toUpperCase() !== "AKTIV") return nein(`${fristName(f)} ist beendet – dafür gibt es keinen Termin mehr.`);
	const termin = terminLesen(args.termin);
	if (!termin) return nein(`„${args.termin}" ist kein Datum. Bitte als TT.MM.JJJJ angeben.`);
	const uhrzeit = uhrzeitNormal(args.uhrzeit);
	if (uhrzeit === null) return nein(`„${args.uhrzeit}" ist keine Uhrzeit. Bitte als HH:MM angeben.`);
	const firma = args.firma?.trim() ? firmaZeile(doc, args.firma) : void 0;
	if (args.firma?.trim() && !firma) return firmaFehlt(args.firma);
	return {
		f,
		felder: {
			pfId: kurz(f["PF-ID"]),
			termin,
			uhrzeit,
			terminstatus: args.angefragt ? "ANGEFRAGT" : "BESTAETIGT",
			firma: firma ? kurz(firma.Firma) : kurz(f.Firma),
			notiz: (args.notiz ?? "").trim()
		}
	};
}
function fristAenderungPruefen(doc, args) {
	const gefunden = frist(doc, args.pfId);
	if ("fehler" in gefunden) return gefunden;
	const { f } = gefunden;
	const zeilen = [];
	const felder = [];
	for (const x of FRIST_FELDER) {
		const roh = args[x.arg];
		if (roh === void 0) continue;
		let neu = roh.trim();
		if (x.arg === "naechste") {
			const t = terminLesen(neu);
			if (t === null) return nein(`„${roh}" ist kein Datum. Bitte als TT.MM.JJJJ angeben.`);
			neu = t;
		}
		if (x.arg === "status") {
			neu = neu.toUpperCase();
			if (!FRIST_STATUS.includes(neu)) return nein(`Der Status einer Prüffrist ist ${FRIST_STATUS.join(" oder ")}.`);
		}
		if (x.arg === "firma" && neu && !firmaZeile(doc, neu)) return firmaFehlt(neu);
		if (x.arg === "firma" && neu) neu = kurz(firmaZeile(doc, neu).Firma);
		const alt = kurz(f[x.feld]);
		if (x.arg === "naechste" ? (parseCellDate(alt) ? isoDatum(parseCellDate(alt)) : alt) === neu : alt === neu) continue;
		zeilen.push({
			feld: x.name,
			alt: x.arg === "naechste" && alt ? formatCellDate(alt) : alt,
			neu: x.arg === "naechste" && neu ? formatCellDate(neu) : neu || "(leer)"
		});
		felder.push({
			sheet: "INSTANDHALTUNG_DATEN",
			rowKey: getRowKey("INSTANDHALTUNG_DATEN", f),
			field: x.feld,
			wert: neu
		});
	}
	if (zeilen.length === 0) return nein("Bei dieser Prüffrist steht schon alles so drin.");
	return {
		f,
		zeilen,
		felder
	};
}
/** Zahl für den Kern: der liest deutsch (Komma), „68.5“ käme als 685 an. */
const kernZahl = (n) => n === void 0 ? void 0 : String(n).replace(".", ",");
const geldText = (n) => formatCurrency(n);
/** Wohnungen je Etage, wie sie das Modell nennt: eg, og1 … og9, ug, sg, dg. */
const etagenSchema = object(Object.fromEntries(ETAGEN.map((e) => [e.id, number().int().min(0).max(200).optional()])));
/** Kürzel für die Objektnummern aus der Hausbezeichnung: „Sonnenweg 3“ → „SO3“. */
function hausKuerzel(haus) {
	return (haus.replace(/[^A-Za-zÄÖÜäöüß]/g, "").replace(/ß/g, "SS").slice(0, 2).toUpperCase() + (/\d+[a-z]?/i.exec(haus)?.[0]?.toUpperCase() ?? "")).replace(/[ÄÖÜ]/g, (u) => ({
		Ä: "A",
		Ö: "O",
		Ü: "U"
	})[u]) || "H";
}
function hausEingabe(args) {
	const kaufdatum = args.kaufdatum?.trim() ? terminLesen(args.kaufdatum) : "";
	if (kaufdatum === null) return nein(`„${args.kaufdatum}" ist kein Datum. Bitte das Kaufdatum als TT.MM.JJJJ angeben.`);
	const bundesland = args.bundesland ? bundeslandNormalisieren(args.bundesland) : void 0;
	if (bundesland === null) return nein(`„${args.bundesland}“ ist kein bekanntes Bundesland.`);
	return {
		bundesland,
		haus: args.haus.trim(),
		praefix: (args.kuerzel?.trim() || hausKuerzel(args.haus)).toUpperCase(),
		anzahl: Object.fromEntries(Object.entries(args.wohnungen).filter(([, n]) => n !== void 0)),
		startNr: args.startNr ?? 1,
		...args.stellen ? { stellen: args.stellen } : {},
		adresse: args.adresse?.trim() || args.haus.trim(),
		plzOrt: args.plzOrt?.trim() ?? "",
		kaufdatum,
		kaufpreis: kernZahl(args.kaufpreis),
		qmPreis: kernZahl(args.qmPreis),
		nkQm: kernZahl(args.nkQm)
	};
}
/** Die Wohnung, wie die Maske sie zum Bearbeiten füllt - nur was das Werkzeug nennt, ändert sich. */
function wohnungFelder(o) {
	const w = (key) => alsEingabe(o[key]);
	return {
		objNr: w("col1"),
		haus: w("Haus"),
		wohnung: w("Wohnungs-Nr"),
		lage: w("Lage"),
		zimmer: w("Zimmeranzahl"),
		flaeche: w("Wohnflaeche_m2"),
		balkon: w("Balkon_m2"),
		qmPreis: w("QM_Preis"),
		nkQm: w("NK_pro_m2"),
		zaehler: w("Zaehler_Nr"),
		tgPlatz: w("TG_Platz"),
		adresse: w("Adresse"),
		plzOrt: toText(o.col13)
	};
}
const WOHNUNG_ANGABEN = [
	{
		arg: "wohnung",
		feld: "wohnung",
		name: "Wohnungs-Nr."
	},
	{
		arg: "lage",
		feld: "lage",
		name: "Lage"
	},
	{
		arg: "flaeche",
		feld: "flaeche",
		name: "Wohnfläche m²",
		zahl: true
	},
	{
		arg: "zimmer",
		feld: "zimmer",
		name: "Zimmer",
		zahl: true
	},
	{
		arg: "balkon",
		feld: "balkon",
		name: "Balkon m²",
		zahl: true
	},
	{
		arg: "qmPreis",
		feld: "qmPreis",
		name: "Kaltmiete je m²",
		zahl: true
	},
	{
		arg: "nkQm",
		feld: "nkQm",
		name: "Nebenkosten je m²",
		zahl: true
	},
	{
		arg: "zaehler",
		feld: "zaehler",
		name: "Zähler-Nr."
	}
];
function wohnungPruefen(doc, args) {
	const o = wohnung(doc, args.objekt);
	if (!o) return wohnungFehlt(args.objekt);
	const felder = wohnungFelder(o);
	const zeilen = [];
	for (const a of WOHNUNG_ANGABEN) {
		const roh = args[a.arg];
		if (roh === void 0) continue;
		const neu = a.zahl && typeof roh === "number" ? kernZahl(roh) ?? "" : String(roh).trim();
		const alt = (felder[a.feld] ?? "").toString();
		if (alt === neu) continue;
		felder[a.feld] = neu;
		zeilen.push({
			feld: a.name,
			alt,
			neu: neu || "(leer)"
		});
	}
	if (zeilen.length === 0) return nein(`Bei ${objektAnzeige(o)} steht schon alles so drin.`);
	return {
		o,
		felder,
		zeilen
	};
}
/**
* Ein neues Mietverhältnis aus wenigen Angaben, so wie es die Maske „Neues Mietverhältnis“ vormerken würde: was nicht
* genannt ist, schlägt die Wohnung vor (Miete aus Fläche × Preis je m², Kaution = 3 × Kaltmiete). Eine Staffel gibt es nur,
* wenn sie ausdrücklich verlangt ist - bei übernommenen Verträgen wäre die automatische 3-%-Staffel sonst erfunden.
*/
function mvNeuPruefen(doc, args) {
	const grundlage = mvVorbereitenPruefen(doc, args);
	if ("fehler" in grundlage) return grundlage;
	const o = wohnung(doc, args.objekt);
	const werte = {
		...leereEingabe(),
		...objektVorschlag(o),
		...grundlage.werte
	};
	if (args.personen === void 0) delete werte.pers;
	const fl = toNumber(werte.fl);
	const qm = toNumber(werte.qmpr);
	const nkqm = toNumber(werte.nkqm);
	if (fl > 0 && qm > 0) {
		werte.netto = String(Math.round(fl * qm));
		if (nkqm > 0) werte.nk = Math.round(fl * nkqm).toFixed(2);
	}
	for (const [arg, key] of [
		["kaltmiete", "netto"],
		["nebenkosten", "nk"],
		["kaution", "kaut"]
	]) {
		const v = args[arg];
		if (v !== void 0) {
			if (!(v >= 0)) return nein(`${arg === "kaltmiete" ? "Kaltmiete" : arg === "nebenkosten" ? "Nebenkosten" : "Kaution"}: bitte einen Betrag ab 0 angeben.`);
			werte[key] = v.toFixed(2);
		}
	}
	const netto = toNumber(werte.netto);
	const nk = toNumber(werte.nk);
	werte.brutto = netto + nk > 0 ? (Math.round((netto + nk) * 100) / 100).toFixed(2) : "";
	if (args.kaution === void 0) werte.kaut = netto > 0 ? String(Math.round(netto * 3)) : "";
	werte.smodus = args.staffel3Prozent ? "3% jaehrlich automatisch" : "Manuell";
	Object.assign(werte, istAutomatischeStaffel(werte.smodus) ? staffelVorschlag(parseCellDate(werte.beginn), netto) : {});
	const befunde = pruefeNeu(doc, werte);
	const fehler = befunde.filter((b) => b.art === "fehler");
	if (fehler.length > 0) return nein(fehler.map((b) => b.text).join(" "));
	return {
		anzeige: grundlage.anzeige,
		werte,
		hinweise: befunde.filter((b) => b.art === "hinweis").map((b) => b.text),
		id: idVorschau(doc, werte.obj ?? "", parseCellDate(werte.beginn))
	};
}
/** Die Häuser des Bestands mit Belegung - und Gruppen fast gleich geschriebener Namen („Str.“/„Straße“), die doppelt sein könnten. */
function haeuserUebersicht(doc, heute) {
	const je = /* @__PURE__ */ new Map();
	for (const o of doc.sheets.OBJEKTE?.rows ?? []) {
		const name = kurz(o.Haus);
		if (!name) continue;
		const h = je.get(name) ?? {
			name,
			wohnungen: 0,
			belegt: 0,
			stellplaetze: 0
		};
		if (kurz(o.col1)) h.wohnungen++;
		else if (kurz(o.TG_Platz)) h.stellplaetze++;
		je.set(name, h);
	}
	for (const w of objekteMitMv(doc, heute)) {
		const h = je.get(kurz(w.objekt.Haus));
		if (h && w.aktuell) h.belegt++;
	}
	const haeuser = [...je.values()].sort((a, b) => a.name.localeCompare(b.name, "de"));
	const gruppen = /* @__PURE__ */ new Map();
	for (const h of haeuser) gruppen.set(hausNameSchluessel(h.name), [...gruppen.get(hausNameSchluessel(h.name)) ?? [], h.name]);
	return {
		haeuser,
		doppelt: [...gruppen.values()].filter((g) => g.length > 1)
	};
}
/** Den genauen Hausnamen finden - ähnliche Namen (Str./Straße) werden nicht still genommen, sondern genannt. */
function hausGenau(doc, haus) {
	const namen = [...new Set((doc.sheets.OBJEKTE?.rows ?? []).map((o) => kurz(o.Haus)).filter(Boolean))];
	const genau = namen.find((n) => n.toLowerCase() === haus.trim().toLowerCase());
	const aehnlich = namen.filter((n) => n !== genau && hausNameSchluessel(n) === hausNameSchluessel(haus));
	if (genau) return {
		name: genau,
		aehnlich
	};
	if (aehnlich.length) return nein(`Ein Haus genau namens „${haus.trim()}“ gibt es nicht. Ähnlich geschrieben: ${aehnlich.map((n) => `„${n}“`).join(", ")} – bitte den genauen Namen nehmen (siehe „haeuser“), damit nicht das falsche entfernt wird.`);
	return nein(`Ein Haus „${haus.trim()}“ gibt es nicht. Die Häuser listet das Werkzeug „haeuser“.`);
}
const WERKZEUGE = [
	...NK_WERKZEUGE,
	...WEG_WERKZEUGE,
	KONTOAUSZUG_WERKZEUG,
	werkzeug({
		id: "suchen",
		art: "lesen",
		titel: "Suchen",
		beschreibung: "Sucht Mieter, Mietverhältnisse, Wohnungen, Stellplätze, Firmen und Seiten nach Name, Nummer oder Stichwort. Liefert die ids für die anderen Werkzeuge.",
		schema: object({ text: string().min(1) }),
		lesen: (doc, { text }) => {
			const treffer = sucheGlobal(suchIndex(doc), text, {
				hoechstens: 10,
				jeArt: 5,
				ohneHilfe: true
			});
			if (treffer.length === 0) return {
				text: `Nichts gefunden für „${text}".`,
				daten: []
			};
			const daten = treffer.map(({ eintrag: e }) => ({
				art: e.art,
				id: e.id,
				titel: e.titel,
				untertitel: e.untertitel
			}));
			return {
				text: daten.map((d) => `${d.art} ${d.id}: ${d.titel}${d.untertitel ? ` (${d.untertitel})` : ""}`).join("\n"),
				kurz: `${daten.length} Treffer für „${text}“:`,
				liste: daten.map((d) => ({
					titel: d.titel,
					untertitel: d.untertitel,
					sprung: {
						art: d.art,
						id: d.id
					}
				})),
				daten
			};
		}
	}),
	werkzeug({
		id: "mieter_auskunft",
		art: "lesen",
		titel: "Auskunft zum Mietverhältnis",
		beschreibung: "Stammdaten, Miete, Kaution und offener Betrag eines Mietverhältnisses. Braucht die MV-ID aus der Suche.",
		schema: object({ mvId: string().min(1) }),
		lesen: (doc, { mvId }, heute) => {
			const mv = mvIndex(doc).get(mvId);
			if (!mv) return nein(`Ein Mietverhältnis „${mvId}" gibt es nicht.`);
			const stand = verzugAlleAuswerten(doc, heute).find((v) => v.mvId === mvId);
			const daten = {
				mvId,
				mieter: mieterName(mv),
				haus: kurz(mv.haus),
				wohnung: kurz(mv.obj),
				beginn: formatCellDate(mv.beginn),
				ende: kurz(mv.ende).toUpperCase() === "OFFEN" || !kurz(mv.ende) ? "unbefristet" : formatCellDate(mv.ende),
				bruttomiete: toNumber(mv.brutto),
				kautionSoll: toNumber(mv.kaut),
				kautionStand: kurz(mv.kbez) || "unbekannt",
				offen: stand ? stand.offen : null,
				monateOffen: stand ? stand.monateOffen : null
			};
			const offen = daten.offen === null ? "Rückstand unbekannt" : daten.offen > .005 ? `offen ${formatCurrency(daten.offen)} (${daten.monateOffen} Monat/e)` : "nichts offen";
			const kontakt = [kurz(mv.tel), kurz(mv.mail)].filter(Boolean).join(" · ");
			return {
				text: `${daten.mieter}, ${daten.haus} ${daten.wohnung}, seit ${daten.beginn}, ${daten.ende}. Bruttomiete ${formatCurrency(daten.bruttomiete)}, Kaution ${formatCurrency(daten.kautionSoll)} (${daten.kautionStand}), ${offen}.${kontakt ? ` Kontakt: ${kontakt}.` : ""}`,
				karte: {
					titel: daten.mieter,
					untertitel: [
						daten.haus,
						daten.wohnung,
						mvId
					].filter(Boolean).join(" · "),
					zeilen: [
						{
							feld: "Laufzeit",
							wert: `seit ${daten.beginn}, ${daten.ende}`
						},
						{
							feld: "Bruttomiete",
							wert: formatCurrency(daten.bruttomiete)
						},
						{
							feld: "Kaution",
							wert: `${formatCurrency(daten.kautionSoll)} · ${daten.kautionStand}`
						},
						daten.offen === null ? {
							feld: "Offen",
							wert: "unbekannt"
						} : daten.offen > .005 ? {
							feld: "Offen",
							wert: `${formatCurrency(daten.offen)} (${daten.monateOffen} Monat/e)`,
							ton: "warnung"
						} : {
							feld: "Offen",
							wert: "nichts",
							ton: "gut"
						},
						...kontakt ? [{
							feld: "Kontakt",
							wert: kontakt
						}] : [],
						...kurz(mv.not) ? [{
							feld: "Notiz",
							wert: kurz(mv.not)
						}] : []
					],
					sprung: {
						art: "mieter",
						id: mvId
					},
					sprungText: "Akte öffnen"
				},
				daten
			};
		}
	}),
	werkzeug({
		id: "mietsoll_monat",
		art: "lesen",
		titel: "Mietsoll im Monat",
		beschreibung: "Berechnet die Wohnungsmiete für ein Mietverhältnis im Monat (MM.JJJJ), inklusive Nebenkostenvorauszahlung und erfasster Mietminderung, ohne Stellplatz.",
		schema: object({
			mvId: string().min(1),
			monat: string().refine((text) => parseMonat(text) !== null)
		}),
		lesen: (doc, { mvId, monat }) => {
			const index = mvIndex(doc);
			const mv = index.get(mvId) ?? index.get(mvId.toUpperCase());
			if (!mv) return nein(`Ein Mietverhältnis „${mvId}“ gibt es nicht.`);
			const zeitraum = parseMonat(monat);
			if (!zeitraum) return nein("Bitte einen Monat im Format MM.JJJJ angeben.");
			const { jahr, monat: nummer } = zeitraum;
			const soll = sollMieteImMonat(mv, jahr, nummer, buildMinderungIndex(doc), buildNkVorausIndex(doc));
			const betrag = cent(soll) / 100;
			return {
				text: `Mietsoll für ${mieterName(mv)} (${mv.id}) im ${monatName(zeitraum)}: ${formatCurrency(betrag)}.`,
				daten: {
					mvId: mv.id,
					jahr,
					monat: nummer,
					betrag
				}
			};
		}
	}),
	werkzeug({
		id: "rueckstaende",
		art: "lesen",
		titel: "Offene Mieten",
		beschreibung: "Laufende Mietverhältnisse mit Rückstand, größter zuerst. Optional nach Haus, Mietverhältnis (mvId), Monat (MM.JJJJ) und Stichtag filterbar.",
		schema: object({
			haus: string().optional(),
			mvId: string().min(1).optional(),
			monat: string().min(1).optional(),
			stichtag: string().min(1).optional(),
			hoechstens: number().int().min(1).max(50).optional()
		}),
		lesen: (doc, { haus, mvId, monat, stichtag, hoechstens = 10 }, heute) => {
			if (mvId || monat || stichtag) {
				const datum = stichtag ? parseCellDate(terminLesen(stichtag)) : heute;
				if (!datum) return nein("Bitte ein gültiges Stichtagsdatum angeben (TT.MM.JJJJ oder JJJJ-MM-TT).");
				const zeitraum = monat ? parseMonat(monat) : null;
				if (monat && !zeitraum) return nein("Bitte den Monat im Format MM.JJJJ angeben.");
				const sollmonat = zeitraum ? `${MONTH_LABELS[zeitraum.monat - 1]} ${zeitraum.jahr}` : null;
				if (mvId) {
					const index = mvIndex(doc);
					const mv = index.get(mvId) ?? index.get(mvId.toUpperCase());
					if (!mv) return nein(`Ein Mietverhältnis „${mvId}“ gibt es nicht.`);
					const kontext = buildVerzugKontext(doc);
					const positionen = mietforderungen(doc, mv, kontext, datum, heute).filter((z) => !sollmonat || z.monat === sollmonat);
					const offen = positionen.reduce((s, z) => s + cent(z.offen ?? 0), 0) / 100;
					const stichtagText = datumText(datum);
					const zeitText = sollmonat ? ` im ${sollmonat}` : "";
					const eintrag = {
						mvId: mv.id,
						mieter: mieterName(mv),
						wohnung: kurz(mv.obj),
						offen,
						monateOffen: positionen.filter((z) => (z.offen ?? 0) > .005).length,
						stichtag: stichtagText,
						monat: sollmonat ?? ""
					};
					return {
						text: `Rückstand für ${eintrag.mieter} (${mv.id})${zeitText} zum ${stichtagText}: ${formatCurrency(offen)}.`,
						kurz: `Rückstand für ${eintrag.mieter}${zeitText} zum ${stichtagText}: ${formatCurrency(offen)}.`,
						liste: [{
							titel: eintrag.mieter,
							untertitel: `${eintrag.wohnung}${zeitText} · Stand ${stichtagText}`,
							wert: formatCurrency(offen),
							sprung: {
								art: "mieter",
								id: mv.id
							}
						}],
						daten: eintrag
					};
				}
			}
			const h = haus?.trim().toLowerCase();
			const alle = verzugAlleAuswerten(doc, heute).filter((v) => !v.archiviert && v.offen > .005 && (!h || kurz(v.mv.haus).toLowerCase().includes(h))).sort((a, b) => b.offen - a.offen);
			const summe = alle.reduce((s, v) => s + v.offen, 0);
			const daten = alle.slice(0, hoechstens).map((v) => ({
				mvId: v.mvId,
				mieter: mieterName(v.mv),
				wohnung: kurz(v.mv.obj),
				offen: v.offen,
				monateOffen: v.monateOffen,
				tage: v.tage
			}));
			if (alle.length === 0) return {
				text: haus ? `In „${haus}" ist keine Miete offen.` : "Es ist keine Miete offen.",
				daten: []
			};
			return {
				text: `${alle.length} Mietverhältnis(se) mit Rückstand, zusammen ${formatCurrency(summe)}.\n` + daten.map((d) => `${d.mieter} (${d.wohnung}, ${d.mvId}): ${formatCurrency(d.offen)}, ${d.monateOffen} Monat/e`).join("\n"),
				kurz: `${alle.length} Mietverhältnis(se) mit Rückstand, zusammen ${formatCurrency(summe)}.${alle.length > daten.length ? ` Die ${daten.length} größten:` : ""}`,
				liste: daten.map((d) => ({
					titel: d.mieter,
					untertitel: `${d.wohnung} · ${d.monateOffen} Monat/e offen`,
					wert: formatCurrency(d.offen),
					sprung: {
						art: "mieter",
						id: d.mvId
					}
				})),
				tabelle: {
					spalten: [
						{ titel: "Mieter" },
						{ titel: "Wohnung" },
						{ titel: "MV" },
						{
							titel: "Monate offen",
							zahl: true
						},
						{
							titel: "Offen",
							zahl: true
						}
					],
					zeilen: daten.map((d) => ({
						zellen: [
							d.mieter,
							d.wohnung,
							d.mvId,
							String(d.monateOffen),
							formatCurrency(d.offen)
						],
						sprung: {
							art: "mieter",
							id: d.mvId
						}
					}))
				},
				daten: {
					anzahl: alle.length,
					summe,
					liste: daten
				}
			};
		}
	}),
	werkzeug({
		id: "leerstand",
		art: "lesen",
		titel: "Leerstand",
		beschreibung: "Wohnungen und Stellplätze, die heute nicht vermietet sind.",
		schema: object({}),
		lesen: (doc, _args, heute) => {
			const alle = objekteMitMv(doc, heute);
			const leer = alle.filter((o) => !o.aktuell);
			const daten = leer.map((o) => ({
				objNr: o.objNr,
				haus: kurz(o.objekt.Haus),
				lage: kurz(o.objekt.Lage)
			}));
			if (leer.length === 0) return {
				text: `Alle ${alle.length} Einheiten sind vermietet.`,
				daten: []
			};
			return {
				text: `${leer.length} von ${alle.length} Einheiten stehen leer:\n` + daten.map((d) => `${d.objNr} (${[d.haus, d.lage].filter(Boolean).join(", ")})`).join("\n"),
				kurz: `${leer.length} von ${alle.length} Einheiten stehen leer:`,
				liste: daten.map((d) => ({
					titel: d.objNr,
					untertitel: [d.haus, d.lage].filter(Boolean).join(" · "),
					sprung: {
						art: "objekt",
						id: d.objNr
					}
				})),
				tabelle: {
					spalten: [
						{ titel: "Einheit" },
						{ titel: "Haus" },
						{ titel: "Lage" }
					],
					zeilen: daten.map((d) => ({
						zellen: [
							d.objNr,
							d.haus || "–",
							d.lage || "–"
						],
						sprung: {
							art: "objekt",
							id: d.objNr
						}
					}))
				},
				daten
			};
		}
	}),
	werkzeug({
		id: "oeffnen",
		art: "zeigen",
		titel: "Datensatz öffnen",
		beschreibung: "Öffnet ein Mietverhältnis, eine Wohnung, eine Firma oder ein Dokument (in der Dokumentenliste) auf dem Bildschirm. Braucht art und id aus der Suche.",
		schema: object({
			art: _enum([
				"mieter",
				"objekt",
				"firma",
				"dokument"
			]),
			id: string().min(1)
		}),
		zeigen: (doc, { art, id }) => {
			const e = suchIndex(doc).find((x) => x.art === art && x.id === id);
			return e?.adresse ? {
				adresse: e.adresse,
				text: `${e.titel} ist geöffnet.`
			} : nein(`Unter „${id}" finde ich keinen Eintrag der Art ${art}.`);
		}
	}),
	werkzeug({
		id: "seite_zeigen",
		art: "zeigen",
		titel: "Seite oder Knopf zeigen",
		beschreibung: "Wechselt zu einer Seite oder einem Reiter und hebt den Knopf hervor. Braucht die id eines Sprungziels (Art „seite“ in der Suche).",
		schema: object({ ziel: string().min(1) }),
		zeigen: (_doc, { ziel }) => {
			const z = hilfeZiel(ziel);
			return z ? {
				zielId: z.id,
				text: `Ich zeige dir „${z.knopf}".`
			} : nein(`Ein Sprungziel „${ziel}" gibt es nicht.`);
		}
	}),
	werkzeug({
		id: "hilfe",
		art: "lesen",
		titel: "Hilfe",
		beschreibung: "Sucht in der geprüften Hilfe des Portals, wie etwas geht (Bedienung, Abläufe, wo ein Knopf ist). Für jede Frage „wie/wo mache ich …“ zuerst hier nachsehen statt zu raten.",
		schema: object({ frage: string().min(2) }),
		lesen: (doc, { frage }) => {
			const excel = !imPortalBetrieb(doc);
			const [erster, ...weitere] = suchen(frage, {
				excelBetrieb: excel,
				hoechstens: 3
			}).filter((t) => t.punkte >= SCHWELLE);
			if (!erster) return {
				text: `Zu „${frage}“ steht nichts in der Hilfe. Sag das offen, statt einen Weg zu erfinden.`,
				anzeige: `Zu „${frage}“ steht nichts in der Hilfe.`
			};
			const a = hilfeArtikel(erster.artikel.id) ?? erster.artikel;
			return {
				text: [
					a.titel,
					a.antwort,
					...(a.schritte ?? []).map((schritt, i) => `${i + 1}. ${schritt}`),
					excel && a.imExcelBetrieb ? a.imExcelBetrieb : "",
					weitere.length ? `Passt vielleicht auch: ${weitere.map((w) => w.artikel.titel).join(", ")}.` : ""
				].filter(Boolean).join("\n"),
				zielId: a.ziel
			};
		}
	}),
	werkzeug({
		id: "offene_maengel",
		art: "lesen",
		titel: "Mängel und Aufträge",
		beschreibung: "Listet Mängel und Aufträge mit ihrem Schlüssel für „mangel_aendern“. Standard: nur offene; alle=true zeigt auch erledigte. Optional nur eine Wohnung oder ein Haus (Text).",
		schema: object({
			alle: boolean().optional(),
			wo: string().optional()
		}),
		lesen: (doc, { alle, wo }) => {
			const w = wo?.trim().toLowerCase();
			const zeilen = (doc.sheets.MAENGEL_DATEN?.rows ?? []).filter((z) => (alle || istOffen(z)) && (!w || `${kurz(z.ObjNr)} ${kurz(z.Art)}`.toLowerCase().includes(w)));
			if (zeilen.length === 0) return {
				text: alle ? "Es sind keine Mängel eingetragen." : "Es gibt keine offenen Mängel.",
				liste: []
			};
			const gezeigt = zeilen.slice(0, 30);
			const anzahl = `${zeilen.length} ${alle ? zeilen.length === 1 ? "Mangel" : "Mängel" : zeilen.length === 1 ? "offener Mangel" : "offene Mängel"}`;
			return {
				text: `${anzahl}${zeilen.length > gezeigt.length ? `, die ersten ${gezeigt.length}` : ""}:\n` + gezeigt.map((z) => `mangel ${getRowKey("MAENGEL_DATEN", z)}: ${mangelName(z)} · Status ${kurz(z.Status) || "–"} · Firma ${kurz(z.Firma) || "–"} · Termin ${z.Termin ? formatCellDate(z.Termin) : "–"}${kurz(z.Notiz) ? ` · Notiz ${kurz(z.Notiz)}` : ""}`).join("\n"),
				kurz: `${anzahl}${zeilen.length > gezeigt.length ? ` – die ersten ${gezeigt.length}` : ""}:`,
				liste: gezeigt.map((z) => ({
					titel: mangelName(z),
					untertitel: [
						kurz(z.Firma),
						z.Termin ? `Termin ${formatCellDate(z.Termin)}` : "",
						z.Datum ? `seit ${formatCellDate(z.Datum)}` : ""
					].filter(Boolean).join(" · "),
					wert: kurz(z.Status),
					sprung: {
						art: "adresse",
						id: "/instandhaltung?bereich=maengel"
					}
				})),
				tabelle: {
					spalten: [
						{ titel: "Mangel" },
						{ titel: "Status" },
						{ titel: "Firma" },
						{ titel: "Termin" },
						{ titel: "Seit" }
					],
					zeilen: gezeigt.map((z) => ({
						zellen: [
							mangelName(z),
							kurz(z.Status) || "–",
							kurz(z.Firma) || "–",
							z.Termin ? formatCellDate(z.Termin) : "–",
							z.Datum ? formatCellDate(z.Datum) : "–"
						],
						sprung: {
							art: "adresse",
							id: "/instandhaltung?bereich=maengel"
						}
					}))
				}
			};
		}
	}),
	werkzeug({
		id: "notiz_setzen",
		art: "aendern",
		titel: "Notiz am Mietverhältnis",
		beschreibung: "Schreibt eine Notiz an ein laufendes Mietverhältnis. Standard: an die bisherige Notiz anhängen; ersetzen=true überschreibt sie.",
		schema: object({
			mvId: string().min(1),
			text: string().trim().min(1).max(2e3),
			ersetzen: boolean().optional()
		}),
		vorschau: (doc, { mvId, text, ersetzen }) => {
			const lauf = laufendesMv(doc, mvId);
			if ("fehler" in lauf) return lauf;
			const { mv } = lauf;
			const alt = kurz(mv.not);
			const neu = ersetzen || !alt ? text.trim() : `${alt}\n${text.trim()}`;
			if (neu.length > 2e3) return nein("Die Notiz würde länger als 2000 Zeichen – bitte kürzen oder ersetzen.");
			return {
				titel: `Notiz bei ${mieterName(mv)}`,
				zeilen: [{
					feld: "Notiz",
					alt,
					neu
				}],
				hinweis: "Wird wie in der Akte gespeichert; im Excel-Betrieb übernimmt die Mappe sie beim nächsten Abgleich."
			};
		},
		entwurf: (doc, { mvId, text, ersetzen }) => {
			const lauf = laufendesMv(doc, mvId);
			if ("fehler" in lauf) return lauf;
			const { mv } = lauf;
			const alt = kurz(mv.not);
			const neu = ersetzen || !alt ? text.trim() : `${alt}\n${text.trim()}`;
			return {
				felder: [{
					sheet: "DATEN",
					rowKey: getRowKey("DATEN", mv),
					field: "not",
					wert: neu
				}],
				vorgaenge: [],
				bericht: `Notiz bei ${mieterName(mv)} gespeichert`
			};
		}
	}),
	werkzeug({
		id: "kontakt_aendern",
		art: "immerBestaetigen",
		titel: "Kontaktdaten des Mieters",
		beschreibung: "Ändert Telefon und E-Mail eines laufenden Mietverhältnisses (telefon2/mail2 für den zweiten Mieter). Leerer Text löscht die Angabe. Nicht genannte Angaben bleiben.",
		schema: object({
			mvId: string().min(1),
			telefon: string().max(80).optional(),
			mail: string().max(200).optional(),
			telefon2: string().max(80).optional(),
			mail2: string().max(200).optional()
		}),
		vorschau: (doc, args) => {
			const k = kontaktPruefen(doc, args);
			return "fehler" in k ? k : {
				titel: `Kontaktdaten von ${mieterName(k.mv)}`,
				zeilen: k.zeilen
			};
		},
		entwurf: (doc, args) => {
			const k = kontaktPruefen(doc, args);
			return "fehler" in k ? k : {
				felder: k.felder,
				vorgaenge: [],
				bericht: `Kontaktdaten von ${mieterName(k.mv)} gespeichert`
			};
		}
	}),
	werkzeug({
		id: "mahnung_vormerken",
		art: "immerBestaetigen",
		titel: "Mahnung vormerken",
		beschreibung: "Legt für ein laufendes Mietverhältnis mit Rückstand eine Mahnung an (Stufe 0 Zahlungserinnerung, 1 erste Mahnung, 2 letzte Mahnung, 3 Abmahnung, S Sonderschreiben). Mit datum (Brief- und Sollstichtag) und optional monat (MM.JJJJ) wird nur belegte fällige Miete zum Stichtag berücksichtigt. Ohne Stufe und Betrag gelten der Vorschlag des Mahnwesens und der offene Betrag. Verschickt nichts – den Brief druckt oder mailt die Person danach selbst.",
		schema: object({
			mvId: string().min(1),
			stufe: _enum(STUFEN).optional(),
			betrag: number().positive().optional(),
			notiz: string().max(500).optional(),
			datum: string().min(1).optional(),
			monat: string().min(1).optional()
		}),
		vorschau: (doc, args) => {
			const m = mahnungPruefen(doc, args, todayDate());
			if ("fehler" in m) return m;
			return {
				titel: `${mahnStufeText(m.stufe)} für ${mieterName(m.mv)}`,
				zeilen: [
					{
						feld: "Stufe",
						alt: "",
						neu: `${mahnStufeText(m.stufe)}${args.stufe ? "" : " (Vorschlag)"}`
					},
					{
						feld: "Betrag",
						alt: "",
						neu: `${formatCurrency(m.betrag)}${args.betrag === void 0 ? " (offen)" : ""}`
					},
					{
						feld: "Zeitraum",
						alt: "",
						neu: m.monate || "–"
					},
					{
						feld: "Datum",
						alt: "",
						neu: datumText(m.heute)
					},
					{
						feld: "Frist bis",
						alt: "",
						neu: datumText(fristBis(m.stufe, m.heute))
					},
					...m.notiz ? [{
						feld: "Notiz",
						alt: "",
						neu: m.notiz
					}] : []
				],
				hinweis: `Die Mahnung ${vorgemerktHinweis(imPortalBetrieb(doc))}. Verschickt wird nichts – den Brief druckst oder mailst du danach unter „Mahnwesen & Kaution“.`
			};
		},
		entwurf: (doc, args, neu) => {
			const m = mahnungPruefen(doc, args, neu.heute);
			if ("fehler" in m) return m;
			return {
				felder: [],
				vorgaenge: [erzeugeMahnungAction({
					mvId: m.mv.id,
					stufe: m.stufe,
					betrag: m.betrag,
					monate: m.monate,
					notiz: m.notiz,
					datum: isoDatum(m.heute)
				}, neu.at, neu.id)],
				bericht: `${mahnStufeText(m.stufe)} für ${mieterName(m.mv)} über ${formatCurrency(m.betrag)} – ${vorgemerktHinweis(imPortalBetrieb(doc))}`
			};
		}
	}),
	werkzeug({
		id: "minderung_erfassen",
		art: "immerBestaetigen",
		titel: "Mietminderung erfassen",
		beschreibung: "Erfasst eine Mietminderung für ein laufendes Mietverhältnis: von (MM.JJJJ), bis (MM.JJJJ, leer = nur der Von-Monat), Kürzung je Monat in Euro für die Miete (betragMiete) und optional den Stellplatz (betragTg), Grund ist Pflicht.",
		schema: object({
			mvId: string().min(1),
			von: string().min(4),
			bis: string().optional(),
			betragMiete: number().min(0),
			betragTg: number().min(0).optional(),
			grund: string().trim().min(1).max(200),
			kommentar: string().max(500).optional()
		}),
		vorschau: (doc, args) => {
			const m = minderungPruefen(doc, args);
			if ("fehler" in m) return m;
			const { von, bis, betragMiete, betragTg, grund } = m.eingabe;
			return {
				titel: `Mietminderung für ${mieterName(m.mv)}`,
				zeilen: [
					{
						feld: "Zeitraum",
						alt: "",
						neu: monatName(von) === monatName(bis) ? monatName(von) : `${monatName(von)} bis ${monatName(bis)}`
					},
					{
						feld: "Miete je Monat",
						alt: "",
						neu: `− ${formatCurrency(betragMiete)}`
					},
					...betragTg ? [{
						feld: "Stellplatz je Monat",
						alt: "",
						neu: `− ${formatCurrency(betragTg)}`
					}] : [],
					{
						feld: "Grund",
						alt: "",
						neu: grund.trim()
					},
					{
						feld: "Wirkung",
						alt: "",
						neu: `${m.wirkung.monate} Monat(e), zusammen − ${formatCurrency(m.wirkung.summe)}`
					},
					...m.kommentar ? [{
						feld: "Kommentar",
						alt: "",
						neu: m.kommentar
					}] : []
				],
				hinweis: `Die Minderung ${vorgemerktHinweis(imPortalBetrieb(doc))}.`
			};
		},
		entwurf: (doc, args, neu) => {
			const m = minderungPruefen(doc, args);
			if ("fehler" in m) return m;
			const { von, bis, betragMiete, betragTg, grund } = m.eingabe;
			return {
				felder: [],
				vorgaenge: [erzeugeMinderungAction({
					mvId: m.mv.id,
					objNr: toText(m.mv.obj),
					vonJahr: von.jahr,
					vonMonat: von.monat,
					bisJahr: bis.jahr,
					bisMonat: bis.monat,
					betragMiete,
					betragTg,
					grund: grund.trim(),
					kommentar: m.kommentar
				}, neu.at, neu.id)],
				bericht: `Minderung für ${mieterName(m.mv)} (${m.wirkung.monate} Monat/e) – ${vorgemerktHinweis(imPortalBetrieb(doc))}`
			};
		}
	}),
	werkzeug({
		id: "mangel_aendern",
		art: "aendern",
		titel: "Mangel ändern",
		beschreibung: "Ändert Status, Termin (TT.MM.JJJJ), Firma, Behoben oder Notiz eines Mangels bzw. Auftrags. Den Schlüssel (mangel) liefert „offene_maengel“. Leerer Text löscht die Angabe, nicht genannte bleiben.",
		schema: object({
			mangel: string().min(1),
			status: string().max(40).optional(),
			termin: string().max(20).optional(),
			firma: string().max(120).optional(),
			behoben: string().max(40).optional(),
			notiz: string().max(2e3).optional()
		}),
		vorschau: (doc, args) => {
			const m = mangelPruefen(doc, args);
			return "fehler" in m ? m : {
				titel: `Mangel ${mangelName(m.z)}`,
				zeilen: m.zeilen
			};
		},
		entwurf: (doc, args) => {
			const m = mangelPruefen(doc, args);
			return "fehler" in m ? m : {
				felder: m.felder,
				vorgaenge: [],
				bericht: `Mangel ${mangelName(m.z)} gespeichert`
			};
		}
	}),
	werkzeug({
		id: "offene_zahlungen",
		art: "lesen",
		titel: "Offene Zahlungen",
		beschreibung: "Listet Zahlungen aus den eingelesenen Kontoauszügen mit Kennung Z… und Vorschlag für Mieter und Monat. Standard: offene Zahlungen. gebucht=true: gebuchte Mieten/Kautionen zum Umbuchen/Zurücknehmen. bereich=nebenkosten: bereits auf Abrechnungen gebuchte Zahlungen zum Lösen; bereich=kosten: Kandidaten für Nebenkostenausgleich, auch Kosten. Optional Name oder Zweck filtern (wer).",
		schema: object({
			wer: string().optional(),
			gebucht: boolean().optional(),
			bereich: _enum(["nebenkosten", "kosten"]).optional()
		}),
		lesen: (doc, { wer, gebucht, bereich }) => {
			const w = wer?.trim().toLowerCase();
			const ctx = baueZuordnungsKontext(doc);
			if (bereich) {
				const zeilen = protokollZeilen(doc).filter((z) => menueFuer(z).includes(bereich === "nebenkosten" ? "NK_LOESEN" : "NK_AUSGLEICH") && (!w || `${z.name} ${z.zweck} ${z.mvId}`.toLowerCase().includes(w)));
				const gezeigt = neuesteZahlungen(zeilen, 30);
				const kurz = gezeigt.length ? `${zeilen.length} Zahlung(en), die neuesten ${gezeigt.length}:` : "Keine passenden Zahlungen im Protokoll.";
				return {
					text: kurz + gezeigt.map((z) => `\nzahlung ${zahlungsKennung(z)}: ${zahlungText(z)} · ${z.zweck} · ${z.mvId} · ${z.art} · ${z.status}${wartenderVorgang(doc, z) ? " · Vorgang wartet schon" : ""}`).join(""),
					kurz,
					liste: gezeigt.map((z) => ({
						titel: `${formatCurrency(z.betrag)} · ${z.name}`,
						untertitel: `${zahlungsKennung(z)} · ${z.zweck}`,
						wert: z.art || z.status,
						sprung: {
							art: "seite",
							id: "zahlungen"
						}
					})),
					tabelle: {
						spalten: [
							{ titel: "Kennung" },
							{ titel: "Datum" },
							{
								titel: "Betrag",
								zahl: true
							},
							{ titel: "Name" },
							{ titel: "Zweck" },
							{ titel: "Zuordnung" }
						],
						zeilen: gezeigt.map((z) => ({
							zellen: [
								zahlungsKennung(z),
								z.datum ? datumText(z.datum) : "–",
								formatCurrency(z.betrag),
								z.name,
								z.zweck,
								[z.mvId, z.art || z.status].filter(Boolean).join(" · ")
							],
							sprung: {
								art: "seite",
								id: "zahlungen"
							}
						}))
					}
				};
			}
			if (gebucht) {
				const zeilen = protokollZeilen(doc).filter((z) => menueFuer(z).includes("STORNIEREN") && (!w || `${z.name} ${z.zweck} ${z.mvId}`.toLowerCase().includes(w)));
				if (zeilen.length === 0) return {
					text: w ? `Keine gebuchte Zahlung zu „${wer}“.` : "Es gibt keine gebuchten Zahlungen im Protokoll.",
					liste: []
				};
				const gezeigt = neuesteZahlungen(zeilen, 30);
				return {
					text: `${zeilen.length} gebuchte Zahlung(en), die neuesten ${gezeigt.length}:\n` + gezeigt.map((z) => `zahlung ${zahlungsKennung(z)}: ${zahlungText(z)} · Zweck „${z.zweck}“ · gebucht auf ${z.mvId} (${mvName(ctx, z.mvId)}) · ${z.art || "ohne Monat"}${wartenderVorgang(doc, z) ? " · Vorgang wartet schon" : ""}`).join("\n"),
					kurz: `${zeilen.length} gebuchte Zahlung(en) – die neuesten ${gezeigt.length}:`,
					liste: gezeigt.map((z) => ({
						titel: `${formatCurrency(z.betrag)} · ${z.name || "ohne Namen"}`,
						untertitel: [z.datum ? datumText(z.datum) : "", z.zweck].filter(Boolean).join(" · "),
						wert: `${mvName(ctx, z.mvId)}${z.art ? `, ${z.art}` : ""}`,
						sprung: {
							art: "seite",
							id: "zahlungen"
						}
					})),
					tabelle: {
						spalten: [
							{ titel: "Datum" },
							{
								titel: "Betrag",
								zahl: true
							},
							{ titel: "Von" },
							{ titel: "Zweck" },
							{ titel: "Gebucht auf" },
							{ titel: "Monat" }
						],
						zeilen: gezeigt.map((z) => ({
							zellen: [
								z.datum ? datumText(z.datum) : "–",
								formatCurrency(z.betrag),
								z.name || "ohne Namen",
								z.zweck || "–",
								mvName(ctx, z.mvId),
								z.art || "–"
							],
							sprung: {
								art: "seite",
								id: "zahlungen"
							}
						}))
					}
				};
			}
			const zeilen = protokollZeilen(doc).filter((z) => menueFuer(z).includes("ZUWEISEN") && (!w || `${z.name} ${z.zweck}`.toLowerCase().includes(w)));
			if (zeilen.length === 0) return {
				text: w ? `Keine offene Zahlung zu „${wer}“.` : "Alle eingelesenen Zahlungen sind zugeordnet.",
				liste: []
			};
			const gezeigt = zeilen.slice(0, 30);
			const daten = gezeigt.map((z) => {
				const vorschlag = zahlungsMvVorschlag(ctx, z);
				const m = zahlungsMonat(z);
				return {
					z,
					vorschlag,
					monat: m.jahr ? monatKlartext(m.jahr, m.monat) : "",
					wartet: wartenderVorgang(doc, z)
				};
			});
			const anzahl = `${zeilen.length} offene Zahlung${zeilen.length === 1 ? "" : "en"}`;
			return {
				text: `${anzahl}${zeilen.length > gezeigt.length ? `, die ersten ${gezeigt.length}` : ""}:\n` + daten.map(({ z, vorschlag, monat, wartet }) => `zahlung ${zahlungsKennung(z)}: ${zahlungText(z)} · Zweck „${z.zweck}“ · ${vorschlag ? `Vorschlag ${vorschlag} (${mvName(ctx, vorschlag)})${monat ? ` für ${monat}` : ""}` : "kein Vorschlag"}${wartet ? " · Vorgang wartet schon" : ""}`).join("\n"),
				kurz: `${anzahl}${zeilen.length > gezeigt.length ? ` – die ersten ${gezeigt.length}` : ""}:`,
				liste: daten.map(({ z, vorschlag, monat, wartet }) => ({
					titel: `${formatCurrency(z.betrag)} · ${z.name || "ohne Namen"}`,
					untertitel: [z.datum ? datumText(z.datum) : "", z.zweck].filter(Boolean).join(" · "),
					wert: wartet ? "wartet" : vorschlag ? `→ ${mvName(ctx, vorschlag)}${monat ? `, ${monat}` : ""}` : "?",
					sprung: {
						art: "seite",
						id: "zahlungen.offen"
					}
				})),
				tabelle: {
					spalten: [
						{ titel: "Datum" },
						{
							titel: "Betrag",
							zahl: true
						},
						{ titel: "Von" },
						{ titel: "Zweck" },
						{ titel: "Vorschlag" }
					],
					zeilen: daten.map(({ z, vorschlag, monat, wartet }) => ({
						zellen: [
							z.datum ? datumText(z.datum) : "–",
							formatCurrency(z.betrag),
							z.name || "ohne Namen",
							z.zweck || "–",
							wartet ? "Vorgang wartet schon" : vorschlag ? `${mvName(ctx, vorschlag)}${monat ? `, ${monat}` : ""}` : "kein Vorschlag"
						],
						sprung: {
							art: "seite",
							id: "zahlungen.offen"
						}
					}))
				}
			};
		}
	}),
	werkzeug({
		id: "zahlung_zuweisen",
		art: "immerBestaetigen",
		titel: "Zahlung zuweisen",
		beschreibung: "Weist eine offene Zahlung (Kennung Z… aus „offene_zahlungen“) einem Mietverhältnis zu. Ohne mvId und monat (MM.JJJJ) gelten die Vorschläge. verwendung: AUTO (Standard, Miete und Stellplatz), MIETE, TG, KAUTION oder MIETE_KAUTION (dann kautionAnteil in Euro). Ist der Monat schon bezahlt, muss ueberzahlung ZUSAETZLICH oder ERSETZEN genannt werden.",
		schema: object({
			zahlung: string().min(2),
			mvId: string().min(1).optional(),
			verwendung: _enum(VERWENDUNGEN).optional(),
			monat: string().max(10).optional(),
			kautionAnteil: number().positive().optional(),
			ueberzahlung: _enum(["ZUSAETZLICH", "ERSETZEN"]).optional(),
			grund: string().max(300).optional()
		}),
		vorschau: (doc, args) => {
			const p = zuweisungPruefen(doc, args);
			if ("fehler" in p) return p;
			const { z, felder } = p;
			return {
				titel: `Zahlung ${formatCurrency(z.betrag)} zuweisen`,
				zeilen: [
					{
						feld: "Zahlung",
						alt: "",
						neu: zahlungText(z)
					},
					...z.zweck ? [{
						feld: "Zweck",
						alt: "",
						neu: z.zweck
					}] : [],
					{
						feld: "Mietverhältnis",
						alt: "",
						neu: `${p.name} (${p.mvId})${p.vorschlag ? " – Vorschlag" : ""}`
					},
					{
						feld: "Wofür",
						alt: "",
						neu: VERWENDUNG_TEXT[felder.verwendung]
					},
					...felder.verwendung === "KAUTION" ? [] : [{
						feld: "Monat",
						alt: "",
						neu: `${monatKlartext(felder.jahr, felder.monat)}${args.monat ? "" : " – Vorschlag"}`
					}],
					...felder.verwendung === "MIETE_KAUTION" ? [{
						feld: "Davon Kaution",
						alt: "",
						neu: formatCurrency(felder.kautionAnteil)
					}] : [],
					...felder.ueberzahlung ? [{
						feld: "Überzahlung",
						alt: "",
						neu: felder.ueberzahlung === "ZUSAETZLICH" ? "zusätzlich buchen" : "bisherigen Stand ersetzen"
					}] : [],
					...felder.grund ? [{
						feld: "Einbehalt",
						alt: "",
						neu: felder.grund
					}] : []
				],
				hinweis: `${p.pruefung.text}. Die Zuweisung ${vorgemerktHinweis(imPortalBetrieb(doc))}.`
			};
		},
		entwurf: (doc, args, neu) => {
			const p = zuweisungPruefen(doc, args);
			if ("fehler" in p) return p;
			return {
				felder: [],
				vorgaenge: [erzeugeZahlungsVorgang({
					typ: "ZAHLUNG_ZUWEISEN",
					mvId: p.mvId,
					...p.felder,
					zeile: zeilenRef(p.z)
				}, neu.at, neu.id)],
				bericht: `${formatCurrency(p.z.betrag)} an ${p.name} (${VERWENDUNG_TEXT[p.felder.verwendung]}) – ${vorgemerktHinweis(imPortalBetrieb(doc))}`
			};
		}
	}),
	werkzeug({
		id: "zahlung_aufteilen",
		art: "immerBestaetigen",
		titel: "Zahlung aufteilen",
		beschreibung: "Verteilt eine offene Zahlung (Z… aus „offene_zahlungen“) auf mehrere offene Monate eines Mietverhältnisses, wie „Auf Monate aufteilen“. monate = Liste MM.JJJJ in der gewünschten Reihenfolge (ohne: alle offenen Monate, älteste zuerst); ein Rest landet im Überschussmonat (MM.JJJJ, Standard: Monat der Zahlung).",
		schema: object({
			zahlung: string().min(2),
			mvId: string().min(1).optional(),
			monate: array(string().max(10)).max(36).optional(),
			ueberschuss: string().max(10).optional()
		}),
		vorschau: (doc, args) => {
			const p = aufteilungPruefen(doc, args, "AUFTEILEN");
			if ("fehler" in p) return p;
			return {
				titel: `${formatCurrency(p.z.betrag)} auf ${p.plan.length} Monat(e) verteilen`,
				zeilen: [
					{
						feld: "Zahlung",
						alt: "",
						neu: zahlungText(p.z)
					},
					{
						feld: "Mietverhältnis",
						alt: "",
						neu: `${p.name} (${p.mvId})`
					},
					...planZeilen(p.plan, Math.sign(p.z.betrag) || 1)
				],
				hinweis: `Die Aufteilung ${vorgemerktHinweis(imPortalBetrieb(doc))}.`
			};
		},
		entwurf: (doc, args, neu) => {
			const p = aufteilungPruefen(doc, args, "AUFTEILEN");
			if ("fehler" in p) return p;
			return {
				felder: [],
				vorgaenge: [erzeugeZahlungsVorgang({
					typ: "ZAHLUNG_AUFTEILEN",
					mvId: p.mvId,
					teile: p.plan,
					zeile: zeilenRef(p.z)
				}, neu.at, neu.id)],
				bericht: `${formatCurrency(p.z.betrag)} an ${p.name} auf ${p.plan.length} Monat(e) verteilt – ${vorgemerktHinweis(imPortalBetrieb(doc))}`
			};
		}
	}),
	werkzeug({
		id: "zahlung_umbuchen",
		art: "immerBestaetigen",
		titel: "Zahlung umbuchen",
		beschreibung: "Bucht eine schon gebuchte Zahlung (Z… aus „offene_zahlungen“ mit gebucht=true) auf ein anderes Mietverhältnis oder einen anderen Monat um – die bisherige Buchung wird zurückgenommen und neu gebucht. Ein Monat: monat MM.JJJJ (dazu wie beim Zuweisen verwendung, kautionAnteil, ueberzahlung). Mehrere Monate: monate als Liste MM.JJJJ.",
		schema: object({
			zahlung: string().min(2),
			mvId: string().min(1).optional(),
			monat: string().max(10).optional(),
			monate: array(string().max(10)).max(36).optional(),
			verwendung: _enum(VERWENDUNGEN).optional(),
			kautionAnteil: number().positive().optional(),
			ueberzahlung: _enum(["ZUSAETZLICH", "ERSETZEN"]).optional()
		}),
		vorschau: (doc, args) => {
			if (args.monate?.length) {
				const p = aufteilungPruefen(doc, args, "UMBUCHEN");
				if ("fehler" in p) return p;
				return {
					titel: `${formatCurrency(p.z.betrag)} umbuchen und aufteilen`,
					zeilen: [
						{
							feld: "Bisher",
							alt: "",
							neu: `${p.z.mvId} · ${p.z.art || "ohne Monat"}`
						},
						{
							feld: "Neu",
							alt: "",
							neu: `${p.name} (${p.mvId})`
						},
						...planZeilen(p.plan, Math.sign(p.z.betrag) || 1)
					],
					hinweis: `Die bisherige Buchung wird zurückgenommen und neu verteilt – ${vorgemerktHinweis(imPortalBetrieb(doc))}.`
				};
			}
			const p = zuweisungPruefen(doc, args, "UMBUCHEN");
			if ("fehler" in p) return p;
			return {
				titel: `${formatCurrency(p.z.betrag)} umbuchen`,
				zeilen: [
					{
						feld: "Bisher",
						alt: "",
						neu: `${p.z.mvId} · ${p.z.art || "ohne Monat"}`
					},
					{
						feld: "Neu",
						alt: "",
						neu: `${p.name} (${p.mvId})`
					},
					{
						feld: "Wofür",
						alt: "",
						neu: VERWENDUNG_TEXT[p.felder.verwendung]
					},
					...p.felder.verwendung === "KAUTION" ? [] : [{
						feld: "Monat",
						alt: "",
						neu: monatKlartext(p.felder.jahr, p.felder.monat)
					}]
				],
				hinweis: `${p.pruefung.text} (zählt die bisherige Buchung noch mit, wenn Mietverhältnis und Monat gleich bleiben). Die Umbuchung ${vorgemerktHinweis(imPortalBetrieb(doc))}.`
			};
		},
		entwurf: (doc, args, neu) => {
			if (args.monate?.length) {
				const p = aufteilungPruefen(doc, args, "UMBUCHEN");
				if ("fehler" in p) return p;
				return {
					felder: [],
					vorgaenge: [erzeugeZahlungsVorgang({
						typ: "ZAHLUNG_UMBUCHEN",
						mvId: p.mvId,
						verwendung: "AUTO",
						jahr: 0,
						monat: 0,
						kautionAnteil: 0,
						ueberzahlung: "",
						grund: "",
						teile: p.plan,
						zeile: zeilenRef(p.z)
					}, neu.at, neu.id)],
					bericht: `${formatCurrency(p.z.betrag)} auf ${p.name} umgebucht und verteilt – ${vorgemerktHinweis(imPortalBetrieb(doc))}`
				};
			}
			const p = zuweisungPruefen(doc, args, "UMBUCHEN");
			if ("fehler" in p) return p;
			return {
				felder: [],
				vorgaenge: [erzeugeZahlungsVorgang({
					typ: "ZAHLUNG_UMBUCHEN",
					mvId: p.mvId,
					...p.felder,
					teile: [],
					zeile: zeilenRef(p.z)
				}, neu.at, neu.id)],
				bericht: `${formatCurrency(p.z.betrag)} auf ${p.name} umgebucht – ${vorgemerktHinweis(imPortalBetrieb(doc))}`
			};
		}
	}),
	werkzeug({
		id: "zahlung_zuruecknehmen",
		art: "immerBestaetigen",
		titel: "Buchung zurücknehmen",
		beschreibung: "Nimmt die Buchung einer gebuchten Zahlung zurück (Z… aus „offene_zahlungen“ mit gebucht=true): nur diese Zahlung wird aus dem Monat herausgerechnet, aufgeteilte mit allen Teilen, bei Kaution auch das Kautionsbuch. Die Zahlung steht danach wieder offen.",
		schema: object({ zahlung: string().min(2) }),
		vorschau: (doc, { zahlung }) => {
			const gefunden = zahlungFuer(doc, zahlung, "STORNIEREN");
			if ("fehler" in gefunden) return gefunden;
			const { z } = gefunden;
			const art = z.art.toLowerCase();
			if (!art.includes("kaution") && !art.includes("aufgeteilt") && !art.includes("auszahlung") && monatAusText(textNormal(z.art)) === 0) return nein("Die Buchung nennt keinen Monat – es lässt sich nicht erkennen, aus welchem Monat sie herausgerechnet werden soll. Zurücknehmen geht hier nicht.");
			return {
				titel: `Buchung über ${formatCurrency(z.betrag)} zurücknehmen`,
				zeilen: [{
					feld: "Zahlung",
					alt: "",
					neu: zahlungText(z)
				}, {
					feld: "Gebucht auf",
					alt: `${z.mvId} · ${z.art || "ohne Monat"}`,
					neu: "wieder offen"
				}],
				hinweis: `Andere Buchungen des Monats bleiben. Die Rücknahme ${vorgemerktHinweis(imPortalBetrieb(doc))}.`
			};
		},
		entwurf: (doc, { zahlung }, neu) => {
			const gefunden = zahlungFuer(doc, zahlung, "STORNIEREN");
			if ("fehler" in gefunden) return gefunden;
			const { z } = gefunden;
			return {
				felder: [],
				vorgaenge: [erzeugeZahlungsVorgang({
					typ: "ZAHLUNG_STORNIEREN",
					mvId: z.mvId,
					zeile: zeilenRef(z)
				}, neu.at, neu.id)],
				bericht: `Buchung über ${formatCurrency(z.betrag)} zurückgenommen – ${vorgemerktHinweis(imPortalBetrieb(doc))}`
			};
		}
	}),
	werkzeug({
		id: "mv_felder",
		art: "lesen",
		titel: "Felder des Mietverhältnisses",
		beschreibung: "Nennt alle änderbaren Felder eines laufenden Mietverhältnisses mit Feldname, Bezeichnung und aktuellem Wert – Grundlage für „mv_aendern“.",
		schema: object({ mvId: string().min(1) }),
		lesen: (doc, { mvId }) => {
			const lauf = laufendesMv(doc, mvId);
			if ("fehler" in lauf) return lauf;
			const { mv } = lauf;
			const zeilen = AENDERBARE_FELDER.map((key) => {
				const f = mvFeld(key);
				const wert = inFormular(mv[key], f.typ);
				return `${key} (${f.label}, ${f.typ}): ${wert === "" ? "–" : f.typ === "datum" ? formatCellDate(wert) : wert}`;
			});
			return {
				text: `Änderbare Felder von ${mieterName(mv)} (${mvId}):\n${zeilen.join("\n")}`,
				anzeige: `Ich habe die Felder von ${mieterName(mv)} nachgeschlagen.`
			};
		}
	}),
	werkzeug({
		id: "mv_aendern",
		art: "immerBestaetigen",
		titel: "Mietverhältnis ändern",
		beschreibung: "Ändert Stammdaten eines laufenden Mietverhältnisses wie „Mietverhältnis bearbeiten“: felder = {Feldname aus „mv_felder“: neuer Wert} (Datum TT.MM.JJJJ, Beträge als Zahl, leerer Text löscht). personen = {anzahl, ab TT.MM.JJJJ} für eine neue Personenanzahl. Eine Mietänderung wirkt rückwirkend – erst nach Rückfrage mit mieteBestaetigt=true.",
		schema: object({
			mvId: string().min(1),
			felder: record(string(), union([string().max(2e3), number()])).optional(),
			personen: object({
				anzahl: number().int().min(1).max(20),
				ab: string().min(6).max(20)
			}).optional(),
			mieteBestaetigt: boolean().optional()
		}),
		vorschau: (doc, args) => {
			const p = mvAenderungPruefen(doc, args);
			if ("fehler" in p) return p;
			return {
				titel: `${mieterName(p.mv)} ändern`,
				zeilen: p.zeilen,
				hinweis: [...p.hinweise, `Die Änderung ${vorgemerktHinweis(imPortalBetrieb(doc))}.`].join(" ")
			};
		},
		entwurf: (doc, args, neu) => {
			const p = mvAenderungPruefen(doc, args);
			if ("fehler" in p) return p;
			return {
				felder: [],
				vorgaenge: [erzeugeMvAenderungAction({
					mvId: p.mv.id,
					felder: p.felder,
					mieteBestaetigt: p.mieteBestaetigt,
					personen: p.personen
				}, neu.at, neu.id)],
				bericht: `${p.geaendert.length} Feld(er) bei ${mieterName(p.mv)} – ${vorgemerktHinweis(imPortalBetrieb(doc))}`
			};
		}
	}),
	werkzeug({
		id: "kaution",
		art: "lesen",
		titel: "Kaution",
		beschreibung: "Kautionsstand: mit mvId für ein Mietverhältnis (Soll, bezahlt, offen, Raten, Rückzahlungen, Status), ohne mvId alle, bei denen etwas zu tun ist (offen oder Rückzahlung nach Auszug ausstehend).",
		schema: object({ mvId: string().optional() }),
		lesen: (doc, { mvId }, heute) => {
			const zeilen = kautionsZeilen(doc, "alle", heute);
			if (mvId) {
				const k = zeilen.find((x) => x.mvId.toUpperCase() === mvId.trim().toUpperCase());
				if (!k) return nein(`Ein Mietverhältnis „${mvId}" gibt es nicht.`);
				const rest = (r) => Math.max(0, r.soll - r.bezahlt);
				const faellig = k.raten.filter((r) => r.faellig && daysBetween(r.faellig, heute) >= 0 && rest(r) > .005);
				return {
					text: `Kaution ${k.mieter} (${k.mvId}): Soll ${formatCurrency(k.gesamt)}, bezahlt ${formatCurrency(k.bezahlt)}, offen ${formatCurrency(k.offen)}${k.ueberschuss > .005 ? `, Guthaben ${formatCurrency(k.ueberschuss)}` : ""}, zurückgezahlt ${formatCurrency(k.rueckzahlungen)}. Status: ${k.status.label}.${faellig.length ? ` Fällige Raten: ${faellig.map((r) => `${r.faellig ? datumText(r.faellig) : "?"} ${formatCurrency(rest(r))}`).join(", ")}.` : ""}`,
					karte: {
						titel: `Kaution ${k.mieter}`,
						untertitel: [
							k.objekt,
							k.mvId,
							k.archiviert ? "beendet" : ""
						].filter(Boolean).join(" · "),
						zeilen: [
							{
								feld: "Soll",
								wert: formatCurrency(k.gesamt)
							},
							{
								feld: "Bezahlt",
								wert: formatCurrency(k.bezahlt)
							},
							{
								feld: "Offen",
								wert: formatCurrency(k.offen),
								ton: k.offen > .005 ? "warnung" : "gut"
							},
							...k.rueckzahlungen > .005 ? [{
								feld: "Zurückgezahlt",
								wert: formatCurrency(k.rueckzahlungen)
							}] : [],
							{
								feld: "Status",
								wert: k.status.label,
								ton: k.status.lage === "rueckzahlungAusstehend" || k.status.lage === "offen" ? "warnung" : void 0
							},
							...faellig.length ? [{
								feld: "Fällige Raten",
								wert: faellig.map((r) => `${r.faellig ? datumText(r.faellig) : "?"}: ${formatCurrency(rest(r))}`).join("\n"),
								ton: "warnung"
							}] : []
						],
						sprung: {
							art: "seite",
							id: "mahnungen.kaution"
						},
						sprungText: "Kaution öffnen"
					}
				};
			}
			const tun = zeilen.filter((k) => k.status.lage === "offen" || k.status.lage === "rueckzahlungAusstehend");
			if (tun.length === 0) return {
				text: "Bei keiner Kaution ist etwas zu tun – alles bezahlt bzw. zurückgezahlt.",
				liste: []
			};
			return {
				text: `${tun.length} Kaution(en) mit Handlungsbedarf:\n` + tun.map((k) => `${k.mieter} (${k.mvId}): ${k.status.label} ${formatCurrency(k.status.betrag)}`).join("\n"),
				kurz: `${tun.length} Kaution(en) mit Handlungsbedarf:`,
				liste: tun.map((k) => ({
					titel: k.mieter,
					untertitel: `${k.objekt} · ${k.status.label}`,
					wert: formatCurrency(k.status.betrag),
					sprung: {
						art: "mieter",
						id: k.mvId
					}
				})),
				tabelle: {
					spalten: [
						{ titel: "Mieter" },
						{ titel: "Wohnung" },
						{
							titel: "Soll",
							zahl: true
						},
						{
							titel: "Bezahlt",
							zahl: true
						},
						{ titel: "Stand" },
						{
							titel: "Betrag",
							zahl: true
						}
					],
					zeilen: tun.map((k) => ({
						zellen: [
							k.mieter,
							k.objekt,
							formatCurrency(k.gesamt),
							formatCurrency(k.bezahlt),
							k.status.label,
							formatCurrency(k.status.betrag)
						],
						sprung: {
							art: "mieter",
							id: k.mvId
						}
					}))
				}
			};
		}
	}),
	werkzeug({
		id: "vertragsende",
		art: "lesen",
		titel: "Vertragsende und Übergaben",
		beschreibung: "Anstehende und überfällige Auszüge und Einzüge aus der Vertragsende-Ansicht, mit Vertragsdatum, Übergabetermin und Kautionsstand. tage = Vorschauzeitraum (Standard 90).",
		schema: object({ tage: number().int().min(1).max(730).optional() }),
		lesen: (doc, args, heute) => {
			const u = uebergaben(doc, args.tage ?? 90, heute);
			const zeilen = [...u.auszuege, ...u.einzuege].sort((a, b) => a.tage - b.tage);
			const werte = (x) => [
				x.art === "auszug" ? "Auszug" : "Einzug",
				x.mieter,
				x.objekt,
				x.vertragsdatum ? datumText(x.vertragsdatum) : "unbekannt",
				x.uebergabe ? datumText(x.uebergabe) : "nicht vereinbart",
				`${x.tage} Tage`,
				x.kaution.label
			];
			const kurz = zeilen.length ? `${zeilen.length} anstehende oder überfällige Übergabe(n):` : "Keine anstehenden Übergaben im gewählten Zeitraum.";
			return {
				text: kurz + zeilen.map((x) => `\n${x.mvId}: ${werte(x).join(" · ")}`).join(""),
				kurz,
				liste: zeilen.map((x) => ({
					titel: `${x.art === "auszug" ? "Auszug" : "Einzug"}: ${x.mieter}`,
					untertitel: `${x.objekt} · ${datumText(x.stichtag)} · ${x.kaution.label}`,
					wert: `${x.tage} Tage`,
					sprung: {
						art: "mieter",
						id: x.mvId
					}
				})),
				tabelle: {
					spalten: [
						{ titel: "Art" },
						{ titel: "Mieter" },
						{ titel: "Wohnung" },
						{ titel: "Vertragsdatum" },
						{ titel: "Übergabe" },
						{
							titel: "Restzeit",
							zahl: true
						},
						{ titel: "Kaution" }
					],
					zeilen: zeilen.map((x) => ({
						zellen: werte(x),
						sprung: {
							art: "mieter",
							id: x.mvId
						}
					}))
				}
			};
		}
	}),
	werkzeug({
		id: "dokumente",
		art: "lesen",
		titel: "Dokumente und Belege",
		beschreibung: "Abgelegte Dokumente (Verträge, Übergabeprotokolle, Belege, Fotos …), die neuesten zuerst. Optional mvId (Mietverhältnis), objekt (Wohnungsnummer) oder haus, dazu art (z. B. „Vertrag“). Mit fehlendeBelege = Abrechnungsjahr statt dessen die umlagefähigen Kosten dieses Jahres, zu denen noch keine Rechnung abgelegt ist.",
		schema: object({
			mvId: string().optional(),
			objekt: string().optional(),
			haus: string().optional(),
			art: string().optional(),
			fehlendeBelege: number().int().min(2e3).max(2100).optional()
		}),
		lesen: (doc, { mvId, objekt, haus, art, fehlendeBelege }) => {
			if (fehlendeBelege !== void 0) {
				const anzahl = dokumentAnzahlJe(doc, "KOSTEN");
				const je = /* @__PURE__ */ new Map();
				for (const z of nebenkostenDaten(doc).umlage) {
					if (z.jahr !== fehlendeBelege || !belegFehlt(z, anzahl)) continue;
					const k = z.schluessel.trim().toUpperCase();
					const da = je.get(k);
					if (da) da.summe += z.betrag;
					else je.set(k, {
						...z,
						summe: z.betrag
					});
				}
				const zeilen = [...je.values()].sort((a, b) => b.summe - a.summe);
				const sprung = {
					art: "adresse",
					id: "/nebenkosten?bereich=umlage"
				};
				const kurz = zeilen.length ? `${zeilen.length} umlagefähige Buchung(en) ${fehlendeBelege} ohne Beleg, zusammen ${formatCurrency(zeilen.reduce((s, z) => s + z.summe, 0))}:` : `Zu allen umlagefähigen Kosten ${fehlendeBelege} ist ein Beleg abgelegt.`;
				const werte = (z) => [
					z.tag ? datumText(z.tag) : "–",
					z.empfaenger || "–",
					z.position || "–",
					z.einheit || "–",
					formatCurrency(z.summe)
				];
				return {
					text: kurz + zeilen.slice(0, 40).map((z) => `\n${werte(z).join(" · ")}`).join(""),
					kurz,
					liste: zeilen.map((z) => ({
						titel: `${formatCurrency(z.summe)} · ${z.empfaenger || "ohne Empfänger"}`,
						untertitel: [z.tag ? datumText(z.tag) : "", z.position].filter(Boolean).join(" · "),
						sprung
					})),
					tabelle: {
						spalten: [
							{ titel: "Datum" },
							{ titel: "Empfänger" },
							{ titel: "Position" },
							{ titel: "Einheit" },
							{
								titel: "Betrag",
								zahl: true
							}
						],
						zeilen: zeilen.map((z) => ({
							zellen: werte(z),
							sprung
						}))
					}
				};
			}
			const gross = (s) => s?.trim().toUpperCase() ?? "";
			const auswahl = aktiveDokumente(doc).filter((d) => (!mvId || d.bezug === "MV" && d.bezugId.toUpperCase() === gross(mvId)) && (!objekt || d.bezug === "WOHNUNG" && d.bezugId.toUpperCase() === gross(objekt)) && (!haus || d.bezug === "HAUS" && d.bezugId.toUpperCase() === gross(haus)) && (!art || d.art.toUpperCase().includes(gross(art))));
			const wozu = mvId ? ` zu ${mvName(baueZuordnungsKontext(doc), mvId)}` : objekt ? ` zu ${objekt}` : haus ? ` zu ${haus}` : "";
			if (auswahl.length === 0) return {
				text: `Keine Dokumente${wozu} abgelegt.`,
				liste: []
			};
			const zu = (d) => `${BEZUG_NAME[d.bezug] ?? d.bezug}: ${d.bezugId}`;
			const werte = (d) => [
				d.datum ? formatCellDate(d.datum) : "–",
				d.titel || d.datei.split("/").at(-1) || d.id,
				d.art || "–",
				zu(d)
			];
			const kurz = `${auswahl.length} Dokument(e)${wozu}${auswahl.length > 30 ? ", die neuesten 30" : ""}:`;
			const gezeigt = auswahl.slice(0, 30);
			return {
				text: kurz + gezeigt.map((d) => `\n${d.id}: ${werte(d).join(" · ")}`).join(""),
				kurz,
				liste: gezeigt.map((d) => ({
					titel: d.titel || d.datei.split("/").at(-1) || d.id,
					untertitel: [
						d.art,
						d.datum ? formatCellDate(d.datum) : "",
						zu(d)
					].filter(Boolean).join(" · "),
					sprung: {
						art: "dokument",
						id: d.id
					}
				})),
				tabelle: {
					spalten: [
						{ titel: "Datum" },
						{ titel: "Dokument" },
						{ titel: "Art" },
						{ titel: "Gehört zu" }
					],
					zeilen: gezeigt.map((d) => ({
						zellen: werte(d),
						sprung: {
							art: "dokument",
							id: d.id
						}
					}))
				}
			};
		}
	}),
	werkzeug({
		id: "nebenkosten",
		art: "lesen",
		titel: "Nebenkostenabrechnungen",
		beschreibung: "Erstellte Nebenkostenabrechnungen mit Ergebnis (Nachzahlung/Guthaben) und Stand (erstellt, verschickt, ausgeglichen). Standard: das neueste Abrechnungsjahr; optional jahr oder mvId.",
		schema: object({
			jahr: number().int().min(2e3).max(2100).optional(),
			mvId: string().optional()
		}),
		lesen: (doc, { jahr, mvId }) => {
			const alle = nebenkostenDaten(doc).abrechnungen.filter((a) => a.status.toUpperCase() !== "STORNIERT");
			if (!nkBlatt(doc, "NK_ABRECHNUNG")) return {
				text: "Abrechnungen sind in dieser Datei nicht enthalten; ihr Stand ist unbekannt. Im Excel-Betrieb bitte in der Mappe nachsehen.",
				liste: []
			};
			if (alle.length === 0) return {
				text: "Es gibt noch keine erstellte Nebenkostenabrechnung.",
				liste: []
			};
			const j = jahr ?? Math.max(...alle.map((a) => a.jahr));
			const auswahl = alle.filter((a) => (!mvId || a.mvId.toUpperCase() === mvId.trim().toUpperCase()) && (jahr !== void 0 || !mvId ? a.jahr === j : true));
			if (auswahl.length === 0) return {
				text: mvId ? `Für ${mvId} gibt es keine Abrechnung.` : `Für ${j} gibt es keine Abrechnung.`,
				liste: []
			};
			const stand = (a) => a.status === "ERLEDIGT" || a.ausgeglichen ? "ausgeglichen" : a.status === "VERSCHICKT" || a.verschickt ? "verschickt" : "erstellt, nicht verschickt";
			const ergebnis = (a) => a.ergebnis > .005 ? `Nachzahlung ${formatCurrency(a.ergebnis)}` : a.ergebnis < -.005 ? `Guthaben ${formatCurrency(-a.ergebnis)}` : "ausgeglichen";
			const nichtVerschickt = auswahl.filter((a) => !a.verschickt && !a.ausgeglichen).length;
			const einleitung = `${auswahl.length} Abrechnung(en)${mvId ? "" : ` für ${j}`}${nichtVerschickt ? `, davon ${nichtVerschickt} noch nicht verschickt` : ""}:`;
			return {
				text: `${einleitung}\n` + auswahl.map((a) => `abrechnung ${a.id}: ${a.mieter} (${a.mvId}, ${a.einheit}) ${a.jahr}: ${ergebnis(a)} · noch offen ${formatCurrency(nkAbrOffen(doc, a.id))} · ${stand(a)}`).join("\n"),
				kurz: einleitung,
				liste: auswahl.map((a) => ({
					titel: `${a.mieter} · ${a.jahr}`,
					untertitel: `${a.einheit} · ${stand(a)}`,
					wert: ergebnis(a),
					sprung: {
						art: "adresse",
						id: "/nebenkosten?bereich=abrechnungen"
					}
				})),
				tabelle: {
					spalten: [
						{ titel: "Mieter" },
						{ titel: "Einheit" },
						{
							titel: "Jahr",
							zahl: true
						},
						{
							titel: "Ergebnis",
							zahl: true
						},
						{ titel: "Stand" }
					],
					zeilen: auswahl.map((a) => ({
						zellen: [
							a.mieter,
							a.einheit,
							String(a.jahr),
							ergebnis(a),
							stand(a)
						],
						sprung: {
							art: "adresse",
							id: "/nebenkosten?bereich=abrechnungen"
						}
					}))
				}
			};
		}
	}),
	werkzeug({
		id: "kaution_buchen",
		art: "immerBestaetigen",
		titel: "Kautionszahlung buchen",
		beschreibung: "Ordnet eine vorhandene offene Kontoauszugszahlung als Kaution zu (zahlung Z… aus offene_zahlungen, mvId aus suchen). Positiv = Eingang, negativ = bereits erfolgte Rückzahlung. Bei teilweiser Rückzahlung grund für den Einbehalt nennen. Löst keine Überweisung aus; immer Bestätigung per Karte.",
		schema: object({
			zahlung: string().min(2),
			mvId: string().min(1),
			grund: string().trim().max(1e3).optional()
		}),
		vorschau: (doc, args) => {
			const p = zuweisungPruefen(doc, {
				...args,
				verwendung: "KAUTION"
			});
			if ("fehler" in p) return p;
			const k = kautionsStand$1(doc, p.mvId);
			return {
				titel: `Kaution: ${p.z.betrag < 0 ? "Rückzahlung" : "Eingang"} für ${p.name}`,
				zeilen: [
					{
						feld: "Zahlung",
						alt: "",
						neu: zahlungText(p.z)
					},
					{
						feld: "Mietverhältnis",
						alt: "",
						neu: p.mvId
					},
					{
						feld: "Bisher eingegangen",
						alt: "",
						neu: formatCurrency(k.bezahlt)
					},
					{
						feld: "Bisher zurück",
						alt: "",
						neu: formatCurrency(k.zurueck)
					},
					...args.grund ? [{
						feld: "Grund",
						alt: "",
						neu: args.grund
					}] : []
				],
				hinweis: `Bucht eine vorhandene Kontobewegung, überweist kein Geld. ${p.pruefung.text}. Die Buchung ${vorgemerktHinweis(imPortalBetrieb(doc))}.`
			};
		},
		entwurf: (doc, args, neu) => {
			const p = zuweisungPruefen(doc, {
				...args,
				verwendung: "KAUTION"
			});
			if ("fehler" in p) return p;
			return {
				felder: [],
				vorgaenge: [erzeugeZahlungsVorgang({
					typ: "ZAHLUNG_ZUWEISEN",
					mvId: p.mvId,
					...p.felder,
					zeile: zeilenRef(p.z)
				}, neu.at, neu.id)],
				bericht: `Kautionszahlung für ${p.name} (${formatCurrency(p.z.betrag)}) – ${vorgemerktHinweis(imPortalBetrieb(doc))}`
			};
		}
	}),
	werkzeug({
		id: "nebenkosten_ausgleich",
		art: "immerBestaetigen",
		titel: "Nebenkostenausgleich buchen",
		beschreibung: "Bucht eine vorhandene Kontobewegung (zahlung Z… aus offene_zahlungen, auch bereich=kosten) auf eine offene Nebenkostenabrechnung. Positiv = Nachzahlung, negativ = ausgezahltes Guthaben. mvId und optional Abrechnungsjahr; bei mehreren offenen Abrechnungen Jahr erfragen. Löst keine Zahlung aus.",
		schema: object({
			zahlung: string().min(2),
			mvId: string().min(1),
			jahr: number().int().min(2e3).max(2100).optional()
		}),
		vorschau: (doc, args) => {
			const p = nkZahlungPruefen(doc, args);
			if ("fehler" in p) return p;
			return {
				titel: "Zahlung auf Nebenkostenabrechnung buchen",
				zeilen: [
					{
						feld: "Zahlung",
						alt: "",
						neu: zahlungText(p.z)
					},
					{
						feld: "Mietverhältnis",
						alt: "",
						neu: args.mvId
					},
					{
						feld: "Abrechnung",
						alt: "",
						neu: p.abrId || `${args.jahr ?? "einzige offene"} (Prüfung in Excel)`
					},
					...p.abrId ? [{
						feld: "Offen",
						alt: formatCurrency(nkAbrOffen(doc, p.abrId)),
						neu: formatCurrency(nkAbrOffen(doc, p.abrId) - p.z.betrag)
					}] : []
				],
				hinweis: `Eine vorhandene Kontobewegung wird zugeordnet und gegebenenfalls aus den Kosten entfernt. ${p.abrId ? "" : "Die Abrechnungsblätter fehlen im Excel-Export; Excel prüft die eindeutige Abrechnung beim Abgleich. "}Der Ausgleich ${vorgemerktHinweis(imPortalBetrieb(doc))}.`
			};
		},
		entwurf: (doc, args, neu) => {
			const p = nkZahlungPruefen(doc, args);
			if ("fehler" in p) return p;
			return {
				felder: [],
				vorgaenge: [erzeugeZahlungsVorgang({
					typ: "NK_AUSGLEICH",
					mvId: args.mvId,
					jahr: args.jahr ?? 0,
					zeile: zeilenRef(p.z)
				}, neu.at, neu.id)],
				bericht: `Nebenkostenausgleich über ${formatCurrency(p.z.betrag)} – ${vorgemerktHinweis(imPortalBetrieb(doc))}`
			};
		}
	}),
	werkzeug({
		id: "nebenkosten_zahlung_loesen",
		art: "immerBestaetigen",
		titel: "Nebenkostenzahlung lösen",
		beschreibung: "Löst eine vorhandene Kontobewegung wieder von der Nebenkostenabrechnung. zahlung Z… aus offene_zahlungen mit bereich=nebenkosten. Danach wieder offen; wird nicht automatisch als Kosten gebucht. Immer Bestätigung per Karte.",
		schema: object({ zahlung: string().min(2) }),
		vorschau: (doc, args) => {
			const p = zahlungFuer(doc, args.zahlung, "NK_LOESEN");
			if ("fehler" in p) return p;
			return {
				titel: "Nebenkostenzahlung lösen",
				zeilen: [{
					feld: "Zahlung",
					alt: "",
					neu: zahlungText(p.z)
				}, {
					feld: "Zuordnung",
					alt: `${p.z.mvId} · ${p.z.art}`,
					neu: "wieder offen"
				}],
				hinweis: `Die Zuordnung ${vorgemerktHinweis(imPortalBetrieb(doc))}. Die Zahlung kehrt nicht von selbst zu den Kosten zurück.`
			};
		},
		entwurf: (doc, args, neu) => {
			const p = zahlungFuer(doc, args.zahlung, "NK_LOESEN");
			if ("fehler" in p) return p;
			return {
				felder: [],
				vorgaenge: [erzeugeZahlungsVorgang({
					typ: "NK_LOESEN",
					mvId: p.z.mvId,
					zeile: zeilenRef(p.z)
				}, neu.at, neu.id)],
				bericht: `Nebenkostenzahlung lösen – ${vorgemerktHinweis(imPortalBetrieb(doc))}`
			};
		}
	}),
	werkzeug({
		id: "nebenkosten_status",
		art: "immerBestaetigen",
		nurPortalBetrieb: true,
		titel: "Abrechnungsstatus ändern",
		beschreibung: "Ändert den Status einer vorhandenen Nebenkostenabrechnung (abrechnung = Kennung aus nebenkosten). ERSTELLT, VERSCHICKT (nur vermerken, versendet nichts), ERLEDIGT, STORNIERT. Offene Beträge/Buchungen zeigt die Karte als Warnung. buchungenLoesen beim Stornieren nur auf ausdrücklichen Wunsch. Immer Bestätigung per Karte.",
		schema: object({
			abrechnung: string().min(1),
			status: _enum(NK_ABR_STATUS),
			buchungenLoesen: boolean().optional()
		}),
		vorschau: (doc, args) => {
			const p = nkAbrStatusProbe(doc, args.abrechnung, args.status);
			if ("fehler" in p) return p;
			if (args.buchungenLoesen && args.status !== "STORNIERT") return nein("Buchungen lösen geht nur beim Stornieren der Abrechnung.");
			return {
				titel: `Abrechnung ${p.abrId} ändern`,
				zeilen: [
					{
						feld: "Mieter",
						alt: "",
						neu: `${p.mieter} · ${p.jahr}`
					},
					{
						feld: "Status",
						alt: p.alt,
						neu: args.status
					},
					{
						feld: "Noch offen",
						alt: "",
						neu: formatCurrency(p.offen)
					},
					...args.buchungenLoesen ? [{
						feld: "Buchungen",
						alt: formatCurrency(p.gebucht),
						neu: "lösen, Kontobewegungen wieder offen"
					}] : []
				],
				hinweis: [...p.warnungen, "Ändert den Status, versendet nichts."].join(" ")
			};
		},
		lauf: (args) => (doc, u) => args.buchungenLoesen && args.status !== "STORNIERT" ? nein("Buchungen lösen geht nur beim Stornieren der Abrechnung.") : nkAbrStatusSetzen(doc, args.abrechnung, args.status, u, {
			bestaetigt: true,
			buchungenLoesen: args.buchungenLoesen
		})
	}),
	werkzeug({
		id: "pruefungen",
		art: "lesen",
		titel: "Prüffristen und Verträge",
		beschreibung: "Listet Prüfungen, Wartungs- und Dienstleisterverträge mit ihrer PF-ID für „pruefung_erledigt“ und „pruefung_aendern“. Standard: nur überfällige und bald fällige (im Vorlauf); alle=true zeigt alle aktiven. Optional nur ein Haus, eine Wohnung oder eine Art (Text).",
		schema: object({
			alle: boolean().optional(),
			wo: string().optional()
		}),
		lesen: (doc, { alle, wo }, heute) => {
			const w = wo?.trim().toLowerCase();
			const zeilen = (doc.sheets.INSTANDHALTUNG_DATEN?.rows ?? []).filter((f) => kurz(f.Status).toUpperCase() === "AKTIV").map((f) => ({
				f,
				stand: fristStand(f, heute)
			})).filter(({ f, stand }) => (alle || stand.zustand === "ueberfaellig" || stand.zustand === "bald") && (!w || `${kurz(f.Haus)} ${kurz(f.ObjNr)} ${kurz(f.Art)}`.toLowerCase().includes(w))).sort((a, b) => (a.stand.naechste ? a.stand.tage : 1e9) - (b.stand.naechste ? b.stand.tage : 1e9));
			if (zeilen.length === 0) return {
				text: alle ? "Es gibt keine aktiven Prüffristen." : "Keine Prüffrist ist überfällig oder bald fällig.",
				liste: []
			};
			const gezeigt = zeilen.slice(0, 30);
			const anzahl = alle ? `${zeilen.length} aktive Prüffrist(en)` : `${zeilen.length} überfällige oder bald fällige Prüffrist(en)`;
			return {
				text: `${anzahl}:\n` + gezeigt.map(({ f, stand }) => `pruefung ${kurz(f["PF-ID"])}: ${fristName(f)} · ${kategorieText(f)} · nächste ${stand.naechste ? datumText(stand.naechste) : "–"} (${stand.label}) · Firma ${kurz(f.Firma) || "–"}`).join("\n"),
				kurz: `${anzahl}${zeilen.length > gezeigt.length ? ` – die ersten ${gezeigt.length}` : ""}:`,
				liste: gezeigt.map(({ f, stand }) => ({
					titel: fristName(f),
					untertitel: [
						kategorieText(f),
						kurz(f.Firma),
						stand.naechste ? `nächste ${datumText(stand.naechste)}` : ""
					].filter(Boolean).join(" · "),
					wert: stand.label,
					sprung: {
						art: "adresse",
						id: "/instandhaltung?bereich=pruefungen"
					}
				})),
				tabelle: {
					spalten: [
						{ titel: "Prüfung" },
						{ titel: "Art" },
						{ titel: "Firma" },
						{ titel: "Nächste" },
						{ titel: "Stand" }
					],
					zeilen: gezeigt.map(({ f, stand }) => ({
						zellen: [
							fristName(f),
							kategorieText(f),
							kurz(f.Firma) || "–",
							stand.naechste ? datumText(stand.naechste) : "–",
							stand.label
						],
						sprung: {
							art: "adresse",
							id: "/instandhaltung?bereich=pruefungen"
						}
					}))
				}
			};
		}
	}),
	werkzeug({
		id: "pruefung_erledigt",
		art: "aendern",
		nurPortalBetrieb: true,
		titel: "Prüfung erledigt",
		beschreibung: "Trägt die Durchführung einer Prüfung oder Vertragsperiode ein und schreibt die Frist fort (wie „Erledigt“ unter Instandhaltung). durchgefuehrt als TT.MM.JJJJ; ergebnis bei Prüfungen OHNE_BEFUND, MAENGEL oder NICHT_BESTANDEN, bei Verträgen VERLAENGERT oder BEENDET, bei Ausweisen NEU_AUSGESTELLT. folgeauftrag=true legt für den Befund einen Auftrag an.",
		schema: object({
			pfId: string().min(1),
			durchgefuehrt: string().max(20).optional(),
			ergebnis: _enum(ERGEBNIS_IDS),
			befund: string().max(1e3).optional(),
			berichtNr: string().max(80).optional(),
			folgeauftrag: boolean().optional()
		}),
		vorschau: (doc, args) => {
			const gefunden = frist(doc, args.pfId);
			if ("fehler" in gefunden) return gefunden;
			const kategorie = kurz(gefunden.f.Kategorie).toUpperCase() || "PRUEFUNG";
			if (ERGEBNISSE[kategorie] && !ERGEBNISSE[kategorie].includes(args.ergebnis)) return nein(`„${ERGEBNIS_TEXT[args.ergebnis]}" passt nicht zu ${kategorieText(gefunden.f)}. Möglich: ${ERGEBNISSE[kategorie].map((e) => ERGEBNIS_TEXT[e]).join(", ")}.`);
			const kopie = structuredClone(doc);
			const e = pruefungErledigen(kopie, erledigtFelder(args), {
				zeitstempel: zeitstempelLokal(/* @__PURE__ */ new Date()),
				benutzer: "Vorschau"
			});
			if ("fehler" in e) return e;
			const nachher = frist(kopie, args.pfId);
			const neu = "fehler" in nachher ? gefunden.f : nachher.f;
			const zeilen = [{
				feld: "Ergebnis",
				alt: "",
				neu: ERGEBNIS_TEXT[args.ergebnis]
			}];
			for (const feld of [
				"Letzte",
				"Naechste",
				"Status"
			]) {
				const a = kurz(gefunden.f[feld]);
				const n = kurz(neu[feld]);
				if (a !== n) zeilen.push({
					feld: feld === "Naechste" ? "Nächste" : feld,
					alt: feld === "Status" ? a : a ? formatCellDate(a) : "",
					neu: feld === "Status" ? n : n ? formatCellDate(n) : "(leer)"
				});
			}
			if (args.befund?.trim()) zeilen.push({
				feld: "Befund",
				alt: "",
				neu: args.befund.trim()
			});
			return {
				titel: `${fristName(gefunden.f)} erledigt`,
				zeilen,
				hinweis: `Steht danach in der Historie. Ein offener Auftrag zu dieser Prüffrist wird mitgeschlossen${args.folgeauftrag ? "; für den Befund entsteht ein neuer Auftrag" : ""}.`
			};
		},
		lauf: (args) => (d, umgebung) => pruefungErledigen(d, erledigtFelder(args), umgebung)
	}),
	werkzeug({
		id: "pruefung_aendern",
		art: "aendern",
		titel: "Prüffrist ändern",
		beschreibung: "Ändert Status (AKTIV oder BEENDET), nächste Fälligkeit (TT.MM.JJJJ), Firma oder Notiz einer Prüffrist bzw. eines Vertrags. Für eine erledigte Prüfung stattdessen „pruefung_erledigt“ nehmen (schreibt die Historie).",
		schema: object({
			pfId: string().min(1),
			status: string().max(20).optional(),
			naechste: string().max(20).optional(),
			firma: string().max(120).optional(),
			notiz: string().max(2e3).optional()
		}),
		vorschau: (doc, args) => {
			const p = fristAenderungPruefen(doc, args);
			return "fehler" in p ? p : {
				titel: `Prüffrist ${fristName(p.f)}`,
				zeilen: p.zeilen
			};
		},
		entwurf: (doc, args) => {
			const p = fristAenderungPruefen(doc, args);
			return "fehler" in p ? p : {
				felder: p.felder,
				vorgaenge: [],
				bericht: `Prüffrist ${fristName(p.f)} gespeichert`
			};
		}
	}),
	werkzeug({
		id: "termine",
		art: "lesen",
		titel: "Termine und Fristen",
		beschreibung: "Was in den nächsten Tagen ansteht: Ein- und Auszüge, Wartungen und Termine, Kündigungs- und Vertragsfristen, Mahnfristen – wie der Kalender. tage = wie weit voraus (Standard 14, höchstens 90).",
		schema: object({ tage: number().int().min(1).max(90).optional() }),
		lesen: (doc, { tage = 14 }, heute) => {
			const eintraege = kalenderEintraege(doc, heute).filter((e) => {
				const d = daysBetween(heute, e.tag);
				return d >= 0 && d <= tage;
			}).sort((a, b) => daysBetween(b.tag, a.tag) || (a.uhrzeit ?? "").localeCompare(b.uhrzeit ?? ""));
			if (eintraege.length === 0) return {
				text: `In den nächsten ${tage} Tagen steht nichts im Kalender.`,
				liste: []
			};
			const gezeigt = eintraege.slice(0, 40);
			return {
				text: `${eintraege.length} Einträge in den nächsten ${tage} Tagen:\n` + gezeigt.map((e) => `${datumText(e.tag)}${e.uhrzeit ? ` ${e.uhrzeit}` : ""} · ${ART_TEXT[e.art]} · ${e.titel}${e.unter ? ` · ${e.unter}` : ""}${e.angefragt ? " · angefragt" : ""}`).join("\n"),
				kurz: `${eintraege.length} Einträge in den nächsten ${tage} Tagen${eintraege.length > gezeigt.length ? ` – die ersten ${gezeigt.length}` : ""}:`,
				liste: gezeigt.map((e) => ({
					titel: e.titel,
					untertitel: [
						ART_TEXT[e.art],
						e.unter,
						e.angefragt ? "angefragt" : ""
					].filter(Boolean).join(" · "),
					wert: `${datumText(e.tag)}${e.uhrzeit ? ` ${e.uhrzeit}` : ""}`,
					sprung: {
						art: "adresse",
						id: "/kalender"
					}
				})),
				tabelle: {
					spalten: [
						{ titel: "Wann" },
						{ titel: "Art" },
						{ titel: "Was" },
						{ titel: "Hinweis" }
					],
					zeilen: gezeigt.map((e) => ({
						zellen: [
							`${datumText(e.tag)}${e.uhrzeit ? ` ${e.uhrzeit}` : ""}`,
							ART_TEXT[e.art],
							e.titel,
							[e.unter, e.angefragt ? "angefragt" : ""].filter(Boolean).join(" · ") || "–"
						],
						sprung: {
							art: "adresse",
							id: "/kalender"
						}
					}))
				}
			};
		}
	}),
	werkzeug({
		id: "wartungstermin_setzen",
		art: "aendern",
		nurPortalBetrieb: true,
		titel: "Wartungstermin eintragen",
		beschreibung: "Trägt einen Termin für eine Prüffrist ein (PF-ID aus „pruefungen“): termin als TT.MM.JJJJ, optional uhrzeit HH:MM, firma (sonst die der Frist), notiz. angefragt=true, solange die Firma den Termin nicht bestätigt hat. Verschickt keine Mail.",
		schema: object({
			pfId: string().min(1),
			termin: string().min(6).max(20),
			uhrzeit: string().max(8).optional(),
			firma: string().max(120).optional(),
			notiz: string().max(1e3).optional(),
			angefragt: boolean().optional()
		}),
		vorschau: (doc, args) => {
			const p = wartungsterminPruefen(doc, args);
			if ("fehler" in p) return p;
			const warnung = terminWarnung(doc, kurz(p.f.ObjNr), p.felder.termin);
			return {
				titel: `Termin für ${fristName(p.f)}`,
				zeilen: [
					{
						feld: "Termin",
						alt: "",
						neu: `${formatCellDate(p.felder.termin)}${p.felder.uhrzeit ? `, ${p.felder.uhrzeit} Uhr` : ""}`
					},
					{
						feld: "Firma",
						alt: "",
						neu: p.felder.firma || "–"
					},
					{
						feld: "Stand",
						alt: "",
						neu: p.felder.terminstatus === "ANGEFRAGT" ? "angefragt, noch nicht bestätigt" : "fest"
					},
					...p.felder.notiz ? [{
						feld: "Notiz",
						alt: "",
						neu: p.felder.notiz
					}] : []
				],
				hinweis: [warnung, "Steht danach als Auftrag unter Instandhaltung und im Kalender. Die Frist schreibt erst „Prüfung erledigt“ fort; eine Mail geht nicht hinaus."].filter(Boolean).join(" ")
			};
		},
		lauf: (args) => (d, umgebung) => {
			const p = wartungsterminPruefen(d, args);
			return "fehler" in p ? p : wartungsterminSetzen(d, p.felder, umgebung);
		}
	}),
	werkzeug({
		id: "mahnung_aendern",
		art: "immerBestaetigen",
		titel: "Mahnung ändern",
		beschreibung: "Ändert Status oder Notiz einer schon erfassten Mahnung eines Mietverhältnisses (ohne datum/stufe die neueste). status ZURUECKGENOMMEN nimmt sie aus der Mahnstufe heraus; OFFEN gilt wieder.",
		schema: object({
			mvId: string().min(1),
			datum: string().max(20).optional(),
			stufe: _enum(STUFEN).optional(),
			status: string().max(30).optional(),
			notiz: string().max(1e3).optional()
		}),
		vorschau: (doc, args) => {
			const p = mahnungAenderungPruefen(doc, args);
			if ("fehler" in p) return p;
			return {
				titel: p.titel,
				zeilen: p.zeilen,
				hinweis: p.mehrere ? "Es gibt mehrere Mahnungen – geändert wird die neueste. Für eine andere Datum oder Stufe nennen." : void 0
			};
		},
		entwurf: (doc, args) => {
			const p = mahnungAenderungPruefen(doc, args);
			return "fehler" in p ? p : {
				felder: p.felder,
				vorgaenge: [],
				bericht: `${p.titel} gespeichert`
			};
		}
	}),
	werkzeug({
		id: "mv_anlegen_vorbereiten",
		art: "zeigen",
		titel: "Neues Mietverhältnis vorbereiten",
		beschreibung: "Öffnet „Neues Mietverhältnis“ und füllt Wohnung (Objektnummer), Vertragsbeginn (TT.MM.JJJJ), Vor- und Nachname, optional Telefon, E-Mail und Personen im Haushalt vor. Miete, Kaution und Staffel schlägt die Maske aus der Wohnung vor; angelegt wird erst, wenn die Person dort bestätigt. Prüft vorher, ob die Wohnung ab dem Beginn frei ist.",
		schema: object({
			objekt: string().min(2),
			beginn: string().min(6).max(20),
			vorname: string().trim().min(1).max(80),
			nachname: string().trim().min(1).max(80),
			telefon: string().max(80).optional(),
			mail: string().max(200).optional(),
			personen: number().int().min(1).max(20).optional()
		}),
		zeigen: (doc, args) => {
			const p = mvVorbereitenPruefen(doc, args);
			if ("fehler" in p) return p;
			return {
				adresse: "/mietverhaeltnisse",
				vorbelegung: p.werte,
				text: `„Neues Mietverhältnis“ für ${args.vorname.trim()} ${args.nachname.trim()} in ${p.anzeige} ab ${formatCellDate(p.werte.beginn)} ist geöffnet und vorausgefüllt. Miete, Kaution und Staffel sind aus der Wohnung vorgeschlagen – bitte Schritt für Schritt prüfen und dann selbst anlegen.`
			};
		}
	}),
	werkzeug({
		id: "mangel_anlegen",
		art: "aendern",
		nurPortalBetrieb: true,
		titel: "Mangel anlegen",
		beschreibung: "Legt einen Mangel oder Auftrag an einer Wohnung an (wohnung = Objektnummer, art = kurze Bezeichnung wie „Wasserhahn tropft“). Optional Firma (aus dem Bestand), Termin TT.MM.JJJJ, Uhrzeit HH:MM, Notiz; angefragt=true, solange die Firma nicht zugesagt hat. Verschickt nichts.",
		schema: object({
			wohnung: string().min(2),
			art: string().trim().min(2).max(120),
			firma: string().max(120).optional(),
			termin: string().max(20).optional(),
			uhrzeit: string().max(8).optional(),
			notiz: string().max(1e3).optional(),
			angefragt: boolean().optional()
		}),
		vorschau: (doc, args) => {
			const p = mangelAnlegenPruefen(doc, args);
			if ("fehler" in p) return p;
			const f = p.felder;
			const warnung = f.termin ? terminWarnung(doc, p.objNr, f.termin) : "";
			return {
				titel: `Mangel an ${p.objNr}: ${f.art}`,
				zeilen: [
					{
						feld: "Wohnung",
						alt: "",
						neu: p.objNr
					},
					{
						feld: "Mietverhältnis",
						alt: "",
						neu: p.mv ? `${mieterName(p.mv)} (${p.mv.id})` : "keins – zählt zur Wohnung"
					},
					{
						feld: "Bezeichnung",
						alt: "",
						neu: f.art
					},
					...f.firma ? [{
						feld: "Firma",
						alt: "",
						neu: `${f.firma}${firmaFeld(doc, f.firma, "Gewerk") ? ` (${firmaFeld(doc, f.firma, "Gewerk")})` : ""}`
					}] : [],
					...f.termin ? [{
						feld: "Termin",
						alt: "",
						neu: `${formatCellDate(f.termin)}${f.uhrzeit ? `, ${f.uhrzeit} Uhr` : ""}${f.terminstatus === "ANGEFRAGT" ? " (angefragt)" : ""}`
					}] : [],
					...f.notiz ? [{
						feld: "Notiz",
						alt: "",
						neu: f.notiz
					}] : []
				],
				hinweis: [warnung, "Steht danach offen unter Instandhaltung → Mängel; eine Mail an die Firma geht nicht hinaus."].filter(Boolean).join(" ")
			};
		},
		lauf: (args) => (d, umgebung) => {
			const p = mangelAnlegenPruefen(d, args);
			return "fehler" in p ? p : mangelSetzen(d, null, p.felder, umgebung);
		}
	}),
	werkzeug({
		id: "haus_anlegen",
		art: "aendern",
		nurPortalBetrieb: true,
		titel: "Haus mit Wohnungen anlegen",
		beschreibung: "Legt ein Haus mit seinen Wohnungen an, fortlaufend nummeriert je Etage. wohnungen: Anzahl je Etage mit den Schlüsseln ug, eg, og1 … og9, sg, dg (z. B. {eg: 2, og1: 2}). kuerzel ist der Anfang der Objektnummern (Standard aus der Bezeichnung, z. B. SO3 → SO3EG001). Optional Adresse, PLZ und Ort, Bundesland (z. B. NW oder BY; nie ableiten), Kaufdatum (TT.MM.JJJJ), Kaufpreis, Kaltmiete und Nebenkosten je m². Fläche und Zimmer je Wohnung danach mit wohnung_setzen.",
		schema: object({
			haus: string().trim().min(1),
			kuerzel: string().trim().max(12).optional(),
			wohnungen: etagenSchema,
			startNr: number().int().min(1).optional(),
			stellen: number().int().min(1).max(5).optional(),
			adresse: string().optional(),
			plzOrt: string().optional(),
			bundesland: string().trim().min(1).optional(),
			kaufdatum: string().optional(),
			kaufpreis: number().min(0).optional(),
			qmPreis: number().min(0).optional(),
			nkQm: number().min(0).optional()
		}),
		vorschau: (doc, args) => {
			const e = hausEingabe(args);
			if ("fehler" in e) return e;
			const v = hausVorschau(doc, e);
			if ("fehler" in v) return v;
			if (v.konflikte.length > 0) return nein(`Diese Objektnummern gibt es schon: ${v.konflikte.join(", ")}. Nimm ein anderes Kürzel oder eine andere Startnummer.`);
			const je = /* @__PURE__ */ new Map();
			for (const z of v.zeilen) je.set(z.lage, [...je.get(z.lage) ?? [], z.objNr]);
			return {
				titel: `${v.hausVorhanden ? "Wohnungen zu" : "Haus"} „${e.haus}“ ${v.hausVorhanden ? "hinzufügen" : "anlegen"} – ${v.zeilen.length} Wohnung${v.zeilen.length === 1 ? "" : "en"}`,
				zeilen: [
					...[...je].map(([lage, nummern]) => ({
						feld: lage,
						alt: "",
						neu: nummern.length > 3 ? `${nummern[0]} … ${nummern.at(-1)} (${nummern.length})` : nummern.join(", ")
					})),
					...e.adresse ? [{
						feld: "Adresse",
						alt: "",
						neu: [e.adresse, e.plzOrt].filter(Boolean).join(", ")
					}] : [],
					...e.bundesland ? [{
						feld: "Bundesland",
						alt: "",
						neu: e.bundesland
					}] : [],
					...e.kaufdatum ? [{
						feld: "Kaufdatum",
						alt: "",
						neu: formatCellDate(e.kaufdatum)
					}] : [],
					...args.kaufpreis !== void 0 ? [{
						feld: "Kaufpreis",
						alt: "",
						neu: geldText(args.kaufpreis)
					}] : [],
					...args.qmPreis !== void 0 ? [{
						feld: "Kaltmiete je m²",
						alt: "",
						neu: geldText(args.qmPreis)
					}] : [],
					...args.nkQm !== void 0 ? [{
						feld: "Nebenkosten je m²",
						alt: "",
						neu: geldText(args.nkQm)
					}] : []
				],
				hinweis: `Fläche, Zimmer und Zähler je Wohnung trägst du danach nach – oder du sagst mir z. B. „Wohnung ${v.zeilen[0].objNr}: 68,5 m², 3 Zimmer“.`
			};
		},
		lauf: (args) => (d, umgebung) => {
			const e = hausEingabe(args);
			return "fehler" in e ? e : hausAnlegen(d, e, umgebung);
		}
	}),
	werkzeug({
		id: "wohnung_setzen",
		art: "immerBestaetigen",
		nurPortalBetrieb: true,
		titel: "Angaben einer Wohnung setzen",
		beschreibung: "Setzt Angaben einer vorhandenen Wohnung (Objektnummer): wohnung (Wohnungs-Nr.), lage, flaeche (m²), zimmer, balkon (m²), qmPreis (Kaltmiete je m²), nkQm (Nebenkosten je m²), zaehler. Nicht genannte Angaben bleiben, wie sie sind.",
		schema: object({
			objekt: string().min(2),
			wohnung: string().optional(),
			lage: string().optional(),
			flaeche: number().min(0).optional(),
			zimmer: number().min(0).optional(),
			balkon: number().min(0).optional(),
			qmPreis: number().min(0).optional(),
			nkQm: number().min(0).optional(),
			zaehler: string().optional()
		}),
		vorschau: (doc, args) => {
			const p = wohnungPruefen(doc, args);
			if ("fehler" in p) return p;
			return {
				titel: `Wohnung ${objektAnzeige(p.o)} ändern`,
				zeilen: p.zeilen
			};
		},
		lauf: (args) => (d, umgebung) => {
			const p = wohnungPruefen(d, args);
			if ("fehler" in p) return p;
			return objektSetzen(d, p.o._row, p.felder, umgebung);
		}
	}),
	werkzeug({
		id: "stellplaetze_anlegen",
		art: "aendern",
		nurPortalBetrieb: true,
		titel: "Stellplätze anlegen",
		beschreibung: "Legt Stellplätze oder Garagen eines Hauses an, die an keiner Wohnung hängen: kuerzel (z. B. TG → TG001), anzahl, optional startNr und zusatz (in Klammern hinter der Nummer).",
		schema: object({
			haus: string().trim().min(1),
			kuerzel: string().trim().min(1).max(10),
			anzahl: number().int().min(1).max(200),
			startNr: number().int().min(0).optional(),
			zusatz: string().optional()
		}),
		vorschau: (doc, args) => {
			const v = stellplatzVorschau(doc, {
				...args,
				startNr: args.startNr ?? 1
			});
			if ("fehler" in v) return v;
			if (v.konflikte.length > 0) return nein(`Diese Stellplätze gibt es schon: ${v.konflikte.join(", ")}.`);
			return {
				titel: `${v.nummern.length} Stellplatz/Stellplätze für „${args.haus}“ anlegen`,
				zeilen: [{
					feld: "Nummern",
					alt: "",
					neu: v.nummern.length > 4 ? `${v.nummern[0]} … ${v.nummern.at(-1)}` : v.nummern.join(", ")
				}]
			};
		},
		lauf: (args) => (d, umgebung) => stellplaetzeAnlegen(d, {
			...args,
			startNr: args.startNr ?? 1
		}, umgebung)
	}),
	werkzeug({
		id: "mv_anlegen",
		art: "immerBestaetigen",
		titel: "Mietverhältnis anlegen",
		beschreibung: "Legt ein neues Mietverhältnis an: objekt (Objektnummer), beginn (TT.MM.JJJJ), vorname, nachname; optional telefon, mail, personen, kaltmiete, nebenkosten (Vorauszahlung), kaution (Beträge in Euro). Was fehlt, schlägt die Wohnung vor (Miete aus Fläche × Preis je m², Kaution 3 × Kaltmiete). staffel3Prozent nur, wenn eine jährliche 3-%-Staffel ausdrücklich vereinbart ist. Braucht immer den Klick der Person.",
		schema: object({
			objekt: string().min(2),
			beginn: string().min(6).max(20),
			vorname: string().trim().min(1).max(80),
			nachname: string().trim().min(1).max(80),
			telefon: string().max(80).optional(),
			mail: string().max(200).optional(),
			personen: number().int().min(1).max(20).optional(),
			kaltmiete: number().optional(),
			nebenkosten: number().optional(),
			kaution: number().optional(),
			staffel3Prozent: boolean().optional()
		}),
		vorschau: (doc, args) => {
			const p = mvNeuPruefen(doc, args);
			if ("fehler" in p) return p;
			const w = p.werte;
			const geld = (key) => toNumber(w[key]) > 0 ? geldText(toNumber(w[key])) : "–";
			const zeilen = [
				{
					feld: "Wohnung",
					alt: "",
					neu: p.anzeige
				},
				{
					feld: "Mieter",
					alt: "",
					neu: `${w.vorn} ${w.nach}`
				},
				{
					feld: "Beginn",
					alt: "",
					neu: formatCellDate(w.beginn)
				},
				{
					feld: "Kaltmiete",
					alt: "",
					neu: geld("netto")
				},
				{
					feld: "Nebenkosten",
					alt: "",
					neu: geld("nk")
				},
				{
					feld: "Gesamtmiete",
					alt: "",
					neu: geld("brutto")
				},
				{
					feld: "Kaution",
					alt: "",
					neu: geld("kaut")
				},
				{
					feld: "Staffel",
					alt: "",
					neu: args.staffel3Prozent ? "3 % jährlich automatisch" : "keine"
				}
			];
			if (w.tel) zeilen.push({
				feld: "Telefon",
				alt: "",
				neu: w.tel
			});
			if (w.mail) zeilen.push({
				feld: "E-Mail",
				alt: "",
				neu: w.mail
			});
			if (w.pers) zeilen.push({
				feld: "Personen",
				alt: "",
				neu: w.pers
			});
			const vorgeschlagen = [
				args.kaltmiete === void 0 && "Kaltmiete",
				args.nebenkosten === void 0 && "Nebenkosten",
				args.kaution === void 0 && "Kaution"
			].filter(Boolean);
			return {
				titel: `Mietverhältnis ${p.id || ""} anlegen`.replace("  ", " "),
				zeilen,
				hinweis: [vorgeschlagen.length ? `${vorgeschlagen.join(", ")} aus der Wohnung vorgeschlagen – bitte prüfen.` : "", ...p.hinweise].filter(Boolean).join(" ") || void 0
			};
		},
		entwurf: (doc, args, neu) => {
			const p = mvNeuPruefen(doc, args);
			if ("fehler" in p) return p;
			const anzahl = toNumber(p.werte.pers ?? "");
			const personen = anzahl > 0 ? {
				ab: p.werte.beginn,
				anzahl,
				grund: "Bei Einzug erfasst (Assistent)"
			} : void 0;
			return {
				felder: [],
				vorgaenge: [erzeugeMvAnlegenAction({
					felder: mvVorgangFelder(p.werte),
					objNr: p.werte.obj ?? "",
					personen
				}, neu.at, neu.id)],
				bericht: `Mietverhältnis für ${p.werte.vorn} ${p.werte.nach} in ${p.anzeige} ab ${formatCellDate(p.werte.beginn)} vorgemerkt${p.id ? ` (voraussichtlich ${p.id})` : ""}.`
			};
		}
	}),
	werkzeug({
		id: "haeuser",
		art: "lesen",
		titel: "Häuser",
		beschreibung: "Listet alle Häuser mit Wohnungen, davon vermietet und leer, und Stellplätzen - mit dem genauen Namen, den haus_entfernen braucht. Nennt fast gleich geschriebene Häuser (z. B. „Str.“/„Straße“), die doppelt angelegt sein könnten.",
		schema: object({}),
		lesen: (doc, _args, heute) => {
			const { haeuser, doppelt } = haeuserUebersicht(doc, heute);
			if (haeuser.length === 0) return { text: "Im Bestand steht noch kein Haus." };
			const zeile = (h) => `${h.name}: ${h.wohnungen} Wohnung${h.wohnungen === 1 ? "" : "en"}, ${h.belegt} vermietet, ${h.wohnungen - h.belegt} leer${h.stellplaetze ? `, ${h.stellplaetze} Stellplätze` : ""}`;
			const warnung = doppelt.length ? ` Möglicherweise doppelt angelegt: ${doppelt.map((g) => g.map((n) => `„${n}“`).join(" und ")).join("; ")}.` : "";
			return {
				text: `${haeuser.length} Häuser: ${haeuser.map(zeile).join(" · ")}.${warnung}`,
				kurz: `${haeuser.length} Häuser im Bestand.${warnung}`,
				liste: haeuser.map((h) => ({
					titel: h.name,
					untertitel: `${h.wohnungen} Wohnungen · ${h.belegt} vermietet · ${h.wohnungen - h.belegt} leer${h.stellplaetze ? ` · ${h.stellplaetze} Stellplätze` : ""}${doppelt.some((g) => g.includes(h.name)) ? " · möglicherweise doppelt" : ""}`,
					sprung: {
						art: "adresse",
						id: "/objekte"
					}
				}))
			};
		}
	}),
	werkzeug({
		id: "haus_umbenennen",
		art: "immerBestaetigen",
		nurPortalBetrieb: true,
		vorschauErneutPruefen: true,
		titel: "Haus umbenennen",
		beschreibung: "Ändert nur den Namen eines Hauses und zieht seine vorhandenen Hausbezüge mit. Verwende den exakten bisherigen Namen aus haeuser. Erfordert einen Klick auf der Bestätigungskarte.",
		schema: object({
			haus: string().trim().min(1),
			neuerName: string().trim().min(1)
		}).strict(),
		vorschau: hausUmbenennenVorschau,
		lauf: hausUmbenennenLauf
	}),
	werkzeug({
		id: "haus_entfernen",
		art: "immerBestaetigen",
		nurPortalBetrieb: true,
		titel: "Haus entfernen",
		beschreibung: "Entfernt ein Haus mit allen Wohnungen ohne Mietverhältnis und allen nicht verwendeten Stellplätzen - etwa ein versehentlich doppelt angelegtes. Braucht den GENAUEN Hausnamen (aus „haeuser“); bei ähnlichen Namen fragt es nach. Wohnungen mit Mietverhältnis bleiben stehen. Braucht immer den Klick der Person.",
		schema: object({ haus: string().trim().min(1) }),
		vorschau: (doc, args) => {
			const g = hausGenau(doc, args.haus);
			if ("fehler" in g) return g;
			const v = hausEntfernenVorschau(doc, g.name);
			if ("fehler" in v) return v;
			if (v.wohnungen.length + v.stellplaetze.length === 0) return nein(`In „${g.name}“ ist nichts zu entfernen – alle Wohnungen haben ein Mietverhältnis (${v.bleibt.map((b) => b.nr).join(", ")}).`);
			const liste = (n) => n.length > 6 ? `${n.slice(0, 3).join(", ")} … ${n.at(-1)} (${n.length})` : n.join(", ");
			return {
				titel: `Haus „${g.name}“ entfernen`,
				zeilen: [
					...v.wohnungen.length ? [{
						feld: "Wohnungen (leer)",
						alt: liste(v.wohnungen),
						neu: "entfernt"
					}] : [],
					...v.stellplaetze.length ? [{
						feld: "Stellplätze",
						alt: liste(v.stellplaetze),
						neu: "entfernt"
					}] : [],
					...v.bleibt.length ? [{
						feld: "Bleibt stehen",
						alt: "",
						neu: v.bleibt.map((b) => `${b.nr} (${b.grund})`).join(", ")
					}] : []
				],
				hinweis: [g.aehnlich.length ? `Ähnlich geschrieben und NICHT betroffen: ${g.aehnlich.map((n) => `„${n}“`).join(", ")}.` : "", "Rückgängig nur über eine Sicherung (Wartung & Protokoll)."].filter(Boolean).join(" ")
			};
		},
		lauf: (args) => (d, umgebung) => {
			const g = hausGenau(d, args.haus);
			return "fehler" in g ? g : hausEntfernen(d, g.name, umgebung);
		}
	}),
	werkzeug({
		id: "wohnung_entfernen",
		art: "immerBestaetigen",
		nurPortalBetrieb: true,
		titel: "Wohnung entfernen",
		beschreibung: "Entfernt eine einzelne Wohnung (Objektnummer) ohne Mietverhältnis. Braucht immer den Klick der Person.",
		schema: object({ objekt: string().min(2) }),
		vorschau: (doc, args) => {
			const o = wohnung(doc, args.objekt);
			if (!o) return wohnungFehlt(args.objekt);
			return {
				titel: `Wohnung ${objektAnzeige(o)} entfernen`,
				zeilen: [{
					feld: "Objektnummer",
					alt: kurz(o.col1),
					neu: "entfernt"
				}],
				hinweis: "Hängt ein Mietverhältnis daran, bleibt sie stehen."
			};
		},
		lauf: (args) => (d, umgebung) => {
			const o = wohnung(d, args.objekt);
			return o ? objektEntfernen(d, o._row, umgebung) : wohnungFehlt(args.objekt);
		}
	}),
	werkzeug({
		id: "firma_anlegen",
		art: "aendern",
		nurPortalBetrieb: true,
		titel: "Firma anlegen",
		beschreibung: "Legt einen Dienstleister an (Name, Gewerk, Ansprechpartner, Telefon, E-Mail, Adresse, Notiz).",
		schema: firmaFelderSchema.extend({ firma: string().min(1) }),
		vorschau: (doc, args) => {
			if (firmaZeile(doc, args.firma)) return nein(`Die Firma „${args.firma.trim()}" steht schon im Bestand.`);
			const zeilen = [{
				feld: "Firma",
				alt: "",
				neu: args.firma.trim()
			}];
			for (const k of Object.keys(FELD_KOPF)) if (kurz(args[k])) zeilen.push({
				feld: FELD_KOPF[k],
				alt: "",
				neu: kurz(args[k])
			});
			return {
				titel: `Firma „${args.firma.trim()}" anlegen`,
				zeilen
			};
		},
		lauf: (args) => (d, umgebung) => firmaSetzen(d, null, args, umgebung)
	}),
	werkzeug({
		id: "firma_aendern",
		art: "aendern",
		nurPortalBetrieb: true,
		titel: "Firma ändern",
		beschreibung: "Ändert einzelne Angaben einer Firma oder benennt sie um (neuerName). Nicht genannte Angaben bleiben, wie sie sind.",
		schema: firmaFelderSchema.extend({
			firma: string().min(1),
			neuerName: string().min(1).optional()
		}),
		vorschau: (doc, args) => {
			const z = firmaZeile(doc, args.firma);
			if (!z) return firmaFehlt(args.firma);
			const name = kurz(z.Firma);
			const zeilen = [];
			if (args.neuerName && args.neuerName.trim() !== name) zeilen.push({
				feld: "Firma",
				alt: name,
				neu: args.neuerName.trim()
			});
			for (const k of Object.keys(FELD_KOPF)) {
				if (args[k] === void 0) continue;
				const alt = firmaFeld(doc, name, FELD_KOPF[k]);
				if (alt !== kurz(args[k])) zeilen.push({
					feld: FELD_KOPF[k],
					alt,
					neu: kurz(args[k])
				});
			}
			if (zeilen.length === 0) return nein(`Bei „${name}" steht schon alles so drin.`);
			return {
				titel: `Firma „${name}" ändern`,
				zeilen,
				hinweis: args.neuerName ? "Aufträge und Prüffristen, die auf die Firma verweisen, ziehen den neuen Namen mit." : void 0
			};
		},
		lauf: (args) => (d, umgebung) => {
			const z = firmaZeile(d, args.firma);
			if (!z) return firmaFehlt(args.firma);
			const name = kurz(z.Firma);
			const bisher = (k) => args[k] ?? firmaFeld(d, name, FELD_KOPF[k]);
			return firmaSetzen(d, z._row, {
				firma: args.neuerName ?? name,
				gewerk: bisher("gewerk"),
				ansprechpartner: bisher("ansprechpartner"),
				telefon: bisher("telefon"),
				mail: bisher("mail"),
				adresse: bisher("adresse"),
				notiz: bisher("notiz"),
				aktiv: bisher("aktiv")
			}, umgebung);
		}
	}),
	werkzeug({
		id: "firma_entfernen",
		art: "immerBestaetigen",
		nurPortalBetrieb: true,
		titel: "Firma entfernen",
		beschreibung: "Löscht eine Firma aus dem Bestand. Geht nur, wenn keine Aufträge oder Prüffristen an ihr hängen - sonst die Firma auf Aktiv NEIN setzen.",
		schema: object({ firma: string().min(1) }),
		vorschau: (doc, { firma }) => {
			const z = firmaZeile(doc, firma);
			if (!z) return firmaFehlt(firma);
			return {
				titel: `Firma „${kurz(z.Firma)}" löschen`,
				zeilen: [{
					feld: "Firma",
					alt: kurz(z.Firma),
					neu: "(gelöscht)"
				}],
				hinweis: "Das lässt sich nur über eine Sicherung zurückholen."
			};
		},
		lauf: ({ firma }) => (d, umgebung) => {
			const z = firmaZeile(d, firma);
			return z ? firmaEntfernen(d, z._row, umgebung) : firmaFehlt(firma);
		}
	})
];
const NACH_ID = new Map(WERKZEUGE.map((w) => [w.id, w]));

// ../Portal-ki/lib/einrichtung/verdecken.ts
/** IBAN mit oder ohne Leerzeichen (DE: 22 Zeichen; andere Länder 15–34). */
const IBAN = /\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){2,7}(?: ?[A-Z0-9]{1,3})?\b/g;
/** Datum hinter „geb.“, „geboren (am)“, „Geburtsdatum“, „*“ (deutsch oder ISO). */
const GEBURT = /(\bgeb(?:\.|oren(?:\s+am)?)|\bGeburtsdatum\s*:?|\*)\s*(\d{1,2}\.\s?\d{1,2}\.\s?\d{2,4}|\d{4}-\d{2}-\d{2})/gi;
/** Rufnummern: +<Landesvorwahl> / 00<Land> / 0 vorweg, mindestens 7 weitere Ziffern. */
const TELEFON = /(?:\+[1-9]\d{0,2}|\b00[1-9]\d{0,2}|(?<![\w.,])0)(?:[\s/()-]*\d){7,13}\b/g;
/** E-Mail-Adressen. */
const EMAIL = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
/** Steuer-ID hinter dem Wort (11 Ziffern, auch mit Leerzeichen) - stand beim Anwender in einer Mieterliste. */
const STEUERID = /(\bSteuer[-\s]?(?:ID|Identifikationsnummer|nummer)\b\s*(?:Nr\.?|Nummer)?\s*:?)\s*(\d[\d\s/]{8,15}\d)/gi;
function ibanVerdecken(text, ersetzen = () => "[IBAN]") {
	return text.replace(IBAN, (m) => /\d{10,}/.test(m.replace(/\s/g, "")) ? ersetzen(m) : m);
}
/** Verdeckt IBAN, E-Mail, Geburtsdatum, Steuer-ID und Telefon ohne Zähler (für Chat-Werkzeugausgaben). */
function chatTextVerdecken(text) {
	return ibanVerdecken(text).replace(GEBURT, (_m, wort) => `${wort} [GEBURTSDATUM]`).replace(STEUERID, (_m, wort) => `${wort} [STEUERID]`).replace(EMAIL, "[E-MAIL]").replace(TELEFON, "[TELEFON]");
}

// ../Portal-ki/lib/mcp/server.ts
/**
* ImmoLedger-MCP: Der eigene Verwaltungsbestand als MCP-Server für Claude Desktop, ChatGPT Desktop und Codex.
* Läuft auf dem PC des Kunden (stdio), liest die full_backup_data.json aus dessen OneDrive-Ordner und bietet
* genau die Lese-Werkzeuge an, mit denen auch Bodo im Portal antwortet (lib/chat/werkzeuge.ts, art "lesen").
*
*  - nur lesend: kein Werkzeug ändert, schreibt oder verschickt etwas; die Datei wird nur gelesen
*  - IBANs, Geburtsdaten, Telefonnummern, Steuer-IDs und E-Mail-Adressen werden vor der Ausgabe verdeckt
*    (chatTextVerdecken, wie im Chat des Portals) - die Antworten gehen an den KI-Anbieter des Kunden
*  - keine Netzwerkverbindung, keine Abhängigkeit außer dem gebündelten zod
*
*   node immoledger-mcp.mjs --datei "C:\Users\…\OneDrive\Apps\ImmoLedger\full_backup_data.json"
*
* Gebaut wird eine einzelne Datei mit `node lokal/mcp-bauen.mts` (rolldown, löst die @/-Pfade auf).
*/
const MCP_VERSION = "1";
const PROTOKOLLE = [
	"2025-06-18",
	"2025-03-26",
	"2024-11-05"
];
const MAX_ANTWORT = 6e4;
/** Wo OneDrive den App-Ordner von ImmoLedger ablegt, wenn der OneDrive-Client synchronisiert. */
function standardDateien(env = process.env) {
	const wurzeln = [
		env.OneDrive,
		env.OneDriveCommercial,
		env.OneDriveConsumer,
		join(homedir(), "OneDrive")
	].filter((w) => Boolean(w));
	return [...new Set(wurzeln)].flatMap((w) => [join(w, "Apps", "ImmoLedger", "full_backup_data.json"), join(w, "Anwendungen", "ImmoLedger", "full_backup_data.json")]);
}
var Bestand = class {
	constructor(datei) {
		this.datei = datei;
		this.doc = null;
		this.stand = 0;
	}
	/** Liest neu, wenn sich die Datei geändert hat (OneDrive synchronisiert im Hintergrund). */
	laden() {
		if (!this.datei) throw new Error("Keine ImmoLedger-Datei gefunden. In den Einstellungen des MCP-Servers den Pfad zur full_backup_data.json angeben (liegt in OneDrive unter Apps/ImmoLedger).");
		let mtime;
		try {
			mtime = statSync(this.datei).mtimeMs;
		} catch {
			throw new Error(`Die Datei ${this.datei} ist nicht da. Ist OneDrive synchronisiert, und stimmt der Pfad?`);
		}
		if (!this.doc || mtime !== this.stand) {
			let roh;
			try {
				roh = JSON.parse(readFileSync(this.datei, "utf-8"));
			} catch {
				throw new Error("Die Datei ist kein lesbares JSON. Erwartet wird die full_backup_data.json aus ImmoLedger.");
			}
			const d = roh;
			if (!d || typeof d !== "object" || !d.meta || !d.sheets) throw new Error("Die Datei ist keine ImmoLedger-Sicherung.");
			this.doc = d;
			this.stand = mtime;
		}
		return this.doc;
	}
};
const lesbar = WERKZEUGE.filter((w) => w.art === "lesen");
/** Werkzeugliste für tools/list: Namen, Beschreibung und JSON-Schema aus den zod-Schemas des Chats. */
function werkzeugListe() {
	return [{
		name: "bestand_stand",
		title: "Stand des Bestands",
		description: "Welche Datei gelesen wird, wann sie zuletzt geändert wurde und wie viele Zeilen die Tabellen haben.",
		inputSchema: {
			type: "object",
			properties: {}
		},
		annotations: {
			readOnlyHint: true,
			openWorldHint: false
		}
	}, ...lesbar.map((w) => {
		const schema = toJSONSchema(w.schema, { unrepresentable: "any" });
		delete schema.$schema;
		return {
			name: w.id,
			title: w.titel,
			description: w.beschreibung,
			inputSchema: schema.type === "object" ? schema : {
				type: "object",
				properties: {}
			},
			annotations: {
				readOnlyHint: true,
				openWorldHint: false
			}
		};
	})];
}
const text = (t, fehler = false) => ({
	content: [{
		type: "text",
		text: chatTextVerdecken(t.length > MAX_ANTWORT ? `${t.slice(0, MAX_ANTWORT)}\n… (gekürzt)` : t)
	}],
	...fehler && { isError: true }
});
function werkzeugAufrufen(bestand, name, args) {
	let doc;
	try {
		doc = bestand.laden();
	} catch (e) {
		return text(e instanceof Error ? e.message : "Der Bestand ließ sich nicht lesen.", true);
	}
	if (name === "bestand_stand") {
		const tabellen = Object.entries(doc.sheets).map(([n, s]) => `${n}: ${s.rows?.length ?? 0} Zeilen`);
		return text(`Datei: ${bestand.datei}\nZuletzt geändert: ${doc.meta.lastModifiedUtc ?? doc.meta.exportedAt ?? "unbekannt"}\n${tabellen.join("\n")}`);
	}
	const w = lesbar.find((x) => x.id === name);
	if (!w) return text(`Unbekanntes Werkzeug „${name}“.`, true);
	const p = w.schema.safeParse(args ?? {});
	if (!p.success) return text(`Die Angaben passen nicht: ${p.error.issues.map((i) => `${i.path.join(".") || "Eingabe"}: ${i.message}`).join("; ")}`, true);
	try {
		const r = w.lesen(doc, p.data, todayDate());
		if ("fehler" in r) return text(r.fehler, true);
		const zeilen = r.tabelle ? [r.tabelle.spalten.map((s) => s.titel).join(" | "), ...r.tabelle.zeilen.map((z) => z.zellen.join(" | "))] : (r.liste ?? []).map((l) => [
			l.titel,
			l.untertitel,
			l.wert
		].filter(Boolean).join(" · "));
		return text([r.text, ...zeilen.length && !r.text.includes(zeilen[0] ?? "\0") ? ["", ...zeilen] : []].join("\n"));
	} catch {
		return text("Bei dieser Auskunft ist ein Fehler aufgetreten.", true);
	}
}
const ANLEITUNG = "Lesender Zugriff auf den ImmoLedger-Verwaltungsbestand (Mietverhältnisse, Objekte, Zahlungen, Mahnungen, Kaution, Instandhaltung, Nebenkosten). Ändern geht nur im ImmoLedger-Portal. Kennzeichnungen wie [IBAN] sind absichtlich verdeckt.";
/** Eine JSON-RPC-Nachricht beantworten (MCP über stdio). null = keine Antwort (Benachrichtigung). */
function bearbeiten(bestand, nachricht) {
	const m = nachricht;
	if (!m || typeof m !== "object" || m.jsonrpc !== "2.0" || typeof m.method !== "string") return {
		jsonrpc: "2.0",
		id: null,
		error: {
			code: -32600,
			message: "Ungültige Anfrage"
		}
	};
	const istAnfrage = m.id !== void 0 && m.id !== null;
	const ok = (result) => istAnfrage ? {
		jsonrpc: "2.0",
		id: m.id,
		result
	} : null;
	switch (m.method) {
		case "initialize": {
			const wunsch = String(m.params?.protocolVersion ?? "");
			return ok({
				protocolVersion: PROTOKOLLE.includes(wunsch) ? wunsch : PROTOKOLLE[0],
				capabilities: { tools: { listChanged: false } },
				serverInfo: {
					name: "immoledger",
					title: "ImmoLedger",
					version: "1"
				},
				instructions: ANLEITUNG
			});
		}
		case "ping": return ok({});
		case "tools/list": return ok({ tools: werkzeugListe() });
		case "tools/call": return ok(werkzeugAufrufen(bestand, String(m.params?.name ?? ""), m.params?.arguments));
		default:
			if (m.method.startsWith("notifications/")) return null;
			return istAnfrage ? {
				jsonrpc: "2.0",
				id: m.id,
				error: {
					code: -32601,
					message: `Unbekannte Methode ${m.method}`
				}
			} : null;
	}
}
function starten() {
	const { values } = parseArgs({
		options: { datei: { type: "string" } },
		strict: false
	});
	const gesetzt = (w) => typeof w === "string" && w.trim() && !w.includes("${") ? w.trim() : void 0;
	const datei = (gesetzt(values.datei) ?? gesetzt(process.env.IMMOLEDGER_DATEI)) || standardDateien().find((d) => existsSync(d)) || null;
	const bestand = new Bestand(datei);
	console.error(datei ? `ImmoLedger-MCP liest ${datei}` : "ImmoLedger-MCP: keine full_backup_data.json gefunden (--datei angeben).");
	createInterface({ input: process.stdin }).on("line", (zeile) => {
		if (!zeile.trim()) return;
		let antwort;
		try {
			antwort = bearbeiten(bestand, JSON.parse(zeile));
		} catch {
			antwort = {
				jsonrpc: "2.0",
				id: null,
				error: {
					code: -32700,
					message: "Nicht lesbar"
				}
			};
		}
		if (antwort) process.stdout.write(JSON.stringify(antwort) + "\n");
	});
}
if (process.argv[1] && /immoledger-mcp\.mjs$/.test(process.argv[1])) starten();

export { Bestand, MCP_VERSION, bearbeiten, standardDateien, werkzeugAufrufen, werkzeugListe };