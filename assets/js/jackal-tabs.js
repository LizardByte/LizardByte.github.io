document.querySelectorAll('.tabs [role="tablist"]').forEach((list) => {
    const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
    const show = (index) => tabs.forEach((tab, position) => {
        const selected = position === index;
        tab.tabIndex = selected ? 0 : -1;
        tab.setAttribute('aria-selected', String(selected));
        document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
    });
    const select = (index) => {
        const names = tabs.map(tab => tab.dataset.tabName);
        document.querySelectorAll('.tabs [role="tablist"]').forEach((otherList) => {
            const otherTabs = Array.from(otherList.querySelectorAll('[role="tab"]'));
            if (otherTabs.length === names.length && otherTabs.every((tab, i) => tab.dataset.tabName === names[i])) {
                otherList.dispatchEvent(new CustomEvent('select-tab', { detail: index }));
            }
        });
    };

    show(Math.max(0, tabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true')));
    list.addEventListener('select-tab', event => show(event.detail));
    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => select(index));
        tab.addEventListener('keydown', (event) => {
            const offsets = { ArrowLeft: -1, ArrowRight: 1 };
            if (!(event.key in offsets)) return;
            event.preventDefault();
            const next = (index + offsets[event.key] + tabs.length) % tabs.length;
            select(next);
            tabs[next].focus();
        });
    });
});
