import React, { useCallback, useEffect, useRef, useState } from 'react';
import eventBus from '../EventBus';
import { isCompactScreen } from '../../Utils/screen';

/**
 * Loading screen styled as a deploy log: every 3D asset that finishes loading
 * becomes a build line with its real file size, then the visitor "enters the
 * room" with a click or Enter (a user gesture is needed before audio can play).
 */

type Line = { path: string; size: string };

// Shown once the build finishes (kept in sync with the OS content by hand)
const STATS: [string, string][] = [
    ['Projects shipped', '16'],
    ['Hackathons won', '5'],
    ['Prize money', '$12,550'],
];

const SPINNER = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
// Lines of the log that are not build lines (command, title, bar, stats, ready, prompt, warning)
const OTHER_ROWS = 16;
// Characters around the bar: "  [" + "] 100%  22/22"
const BAR_EXTRA = 17;

// Fits the log to the screen: as many build lines as there is height for, and a progress
// bar as wide as the line allows. Font sizes and padding match .deploy in style.css.
const measure = () => {
    const compact = isCompactScreen();
    const fontSize = compact ? 12 : 16;
    const padding = compact ? 20 : 48;
    // Monospace glyphs are ~0.6em wide, plus the letter spacing
    const charWidth = fontSize * 0.6 + (compact ? 0 : 0.8);
    const cols = Math.floor((window.innerWidth - padding * 2) / charWidth);
    const rows = Math.floor((window.innerHeight - padding * 2) / (fontSize * 1.6));
    return {
        compact,
        visibleLines: Math.max(3, Math.min(40, rows - OTHER_ROWS)),
        barWidth: Math.max(8, Math.min(40, cols - BAR_EXTRA)),
    };
};
// Delay between build lines, so they appear one by one even when assets load instantly
const LINE_INTERVAL = 55;

const formatSize = (bytes: number) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} kB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
};

// Real transfer size from the Resource Timing API (0 when unavailable)
const sizeOf = (path: string) => {
    const entry = performance
        .getEntriesByType('resource')
        .find((e) => e.name.endsWith(path)) as PerformanceResourceTiming | undefined;
    return formatSize(entry ? entry.encodedBodySize || entry.transferSize : 0);
};

const detectWebGL = () => {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    return Boolean(gl && gl instanceof WebGLRenderingContext);
};

const LoadingScreen: React.FC = () => {
    const [lines, setLines] = useState<Line[]>([]);
    const queue = useRef<Line[]>([]);
    const [toLoad, setToLoad] = useState(0);
    const [allLoaded, setAllLoaded] = useState(false);
    const [done, setDone] = useState(false);
    const [statsShown, setStatsShown] = useState(0);
    const [ready, setReady] = useState(false);
    const [frame, setFrame] = useState(0);
    const [webGLError] = useState(() => !detectWebGL());
    const [{ compact, visibleLines, barWidth }, setLayout] = useState(measure);
    const [hidden, setHidden] = useState(false);
    const [elapsed, setElapsed] = useState('');

    const start = useCallback(() => {
        setHidden(true);
        eventBus.dispatch('loadingScreenDone', {});
        const ui = document.getElementById('ui');
        if (ui) ui.style.pointerEvents = 'none';
    }, []);

    useEffect(() => {
        if (new URLSearchParams(window.location.search).has('debug')) start();
        const onResize = () => setLayout(measure());
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, [start]);

    useEffect(() => {
        eventBus.on('loadedSource', (data) => {
            setToLoad(data.toLoad);
            queue.current.push({ path: String(data.path), size: sizeOf(String(data.path)) });
            if (data.progress >= 1) setAllLoaded(true);
        });
    }, []);

    // Reveal queued build lines one at a time; the build is done once every line is shown
    useEffect(() => {
        if (done) return;
        let last = performance.now();
        const t = setInterval(() => {
            // Background tabs throttle timers to ~1/s, so catch up on the lines that are due
            const now = performance.now();
            const due = Math.max(1, Math.floor((now - last) / LINE_INTERVAL));
            last = now;
            const next = queue.current.splice(0, due);
            if (next.length) setLines((ls) => [...ls, ...next]);
            else if (allLoaded) {
                // Time since the page started loading
                setElapsed((performance.now() / 1000).toFixed(1));
                setDone(true);
            }
        }, LINE_INTERVAL);
        return () => clearInterval(t);
    }, [allLoaded, done]);

    // Spinner
    useEffect(() => {
        if (ready) return;
        const t = setInterval(() => setFrame((f) => (f + 1) % SPINNER.length), 80);
        return () => clearInterval(t);
    }, [ready]);

    // After the build: reveal the stats one by one, then the "Ready" line
    useEffect(() => {
        if (!done) return;
        if (statsShown < STATS.length) {
            const t = setTimeout(() => setStatsShown((n) => n + 1), 220);
            return () => clearTimeout(t);
        }
        const t = setTimeout(() => setReady(true), 350);
        return () => clearTimeout(t);
    }, [done, statsShown]);

    useEffect(() => {
        // Stop listening once inside: keys typed in the OS are forwarded to this window too
        if (!ready || hidden) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Enter' && start();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [ready, hidden, start]);

    const loaded = lines.length;
    const progress = toLoad ? loaded / toLoad : 0;
    const filled = Math.round(progress * barWidth);
    const bar = '█'.repeat(filled) + '░'.repeat(barWidth - filled);
    const visible = lines.slice(-visibleLines);

    return (
        <div className={`deploy ${hidden ? 'deploy-hidden' : ''}`}>
            <div className="deploy-log">
                <p className="deploy-cmd">
                    <span className="deploy-prompt">$</span> wngstnr deploy --prod
                </p>

                {webGLError ? (
                    <>
                        <p className="deploy-error">✗ Build failed: WebGL is not available in this browser.</p>
                        <p className="deploy-muted">The 3D room needs WebGL. Enable it or try another browser.</p>
                        <p>
                            Or open the lite version:{' '}
                            <a className="deploy-link" href="/os/">
                                wngstnr OS →
                            </a>
                        </p>
                    </>
                ) : (
                    <>
                        <p className="deploy-title">
                            <span className="deploy-mark">◆</span> Building wngstnr@2026.10
                        </p>
                        <div className="deploy-files">
                            {lines.length > visibleLines && (
                                <p className="deploy-muted">
                                    {'  '}… {lines.length - visibleLines} more
                                </p>
                            )}
                            {visible.map((l, i) => (
                                <p key={`${l.path}-${i}`}>
                                    <span className="deploy-ok">{'  '}✓</span> <span className="deploy-path">{l.path}</span>
                                    <span className="deploy-muted"> {l.size}</span>
                                </p>
                            ))}
                            {!done && (
                                <p className="deploy-muted">
                                    {'  '}
                                    {SPINNER[frame]} loading assets
                                </p>
                            )}
                        </div>

                        <p className="deploy-bar">
                            {'  '}[{bar}] {Math.round(progress * 100)}%
                            <span className="deploy-muted">
                                {'  '}
                                {loaded}/{toLoad || '–'}
                            </span>
                        </p>

                        {done && (
                            <div className="deploy-stats">
                                {STATS.slice(0, statsShown).map(([label, value]) => (
                                    <p key={label}>
                                        <span className="deploy-ok">{'  '}✓</span> {label}{' '}
                                        <span className="deploy-muted">{'.'.repeat(Math.max(2, 20 - label.length))}</span>{' '}
                                        <b>{value}</b>
                                    </p>
                                ))}
                            </div>
                        )}

                        {ready && (
                            <>
                                <p className="deploy-ready">
                                    <span className="deploy-mark">◆</span> Ready! Deployed to{' '}
                                    <span className="deploy-path">{window.location.host}</span>
                                    <span className="deploy-muted"> [{elapsed}s]</span>
                                </p>
                                <button className="deploy-enter" onClick={start} autoFocus>
                                    <span className="deploy-prompt">$</span>{' '}
                                    <span className="deploy-enter-label">enter the room ↵</span>
                                    <span className="deploy-cursor" aria-hidden />
                                </button>
                                {compact && (
                                    <p className="deploy-warning">
                                        ⚠ Best viewed on a desktop or laptop. Or open the lite version:{' '}
                                        <a className="deploy-link" href="/os/">
                                            wngstnr OS →
                                        </a>
                                    </p>
                                )}
                            </>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default LoadingScreen;
