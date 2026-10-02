import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import UIEventBus from '../EventBus';
import { isNightNow } from '../../World/NightMode';

const sun = `data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5"><circle cx="12" cy="12" r="4.5" fill="white"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>'
)}`;
const moon = `data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="white" d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>'
)}`;

// Switches the room between day and night lighting (starts from the visitor's local time)
const NightToggle: React.FC = () => {
    const [night, setNight] = useState(isNightNow);
    const [isHovering, setIsHovering] = useState(false);
    const [isActive, setIsActive] = useState(false);

    const onMouseDownHandler = useCallback(
        (event) => {
            setIsActive(true);
            event.preventDefault();
            setNight(!night);
        },
        [night]
    );

    useEffect(() => {
        UIEventBus.dispatch('nightToggle', night);
    }, [night]);

    return (
        <div
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
            onMouseDown={onMouseDownHandler}
            onMouseUp={() => setIsActive(false)}
            style={styles.container}
            className="icon-control-container"
            id="prevent-click"
            title={night ? 'Switch to day' : 'Switch to night'}
        >
            <motion.img
                id="prevent-click"
                src={night ? sun : moon}
                width={window.innerWidth < 768 ? 10 : 12}
                style={{ opacity: isActive ? 0.2 : isHovering ? 0.8 : 1 }}
            />
        </div>
    );
};

const styles: StyleSheetCSS = {
    container: {
        background: 'black',
        textAlign: 'center',
        display: 'flex',
        boxSizing: 'border-box',
        justifyContent: 'center',
        alignItems: 'center',
        cursor: 'pointer',
    },
};

export default NightToggle;
