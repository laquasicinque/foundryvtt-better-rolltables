<script lang="ts">
    import ProseMirror, {type ProseMirrorEvent} from '../../components/ProseMirror.svelte'

    type Props = {result: string}

    let {result}: Props = $props()
</script>

<form autocomplete="off">
    <ProseMirror target="text" owner editable>{result}</ProseMirror>
</form>
