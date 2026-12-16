const {globSync, readFileSync} = require('node:fs');
const path = require('node:path');
const {expect, test} = require('@jest/globals');
const yaml = require('js-yaml');

const root = path.join(__dirname, '..');
const files = globSync('**/*.{html,md,markdown,xml,scss,sass,css,js,liquid,json,txt}', {
    cwd: root,
    exclude: [
        'node_modules/**', 'third-party/**', '_site/**', 'coverage/**', 'tests/**', 'package-lock.json', 'junit.xml',
    ],
});

/**
 * Parse only the leading YAML block, keeping the opening delimiter for accurate line numbers.
 *
 * @param {string} source Site source beginning with a front matter delimiter.
 * @param {string} filename Repository-relative path for diagnostics.
 * @returns {object} Page metadata, or an empty mapping for an empty block.
 */
function parseFrontMatter(source, filename) {
    const lines = source.split(/\r?\n/);
    const end = lines.findIndex((line, i) => i > 0 && /^(---|\.\.\.)[ \t]*$/.test(line));
    if (end === -1) {
        throw new Error(filename + ': missing closing front matter delimiter');
    }

    if (lines.slice(1, end).every(line => !line.trim() || line.trimStart().startsWith('#'))) {
        return {};
    }

    const data = yaml.load(lines.slice(0, end).join('\n'), {filename});
    if (data === null || typeof data !== 'object' || Array.isArray(data)) {
        throw new Error(filename + ': front matter must be a YAML mapping');
    }
    return data;
}

const pages = [];
for (const filename of files) {
    const source = readFileSync(path.join(root, filename), 'utf8');
    if (/^---[ \t]*(?:\r?\n|$)/.test(source)) {
        pages.push([filename, source]);
    }
}

test.each(pages)('%s has valid YAML front matter', (filename, source) => {
    expect(() => parseFrontMatter(source, filename)).not.toThrow();
});

test('preserves indented delimiters and ignores the body after CRLF front matter', () => {
    const source = '---\r\ntitle: |\r\n  ---\r\n  Example\r\n---\r\ninvalid: [\r\n---';
    expect(parseFrontMatter(source, 'page.md')).toEqual({title: '---\nExample\n'});
});

test('allows empty front matter on assets', () => {
    expect(parseFrontMatter('---\n---\nbody {}', 'style.scss')).toEqual({});
    expect(parseFrontMatter('---\n# comment\n...\nbody {}', 'style.scss')).toEqual({});
});

test.each([
    ['title: one\ntitle: two\n---', /duplicated mapping key/],
    ['tags: [unfinished\n---', yaml.YAMLException],
    ['- item\n---', /must be a YAML mapping/],
    ['null\n---', /must be a YAML mapping/],
    ['title: example', /missing closing/],
])('rejects invalid front matter: %s', (header, error) => {
    expect(() => parseFrontMatter('---\n' + header, 'post.md')).toThrow(error);
});
