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

/** The editor of the campus. */
const theme = EditorView.theme(
  {
    "&": { height: "100%", fontSize: "13px", color: "#e6e6e6", backgroundColor: "#0f1117" },
    "&.cm-focused": { outline: "none" },
    ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.6" },
    ".cm-content": { padding: "12px 0", caretColor: "#7dd3fc" },
    ".cm-line": { padding: "0 12px" },
    ".cm-cursor": { borderLeftColor: "#7dd3fc", borderLeftWidth: "2px" },
    ".cm-gutters": {
      backgroundColor: "#16181e",
      color: "rgb(255 255 255 / 0.4)",
      borderRight: "1px solid rgb(255 255 255 / 0.1)",
    },
    ".cm-lineNumbers .cm-gutterElement": { padding: "0 10px" },
    ".cm-activeLine": { backgroundColor: "rgb(255 255 255 / 0.04)" },
    ".cm-activeLineGutter": { backgroundColor: "transparent", color: "#e6e6e6" },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": {
      backgroundColor: "rgb(0 165 239 / 0.3) !important",
    },
    "&.cm-focused .cm-matchingBracket": { backgroundColor: "rgb(255 255 255 / 0.16)", color: "inherit" },
  },
  { dark: true },
);

/** The colours of Visual Studio Code's dark theme, which the campus IDE uses too. */
const colours = HighlightStyle.define([
  { tag: [tags.keyword, tags.operatorKeyword, tags.modifier, tags.bool, tags.null], color: "#569cd6" },
  { tag: [tags.string, tags.special(tags.string)], color: "#ce9178" },
  { tag: tags.number, color: "#b5cea8" },
  { tag: tags.comment, color: "#7ca668" },
  { tag: [tags.function(tags.definition(tags.variableName)), tags.function(tags.variableName)], color: "#dcdcaa" },
  { tag: [tags.definition(tags.className), tags.className], color: "#4ec9b0" },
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
