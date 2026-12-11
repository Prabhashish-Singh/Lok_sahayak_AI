export default function Artwork() {
  return (
    <svg viewBox="0 0 460 246" fill="none" aria-hidden="true" className="h-auto w-full">
      <defs>
        <pattern id="hero-grid" width="17" height="17" patternUnits="userSpaceOnUse">
          <path d="M17 0H0v17" stroke="#dbb78e" strokeOpacity=".38" strokeWidth="1" />
        </pattern>
        <linearGradient id="grid-fade">
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".5" stopColor="white" />
        </linearGradient>
        <mask id="grid-mask">
          <rect width="460" height="246" fill="url(#grid-fade)" />
        </mask>
      </defs>
      <rect width="460" height="246" fill="url(#hero-grid)" mask="url(#grid-mask)" />
      <circle cx="265" cy="121" r="102" stroke="#c38147" strokeOpacity=".45" strokeDasharray="3 6" />
      <circle cx="265" cy="121" r="82" fill="#f9e1c6" />
      <path
        d="M87 124h12m8-10v20m9-31v42m9-54v66m9-50v34m9-26v18m9-9h18m185 0h17m9-13v26m9-39v52m9-64v76m9-54v32m9-22v12m8-6h15"
        stroke="#b9632c"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <g stroke="#85451f" strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round">
        <path d="M213 191v-65h104v65M207 126h116v-9H207zm11-9v-8h94v8M225 109v-8h80v8" />
        <path d="M229 101c0-20 11-36 31-44h10c20 8 31 24 31 44m-62 0c0-18 7-36 21-44m31 44c0-18-7-36-21-44m-10 0c-4 12-6 27-6 44m16-44c4 12 6 27 6 44" />
        <path d="M260 57v-7h10v7m-5-7V32l18 4-18 5M177 191v-45h36m104 0h36v45m-181-45h41m104 0h41m-184-7h39m104 0h39M186 139v-13h17v13m124 0v-13h17v13m-158-13c0-7 4-12 8.5-15 5 3 8.5 8 8.5 15m124 0c0-7 4-12 8.5-15 5 3 8.5 8 8.5 15" />
        <path d="M226 185v-44h10v44m15 6v-39c0-8 6-14 14-17 8 3 14 9 14 17v39m15-6v-44h10v44m-39-45v51m-76-9v-24a6 6 0 0 1 12 0v24m128 0v-24a6 6 0 0 1 12 0v24" />
        <path d="M169 191h192v7H169zm-8 7h208v7H161zm-8 7h224m-240 7h256" />
      </g>
      <g fill="#fdf0df" stroke="#ad592c" strokeWidth="1.4">
        <path d="M170 50h33a8 8 0 0 1 8 8v17a8 8 0 0 1-8 8h-14l-10 7v-7h-9a8 8 0 0 1-8-8V58a8 8 0 0 1 8-8Z" />
        <path d="M329 64h29a8 8 0 0 1 8 8v15a8 8 0 0 1-8 8h-5v7l-10-7h-14a8 8 0 0 1-8-8V72a8 8 0 0 1 8-8Z" />
      </g>
      <text x="186.5" y="72" textAnchor="middle" fill="#85451f" fontSize="14" fontWeight="800">
        Aa
      </text>
      <text
        x="343"
        y="87"
        textAnchor="middle"
        fill="#85451f"
        fontSize="17"
        fontWeight="800"
        fontFamily="Noto Sans Gurmukhi, sans-serif"
      >
        ੳ
      </text>
      <path
        d="M215 29v12m-6-6h12m151 136v12m-6-6h12m-225-23v12m-6-6h12"
        stroke="#bd713d"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <g fill="#b76d39">
        <circle cx="147" cy="72" r="2" />
        <circle cx="379" cy="54" r="2" />
        <circle cx="402" cy="173" r="2" />
        <circle cx="311" cy="35" r="2" />
        <circle cx="123" cy="185" r="2" />
      </g>
    </svg>
  );
}
