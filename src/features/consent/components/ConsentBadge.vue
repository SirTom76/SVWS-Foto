<script setup lang="ts">
import { ref, watch } from 'vue';
import { useConsentStatus } from '../composables/useConsentStatus';
import { usePersonModeStore } from '@/stores/person-mode.store';
import type { ConsentStatus } from '../services/consent.service';

const props = defineProps<{ idPerson: number }>();

const consent = useConsentStatus();
const mode = usePersonModeStore();
const status = ref<ConsentStatus>('unknown');

/** Icon und Farbe je Einwilligungsstatus. */
const ICONS: Readonly<Record<ConsentStatus, { icon: string; color: string }>> = {
  granted: { icon: 'pi pi-check-circle', color: 'var(--p-green-500, #22c55e)' },
  denied: { icon: 'pi pi-times-circle', color: 'var(--p-red-500, #ef4444)' },
  notAsked: { icon: 'pi pi-question-circle', color: 'var(--p-yellow-500, #eab308)' },
  unknown: { icon: 'pi pi-minus-circle', color: 'var(--p-text-muted-color, #9ca3af)' },
};

// `version` steigt, wenn die gewählte Einwilligungsart wechselt — dann muss
// auch eine unveränderte Person neu bewertet werden. Der Modus zählt mit:
// dieselbe Kennung meint in der anderen Liste jemand anderen.
watch(
  [(): number => props.idPerson, (): typeof mode.modus => mode.modus, consent.version],
  async ([id, modus]) => {
    if (!consent.isReady.value) {
      await consent.init().catch(() => undefined);
    }
    status.value = await consent
      .getStatus(id as number, modus as typeof mode.modus)
      .catch(() => 'unknown' as const);
  },
  { immediate: true }
);
</script>

<template>
  <i
    :class="ICONS[status].icon"
    :style="{ color: ICONS[status].color }"
    :title="consent.describe(status)"
    :aria-label="consent.describe(status)"
  />
</template>
