<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, watch } from 'vue';
import { useData, useRoute, withBase } from 'vitepress';
import GuideShot from './GuideShot.vue';
const props = defineProps<{
  kind: 'start' | 'canvas' | 'connect' | 'resume';
}>();
const { lang } = useData();
const route = useRoute();
const en = computed(() => lang.value !== 'es');
const copy = computed(() => {
  const es = {
    start: {
      eyebrow: '01 / Empieza aquí',
      title: 'Del objetivo al primer paso',
      intro:
        'Conecta tu herramienta una vez. Después, pide el resultado que necesitas y participa solo cuando el flujo te lo indique.',
      steps: [
        [
          'Conecta',
          'En Menú → Conexiones, revisa tu herramienta. Reiníciala tras configurar y abre un chat nuevo.',
        ],
        [
          'Pide',
          'Escribe: «Usa Hyperion para preparar una guía de bienvenida a mi proyecto». Abre el enlace que te comparta el agente.',
        ],
        [
          'Decide',
          'Busca Tu turno. Abre la tarea, responde y guarda. La elección queda registrada en el flujo.',
        ],
      ],
      scene: 'overview',
      alt: 'Canvas con tres tareas: Elegir el público requiere respuesta; Preparar el borrador y Revisar la guía esperan.',
      caption: 'Un plan visible, una tarea que te necesita',
      note: 'Necesitas un agente conectado. La vista del canvas no realiza el trabajo por sí sola.',
      next: 'usar-el-flujo',
      nextLabel: 'Aprende a leer el canvas',
    },
    canvas: {
      eyebrow: '02 / En el día a día',
      title: 'Mira, decide y revisa',
      intro:
        'El canvas muestra el estado registrado. Selecciona un paso para ver su pregunta, sus datos y el resultado, sin perder el mapa.',
      steps: [
        [
          'Ubícate',
          'Lee el texto del estado, no solo el color. Tu turno indica una decisión humana; En curso indica que el agente registró un inicio.',
        ],
        [
          'Responde',
          'Abre la tarea. Resultado muestra la pregunta, el contexto y lo que ocurrirá después. Guarda tu elección cuando estés listo.',
        ],
        [
          'Comprueba',
          'Revisa I/O, Logs y Artefactos. Una animación o una conexión no demuestran que el trabajo terminó.',
        ],
      ],
      scene: 'decision',
      alt: 'Panel Resultado abierto junto al canvas con la pregunta ¿Para quién es la guía?, un selector Público y Guardar elección.',
      caption: 'La decisión vive junto al paso que la necesita',
      note: 'En una ventana estrecha, Resultado aparece como hoja inferior. Escape vuelve al canvas sin responder por ti.',
      next: 'reanudacion',
      nextLabel: 'Si el flujo espera, continúa aquí',
    },
    connect: {
      eyebrow: '03 / Una sola configuración',
      title: 'Configurar no es lo mismo que estar conectado',
      intro:
        'Hyperion conserva el proceso; tu herramienta de IA ejecuta el trabajo. Comprueba cada capa antes de empezar.',
      steps: [
        [
          'Revisa la configuración',
          'Abre Menú → Conexiones y elige tu herramienta. Un conflicto no se reemplaza sin tu confirmación.',
        ],
        [
          'Carga las herramientas',
          'Reinicia el cliente y abre un chat nuevo. En Claude Code, registra MCP aparte de la skill y verifica con /mcp.',
        ],
        [
          'Prueba una lectura',
          'Pide al agente listar los flujos con hyperion_list_runs. Una llamada correcta confirma más que un archivo de configuración.',
        ],
      ],
      scene: 'connections',
      alt: 'Conexiones muestra Codex en conflicto, Cursor configurado localmente y otras herramientas sin configurar o sin comprobar; inventario sintético.',
      caption: 'Estados distintos, comprobaciones distintas',
      note: 'Disponible localmente no significa autenticado. MCP no despierta un chat cerrado y los proveedores no tienen capacidades equivalentes.',
      next: 'primeros-pasos',
      nextLabel: 'Crea tu primer flujo',
    },
    resume: {
      eyebrow: '04 / Cuando el trabajo espera',
      title: 'Tu respuesta no se pierde',
      intro:
        'Guardar una decisión y reactivar a un agente son cosas distintas. Mira el estado antes de enviar otra petición.',
      steps: [
        [
          'Si el agente está esperando',
          'Una llamada hyperion_wait activa puede recibir tu respuesta en ese mismo turno. Comprueba el avance real del paso.',
        ],
        [
          'Si el chat terminó',
          'Sin un conector durable registrado, usa Copiar continuación. Pega el mensaje en el chat conectado; no repitas la respuesta.',
        ],
        [
          'Si hay un conector durable',
          'Comprueba su estado en el canvas. Requiere sesión real y worker instalado. Una entrega incierta se reconcilia antes de reintentar.',
        ],
      ],
      scene: 'resume',
      alt: 'Elegir el público está completado; el aviso confirma la elección guardada, Preparar el borrador está listo y aparece Continuar desde el chat.',
      caption: 'Respuesta guardada; falta retomar desde el chat',
      note: 'Una sesión ACP local viva y compatible puede recibir una continuación de Desktop. Los conectores nativos para despertar sesiones cerradas siguen pendientes. Entrega no equivale a ejecución.',
      next: 'integraciones',
      nextLabel: 'Revisa los límites de tu conexión',
    },
  };
  const english = {
    start: {
      eyebrow: '01 / Start here',
      title: 'From a goal to the first step',
      intro:
        'Connect your tool once. Then ask for the result you need and take part when the workflow needs you.',
      steps: [
        [
          'Connect',
          'In Menu → Connections, check your tool. Restart it after setup and open a new chat.',
        ],
        [
          'Ask',
          'Write: “Use Hyperion to prepare a welcome guide for my project.” Open the link shared by the agent.',
        ],
        [
          'Decide',
          'Find Your turn. Open the task, answer and save. Your choice becomes part of the workflow.',
        ],
      ],
      scene: 'overview',
      alt: 'Canvas with three tasks: Choose the audience needs an answer; Prepare the draft and Review the guide are waiting.',
      caption: 'A visible plan, one task that needs you',
      note: 'You need a connected agent. The canvas does not perform the work by itself.',
      next: 'usar-el-flujo',
      nextLabel: 'Learn to read the canvas',
    },
    canvas: {
      eyebrow: '02 / Everyday use',
      title: 'Look, decide and review',
      intro:
        'The canvas shows recorded state. Select a step to see its question, data and result without losing the map.',
      steps: [
        [
          'Find your place',
          'Read the status text, not just the color. Your turn means a human decision; In progress means the agent recorded a start.',
        ],
        [
          'Answer',
          'Open the task. Result shows the question, context and what happens next. Save your choice when you are ready.',
        ],
        [
          'Check the evidence',
          'Review I/O, Logs and Artifacts. An animation or connection does not prove that work is complete.',
        ],
      ],
      scene: 'decision',
      alt: 'Result panel beside the canvas asks Who is the guide for?, with an Audience selector and Save choice.',
      caption: 'The decision sits beside the step that needs it',
      note: 'In a narrow window, Result becomes a bottom sheet. Escape returns to the canvas without answering for you.',
      next: 'reanudacion',
      nextLabel: 'If the workflow is waiting, continue here',
    },
    connect: {
      eyebrow: '03 / One-time setup',
      title: 'Configured is not the same as connected',
      intro:
        'Hyperion keeps the process; your AI tool performs the work. Check each layer before you begin.',
      steps: [
        [
          'Check configuration',
          'Open Menu → Connections and select your tool. A conflict is not replaced without your confirmation.',
        ],
        [
          'Load the tools',
          'Restart the client and open a new chat. In Claude Code, register MCP separately from the skill and check with /mcp.',
        ],
        [
          'Try a read-only call',
          'Ask the agent to list workflows with hyperion_list_runs. A successful call confirms more than a configuration file.',
        ],
      ],
      scene: 'connections',
      alt: 'Connections shows Codex in conflict, Cursor configured locally, and other tools not configured or not checked; synthetic inventory.',
      caption: 'Different states, different checks',
      note: 'Available locally does not mean authenticated. MCP does not wake a closed chat, and providers do not have equivalent capabilities.',
      next: 'primeros-pasos',
      nextLabel: 'Create your first workflow',
    },
    resume: {
      eyebrow: '04 / When work is waiting',
      title: 'Your answer is not lost',
      intro:
        'Saving a decision and waking an agent are different things. Read the status before sending another request.',
      steps: [
        [
          'If the agent is waiting',
          'An active hyperion_wait call can receive your answer in the same turn. Check for real progress on the step.',
        ],
        [
          'If the chat ended',
          'Without a registered durable connector, use Copy continuation. Paste it into the connected chat; do not repeat your answer.',
        ],
        [
          'If there is a durable connector',
          'Check its canvas status. It needs a real session and installed worker. Reconcile uncertain delivery before retrying.',
        ],
      ],
      scene: 'resume',
      alt: 'Choose the audience is completed; the notice confirms the saved choice, Prepare the draft is ready and Continue from chat is available.',
      caption: 'Answer saved; continue from the chat',
      note: 'A matching live local ACP session may receive a Desktop continuation. Native connectors to wake closed sessions are still pending. Delivery is not execution.',
      next: 'integraciones',
      nextLabel: 'Check the limits of your connection',
    },
  };
  return (en.value ? english : es)[props.kind];
});
// Keep existing deep links usable after moving detailed reference into native
// disclosure controls. Opening a hash never performs a product action.
async function revealHash() {
  await nextTick();
  if (!location.hash) return;
  let id: string;
  try {
    id = decodeURIComponent(location.hash.slice(1));
  } catch {
    return;
  }
  const target = document.getElementById(id);
  if (!target) return;
  let parent = target.parentElement;
  while (parent) {
    if (parent instanceof HTMLDetailsElement) parent.open = true;
    parent = parent.parentElement;
  }
  target.scrollIntoView({ behavior: 'instant', block: 'start' });
}
onMounted(() => {
  void revealHash();
  window.addEventListener('hashchange', revealHash);
});
onUnmounted(() => window.removeEventListener('hashchange', revealHash));
watch(
  () => [route.path, route.hash],
  () => {
    void revealHash();
  },
);
</script>
<template>
  <section class="guide-start" :aria-label="copy.title">
    <p class="guide-kicker">{{ copy.eyebrow }}</p>
    <h2>{{ copy.title }}</h2>
    <p class="guide-lead">{{ copy.intro }}</p>
    <GuideShot :scene="copy.scene" :alt="copy.alt" :caption="copy.caption" />
    <ol class="guide-route">
      <li v-for="(step, index) in copy.steps" :key="step[0]">
        <span class="guide-number" aria-hidden="true">{{ index + 1 }}</span>
        <div>
          <h3>{{ step[0] }}</h3>
          <p>{{ step[1] }}</p>
        </div>
      </li>
    </ol>
    <p class="guide-boundary">
      <strong>{{ en ? 'Keep in mind' : 'Ten presente' }}</strong>{{ copy.note }}
    </p>
    <a
      class="guide-next"
      :href="withBase(`${en ? '/en' : ''}/guia/${copy.next}.html`)"
      >{{ copy.nextLabel }} <span aria-hidden="true">→</span></a
    >
  </section>
</template>
