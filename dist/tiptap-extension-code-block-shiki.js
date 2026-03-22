import { Node as W, textblockTypeInputRule as I, mergeAttributes as F, findChildren as v } from "@tiptap/core";
import { Plugin as H, PluginKey as O, TextSelection as $, Selection as j } from "@tiptap/pm/state";
import { DecorationSet as K, Decoration as B } from "@tiptap/pm/view";
import { bundledThemes as _, bundledLanguages as R, createHighlighter as U } from "shiki";
var D = 4, V = /^```([a-z]+)?[\s\n]$/, J = /^~~~([a-z]+)?[\s\n]$/, Z = W.create({
  name: "codeBlock",
  addOptions() {
    return {
      languageClassPrefix: "language-",
      exitOnTripleEnter: !0,
      exitOnArrowDown: !0,
      defaultLanguage: null,
      enableTabIndentation: !1,
      tabSize: D,
      HTMLAttributes: {}
    };
  },
  content: "text*",
  marks: "",
  group: "block",
  code: !0,
  defining: !0,
  addAttributes() {
    return {
      language: {
        default: this.options.defaultLanguage,
        parseHTML: (e) => {
          var o;
          const { languageClassPrefix: c } = this.options;
          if (!c)
            return null;
          const l = [...((o = e.firstElementChild) == null ? void 0 : o.classList) || []].filter((s) => s.startsWith(c)).map((s) => s.replace(c, ""))[0];
          return l || null;
        },
        rendered: !1
      }
    };
  },
  parseHTML() {
    return [
      {
        tag: "pre",
        preserveWhitespace: "full"
      }
    ];
  },
  renderHTML({ node: e, HTMLAttributes: o }) {
    return [
      "pre",
      F(this.options.HTMLAttributes, o),
      [
        "code",
        {
          class: e.attrs.language ? this.options.languageClassPrefix + e.attrs.language : null
        },
        0
      ]
    ];
  },
  addCommands() {
    return {
      setCodeBlock: (e) => ({ commands: o }) => o.setNode(this.name, e),
      toggleCodeBlock: (e) => ({ commands: o }) => o.toggleNode(this.name, "paragraph", e)
    };
  },
  addKeyboardShortcuts() {
    return {
      "Mod-Alt-c": () => this.editor.commands.toggleCodeBlock(),
      // remove code block when at start of document or code block is empty
      Backspace: () => {
        const { empty: e, $anchor: o } = this.editor.state.selection, c = o.pos === 1;
        return !e || o.parent.type.name !== this.name ? !1 : c || !o.parent.textContent.length ? this.editor.commands.clearNodes() : !1;
      },
      // handle tab indentation
      Tab: ({ editor: e }) => {
        var o;
        if (!this.options.enableTabIndentation)
          return !1;
        const c = (o = this.options.tabSize) != null ? o : D, { state: r } = e, { selection: t } = r, { $from: l, empty: s } = t;
        if (l.parent.type !== this.type)
          return !1;
        const n = " ".repeat(c);
        return s ? e.commands.insertContent(n) : e.commands.command(({ tr: u }) => {
          const { from: a, to: p } = t, i = r.doc.textBetween(a, p, `
`, `
`).split(`
`).map((h) => n + h).join(`
`);
          return u.replaceWith(a, p, r.schema.text(i)), !0;
        });
      },
      // handle shift+tab reverse indentation
      "Shift-Tab": ({ editor: e }) => {
        var o;
        if (!this.options.enableTabIndentation)
          return !1;
        const c = (o = this.options.tabSize) != null ? o : D, { state: r } = e, { selection: t } = r, { $from: l, empty: s } = t;
        return l.parent.type !== this.type ? !1 : s ? e.commands.command(({ tr: n }) => {
          var u;
          const { pos: a } = l, p = l.start(), x = l.end(), i = r.doc.textBetween(p, x, `
`, `
`).split(`
`);
          let h = 0, d = 0;
          const f = a - p;
          for (let S = 0; S < i.length; S += 1) {
            if (d + i[S].length >= f) {
              h = S;
              break;
            }
            d += i[S].length + 1;
          }
          const L = ((u = i[h].match(/^ */)) == null ? void 0 : u[0]) || "", T = Math.min(L.length, c);
          if (T === 0)
            return !0;
          let k = p;
          for (let S = 0; S < h; S += 1)
            k += i[S].length + 1;
          return n.delete(k, k + T), a - k <= T && n.setSelection($.create(n.doc, k)), !0;
        }) : e.commands.command(({ tr: n }) => {
          const { from: u, to: a } = t, y = r.doc.textBetween(u, a, `
`, `
`).split(`
`).map((i) => {
            var h;
            const d = ((h = i.match(/^ */)) == null ? void 0 : h[0]) || "", f = Math.min(d.length, c);
            return i.slice(f);
          }).join(`
`);
          return n.replaceWith(u, a, r.schema.text(y)), !0;
        });
      },
      // exit node on triple enter
      Enter: ({ editor: e }) => {
        if (!this.options.exitOnTripleEnter)
          return !1;
        const { state: o } = e, { selection: c } = o, { $from: r, empty: t } = c;
        if (!t || r.parent.type !== this.type)
          return !1;
        const l = r.parentOffset === r.parent.nodeSize - 2, s = r.parent.textContent.endsWith(`

`);
        return !l || !s ? !1 : e.chain().command(({ tr: n }) => (n.delete(r.pos - 2, r.pos), !0)).exitCode().run();
      },
      // exit node on arrow down
      ArrowDown: ({ editor: e }) => {
        if (!this.options.exitOnArrowDown)
          return !1;
        const { state: o } = e, { selection: c, doc: r } = o, { $from: t, empty: l } = c;
        if (!l || t.parent.type !== this.type || !(t.parentOffset === t.parent.nodeSize - 2))
          return !1;
        const n = t.after();
        return n === void 0 ? !1 : r.nodeAt(n) ? e.commands.command(({ tr: a }) => (a.setSelection(j.near(r.resolve(n))), !0)) : e.commands.exitCode();
      }
    };
  },
  addInputRules() {
    return [
      I({
        find: V,
        type: this.type,
        getAttributes: (e) => ({
          language: e[1]
        })
      }),
      I({
        find: J,
        type: this.type,
        getAttributes: (e) => ({
          language: e[1]
        })
      })
    ];
  },
  addProseMirrorPlugins() {
    return [
      // this plugin creates a code block for pasted content from VS Code
      // we can also detect the copied code language
      new H({
        key: new O("codeBlockVSCodeHandler"),
        props: {
          handlePaste: (e, o) => {
            if (!o.clipboardData || this.editor.isActive(this.type.name))
              return !1;
            const c = o.clipboardData.getData("text/plain"), r = o.clipboardData.getData("vscode-editor-data"), t = r ? JSON.parse(r) : void 0, l = t?.mode;
            if (!c || !l)
              return !1;
            const { tr: s, schema: n } = e.state, u = n.text(c.replace(/\r\n?/g, `
`));
            return s.replaceSelectionWith(this.type.create({ language: l }, u)), s.selection.$from.parent.type !== this.type && s.setSelection($.near(s.doc.resolve(Math.max(0, s.selection.from - 2)))), s.setMeta("paste", !0), e.dispatch(s), !0;
          }
        }
      })
    ];
  }
}), q = Z;
let m, b;
const N = /* @__PURE__ */ new Set(), M = /* @__PURE__ */ new Set(), A = /* @__PURE__ */ new Map();
function G(e) {
  return e in _ || A.has(e);
}
function Q() {
  return m;
}
function X(e) {
  if (!m && !b) {
    if (e.customThemes)
      for (const t of e.customThemes)
        t.name && A.set(t.name, t);
    const o = e.themes.filter(
      (t) => !!t && t in _
    ), c = e.languages.filter(
      (t) => !!t && t in R
    ), r = [...o, ...A.values()];
    return b = U({ themes: r, langs: c }).then((t) => {
      m = t;
    }), b;
  }
  if (b)
    return b;
}
async function P(e) {
  if (m && !m.getLoadedThemes().includes(e) && !M.has(e) && G(e)) {
    M.add(e);
    const o = A.get(e) ?? e;
    return await m.loadTheme(o), M.delete(e), !0;
  }
  return !1;
}
async function z(e) {
  return m && !m.getLoadedLanguages().includes(e) && !N.has(e) && e in R ? (N.add(e), await m.loadLanguage(e), N.delete(e), !0) : !1;
}
async function Y({
  doc: e,
  name: o,
  defaultTheme: c,
  defaultLanguage: r,
  themeModes: t,
  customThemes: l
}) {
  const s = v(e, (a) => a.type.name === o), n = [
    ...s.map((a) => a.node.attrs.theme),
    c
  ], u = [
    ...s.map((a) => a.node.attrs.language),
    r
  ];
  if (m)
    await Promise.all([
      ...n.flatMap((a) => P(a)),
      ...u.flatMap((a) => !!a && z(a))
    ]);
  else {
    const a = [...n];
    t && (t.light && !a.includes(t.light) && a.push(t.light), t.dark && !a.includes(t.dark) && a.push(t.dark)), await X({
      languages: u,
      themes: a,
      customThemes: l
    });
  }
}
function C(e) {
  return Object.entries(e).map(([o, c]) => `${o}:${c}`).join(";");
}
function E({
  doc: e,
  name: o,
  defaultTheme: c,
  defaultLanguage: r,
  themes: t
}) {
  const l = [];
  return v(e, (n) => n.type.name === o).forEach((n) => {
    let u = n.pos + 1, a = n.node.attrs.language || r;
    const p = n.node.attrs.theme || c, x = n.node.attrs.themes?.light || t?.light, y = n.node.attrs.themes?.dark || t?.dark, i = Q();
    if (!i) return;
    i.getLoadedLanguages().includes(a) || (a = "plaintext");
    const h = (f) => i.getLoadedThemes().includes(f) ? f : i.getLoadedThemes()[0];
    let d;
    if (t) {
      d = i.codeToTokens(n.node.textContent, {
        lang: a,
        themes: {
          light: h(x),
          dark: h(y)
        }
      });
      const f = {};
      d.bg && (f["background-color"] = d.bg), d.fg && (f.color = d.fg), l.push(
        B.node(n.pos, n.pos + n.node.nodeSize, {
          style: C(f),
          class: "shiki"
        })
      );
    } else {
      d = i.codeToTokens(n.node.textContent, {
        lang: a,
        theme: h(p)
      });
      const f = i.getLoadedThemes().includes(p) ? p : i.getLoadedThemes()[0], g = i.getTheme(f);
      l.push(
        B.node(n.pos, n.pos + n.node.nodeSize, {
          style: C({ "background-color": g.bg })
        })
      );
    }
    for (const f of d.tokens) {
      for (const g of f) {
        const L = u + g.content.length;
        let T = "";
        if (t)
          T = C(g.htmlStyle || {});
        else {
          const w = {
            color: g.color || "inherit"
          };
          g.fontStyle && (g.fontStyle & 1 && (w["font-style"] = "italic"), g.fontStyle & 2 && (w["font-weight"] = "bold")), T = C(w);
        }
        const k = B.inline(u, L, {
          style: T
        });
        l.push(k), u = L;
      }
      u += 1;
    }
  }), K.create(e, l);
}
function ee({
  name: e,
  defaultLanguage: o,
  defaultTheme: c,
  themes: r,
  customThemes: t
}) {
  const l = new H({
    key: new O("shiki"),
    view(s) {
      class n {
        constructor() {
          this.initDecorations();
        }
        update() {
          this.checkUndecoratedBlocks();
        }
        destroy() {
        }
        // Initialize shiki async, and then highlight initial document
        async initDecorations() {
          const a = s.state.doc;
          await Y({
            doc: a,
            name: e,
            defaultLanguage: o,
            defaultTheme: c,
            themeModes: r,
            customThemes: t ?? void 0
          });
          const p = s.state.tr.setMeta("shikiPluginForceDecoration", !0);
          s.dispatch(p);
        }
        // When new codeblocks were added and they have missing themes or
        // languages, load those and then add code decorations once again.
        async checkUndecoratedBlocks() {
          const a = v(
            s.state.doc,
            (i) => i.type.name === e
          ), p = (i) => {
            const h = [z(i.node.attrs.language)];
            r ? (h.push(
              P(i.node.attrs.themes?.light || r.light)
            ), h.push(P(i.node.attrs.themes?.dark || r.dark))) : h.push(P(i.node.attrs.theme));
            const d = i.node.attrs.language || "";
            if (d === "markdown" || d === "md") {
              const f = /^```(\w+)/gm, g = i.node.textContent.match(f);
              if (g)
                for (const L of g) {
                  const T = L.replace(/^```/, "");
                  h.push(z(T));
                }
            }
            return h;
          };
          if ((await Promise.all(
            a.flatMap((i) => p(i))
          )).includes(!0)) {
            const i = s.state.tr.setMeta("shikiPluginForceDecoration", !0);
            s.dispatch(i);
          }
        }
      }
      return new n();
    },
    state: {
      init: (s, { doc: n }) => E({
        doc: n,
        name: e,
        defaultLanguage: o,
        defaultTheme: c,
        themes: r
      }),
      apply: (s, n, u, a) => {
        const p = u.selection.$head.parent.type.name, x = a.selection.$head.parent.type.name, y = v(
          u.doc,
          (d) => d.type.name === e
        ), i = v(
          a.doc,
          (d) => d.type.name === e
        ), h = s.docChanged && // Apply decorations if:
        // selection includes named node,
        ([p, x].includes(e) || // OR transaction adds/removes named node,
        i.length !== y.length || // OR transaction has changes that completely encapsulte a node
        // (for example, a transaction that affects the entire document).
        // Such transactions can happen during collab syncing via y-prosemirror, for example.
        s.steps.some((d) => (
          // @ts-expect-error
          d.from !== void 0 && // @ts-expect-error
          d.to !== void 0 && y.some((f) => (
            // @ts-expect-error
            f.pos >= d.from && // @ts-expect-error
            f.pos + f.node.nodeSize <= d.to
          ))
        )));
        return s.getMeta("shikiPluginForceDecoration") || h ? E({
          doc: s.doc,
          name: e,
          defaultLanguage: o,
          defaultTheme: c,
          themes: r
        }) : n.map(s.mapping, s.doc);
      }
    },
    props: {
      decorations(s) {
        return l.getState(s);
      }
    }
  });
  return l;
}
/* v8 ignore start -- @preserve */
/* v8 ignore stop -- @preserve */
const ae = q.extend({
  addOptions() {
    return {
      ...this.parent?.(),
      defaultLanguage: null,
      defaultTheme: "github-dark",
      themes: null,
      customThemes: null
    };
  },
  addProseMirrorPlugins() {
    return [
      ...this.parent?.() || [],
      ee({
        name: this.name,
        defaultLanguage: this.options.defaultLanguage,
        defaultTheme: this.options.defaultTheme,
        themes: this.options.themes,
        customThemes: this.options.customThemes
      })
    ];
  }
});
export {
  ae as CodeBlockShiki,
  ae as default
};
