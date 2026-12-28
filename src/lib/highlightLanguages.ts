import type { LanguageFn } from 'highlight.js';
import bash from 'highlight.js/lib/languages/bash';
import css from 'highlight.js/lib/languages/css';
import dart from 'highlight.js/lib/languages/dart';
import diff from 'highlight.js/lib/languages/diff';
import dockerfile from 'highlight.js/lib/languages/dockerfile';
import gradle from 'highlight.js/lib/languages/gradle';
import groovy from 'highlight.js/lib/languages/groovy';
import java from 'highlight.js/lib/languages/java';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import kotlin from 'highlight.js/lib/languages/kotlin';
import markdown from 'highlight.js/lib/languages/markdown';
import plaintext from 'highlight.js/lib/languages/plaintext';
import python from 'highlight.js/lib/languages/python';
import shell from 'highlight.js/lib/languages/shell';
import sql from 'highlight.js/lib/languages/sql';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import yaml from 'highlight.js/lib/languages/yaml';

/** 按需注册博客常用开发语言，避免打包 highlight.js 全量 190+ 语言 */
export const HIGHLIGHT_LANGUAGES: Record<string, LanguageFn> = {
  kotlin,
  kt: kotlin,
  kts: kotlin,
  java,
  dart,
  gradle,
  groovy,
  xml,
  html: xml,
  python,
  py: python,
  typescript,
  ts: typescript,
  tsx: typescript,
  javascript,
  js: javascript,
  jsx: javascript,
  json,
  bash,
  sh: bash,
  shell,
  sql,
  yaml,
  yml: yaml,
  css,
  markdown,
  md: markdown,
  diff,
  dockerfile,
  plaintext,
};
