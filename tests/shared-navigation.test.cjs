const { readFileSync } = require('node:fs');
const path = require('node:path');
const { expect, test } = require('@jest/globals');
const yaml = require('js-yaml');

const config = yaml.load(readFileSync(path.join(__dirname, '..', '_config_jackal.yml'), 'utf8'));

test('main navigation and footer use local paths for main site pages', () => {
    const navigation = config.jackal.nav.flatMap(link => link.items ?? [link]);
    const links = new Map([...navigation, ...config.jackal.footer].map(link => [link.label, link.url]));

    expect(Object.fromEntries([
        'Store', 'Blog', 'Discord', 'Support', 'Gamepad Tester', 'Mouse Tester', 'Roadmap',
        'Privacy', 'Terms', 'Licenses',
    ].map(label => [label, links.get(label)]))).toEqual({
        Store: '/store/',
        Blog: '/blog/',
        Discord: '/discord/',
        Support: '/support/',
        'Gamepad Tester': '/gamepad-tester/',
        'Mouse Tester': '/mouse-tester/',
        Roadmap: '/roadmap/',
        Privacy: '/privacy/',
        Terms: '/terms/',
        Licenses: '/licenses/',
    });
    expect(links.get('Search')).toBe(config.jackal.search);
    expect(config.jackal.search).toBe('/search/');
    expect(links.get('GitHub Sponsors')).toBe('https://github.com/sponsors/LizardByte');
});
