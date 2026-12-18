export default function Parade() {
  return (
    <svg
      className="parade"
      viewBox="0 0 560 240"
      aria-hidden="true"
      fill="none"
      stroke="#15151b"
      strokeWidth="3.4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <g id="shoe" fill="white">
          <path d="M0 0Q12 7 23 0L28 8Q54 0 55 23Q52 32 2 29Q-6 28 0 0Z" />
          <path d="M-1 22Q28 25 55 19M29 8l4 6M37 7l4 5" strokeWidth="2.5" />
        </g>
        <g id="mitt" fill="white">
          <path d="M0 0Q-10-9-8-18Q-5-25 2-16Q-3-34 7-30Q12-40 19-30Q30-33 28-21Q36-16 27-6L19 2Z" />
          <path d="M7-30l1 8M19-30l-1 8M2-17q12 0 11 9" strokeWidth="2.4" />
          <rect x="-3" y="-3" width="25" height="9" rx="4" />
        </g>
        <path id="spark" d="M0-17Q2-2 14 0Q2 2 0 17Q-2 2-14 0Q-2-2 0-17Z" />
      </defs>
      <g fill="#15151b" stroke="none">
        <ellipse cx="131" cy="220" rx="82" ry="6" />
        <ellipse cx="289" cy="230" rx="89" ry="6" />
        <ellipse cx="437" cy="216" rx="71" ry="5" />
      </g>
      <g strokeWidth="12">
        <path d="M113 149Q112 187 73 194M148 145Q188 157 169 192M417 142Q420 181 384 182M448 151Q449 173 472 189" />
        <path d="M78 123Q32 133 30 89M459 118Q511 136 524 91M169 121Q214 137 231 105M347 122Q365 150 397 117" />
      </g>
      <use href="#mitt" transform="translate(24 91) rotate(-22)" />
      <use href="#mitt" transform="translate(513 88) rotate(24)" />
      <use href="#shoe" transform="translate(71 181) rotate(52) scale(.87)" />
      <use href="#shoe" transform="translate(159 184) rotate(-14) scale(.92)" />
      <use href="#shoe" transform="translate(382 170) rotate(52) scale(.86)" />
      <use href="#shoe" transform="translate(459 188) rotate(-26) scale(.92)" />
      <g className="walker">
        <g transform="rotate(-10 125 110)">
          <path
            fill="#ffda32"
            d="M107 44Q120 11 136 44L154 77L192 82Q221 86 197 109L171 133L174 168Q177 191 154 178L121 159L86 175Q63 186 68 159L74 129L48 102Q29 80 57 79L94 75Z"
          />
          <g fill="#15151b">
            <ellipse cx="116" cy="100" rx="5" ry="13" />
            <ellipse cx="147" cy="100" rx="5" ry="13" />
          </g>
          <path d="M106 119Q130 150 156 118M102 121l7-6M153 116l6 5" />
          <path stroke="#fa8064" strokeWidth="7" d="M92 113h6M163 113h6" />
        </g>
      </g>
      <g className="walker heart">
        <g transform="rotate(9 430 110)">
          <path fill="#ff8bcb" d="M361 77h17V60h37v16h19V60h38v17h17v47h-17v17h-17v16h-19v16h-22v-16h-18v-16h-18v-17h-17Z" />
          <path d="M362 96h127" strokeWidth="6" />
          <path fill="#15151b" d="M391 90h36v15q-2 16-18 16t-18-16ZM438 90h36v15q-2 16-18 16t-18-16Z" />
          <path stroke="white" d="M401 104l6-7m0 13 10-12m31 6 6-7m0 13 10-12" strokeWidth="2.5" />
          <path d="M418 130q14 13 27-1" />
        </g>
      </g>
      <path d="M254 148Q255 185 219 200M300 151Q329 151 334 195" strokeWidth="14" />
      <use href="#shoe" transform="translate(212 186) rotate(39)" />
      <use href="#shoe" transform="translate(323 189) rotate(-24)" />
      <g className="walker terminal">
        <g transform="rotate(-5 278 102)">
          <rect fill="#15151b" x="207" y="40" width="149" height="129" rx="19" />
          <rect fill="#385aff" x="201" y="33" width="149" height="129" rx="17" />
          <path d="M202 60h147" />
          <g strokeWidth="2">
            <circle cx="217" cy="47" r="4" fill="#ff8bcb" />
            <circle cx="231" cy="47" r="4" fill="#ffda32" />
            <circle cx="245" cy="47" r="4" fill="#92efbd" />
          </g>
          <path d="M272 81l-16 12 16 11M310 81l16 12-16 11" stroke="white" strokeWidth="7" />
          <path fill="#15151b" d="M268 118q21 6 43 0c-4 37-39 38-43 0Z" />
          <path fill="#ff8bcb" stroke="none" d="M277 136q12-11 23 1-11 12-23-1" />
        </g>
      </g>
      <g className="sparks" strokeWidth="2.6">
        <use href="#spark" transform="translate(51 31) scale(.8)" fill="#ff91d2" />
        <use href="#spark" transform="translate(478 28)" fill="#ffda32" />
        <use href="#spark" transform="translate(534 164) scale(.7)" fill="#385aff" />
        <use href="#spark" transform="translate(20 167) scale(.65)" fill="#ffda32" />
        <path d="M176 21l10 9-6 7-10-10ZM375 43l7-14 8 4-8 14Z" fill="#385aff" />
        <path d="M410 25l5-15 10 3-5 14ZM189 62l-15-5" fill="#ff91d2" />
        <path d="M227 21l-7-9m18 5-2-12M517 49l6-11m5 16 11-6" strokeWidth="4" />
      </g>
    </svg>
  );
}
