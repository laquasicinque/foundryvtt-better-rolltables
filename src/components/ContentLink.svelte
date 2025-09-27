<script lang="ts">

    const { uuid }: {uuid: string} = $props()

    let doc = $state()

    $effect(() => {
        uuid;

        (async () => {
            doc = await fromUuid(uuid)
        })()
    })

    let el = $derived.by(() => {
        if (doc) {
            if(doc.documentName) return doc
        }
    })
</script>

<a
    class="content-link"
    draggable="true"
    data-link
    data-uuid="Actor.cdH0Rw7GPb1H7umv"
    data-id="cdH0Rw7GPb1H7umv"
    data-type="Actor"
    data-tooltip="Actor"
    data-tooltip-text="Non-Player Character Actor"><i class="fa-solid fa-user" inert></i>Adult Black Dragon</a
>
