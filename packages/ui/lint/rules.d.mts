export interface Rule {
  id: string;
  description: string;
  patterns: [RegExp, string][];
  file?: (code: string) => { index: number; match: string; message: string }[];
}
export interface Finding {
  rule: string;
  message: string;
  line: number;
  column: number;
  match: string;
}
export declare const RULES: Rule[];
/** Blanks out comments with spaces, keeping line and column positions. */
export declare function maskComments(text: string): string;
/** Finds violations in a source text; `rules` limits the run to these rule ids. */
export declare function check(text: string, options?: { rules?: string[] }): Finding[];
