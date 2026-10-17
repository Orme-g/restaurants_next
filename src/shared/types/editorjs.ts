import type { OutputData } from "@editorjs/editorjs";

export type EditorJsData = OutputData;

export const EMPTY_EDITOR_DATA: EditorJsData = {
  time: Date.now(),
  blocks: [],
  version: "2.31.0",
};