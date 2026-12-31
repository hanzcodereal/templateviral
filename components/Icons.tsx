const make = (d: string) =>
  function Icon() {
    return (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={d} />
      </svg>
    );
  };

export const Coffee = make("M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 11h1a3 3 0 0 1 0 6h-1.500M8 3v3M12 3v3");
export const Send = make("M21 4 3 11l7 3 3 7zM10 14l5-5");
export const Mail = make("M3 6h18v12H3zM3 7l9 7 9-7");
export const Search = make("M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5");
