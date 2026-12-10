import type { ProjectVisualKind } from '@/types/project';

interface ProjectVisualProps {
  kind: ProjectVisualKind;
}

export function ProjectVisual({ kind }: ProjectVisualProps) {
  if (kind === 'rfid-schematic') {
    return (
      <svg
        className="project-visual-svg"
        viewBox="0 0 360 110"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path d="M98 55H142" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
        <path
          d="M98 63H134V74H142"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <path d="M218 55H264" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
        <circle cx="120" cy="55" r="2" fill="rgba(255,255,255,0.45)" />
        <circle cx="241" cy="55" r="2" fill="rgba(255,255,255,0.45)" />

        <rect
          x="22"
          y="31"
          width="76"
          height="48"
          rx="2"
          stroke="rgba(255,255,255,0.34)"
          strokeWidth="1"
          fill="rgba(255,255,255,0.02)"
        />
        <path
          d="M36 48C42 42 50 42 56 48"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1"
        />
        <path
          d="M40 53C44 49 48 49 52 53"
          stroke="rgba(255,255,255,0.3)"
          strokeWidth="1"
        />
        <text
          x="60"
          y="69"
          textAnchor="middle"
          fill="#a0a0a0"
          fontFamily="var(--font-mono)"
          fontSize="8"
          letterSpacing="0.08em"
        >
          RFID RC522
        </text>

        <rect
          x="142"
          y="25"
          width="76"
          height="60"
          rx="2"
          stroke="rgba(255,255,255,0.6)"
          strokeWidth="1"
          fill="rgba(255,255,255,0.04)"
        />
        <line x1="154" y1="20" x2="154" y2="25" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
        <line x1="168" y1="20" x2="168" y2="25" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
        <line x1="182" y1="20" x2="182" y2="25" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
        <line x1="196" y1="20" x2="196" y2="25" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
        <line x1="154" y1="85" x2="154" y2="90" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
        <line x1="168" y1="85" x2="168" y2="90" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
        <line x1="182" y1="85" x2="182" y2="90" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
        <line x1="196" y1="85" x2="196" y2="90" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
        <text
          x="180"
          y="51"
          textAnchor="middle"
          fill="#ffffff"
          fontFamily="var(--font-mono)"
          fontSize="9"
          letterSpacing="0.12em"
        >
          ESP32
        </text>
        <text
          x="180"
          y="65"
          textAnchor="middle"
          fill="#888888"
          fontFamily="var(--font-mono)"
          fontSize="7"
          letterSpacing="0.08em"
        >
          C++ FIRMWARE
        </text>

        <rect
          x="264"
          y="31"
          width="74"
          height="48"
          rx="2"
          stroke="rgba(255,255,255,0.34)"
          strokeWidth="1"
          fill="rgba(255,255,255,0.02)"
        />
        <line x1="276" y1="45" x2="326" y2="45" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
        <line x1="276" y1="53" x2="314" y2="53" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
        <text
          x="301"
          y="69"
          textAnchor="middle"
          fill="#a0a0a0"
          fontFamily="var(--font-mono)"
          fontSize="8"
          letterSpacing="0.08em"
        >
          SHEETS SYNC
        </text>

        <text x="120" y="47" textAnchor="middle" fill="#777777" fontFamily="var(--font-mono)" fontSize="7">
          SPI
        </text>
        <text x="241" y="47" textAnchor="middle" fill="#777777" fontFamily="var(--font-mono)" fontSize="7">
          HTTPS
        </text>
      </svg>
    );
  }

  if (kind === 'edge-ai-schematic') {
    return (
      <svg
        className="project-visual-svg"
        viewBox="0 0 360 110"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path d="M98 55H140" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
        <path d="M220 55H264" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
        <path
          d="M301 79V92H60V79"
          stroke="rgba(255,255,255,0.15)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <circle cx="119" cy="55" r="2" fill="rgba(255,255,255,0.45)" />
        <circle cx="242" cy="55" r="2" fill="rgba(255,255,255,0.45)" />

        <rect
          x="22"
          y="31"
          width="76"
          height="48"
          rx="2"
          stroke="rgba(255,255,255,0.34)"
          strokeWidth="1"
          fill="rgba(255,255,255,0.02)"
        />
        <circle cx="60" cy="49" r="6" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
        <circle cx="60" cy="49" r="2" fill="rgba(255,255,255,0.6)" />
        <text
          x="60"
          y="69"
          textAnchor="middle"
          fill="#a0a0a0"
          fontFamily="var(--font-mono)"
          fontSize="8"
          letterSpacing="0.08em"
        >
          SENSOR NODE
        </text>

        <rect
          x="140"
          y="25"
          width="80"
          height="60"
          rx="2"
          stroke="rgba(255,255,255,0.6)"
          strokeWidth="1"
          fill="rgba(255,255,255,0.04)"
        />
        <rect
          x="150"
          y="34"
          width="60"
          height="18"
          rx="1"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="1"
        />
        <text
          x="180"
          y="46"
          textAnchor="middle"
          fill="#ffffff"
          fontFamily="var(--font-mono)"
          fontSize="8"
          letterSpacing="0.1em"
        >
          EDGE AI
        </text>
        <text
          x="180"
          y="69"
          textAnchor="middle"
          fill="#888888"
          fontFamily="var(--font-mono)"
          fontSize="7"
          letterSpacing="0.08em"
        >
          PYTHON CORE
        </text>

        <rect
          x="264"
          y="31"
          width="74"
          height="48"
          rx="2"
          stroke="rgba(255,255,255,0.34)"
          strokeWidth="1"
          fill="rgba(255,255,255,0.02)"
        />
        <line x1="286" y1="52" x2="316" y2="52" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
        <line x1="292" y1="45" x2="310" y2="45" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
        <text
          x="301"
          y="69"
          textAnchor="middle"
          fill="#a0a0a0"
          fontFamily="var(--font-mono)"
          fontSize="8"
          letterSpacing="0.08em"
        >
          AZURE AI
        </text>

        <text
          x="180"
          y="102"
          textAnchor="middle"
          fill="#777777"
          fontFamily="var(--font-mono)"
          fontSize="7"
          letterSpacing="0.1em"
        >
          ASSISTIVE FEEDBACK LOOP
        </text>
      </svg>
    );
  }

  if (kind === 'sparkhub-ui') {
    return (
      <svg
        className="project-visual-svg"
        viewBox="0 0 360 110"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          x="18"
          y="14"
          width="92"
          height="82"
          rx="2"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="1"
          fill="rgba(255,255,255,0.02)"
        />
        <line x1="34" y1="30" x2="34" y2="80" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
        <circle cx="34" cy="30" r="3" fill="#ffffff" />
        <circle cx="34" cy="55" r="3" stroke="rgba(255,255,255,0.55)" strokeWidth="1" fill="#0d0d0d" />
        <circle cx="34" cy="80" r="3" stroke="rgba(255,255,255,0.3)" strokeWidth="1" fill="#0d0d0d" />
        <rect x="44" y="27" width="52" height="6" rx="1" fill="rgba(255,255,255,0.38)" />
        <rect x="44" y="52" width="44" height="6" rx="1" fill="rgba(255,255,255,0.18)" />
        <rect x="44" y="77" width="48" height="6" rx="1" fill="rgba(255,255,255,0.12)" />

        <rect
          x="120"
          y="14"
          width="222"
          height="82"
          rx="2"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1"
          fill="rgba(255,255,255,0.03)"
        />
        <text
          x="134"
          y="33"
          fill="#ffffff"
          fontFamily="var(--font-mono)"
          fontSize="8"
          letterSpacing="0.1em"
        >
          PERSONALIZED ROADMAP
        </text>
        <rect x="134" y="42" width="136" height="5" rx="1" fill="rgba(255,255,255,0.2)" />
        <rect x="134" y="52" width="104" height="5" rx="1" fill="rgba(255,255,255,0.12)" />

        <rect x="134" y="68" width="56" height="18" rx="2" stroke="rgba(255,255,255,0.32)" strokeWidth="1" />
        <text x="162" y="80" textAnchor="middle" fill="#b5b5b5" fontFamily="var(--font-mono)" fontSize="7">
          NEXT.JS
        </text>
        <path d="M190 77H204" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
        <rect x="204" y="68" width="60" height="18" rx="2" stroke="rgba(255,255,255,0.5)" strokeWidth="1" />
        <text x="234" y="80" textAnchor="middle" fill="#ffffff" fontFamily="var(--font-mono)" fontSize="7">
          GEMINI
        </text>
        <path d="M264 77H276" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
        <rect x="276" y="68" width="54" height="18" rx="2" stroke="rgba(255,255,255,0.32)" strokeWidth="1" />
        <text x="303" y="80" textAnchor="middle" fill="#b5b5b5" fontFamily="var(--font-mono)" fontSize="7">
          COSMOS
        </text>
      </svg>
    );
  }

  return (
    <svg
      className="project-visual-svg"
      viewBox="0 0 360 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect
        x="18"
        y="14"
        width="114"
        height="82"
        rx="2"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="1"
        fill="rgba(255,255,255,0.02)"
      />
      <polygon
        points="75,28 103,43 75,58 47,43"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="1"
        fill="rgba(255,255,255,0.04)"
      />
      <polygon points="47,43 75,58 75,84 47,69" stroke="rgba(255,255,255,0.32)" strokeWidth="1" />
      <polygon points="103,43 75,58 75,84 103,69" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />

      <rect
        x="142"
        y="14"
        width="200"
        height="82"
        rx="2"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1"
        fill="rgba(255,255,255,0.03)"
      />
      <text
        x="156"
        y="33"
        fill="#ffffff"
        fontFamily="var(--font-mono)"
        fontSize="8"
        letterSpacing="0.1em"
      >
        CUSTOM FABRICATION
      </text>
      <rect x="156" y="42" width="110" height="5" rx="1" fill="rgba(255,255,255,0.2)" />
      <rect x="156" y="52" width="150" height="5" rx="1" fill="rgba(255,255,255,0.12)" />

      <rect x="156" y="68" width="52" height="18" rx="2" stroke="rgba(255,255,255,0.32)" strokeWidth="1" />
      <text x="182" y="80" textAnchor="middle" fill="#b5b5b5" fontFamily="var(--font-mono)" fontSize="7">
        REACT
      </text>
      <path d="M208 77H220" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
      <rect x="220" y="68" width="52" height="18" rx="2" stroke="rgba(255,255,255,0.32)" strokeWidth="1" />
      <text x="246" y="80" textAnchor="middle" fill="#b5b5b5" fontFamily="var(--font-mono)" fontSize="7">
        NODE
      </text>
      <path d="M272 77H284" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
      <rect x="284" y="68" width="46" height="18" rx="2" stroke="rgba(255,255,255,0.5)" strokeWidth="1" />
      <text x="307" y="80" textAnchor="middle" fill="#ffffff" fontFamily="var(--font-mono)" fontSize="7">
        STRIPE
      </text>
    </svg>
  );
}
