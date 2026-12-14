import Svg, { Circle, Path } from 'react-native-svg';

export type TabIconName = 'hoje' | 'aprender' | 'checkin' | 'comunidade' | 'voce';

export function TabIcon({ name, color }: { name: TabIconName; color: string }) {
  const p = { stroke: color, strokeWidth: 2, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24">
      {name === 'hoje' && (
        <>
          <Path d="M12 20v-8" {...p} />
          <Path d="M12 14c-4 0-6-3-6-6 4 0 6 2 6 6zM12 12c0-4 2-6 6-6 0 3-2 6-6 6z" {...p} />
          <Path d="M7 20h10" {...p} />
        </>
      )}
      {name === 'aprender' && <Path d="M4 6.5C6.5 5 9.5 5 12 6.5c2.5-1.5 5.5-1.5 8 0V18c-2.5-1.5-5.5-1.5-8 0-2.5-1.5-5.5-1.5-8 0zM12 6.5V18" {...p} />}
      {name === 'checkin' && (
        <>
          <Circle cx={12} cy={12} r={8} {...p} />
          <Path d="M9 13.5c1.5 1.5 4.5 1.5 6 0M9.5 10h.01M14.5 10h.01" {...p} />
        </>
      )}
      {name === 'comunidade' && <Path d="M5 17l-1 3 3.5-1.5A8 8 0 1 0 5 17zM9 11h6M9 14h4" {...p} />}
      {name === 'voce' && (
        <>
          <Circle cx={12} cy={9} r={3.5} {...p} />
          <Path d="M5 20c1-3.5 3.8-5 7-5s6 1.5 7 5" {...p} />
        </>
      )}
    </Svg>
  );
}
