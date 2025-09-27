<script lang="ts">
    import { Iter } from "it-al";
    import type { Snippet } from "svelte";

    type Tab = {
        name: string;
        label: string;
        icon: string;
    };

    let activeTab = $state();

    let { tabs, ...rest }: { tabs: Tab[] } & Record<`tab_${string}`, Snippet<{ active: boolean }>> = $props();

    let snippets = $derived(
        Iter.fromEntries(rest)
            .filter(([key]) => key.startsWith("tab_"))
            .map(([key, val]) => [key.slice(4), val])
            .collect(Object.fromEntries),
    );

    $effect(() => {
        if (!activeTab || !tabs.find((tab) => tab.name === activeTab)) activeTab = tabs[0].name;
    });
</script>

<nav class="sheet-tabs tabs">
    {#each tabs as tab, index (tab.name)}
        <a class={{ active: index === 0 }} data-tab={tab.name} onclick={() => activeTab = tab.name}>
            <i class={tab.icon} inert></i>
            <span>{tab.label}</span>
        </a>
    {/each}
</nav>
<div class="tab-content-container">
{#each tabs as tab}
    {#if tab.name in snippets}
        {@render snippets[tab.name]({ active: tab.name === activeTab })}
    {/if}
{/each}
</div>

<style>
    .tab-content-container {
        overflow: auto;
        flex: 1;
    }
</style>
