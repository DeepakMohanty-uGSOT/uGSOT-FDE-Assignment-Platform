"use client";

import { closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { bracketMatching, HighlightStyle, indentOnInput, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { EditorState, Prec } from "@codemirror/state";
import {
  drawSelection,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from "@codemirror/view";
import { tags } from "@lezer/highlight";
import { useEffect, useRef } from "react";
import type { SourceFile } from "@/lib/types";

const theme = EditorView.theme(
  {
    "&": { height: "100%", fontSize: "14px", color: "#ececec", backgroundColor: "var(--color-night)" },
    "&.cm-focused": { outline: "none", boxShadow: "inset 0 2px 0 var(--color-accent)" },
    ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.6" },
    ".cm-content": { padding: "12px 0", caretColor: "#ff5a5f" },
    ".cm-cursor": { borderLeftColor: "#ff5a5f", borderLeftWidth: "2px" },
    ".cm-gutters": { backgroundColor: "var(--color-night)", color: "#7d7d7d", border: "none" },
    ".cm-lineNumbers .cm-gutterElement": { paddingLeft: "18px", paddingRight: "8px" },
    ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "#191919" },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": { backgroundColor: "#4a2023 !important" },
    "&.cm-focused .cm-matchingBracket": { backgroundColor: "#5c2a2d", color: "inherit" },
  },
  { dark: true },
);

/** The brand's red, and the peach and steel of its metal button edges. */
const colours = HighlightStyle.define([
  { tag: [tags.keyword, tags.operatorKeyword, tags.modifier], color: "#ff7a7e" },
  { tag: [tags.string, tags.special(tags.string)], color: "#a9d3ac" },
  { tag: [tags.number, tags.bool, tags.null], color: "#ffb59a" },
  { tag: tags.comment, color: "#949494", fontStyle: "italic" },
  { tag: [tags.function(tags.definition(tags.variableName)), tags.definition(tags.className)], color: "#c9d3ea" },
]);

interface Props {
  files: SourceFile[];
  active: string;
  onChange: (name: string, code: string) => void;
  onRun: () => void;
}

/**
 * CodeMirror owns the text. React is told about changes but never re-renders
 * while the student types. Remount with a new `key` to replace the files.
 */
export default function PythonEditor({ files, active, onChange, onRun }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView>(null);
  const shown = useRef(active);
  const states = useRef(new Map<string, EditorState>());
  const callbacks = useRef({ onChange, onRun });

  useEffect(() => {
    callbacks.current = { onChange, onRun };
  }, [onChange, onRun]);

  useEffect(() => {
    const extensions = [
      lineNumbers(),
      history(),
      drawSelection(),
      indentOnInput(),
      indentUnit.of("    "),
      EditorState.tabSize.of(4),
      bracketMatching(),
      closeBrackets(),
      highlightActiveLine(),
      highlightActiveLineGutter(),
      python(),
      syntaxHighlighting(colours),
      theme,
      Prec.highest(keymap.of([{ key: "Mod-Enter", run: () => (callbacks.current.onRun(), true) }])),
      keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, indentWithTab]),
      EditorView.contentAttributes.of({ "aria-label": "Python code", "aria-describedby": "editor-help" }),
      EditorView.updateListener.of((update) => {
        if (update.docChanged) callbacks.current.onChange(shown.current, update.state.doc.toString());
      }),
    ];
    const saved = states.current;
    for (const file of files) saved.set(file.name, EditorState.create({ doc: file.code, extensions }));
    const editor = new EditorView({ parent: host.current!, state: saved.get(shown.current) });
    view.current = editor;
    return () => {
      view.current = null;
      saved.clear();
      editor.destroy();
    };
  }, [files]);

  useEffect(() => {
    const editor = view.current;
    if (!editor || shown.current === active) return;
    // Keeping each file's state preserves its undo history and cursor.
    states.current.set(shown.current, editor.state);
    shown.current = active;
    editor.setState(states.current.get(active)!);
  }, [active]);

  return (
    <>
      <p id="editor-help" className="sr-only">
        Press Escape and then Tab to leave the editor. Press Control or Command with Enter to run your code.
      </p>
      <div ref={host} className="h-full" />
    </>
  );
}
