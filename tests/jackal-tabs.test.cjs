/** @jest-environment jsdom */

const { expect, test } = require('@jest/globals');

test('Jackal tabs support keyboard navigation and synchronize only matching groups', () => {
    function group(id, names) {
        return `<div class="tabs" id="${id}">
            <ul role="tablist">${names.map((name, i) =>
                `<li><button role="tab" aria-selected="${i === 0}" data-tab-name="${name}"
                aria-controls="${id}-${i}">${name}</button></li>`).join('')}</ul>
            ${names.map((name, i) => `<div id="${id}-${i}" role="tabpanel">${name}</div>`).join('')}
        </div>`;
    }
    document.body.innerHTML = group('first', ['a', 'b']) + group('matching', ['a', 'b'])
        + group('different', ['a', 'c']) + group('short', ['a']);
    require('../assets/js/jackal-tabs.js');

    const firstTabs = document.querySelectorAll('#first [role="tab"]');
    expect(document.getElementById('first-1').hidden).toBe(true);

    firstTabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
    expect(firstTabs[0].getAttribute('aria-selected')).toBe('true');

    firstTabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', cancelable: true }));
    expect(document.activeElement).toBe(firstTabs[1]);
    expect(document.getElementById('first-1').hidden).toBe(false);
    expect(document.getElementById('matching-1').hidden).toBe(false);
    expect(document.getElementById('different-1').hidden).toBe(true);
    expect(document.getElementById('short-0').hidden).toBe(false);

    firstTabs[0].click();
    expect(document.getElementById('matching-1').hidden).toBe(true);
});
