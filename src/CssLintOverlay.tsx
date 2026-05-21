import {useEffect, useState} from 'react';
import './CssLintOverlay.css';

type LintMessage = {
    file: string;
    line: number;
    column: number;
    rule: string;
    text: string;
    severity: 'error' | 'warning';
};

type LintState = {
    messages: LintMessage[];
};

export const CssLintOverlay = () => {
    const [state, setState] = useState<LintState>({messages: []});

    useEffect(() => {
        if (!import.meta.hot) return;
        const onResult = (data: LintState) => setState(data);
        import.meta.hot.on('css-lint:result', onResult);
        import.meta.hot.send('css-lint:request', {});
        return () => {
            import.meta.hot?.off('css-lint:result', onResult);
        };
    }, []);

    if (state.messages.length === 0) return null;

    return (
        <div className="css-lint-overlay" role="alertdialog" aria-modal="true">
            <h1>{state.messages.length} CSS error{state.messages.length === 1 ? '' : 's'} in theme</h1>
            <p>Fix the issues in <code>theme/</code> to dismiss this overlay. Only latest CSS standards are accepted.</p>
            <ul>
                {state.messages.map((m, i) => (
                    <li key={i}>
                        <span className="css-lint-location">{m.file}:{m.line}:{m.column}</span>
                        <span className="css-lint-text">{m.text}</span>
                        <span className="css-lint-rule">{m.rule}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
};
