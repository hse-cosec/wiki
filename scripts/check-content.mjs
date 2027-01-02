import fs from 'node:fs';
import path from 'node:path';

const DOCS_DIR = path.resolve('src/content/docs');
const SUBJECTS_DIR = path.join(DOCS_DIR, 'subjects');

const errors = [];

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(fullPath));
    } else {
      files.push(fullPath);
    }
  }
  return files;
}

function rel(filePath) {
  return path.relative(process.cwd(), filePath);
}

function stripFencedCode(content) {
  return content.replace(/^```[\s\S]*?^```/gm, '');
}

const allDocs = walk(DOCS_DIR);
for (const filePath of allDocs) {
  const relativePath = rel(filePath);
  const ext = path.extname(filePath).toLowerCase();

  // 1. Внутри subjects разрешён строго .md (никаких .mdx)
  if (filePath.startsWith(SUBJECTS_DIR + path.sep) && ext === '.mdx') {
    errors.push(
      `${relativePath}: внутри subjects/ запрещены .mdx-файлы — используйте обычный Markdown (.md).`,
    );
    continue;
  }

  if (ext !== '.md' && ext !== '.mdx') continue;

  const raw = fs.readFileSync(filePath, 'utf8');
  const withoutCode = stripFencedCode(raw);

  // 2. Проверка наличия frontmatter с title
  const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) {
    errors.push(`${relativePath}: отсутствует frontmatter (блок --- ... --- в начале файла).`);
  } else if (!/^title:\s*\S+/m.test(fmMatch[1])) {
    errors.push(`${relativePath}: во frontmatter отсутствует обязательное поле title.`);
  }

  // 3. Проверка корневых ссылок вида ](/subjects/...), которые ломаются при base: '/wiki'
  const badRootLinks = withoutCode.match(/\]\(\/subjects\/[^)]*\)/g);
  if (badRootLinks) {
    errors.push(
      `${relativePath}: найдены корневые ссылки (${badRootLinks.join(', ')}). Используйте относительные пути (например, ./lectures/01-intro/), чтобы ссылки работали с base: '/wiki'.`,
    );
  }

  // 4. Проверка парности блочных формул $$
  const mathFenceMatches = withoutCode.match(/^\$\$\s*$/gm) ?? [];
  if (mathFenceMatches.length % 2 !== 0) {
    errors.push(`${relativePath}: нечётное количество разделителей блочных формул \`$$\`.`);
  }

  // 5. Проверка пустой строки после </summary> в <details> (иначе Markdown внутри не парсится)
  if (/<summary>[\s\S]*?<\/summary>\r?\n[^\r\n]/.test(withoutCode)) {
    errors.push(
      `${relativePath}: добавьте пустую строку после </summary> внутри <details>, чтобы Markdown и формулы корректно отображались.`,
    );
  }

  // 6. Проверка отсутствия папок practices/ и битых ссылок на practices/
  if (relativePath.includes('/practices/')) {
    errors.push(
      `${relativePath}: отдельная папка practices/ упразднена — переносите задачи в раздел «Задачи на отработку» в конце соответствующей лекции.`,
    );
  }
  if (/\]\([^)]*practices\//.test(withoutCode)) {
    errors.push(
      `${relativePath}: найдена ссылка на упразднённую папку practices/.`,
    );
  }

  // 7. Проверка отсутствия дат лекций и ссылок на страницы PDF-исходников
  if (/^Лекция\s+\d+\s*\(\d{2}\.\d{2}\.\d{4}\)/m.test(withoutCode)) {
    errors.push(
      `${relativePath}: найдена дата лекции вида «Лекция N (ДД.ММ.ГГГГ)» — уберите её, материал должен быть самодостаточным.`,
    );
  }
  if (/\(стр\.\s*\d+/.test(withoutCode)) {
    errors.push(
      `${relativePath}: найдена ссылка на страницы исходника «(стр. ...)» — уберите её.`,
    );
  }
}

if (errors.length > 0) {
  console.error('Найдены ошибки в контенте:\n');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(`OK: проверено файлов документации: ${allDocs.length}`);
