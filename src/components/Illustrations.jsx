import React from "react";

/**
 * Illustrations en trait noir & blanc (style du dashboard de référence) :
 * feuilles de document, globe et étincelles. Aucune image externe à charger.
 */

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

export function GreetingArt({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 240 168" role="img" aria-hidden="true" focusable="false">
      <g {...stroke}>
        {/* feuille arrière */}
        <g transform="rotate(-8 84 92)">
          <rect x="40" y="34" width="88" height="112" rx="12" fill="#fff" />
          <path d="M54 66h38M54 80h28M54 94h34" strokeWidth="2.2" opacity=".55" />
        </g>

        {/* étincelles */}
        <path d="M36 22c0 6-2 8-8 8 6 0 8 2 8 8 0-6 2-8 8-8-6 0-8-2-8-8Z" fill="currentColor" stroke="none" />
        <path d="M196 26c0 4.4-1.5 6-6 6 4.5 0 6 1.6 6 6 0-4.4 1.5-6 6-6-4.5 0-6-1.6-6-6Z" fill="currentColor" stroke="none" />
        <circle cx="212" cy="52" r="2.6" fill="currentColor" stroke="none" />

        {/* feuille avant */}
        <rect x="72" y="20" width="100" height="126" rx="13" fill="#fff" />
        <path d="M148 20h13a11 11 0 0 1 11 11v14l-24-25Z" fill="#fff" />
        <path d="M90 56h48" strokeWidth="3.4" />
        <path d="M90 74h64M90 90h52M90 106h60" strokeWidth="2.2" opacity=".5" />
        <path d="M90 126h30" strokeWidth="3.4" />

        {/* globe */}
        <circle cx="166" cy="116" r="30" fill="#0b0b0c" stroke="none" />
        <g stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round">
          <circle cx="166" cy="116" r="30" />
          <ellipse cx="166" cy="116" rx="13" ry="30" />
          <path d="M136 116h60M141 101h50M141 131h50" />
        </g>
      </g>
    </svg>
  );
}

export function PromoArt({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 210 170" role="img" aria-hidden="true" focusable="false">
      <g {...stroke}>
        {/* bulle source */}
        <path d="M30 52a20 20 0 0 1 20-20h44a20 20 0 0 1 20 20v27a20 20 0 0 1-20 20H62l-16 15V96a20 20 0 0 1-16-17V52Z" fill="#fff" />
        <text x="72" y="74" textAnchor="middle" fontSize="30" fontWeight="700" fill="currentColor" stroke="none" fontFamily="Inter, system-ui, sans-serif">
          A
        </text>

        {/* bulle cible */}
        <path d="M96 96a20 20 0 0 1 20-20h48a20 20 0 0 1 20 20v26a20 20 0 0 1-20 20h-10l-15 15v-15h-23a20 20 0 0 1-20-20V96Z" fill="#0b0b0c" stroke="none" />
        <text x="140" y="118" textAnchor="middle" fontSize="28" fontWeight="700" fill="#fff" stroke="none" fontFamily="Inter, system-ui, sans-serif">
          文
        </text>

        {/* flèche de traduction */}
        <path d="M156 42c8 6 12 14 12 24" strokeDasharray="1 8" />
        <path d="M168 62l4 8 7-6" />

        {/* étincelles */}
        <path d="M178 26c0 5-1.6 6.6-6.6 6.6 5 0 6.6 1.6 6.6 6.6 0-5 1.6-6.6 6.6-6.6-5 0-6.6-1.6-6.6-6.6Z" fill="currentColor" stroke="none" />
        <path d="M24 112c0 4.4-1.4 5.8-5.8 5.8 4.4 0 5.8 1.4 5.8 5.8 0-4.4 1.4-5.8 5.8-5.8-4.4 0-5.8-1.4-5.8-5.8Z" fill="currentColor" stroke="none" />
        <circle cx="42" cy="140" r="2.8" fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}
