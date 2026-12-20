export function FolderIcon({ size = 56, badge = null, className = '' }) {
  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
      <svg
        width={size}
        height={Math.round(size * 0.82)}
        viewBox="0 0 64 52"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-[2px_3px_0px_rgba(66,75,50,0.28)]"
      >
        {/* Back folder tab */}
        <path
          d="M4 10C4 6.68629 6.68629 4 10 4H24L30 11H54C57.3137 11 60 13.6863 60 17V42C60 45.3137 57.3137 48 54 48H10C6.68629 48 4 45.3137 4 42V10Z"
          fill="#E5C442"
          stroke="#424B32"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Paper peek inside folder */}
        <rect
          x="10"
          y="14"
          width="44"
          height="10"
          rx="2"
          fill="#F7F2E5"
          stroke="#424B32"
          strokeWidth="1.5"
        />
        {/* Front folder flap */}
        <path
          d="M3 20C3 17.7909 4.79086 16 7 16H57C59.2091 16 61 17.7909 61 20V42C61 45.3137 58.3137 48 55 48H9C5.68629 48 3 45.3137 3 42V20Z"
          fill="#F4D75E"
          stroke="#424B32"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Top subtle highlight line */}
        <line x1="8" y1="21" x2="56" y2="21" stroke="#FFF4B3" strokeWidth="2" strokeLinecap="round" />
        {/* Tiny retro label bar */}
        <rect x="20" y="31" width="24" height="5" rx="1.5" fill="#E5C442" stroke="#424B32" strokeWidth="1" />
      </svg>
      {badge !== null && badge !== undefined && badge !== 0 && (
        <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-[20px] px-1 rounded bg-[#E58A35] text-[#282A22] border border-[#424B32] text-[10px] font-mono font-bold flex items-center justify-center shadow-[1px_1px_0px_#424B32]">
          {badge}
        </span>
      )}
    </div>
  );
}
