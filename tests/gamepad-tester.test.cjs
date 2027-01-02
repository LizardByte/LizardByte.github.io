/** @jest-environment jsdom */

const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { afterEach, expect, test } = require('@jest/globals');

function captureDomReady() {
    let callback;
    const addEventListener = jest.spyOn(document, 'addEventListener').mockImplementation((type, listener) => {
        if (type === 'DOMContentLoaded') {
            callback = listener;
        }
    });
    jest.resetModules();
    require('../assets/js/gamepad-tester.js');
    addEventListener.mockRestore();
    return callback;
}

function gamepadFixture() {
    const page = readFileSync(join(__dirname, '../gamepad-tester.html'), 'utf8');
    const [cardTemplate] = page.match(/<template id="gamepad-card">[\s\S]*?<\/template>/);
    const infoIds = [
        'gamepad-id',
        'gamepad-index',
        'gamepad-connected',
        'gamepad-mapping',
        'gamepad-buttons-count',
        'gamepad-axes-count',
        'gamepad-type',
        'gamepad-name',
    ];
    document.body.innerHTML = `
        <div id="GamepadTester"></div>
        ${cardTemplate}
        <div id="gamepad-selector-container"><div id="gamepad-selector"></div></div>
        <label id="firefox-xbox-options" hidden><input type="checkbox" id="firefox-xbox-correction" checked></label>
        <div id="gamepad-info"></div>
        <div id="gamepad-status"><span id="gamepad-status-message"></span></div>
        <div id="firefox-switch-warning"></div>
        <div id="controller-visual"></div>
        <div id="buttons-container"></div>
        <div id="axes-container"></div>
        ${infoIds.map(identifier => `<output id="${identifier}"></output>`).join('')}
        <div id="vibration-status"></div>
        <div id="dual-rumble-controls"></div>
        <div id="simple-vibration-controls"></div>
        <div id="vibration-duration-controls"></div>
        <div id="vibration-buttons"></div>
        <div id="vibration-unsupported"></div>
        <input id="vibration-weak" value="0.25"><output id="weak-value"></output>
        <input id="vibration-strong" value="0.75"><output id="strong-value"></output>
        <input id="vibration-magnitude" value="0.5"><output id="magnitude-value"></output>
        <input id="vibration-duration" value="250"><output id="duration-value"></output>
        <button id="vibrate-btn"></button>
        <button id="stop-vibration-btn"></button>
        <div id="left-stick"><span id="left-stick-position"></span></div>
        <div id="right-stick"><span id="right-stick-position"></span></div>
    `;
    for (const identifier of ['left-stick', 'right-stick']) {
        const parent = document.getElementById(identifier);
        const stick = parent.firstElementChild;
        Object.defineProperty(parent, 'clientWidth', { configurable: true, value: 100 });
        Object.defineProperty(stick, 'clientWidth', { configurable: true, value: 20 });
    }
}

function makeGamepad(index, overrides = {}) {
    return {
        axes: [-0.75, 0, 0.5, -0.5, 0],
        buttons: [
            { pressed: false, value: 0 },
            { pressed: false, value: 0.25 },
            { pressed: false, value: 0.75 },
            { pressed: true, value: 0.05 },
        ],
        connected: true,
        id: `Controller ${index}`,
        index,
        mapping: '',
        ...overrides,
    };
}

function gamepadEvent(type, gamepad) {
    const event = new Event(type);
    Object.defineProperty(event, 'gamepad', { value: gamepad });
    return event;
}

function createHarness({ supported = true } = {}) {
    let capabilities = { supported: false, type: 'none' };
    let compatibilityIssues = [];
    const visualizer = {
        mount: jest.fn(),
        setColorScheme: jest.fn(),
        update: jest.fn(),
    };
    const helper = {
        createVisualizer: jest.fn(() => visualizer),
        detectControllerType: jest.fn(() => 'xbox'),
        getAxisName: jest.fn((type, index) => `${type} axis ${index}`),
        getButtonImagePath: jest.fn((type, index) => index % 2 === 0 ? `/button-${type}-${index}.svg` : null),
        getButtonName: jest.fn((type, index) => `${type} button ${index}`),
        getCompatibilityIssues: jest.fn(() => compatibilityIssues),
        getGamepadInfo: jest.fn(id => ({ name: `Name ${id}`, type: 'Test type' })),
        getVibrationCapabilities: jest.fn(() => capabilities),
        isSupported: jest.fn(() => supported),
        stopVibration: jest.fn().mockResolvedValue(undefined),
        vibrate: jest.fn().mockResolvedValue(undefined),
    };
    globalThis.GamepadHelper = jest.fn(() => helper);
    globalThis.gamepadHelperVersion = '1.2.3';
    return {
        helper,
        setCapabilities(value) {
            capabilities = value;
        },
        setCompatibilityIssues(value) {
            compatibilityIssues = value;
        },
        visualizer,
    };
}

async function flushPromises() {
    await Promise.resolve();
    await Promise.resolve();
}

afterEach(() => {
    document.body.innerHTML = '';
    delete globalThis.GamepadHelper;
    delete globalThis.gamepadHelperVersion;
    delete globalThis.requestAnimationFrame;
    delete globalThis.cancelAnimationFrame;
    jest.restoreAllMocks();
});

test('handles unsupported browsers and complete connected-gamepad interactions', async () => {
    gamepadFixture();
    createHarness({ supported: false });
    captureDomReady()();
    expect(document.getElementById('gamepad-status-message').textContent).toContain('not supported');
    expect(document.getElementById('gamepad-status').classList.contains('alert-danger')).toBe(true);

    gamepadFixture();
    const harness = createHarness();
    let navigatorPads = [];
    Object.defineProperty(navigator, 'getGamepads', {
        configurable: true,
        value: jest.fn(() => navigatorPads),
    });
    const animationCallbacks = new Map();
    let nextAnimationId = 0;
    globalThis.requestAnimationFrame = jest.fn(callback => {
        nextAnimationId += 1;
        animationCallbacks.set(nextAnimationId, callback);
        return nextAnimationId;
    });
    globalThis.cancelAnimationFrame = jest.fn(identifier => animationCallbacks.delete(identifier));
    let mutationCallback;
    globalThis.MutationObserver = jest.fn(callback => {
        mutationCallback = callback;
        return { observe: jest.fn() };
    });
    const consoleLog = jest.spyOn(console, 'log').mockImplementation(() => {});
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});

    captureDomReady()();

    expect(harness.helper.createVisualizer).toHaveBeenCalledWith(document.getElementById('controller-visual'), {
        assetBasePath: 'https://cdn.jsdelivr.net/npm/@lizardbyte/gamepad-helper@1.2.3/assets/img/gamepads/',
        colorScheme: 'Black',
    });
    mutationCallback([
        { attributeName: 'data-theme', type: 'childList' },
        { attributeName: 'class', type: 'attributes' },
        { attributeName: 'data-theme', type: 'attributes' },
    ]);
    document.getElementById('gamepad-selector').click();
    document.getElementById('vibrate-btn').click();
    document.getElementById('stop-vibration-btn').click();

    const ghost = makeGamepad(2, { axes: [], buttons: [] });
    globalThis.dispatchEvent(gamepadEvent('gamepadconnected', ghost));
    expect(harness.visualizer.mount).toHaveBeenCalledWith(undefined);
    globalThis.dispatchEvent(gamepadEvent('gamepaddisconnected', ghost));
    expect(globalThis.cancelAnimationFrame).toHaveBeenCalled();

    const first = makeGamepad(0);
    navigatorPads = [first];
    harness.setCompatibilityIssues([{ code: 'firefox-switch-gamepad-mapping' }]);
    globalThis.dispatchEvent(gamepadEvent('gamepadconnected', first));

    expect(document.getElementById('GamepadTester').classList.contains('has-gamepad')).toBe(true);
    expect(document.getElementById('firefox-switch-warning').hidden).toBe(false);
    expect(document.querySelectorAll('#buttons-container .circular-button')).toHaveLength(4);
    expect(document.querySelectorAll('#buttons-container img')).toHaveLength(2);
    expect(document.querySelectorAll('#axes-container .gamepad-axis')).toHaveLength(5);
    expect(document.getElementById('gamepad-mapping').textContent).toBe('No mapping');
    expect(document.getElementById('button-2').classList.contains('active')).toBe(true);
    expect(document.getElementById('progress-bar-left-2').style.transform).toBe('rotate(90deg)');
    expect(document.getElementById('axis-progress-0').classList.contains('is-negative')).toBe(true);
    expect(document.getElementById('axis-progress-2').classList.contains('is-positive')).toBe(true);
    expect(document.getElementById('axis-progress-1').classList.contains('is-positive')).toBe(false);
    expect(document.getElementById('vibration-unsupported').hidden).toBe(false);
    expect(document.getElementById('dual-rumble-controls').hidden).toBe(true);
    expect(document.getElementById('simple-vibration-controls').hidden).toBe(true);
    expect(document.getElementById('vibration-buttons').hidden).toBe(true);
    expect(document.getElementById('vibration-duration-controls').hidden).toBe(true);
    document.getElementById('vibrate-btn').click();

    document.getElementById('button-value-0').remove();
    document.getElementById('axis-value-0').remove();
    animationCallbacks.get(nextAnimationId)();

    document.documentElement.dataset.theme = 'dark';
    mutationCallback([{ attributeName: 'data-theme', type: 'attributes' }]);
    expect(harness.visualizer.setColorScheme).toHaveBeenCalledWith('White');

    for (const [inputId, outputId] of [
        ['vibration-weak', 'weak-value'],
        ['vibration-strong', 'strong-value'],
        ['vibration-magnitude', 'magnitude-value'],
        ['vibration-duration', 'duration-value'],
    ]) {
        const input = document.getElementById(inputId);
        input.value = '0.6';
        input.dispatchEvent(new Event('input'));
        expect(document.getElementById(outputId).textContent).toBe('0.6');
    }

    harness.setCapabilities({ supported: true, type: 'dual-rumble' });
    animationCallbacks.get(nextAnimationId)();
    expect(document.getElementById('dual-rumble-controls').hidden).toBe(false);
    expect(document.getElementById('simple-vibration-controls').hidden).toBe(true);
    expect(document.getElementById('vibration-unsupported').hidden).toBe(true);
    expect(document.getElementById('vibration-buttons').hidden).toBe(false);
    expect(document.getElementById('vibration-duration-controls').hidden).toBe(false);
    document.getElementById('vibrate-btn').click();
    await flushPromises();
    expect(harness.helper.vibrate).toHaveBeenCalledWith(first, {
        duration: 0,
        strongMagnitude: 0.6,
        weakMagnitude: 0.6,
    });
    expect(consoleLog).toHaveBeenCalledWith('Vibration started');

    harness.helper.vibrate.mockRejectedValueOnce(new Error('vibration failed'));
    document.getElementById('vibrate-btn').click();
    await flushPromises();
    expect(consoleError).toHaveBeenCalledWith('Vibration error:', expect.any(Error));

    harness.setCapabilities({ supported: true, type: 'simple' });
    animationCallbacks.get(nextAnimationId)();
    document.getElementById('vibrate-btn').click();
    await flushPromises();
    expect(harness.helper.vibrate).toHaveBeenLastCalledWith(first, {
        duration: 0,
        magnitude: 0.6,
        strongMagnitude: 0.6,
        weakMagnitude: 0.6,
    });
    expect(document.getElementById('simple-vibration-controls').hidden).toBe(false);
    expect(document.getElementById('dual-rumble-controls').hidden).toBe(true);
    expect(document.getElementById('vibration-unsupported').hidden).toBe(true);

    document.getElementById('stop-vibration-btn').click();
    await flushPromises();
    harness.helper.stopVibration.mockRejectedValueOnce(new Error('stop failed'));
    document.getElementById('stop-vibration-btn').click();
    await flushPromises();
    expect(consoleError).toHaveBeenCalledWith('Stop vibration error:', expect.any(Error));

    navigatorPads = [];
    document.getElementById('vibrate-btn').click();
    document.getElementById('stop-vibration-btn').click();
    navigatorPads = [first];

    const second = makeGamepad(1, { mapping: 'standard' });
    navigatorPads = [first, second];
    harness.setCompatibilityIssues([]);
    globalThis.dispatchEvent(gamepadEvent('gamepadconnected', second));
    expect(document.querySelectorAll('.gamepad-selector-card')).toHaveLength(2);
    const firstCardContent = document.querySelector('.gamepad-selector-card[data-index="0"] span');
    firstCardContent.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(document.querySelector('.gamepad-selector-card[data-index="0"]').getAttribute('aria-pressed')).toBe('true');
    expect(document.querySelector('.gamepad-selector-card[data-index="0"] .gamepad-selector-active').hidden).toBe(false);
    expect(document.querySelector('.gamepad-selector-card[data-index="1"] .gamepad-selector-active').hidden).toBe(true);
    globalThis.dispatchEvent(gamepadEvent('gamepaddisconnected', second));
    globalThis.dispatchEvent(gamepadEvent('gamepadconnected', second));
    expect(document.querySelector('.gamepad-selector-card[data-index="0"] .gamepad-selector-active').hidden).toBe(true);
    expect(document.querySelector('.gamepad-selector-card[data-index="1"] .gamepad-selector-active').hidden).toBe(false);
    globalThis.dispatchEvent(gamepadEvent('gamepaddisconnected', second));
    expect(document.getElementById('firefox-switch-warning').hidden).toBe(true);
    globalThis.dispatchEvent(gamepadEvent('gamepaddisconnected', first));
    expect(document.getElementById('gamepad-selector-container').style.display).toBe('none');
    expect(document.getElementById('gamepad-status').classList.contains('alert-warning')).toBe(true);

    animationCallbacks.get(nextAnimationId)?.();
});

const linuxFirefox = 'Mozilla/5.0 (X11; Linux x86_64; rv:155.0) Gecko/20100101 Firefox/155.0';
const firefoxSeriesId = '045e-0b13-Sunshine (libvirtualhid) X-Box Series Controller';

function startFirefoxTester(overrides = {}, userAgent = linuxFirefox) {
    gamepadFixture();
    const harness = createHarness();
    // Physical X arrives at button 3. Share is 17, followed by two reserved buttons.
    const buttons = Array.from({ length: 20 }, (_, i) => {
        const pressed = i === 3 || i === 17;
        return Object.freeze({ pressed, value: Number(pressed) });
    });
    const pad = makeGamepad(0, {
        id: firefoxSeriesId,
        mapping: 'standard',
        axes: [0.25, -0.25, 0, 1],
        buttons: Object.freeze(buttons),
        ...overrides,
    });
    jest.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);
    Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [pad] });
    globalThis.requestAnimationFrame = jest.fn(() => 42);
    globalThis.cancelAnimationFrame = jest.fn();
    captureDomReady()();
    return { pad, harness, nextFrame: () => globalThis.requestAnimationFrame.mock.lastCall[0]() };
}

test('shows the 18 physical Xbox Series controls on Linux Firefox and preserves raw button values', () => {
    const { pad, harness, nextFrame } = startFirefoxTester();
    const toggle = document.getElementById('firefox-xbox-correction');
    const displayed = harness.visualizer.update.mock.lastCall[0];

    expect(displayed.buttons).toHaveLength(18);
    expect(displayed.buttons[2]).toBe(pad.buttons[3]);
    expect(displayed.buttons[3]).toBe(pad.buttons[2]);
    expect(displayed.buttons[17]).toBe(pad.buttons[17]);
    expect(displayed.axes).toBe(pad.axes);
    expect(harness.visualizer.mount).toHaveBeenLastCalledWith(displayed);
    expect(harness.helper.getVibrationCapabilities).toHaveBeenLastCalledWith(pad);
    expect(document.getElementById('firefox-xbox-options').hidden).toBe(false);
    expect(document.querySelector('.gamepad-selector-meta').textContent).toContain('18 buttons');
    expect(document.getElementById('gamepad-buttons-count').textContent).toBe('18');
    expect(document.querySelectorAll('.circular-button')).toHaveLength(18);
    expect(document.getElementById('button-value-2').textContent).toBe('1.00');
    expect(document.getElementById('button-value-3').textContent).toBe('0.00');
    expect(document.getElementById('button-value-17').textContent).toBe('1.00');
    const raw = navigator.getGamepads()[0].buttons;
    expect(raw).toHaveLength(20);
    expect(raw[3].pressed).toBe(true);
    expect(raw[19].pressed).toBe(false);

    toggle.click();
    nextFrame();
    expect(harness.visualizer.update.mock.lastCall[0]).toBe(pad);
    expect(document.querySelectorAll('.circular-button')).toHaveLength(20);
    expect(document.getElementById('button-value-3').textContent).toBe('1.00');
    expect(document.getElementById('gamepad-buttons-count').textContent).toBe('20');
    expect(navigator.getGamepads()[0].buttons).toBe(raw);

    toggle.click();
    pad.buttons = pad.buttons.with(2, pad.buttons[3]).with(3, pad.buttons[2]);
    nextFrame();
    expect(document.getElementById('button-value-3').textContent).toBe('1.00');
    expect(document.getElementById('button-value-2').textContent).toBe('0.00');
    expect(document.getElementById('button-18')).toBeNull();
});

test.each([
    ['physical Series', { id: firefoxSeriesId.replace('Sunshine (libvirtualhid) ', '') }],
    ['different product', { id: firefoxSeriesId.replace('0b13', '0b20') }],
    ['nonstandard mapping', { mapping: '' }],
    ['extra axes', { axes: [0, 0, 0, 0, 0, 0] }],
    ['already mapped buttons', { buttons: Array(18).fill({ pressed: false, value: 0 }) }],
    ['Windows Firefox', {}, linuxFirefox.replace('X11; Linux x86_64', 'Windows NT 10.0')],
    ['Linux Chromium', {}, linuxFirefox.replace('Firefox', 'Chrome')],
])('leaves the original button mapping intact for %s', (_name, overrides, userAgent = linuxFirefox) => {
    const { pad, harness } = startFirefoxTester(overrides, userAgent);
    expect(document.getElementById('firefox-xbox-options').hidden).toBe(true);
    expect(harness.visualizer.update.mock.lastCall[0]).toBe(pad);
});

test('activates gamepads that are already connected at startup', () => {
    gamepadFixture();
    const harness = createHarness();
    const initial = makeGamepad(1, { axes: [], buttons: [{ pressed: false, value: 0 }] });
    Object.defineProperty(navigator, 'getGamepads', {
        configurable: true,
        value: jest.fn(() => [null, initial]),
    });
    globalThis.requestAnimationFrame = jest.fn(() => 42);
    globalThis.cancelAnimationFrame = jest.fn();
    globalThis.MutationObserver = jest.fn(() => ({ observe: jest.fn() }));

    captureDomReady()();

    expect(document.getElementById('gamepad-status-message').textContent).toContain('Controller 1 connected');
    expect(harness.visualizer.mount).toHaveBeenCalledWith(initial);
    expect(globalThis.requestAnimationFrame).toHaveBeenCalled();
});
