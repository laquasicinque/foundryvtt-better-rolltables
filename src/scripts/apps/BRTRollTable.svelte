<script>
    import ApplicationForm from "../../components/ApplicationForm.svelte";
    import FormGroup from "../../components/FormGroup.svelte";


const localize = game.i18n.localize
</script>


<ApplicationForm>
    <header class="sheet-header flexrow">
        <img src={data.img} data-edit="img" title={data.name} height="64" width="64"/>
        <h1 class="name">
            <input type="text" name="name" value={data.name} placeholder={localize('Name')} />
        </h1>
    </header>
    <FormGroup label={localize('better-rolltables.CurrencyLoot')}>

    </FormGroup>
</ApplicationForm>
