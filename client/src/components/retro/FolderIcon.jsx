export function FolderIcon({ size = 50, badge = null, className = '' }) {
  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
      <svg
        width={size}
        height={Math.round(size * 0.82)}
        viewBox="0 0 64 52"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M4 10C4 6.68629 6.68629 4 10 4H24L30 11H54C57.3137 11 60 13.6863 60 17V42C60 45.3137 57.3137 48 54 48H10C6.68629 48 4 45.3137 4 42V10Z"
          fill="#E5B041"
          stroke="#3C342E"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <rect
          x="10"
          y="14"
          width="44"
          height="10"
          rx="2"
          fill="#FAF4E6"
          stroke="#3C342E"
          strokeWidth="2"
        />
        <path
          d="M3 20C3 17.7909 4.79086 16 7 16H57C59.2091 16 61 17.7909 61 20V42C61 45.3137 58.3137 48 55 48H9C5.68629 48 3 45.3137 3 42V20Z"
          fill="#F7C65E"
          stroke="#3C342E"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <line x1="9" y1="21" x2="55" y2="21" stroke="#FFF4C4" strokeWidth="2" strokeLinecap="round" />
      </svg>
      {badge !== null && badge !== undefined && badge !== 0 && (
        <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-[20px] px-1 rounded bg-[#778EE8] text-white border-[1.5px] border-[#3C342E] text-[10px] font-mono font-bold flex items-center justify-center">
          {badge}
        </span>
      )}
    </div>
  );
}
