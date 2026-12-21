<script lang="ts">
  import Catalog from './Catalog.svelte'
  import Landing from './landing/Landing.svelte'
  let home = $state(!location.hash)
  function navigate() {
    const next = !location.hash
    if (home !== next) window.scrollTo(0,0)
    home = next
  }
</script>

<svelte:window onhashchange={navigate} />
{#if home}
  <Landing />
{:else}
  <Catalog />
{/if}
