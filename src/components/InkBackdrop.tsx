export function InkBackdrop() {
  return (
    <div className="ink-bg" aria-hidden="true">
      {/* Mancha superior esquerda: respingos magenta + laranja como no banner */}
      <svg className="ink-svg ink-tl" viewBox="0 0 360 360" fill="none">
        <path
          d="M-16 -12L58 -16L74 8L96 -2L88 26L118 22L102 48L134 58L104 72L120 98L92 94L98 126L72 110L64 142L44 120L24 152L16 122L-14 134L-4 98L-26 84L-8 56L-28 32Z"
          fill="#FF0099"
          fillOpacity="0.34"
        />
        <path
          d="M66 42L96 34L92 56L118 62L98 80L116 102L88 100L82 128L62 108L40 120L46 92L26 84L48 68L38 48Z"
          fill="#F04040"
          fillOpacity="0.28"
        />
        <circle cx="148" cy="38" r="9" fill="#FF0099" fillOpacity="0.42" />
        <circle cx="166" cy="54" r="4" fill="#E05A00" fillOpacity="0.46" />
        <circle cx="136" cy="82" r="5" fill="#FF0099" fillOpacity="0.38" />
        <circle cx="110" cy="144" r="7" fill="#FFF08A" fillOpacity="0.85" />
        <circle cx="76" cy="164" r="4" fill="#D80073" fillOpacity="0.42" />
        <circle cx="38" cy="176" r="6" fill="#E05A00" fillOpacity="0.34" />
        <circle cx="18" cy="198" r="3" fill="#2E1C17" fillOpacity="0.32" />
        <circle cx="188" cy="24" r="3" fill="#F04040" fillOpacity="0.4" />
      </svg>

      {/* Mancha superior direita: amarelo marca-texto + laranja queimado */}
      <svg className="ink-svg ink-tr" viewBox="0 0 360 360" fill="none">
        <path
          d="M376 -14L384 128L356 142L364 168L332 152L322 184L296 156L266 172L276 138L244 134L264 110L234 92L262 76L242 46L276 46L272 16L304 28L318 -10L342 12Z"
          fill="#FFF08A"
          fillOpacity="0.82"
        />
        <path
          d="M348 24L356 112L332 118L336 142L308 128L290 148L288 118L262 114L280 92L260 70L288 64L288 38L316 46L328 22Z"
          fill="#E05A00"
          fillOpacity="0.28"
        />
        <circle cx="218" cy="52" r="8" fill="#D80073" fillOpacity="0.36" />
        <circle cx="196" cy="36" r="4" fill="#E05A00" fillOpacity="0.42" />
        <circle cx="228" cy="118" r="5" fill="#F04040" fillOpacity="0.38" />
        <circle cx="256" cy="186" r="6" fill="#FF0099" fillOpacity="0.34" />
        <circle cx="318" cy="204" r="8" fill="#E05A00" fillOpacity="0.32" />
        <circle cx="292" cy="218" r="3.5" fill="#2E1C17" fillOpacity="0.3" />
        <circle cx="342" cy="226" r="4" fill="#D80073" fillOpacity="0.36" />
      </svg>

      {/* Mancha inferior esquerda: laranja + amarelo + respingos escuros */}
      <svg className="ink-svg ink-bl" viewBox="0 0 360 360" fill="none">
        <path
          d="M-18 376L-16 218L14 234L22 204L46 230L76 214L66 248L98 256L76 278L104 298L76 312L94 342L60 338L52 368L24 352L4 378Z"
          fill="#E05A00"
          fillOpacity="0.26"
        />
        <path
          d="M16 348L18 262L44 274L58 250L72 276L98 278L82 302L98 328L70 326L56 352L34 334Z"
          fill="#FFF08A"
          fillOpacity="0.72"
        />
        <circle cx="118" cy="292" r="7" fill="#D80073" fillOpacity="0.36" />
        <circle cx="142" cy="318" r="4" fill="#2E1C17" fillOpacity="0.28" />
        <circle cx="128" cy="344" r="9" fill="#F04040" fillOpacity="0.3" />
        <circle cx="88" cy="212" r="5" fill="#E05A00" fillOpacity="0.4" />
        <circle cx="48" cy="184" r="3.5" fill="#FF0099" fillOpacity="0.38" />
        <circle cx="164" cy="336" r="3" fill="#2E1C17" fillOpacity="0.26" />
      </svg>

      {/* Mancha inferior direita: vermelho-rosa + magenta */}
      <svg className="ink-svg ink-br" viewBox="0 0 360 360" fill="none">
        <path
          d="M378 376L218 374L236 346L208 334L236 314L222 282L254 292L262 258L286 282L312 256L318 288L352 280L340 314L374 326Z"
          fill="#F04040"
          fillOpacity="0.26"
        />
        <path
          d="M352 354L266 352L276 326L252 312L278 298L280 272L304 288L328 272L326 300L354 314L336 334Z"
          fill="#FF0099"
          fillOpacity="0.3"
        />
        <circle cx="212" cy="296" r="8" fill="#FFF08A" fillOpacity="0.84" />
        <circle cx="238" cy="252" r="4.5" fill="#D80073" fillOpacity="0.38" />
        <circle cx="194" cy="334" r="6" fill="#E05A00" fillOpacity="0.34" />
        <circle cx="288" cy="232" r="4" fill="#2E1C17" fillOpacity="0.28" />
        <circle cx="326" cy="244" r="6" fill="#FF0099" fillOpacity="0.34" />
        <circle cx="176" cy="312" r="3" fill="#2E1C17" fillOpacity="0.26" />
      </svg>
    </div>
  );
}
