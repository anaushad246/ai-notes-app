// This is the better version to use
import { useCallback, useRef } from 'react';

export const useLongPress = (onLongPress, onClick, { delay = 800 } = {}) => {
  const timerRef = useRef(null);
  const startY = useRef(0);
  const moved = useRef(false);

  const start = useCallback((e) => {
    moved.current = false;
    startY.current = e.touches ? e.touches[0].clientY : 0;

    timerRef.current = setTimeout(() => {
      if (!moved.current) onLongPress(e);
    }, delay);
  }, [onLongPress, delay]);

  const move = useCallback((e) => {
    if (e.touches) {
      const diff = Math.abs(e.touches[0].clientY - startY.current);
      if (diff > 10) {  // 👈 Prevent triggering if finger moves (scroll)
        moved.current = true;
        clearTimeout(timerRef.current);
      }
    }
  }, []);

  const end = useCallback(
    (e) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        if (!moved.current && e.type !== 'touchmove') {
          onClick(e);
        }
      }
    },
    [onClick]
  );

  return {
    onMouseDown: start,
    onMouseUp: end,
    onTouchStart: start,
    onTouchMove: move,
    onTouchEnd: end,
  };
};
// import { useCallback, useRef } from 'react';

// export const useLongPress = (
//     onLongPress,
//     onClick,
//     { delay = 300 } = {}
// ) => {
//     const timeout = useRef();
//     const isLongPress = useRef(false);

//     const start = useCallback(
//         () => {
//             isLongPress.current = false;
//             timeout.current = setTimeout(() => {
//                 isLongPress.current = true;
//                 onLongPress();
//             }, delay);
//         },
//         [onLongPress, delay]
//     );

//     const clear = useCallback(
//         (event) => {
//             clearTimeout(timeout.current);
//             if (isLongPress.current === false) {
//                 onClick(event);
//             }
//         },
//         [onClick]
//     );

//     return {
//         onMouseDown: start,
//         onTouchStart: start,
//         onMouseUp: clear,
//         onTouchEnd: clear,
//     };
// };