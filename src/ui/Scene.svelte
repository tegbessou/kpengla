<script lang="ts">
  import type { Weather } from '../domain/weather'

  interface Props {
    weather: Weather
    progress?: number
    diverted?: boolean
    compact?: boolean
  }

  let { weather, progress = 0, diverted = false, compact = false }: Props = $props()

  const cloudCount = $derived({ unknown: 1, clear: 0, cloudy: 2, overcast: 4 }[weather])
  const clouds = [
    { x: 760, y: 70 },
    { x: 560, y: 24 },
    { x: 980, y: 130 },
    { x: 600, y: 130 },
  ]
</script>

<div class={['scene', weather, { compact }]} aria-hidden="true">
  <svg class="land" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice">
    <circle class="sun" cx="900" cy="100" r="46" />
    {#each clouds.slice(0, cloudCount) as cloud}
      <path
        class="cloud"
        transform="translate({cloud.x} {cloud.y})"
        d="M0 46h170c22 0 26-32 2-36-6-1-12 0-16 3C146-14 106-18 92 8 76-6 48 0 46 20 20 14-10 30 0 46z"
      />
    {/each}
    <path class="far" d="M0 290 110 240l80 34 110-46 90 40 80-30 90 44 100-90 46 58 130-150 104 120 70-52 190 150v160H0z" />
    <path class="snow" d="m836 90 46 53-28 14-20-16-34 20-14-18z" />
    <path class="near" d="M0 350 150 290l130 52 170-70 190 74 180-60 150 50 230-66v150H0z" />
    <path class="field" d="M0 392 300 366l420 24 480-30v60H0z" />
  </svg>
  <svg class={['plane', { diverted }]} viewBox="0 0 120 60" style:--progress={progress}>
    <path fill="#fff" d="M4 26 12 4h12l8 18 60 2c14 1 20 6 20 11s-8 9-22 9H34C16 44 6 38 4 26z" />
    <path fill="#16233b" d="M58 23 66 11h16l8 13z" />
    <path fill="#b3261e" d="M42 32h38l-9 7H38zM8 14l4-10h12l4 10z" />
    <path fill="#16233b" d="M112 22h3v26h-3zM56 44h4v7h-4zM88 44h4v7h-4z" />
    <circle fill="#16233b" cx="58" cy="54" r="5" /><circle fill="#16233b" cx="90" cy="54" r="5" />
  </svg>
</div>

<style>
  .scene { position: absolute; inset: 0; overflow: hidden; background: var(--sky); transition: background 0.8s; }
  .clear { --sky: #8ec9e8; }
  .cloudy { --sky: #a9c8d8; }
  .overcast { --sky: #9fb0bc; }
  .unknown { --sky: #c3d9e3; }

  .land { position: absolute; inset: 0; width: 100%; height: 100%; }
  .sun { fill: var(--emphasis); }
  .overcast .sun { opacity: 0; }
  .cloud { fill: #f7fafb; }
  .far { fill: #4c8291; }
  .snow { fill: #fff; }
  .near { fill: #2b5a66; }
  .field { fill: #16233b; }

  .plane {
    position: absolute;
    width: clamp(76px, 11vw, 132px);
    left: calc(5% + var(--progress) * 72%);
    top: 80%;
    transition: left 0.9s ease-in-out, top 0.9s ease-in-out;
  }
  .compact .plane { top: 26%; width: 84px; }
  .plane.diverted { top: 56%; }
</style>
