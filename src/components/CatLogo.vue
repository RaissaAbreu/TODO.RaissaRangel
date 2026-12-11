<script setup lang="ts">
/** Gatinha cinza-lilás com laço rosa segurando uma prancheta de tarefas. */
withDefaults(defineProps<{ size?: number }>(), { size: 64 })
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 120 120"
    role="img"
    aria-label="Gatinha segurando uma lista de tarefas"
  >
    <defs>
      <clipPath id="cat-logo-circle">
        <circle cx="60" cy="60" r="60" />
      </clipPath>
    </defs>
    <g clip-path="url(#cat-logo-circle)">
      <circle cx="60" cy="60" r="60" fill="#bfdff6" />
      <path d="M0 88 Q30 78 60 88 T120 86 V120 H0 Z" fill="#b2eada" opacity="0.8" />

      <!-- rabo -->
      <path
        d="M86 96 Q104 92 100 74 Q98 66 92 68"
        fill="none"
        stroke="#b8aecb"
        stroke-width="7"
        stroke-linecap="round"
      />
      <!-- corpo -->
      <ellipse cx="60" cy="92" rx="26" ry="20" fill="#cfc6dd" stroke="#4a3f5c" stroke-width="1.2" />

      <!-- orelhas -->
      <path d="M34 46 L36 22 L52 34 Z" fill="#cfc6dd" stroke="#4a3f5c" stroke-width="1.2" />
      <path d="M86 46 L84 22 L68 34 Z" fill="#cfc6dd" stroke="#4a3f5c" stroke-width="1.2" />
      <path d="M38 40 L39 28 L48 34 Z" fill="#f8c8dc" />
      <path d="M82 40 L81 28 L72 34 Z" fill="#f8c8dc" />

      <!-- cabeça -->
      <ellipse cx="60" cy="50" rx="27" ry="23" fill="#cfc6dd" stroke="#4a3f5c" stroke-width="1.2" />
      <!-- listras -->
      <path
        d="M54 29 L55 36 M60 28 L60 36 M66 29 L65 36"
        stroke="#a99dbd"
        stroke-width="2.4"
        stroke-linecap="round"
      />
      <path
        d="M34 50 L40 51 M34 56 L40 55 M86 50 L80 51 M86 56 L80 55"
        stroke="#a99dbd"
        stroke-width="2"
        stroke-linecap="round"
      />

      <!-- laço -->
      <path d="M68 28 L78 22 L78 34 Z" fill="#e79bbe" stroke="#4a3f5c" stroke-width="0.9" />
      <path d="M68 28 L58 22 L60 33 Z" fill="#e79bbe" stroke="#4a3f5c" stroke-width="0.9" />
      <circle cx="68" cy="28" r="2.6" fill="#f8c8dc" stroke="#4a3f5c" stroke-width="0.9" />

      <!-- olhos fechadinhos e felizes -->
      <path
        d="M45 49 Q49 44 53 49"
        fill="none"
        stroke="#3e3548"
        stroke-width="2.2"
        stroke-linecap="round"
      />
      <path
        d="M67 49 Q71 44 75 49"
        fill="none"
        stroke="#3e3548"
        stroke-width="2.2"
        stroke-linecap="round"
      />
      <!-- bochechas -->
      <ellipse cx="44" cy="57" rx="4" ry="2.6" fill="#f4a6c3" />
      <ellipse cx="76" cy="57" rx="4" ry="2.6" fill="#f4a6c3" />
      <!-- nariz e boca -->
      <path d="M58 54 L62 54 L60 56.4 Z" fill="#e79bbe" />
      <path
        d="M56.5 58.5 Q58.3 60.6 60 58.4 Q61.7 60.6 63.5 58.5"
        fill="none"
        stroke="#4a3f5c"
        stroke-width="1"
        stroke-linecap="round"
      />

      <!-- prancheta com checklist -->
      <rect
        x="44"
        y="72"
        width="32"
        height="38"
        rx="4"
        fill="#fffafc"
        stroke="#4a3f5c"
        stroke-width="1.2"
      />
      <rect x="53" y="69" width="14" height="6" rx="2" fill="#a98bd9" />
      <path
        d="M49 82 L51.5 84.5 L55 80"
        fill="none"
        stroke="#6fcfb3"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path d="M58 82 H71" stroke="#cbbfd9" stroke-width="2" stroke-linecap="round" />
      <path
        d="M49 92 L51.5 94.5 L55 90"
        fill="none"
        stroke="#6fcfb3"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path d="M58 92 H69" stroke="#cbbfd9" stroke-width="2" stroke-linecap="round" />
      <rect
        x="49"
        y="99"
        width="6"
        height="6"
        rx="1.5"
        fill="none"
        stroke="#a98bd9"
        stroke-width="1.4"
      />
      <path d="M58 102 H70" stroke="#cbbfd9" stroke-width="2" stroke-linecap="round" />

      <!-- patinhas -->
      <ellipse cx="44" cy="84" rx="5" ry="4" fill="#cfc6dd" stroke="#4a3f5c" stroke-width="1" />
      <ellipse cx="76" cy="84" rx="5" ry="4" fill="#cfc6dd" stroke="#4a3f5c" stroke-width="1" />
    </g>
  </svg>
</template>
