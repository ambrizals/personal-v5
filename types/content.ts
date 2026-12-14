/**
 * Shape of `doc.body.toc` produced by @nuxt/content v2 / @nuxtjs/mdc.
 * See `node_modules/@nuxtjs/mdc/dist/runtime/parser/toc.js`.
 */
export interface TocLink {
  id?: string;
  depth: number;
  text: string;
  children?: TocLink[];
}

export interface Toc {
  title?: string;
  searchDepth?: number;
  depth?: number;
  links?: TocLink[];
}
