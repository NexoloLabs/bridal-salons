const ink = {
 arrow:'M2 12h19m-6-6 6 6-6 6',
 heart:'M12 20.5 3.9 12a5.45 5.45 0 0 1 7.7-7.7l.4.4.4-.4a5.45 5.45 0 0 1 7.7 7.7Z',
 pin:'M17 7c0-6-10-6-10 0M5 7h14l2 14H3Z',
 hanger:'M10 5a2 2 0 1 1 3.5 1.33L12 8v2L2 17v1h20v-1L12 10',
 menu:'M2 6h20M2 12h20M2 18h14',
 close:'m5 5 14 14m0-14L5 19',
 calendar:'M5 4h14q2 0 2 2v13q0 2-2 2H5q-2 0-2-2V6q0-2 2-2Zm2-2v5m10-5v5M3 9h18m-13 6 3 3 5-6',
 album:'M5 7h16v13H5Zm-3 9V4h15M6 17l5-4 3 3 3-2 4 3m-4-7a1 1 0 1 0 .1.05',
 shoe:'M2 9l2-4c4 1 6 7 11 8l5 1c1 .3 2 1.3 2 3H12l-5-5c-1-1-2-1-2 0l-1 6H3l-.2-5L2 9Zm10 8c2-1 3-2 3-4',
 question:'M13 18H9l-5 4v-5q-2-1-2-3V6q0-3 3-3h14q3 0 3 3v8q0 4-4 4Zm-4-10a3 3 0 1 1 4 3q-1 .4-1 1m0 2v.1',
 check:'m4 12 5 5L20 6',
};
export type IconName=keyof typeof ink;
export function Icon({name}:{name:IconName}){
 return <svg className={'icon i-'+name} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" width={22} height={22} aria-hidden="true"><path d={ink[name]??ink.question}/></svg>
}
