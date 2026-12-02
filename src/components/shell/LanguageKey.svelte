<script lang="ts">
  /** The language key: shows the language a press switches to. */
  import Key from '../../lib/ui/Key.svelte'
  import { i18n } from '../../lib/i18n/i18n.svelte'
</script>

<span data-no-i18n>
  <Key
    variant="quiet"
    aria-label={i18n.lang === 'zh' ? 'Switch to English' : '切换到中文'}
    title={i18n.lang === 'zh' ? 'English' : '中文'}
    onclick={() => i18n.set(i18n.lang === 'zh' ? 'en' : 'zh')}
  >
    {i18n.lang === 'zh' ? 'EN' : '中文'}
  </Key>
</span>
