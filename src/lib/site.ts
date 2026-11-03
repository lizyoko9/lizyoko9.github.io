export const SITE_NAME = 'Lizlog';
export const AUTHOR_NAME = 'Lizyoko';
export const SITE_URL = 'https://lizyoko9.github.io';
export const SITE_DESCRIPTION = 'Lizyoko 的通信、Agent 与 AI Systems 技术笔记、项目和个人经历。';

export const absoluteUrl = (path: string) => new URL(path, SITE_URL).href;
export const escapeXml = (value: string) => value.replace(/[<>&"']/g, (char) => ({
  '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;',
}[char]!));
