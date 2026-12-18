<script setup lang="ts">
// Logo aplikace – glóbus rozdělený na modrou (lepší) a oranžovou (horší) polovinu,
// s tmavou značkou vybrané země. Bez pozadí.
</script>

<template>
  <svg viewBox="0 0 32 32" role="img" aria-label="Logo">
    <rect width="32" height="32" rx="8" fill="var(--text)" />
    <g transform="translate(16 16)">
      <path d="M0 -9 A9 9 0 0 0 0 9 Z" fill="#c2560c" />
      <path d="M0 -9 A9 9 0 0 1 0 9 Z" fill="#3d7fc4" />
      <g fill="none" stroke="var(--bar)" stroke-opacity="0.55" stroke-width="1">
        <ellipse rx="9" ry="3.4" />
        <ellipse rx="3.6" ry="9" />
      </g>
      <circle cx="3.6" cy="-3" r="2.4" fill="var(--bar)" />
    </g>
  </svg>
</template>
