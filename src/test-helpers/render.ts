/* eslint-disable @typescript-eslint/no-require-imports */
// Renders a React element on React 17 (ReactDOM.render), 18 and 19 (createRoot), so the
// component tests run unchanged across the supported React majors.
import * as React from 'react';
import * as ReactDOM from 'react-dom';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

const major = parseInt(React.version, 10);

/**
 * Returns `act` from wherever this React version exports it.
 *
 * @returns {Function}
 */
export function getAct(): (cb: () => Promise<void> | void) => Promise<void> {
    return (React as any).act || require('react-dom/test-utils').act;
}

/**
 * Mounts an element into a fresh container inside `act`.
 *
 * @param {React.ReactElement} element - What to render.
 * @returns {Promise<Object>} The container, a rerender function (new props, same instance) and an unmount function.
 */
export async function render(element: React.ReactElement): Promise<{
    container: HTMLElement;
    rerender: (next: React.ReactElement) => Promise<void>;
    unmount: () => Promise<void>;
}> {
    const act = getAct();
    const container = document.createElement('div');
    let root: any;

    document.body.appendChild(container);
    await act(async () => {
        if (major >= 18) {
            root = require('react-dom/client').createRoot(container);
            root.render(element);
        } else {
            (ReactDOM as any).render(element, container);
        }
    });

    return {
        container,
        rerender: async (next: React.ReactElement) => {
            await act(async () => {
                if (root) {
                    root.render(next);
                } else {
                    (ReactDOM as any).render(next, container);
                }
            });
        },
        unmount: async () => {
            await act(async () => {
                if (root) {
                    root.unmount();
                } else {
                    (ReactDOM as any).unmountComponentAtNode(container);
                }
            });
            container.remove();
        }
    };
}
