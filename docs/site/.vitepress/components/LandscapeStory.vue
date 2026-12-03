<script setup lang="ts">
import { computed } from 'vue';
import DocIcon from './DocIcon.vue';
const props = defineProps<{ locale: 'es' | 'en' }>();
const copy = {
  es: {
    illustration: 'Ilustración · del chat al trabajo compartido',
    route: 'De la conversación al proceso, en cuatro momentos',
    timeline: [
      { number: '2022', label: 'La llegada', detail: 'Consultar' },
      { number: '02', label: 'La costumbre', detail: 'Chat' },
      { number: '03', label: 'El cambio', detail: 'Ejecutar' },
      { number: '04', label: 'La pregunta', detail: 'Interfaz' },
    ],
    evolution: 'La historia de una interfaz',
    evolutionLead:
      'El chat acercó la IA. La pregunta aparece cuando el hilo carga con trabajo.',
    evolutionSteps: [
      {
        number: '2022',
        title: 'La IA llegó como una conversación',
        body: 'Preguntar, recibir una respuesta y seguir pensando: así la IA se volvió cotidiana.',
      },
      {
        number: 'La costumbre',
        title: 'El chat se volvió la forma por defecto',
        body: 'Para explorar, pedimos propuestas, revisiones y planes en el mismo hilo.',
      },
      {
        number: 'El cambio',
        title: 'El encargo empezó a ejecutar',
        body: 'Con pasos, espera, decisión o entrega, el equipo necesita un mapa compartido.',
      },
    ],
    chapters: [
      'Capítulo 01 · La conversación',
      'Capítulo 02 · El encargo',
      'Capítulo 03 · Otra interfaz',
    ],
    one: '1. En 2022, conversar fue la manera de conocer la IA.',
    chat: 'En tu chat',
    you: 'Tú',
    agent: 'Agente',
    messages: [
      {
        role: 'you',
        text: 'Prepara un taller de 90 minutos para 12 personas. Revisaré el borrador antes de finalizar.',
      },
      {
        role: 'agent',
        text: 'Organizaré el recorrido en Hyperion y dejaré el borrador para tu revisión.',
      },
    ],
    map: 'En Hyperion',
    goal: 'Propuesta de taller',
    brief: '12 personas · 90 minutos',
    steps: ['Preparar borrador', 'Tu revisión', 'Versión final'],
    states: [
      'Agente · resultado registrado',
      'Tú · decisión pendiente',
      'Agente · espera tu aprobación',
    ],
    firstCaption:
      'El chat abre la historia. Una respuesta útil aún no es trabajo que un equipo pueda seguir.',
    two: '2. Con el tiempo, una consulta se convirtió en un encargo.',
    personRole: 'Decides lo que no se delega.',
    agentRole: 'Hace el trabajo y registra los hechos.',
    mapRole: 'Conserva el proceso.',
    ask: 'Contexto y criterio',
    report: 'Resultados y hechos',
    record: ['Objetivo', 'Pasos', 'Decisiones', 'Evidencia'],
    secondCaption:
      'Hyperion no sustituye al chat ni crea capacidades. Propone separar conversación, ejecución y decisión para conservar memoria compartida.',
    three: '3. Hyperion explora un lugar para el trabajo que continúa.',
    before: '01 · El punto de espera',
    after: '02 · La historia continúa',
    draft: 'Borrador del taller',
    final: 'Propuesta de taller',
    draftNote: 'Agenda y actividades para revisar',
    finalNote: 'Versión final · resultado registrado',
    lines: [
      'Objetivo del taller',
      'Agenda de 90 minutos',
      'Materiales del equipo',
    ],
    decision: 'La decisión queda con la persona',
    question: '¿Este borrador funciona para tu equipo?',
    waiting:
      'Mientras decides, la versión final espera. El silencio no es aprobación.',
    resume: 'Continúa desde el borrador que revisamos.',
    handoff:
      'Después de tu aprobación, el agente activo lee el estado y prepara la versión final.',
    thirdCaption:
      'Puedes volver al chat sin reconstruir el hilo entero. Decisión y borrador permanecen registrados; el entregable es un documento, no una invitación.',
  },
  en: {
    illustration: 'Illustration · from chat to shared work',
    route: 'From conversation to process, in four moments',
    timeline: [
      { number: '2022', label: 'Arrival', detail: 'Consulting' },
      { number: '02', label: 'The habit', detail: 'Chat' },
      { number: '03', label: 'The change', detail: 'Execution' },
      { number: '04', label: 'The question', detail: 'Interface' },
    ],
    evolution: 'The history of an interface',
    evolutionLead:
      'Chat brought AI close. The question appears when the thread carries the work.',
    evolutionSteps: [
      {
        number: '2022',
        title: 'AI arrived as a conversation',
        body: 'Ask, receive an answer and keep thinking: chat made AI feel everyday.',
      },
      {
        number: 'The habit',
        title: 'Chat became the default form',
        body: 'Because it worked for exploration, we asked for proposals, reviews and plans in the same thread.',
      },
      {
        number: 'The change',
        title: 'The assignment started to execute',
        body: 'With steps, a wait, a decision or a deliverable, a team needs a shared map.',
      },
    ],
    chapters: [
      'Chapter 01 · The conversation',
      'Chapter 02 · The assignment',
      'Chapter 03 · Another interface',
    ],
    one: '1. In 2022, conversation was how we came to know AI.',
    chat: 'In your chat',
    you: 'You',
    agent: 'Agent',
    messages: [
      {
        role: 'you',
        text: 'Prepare a 90-minute workshop for 12 people. I will review the draft before finalizing.',
      },
      {
        role: 'agent',
        text: 'I’ll organize the work in Hyperion and leave the draft for your review.',
      },
    ],
    map: 'In Hyperion',
    goal: 'Workshop proposal',
    brief: '12 people · 90 minutes',
    steps: ['Prepare a draft', 'Your review', 'Final version'],
    states: [
      'Agent · result recorded',
      'You · decision pending',
      'Agent · awaits your approval',
    ],
    firstCaption:
      'Chat opens the story. A useful answer is not yet work a team can follow.',
    two: '2. Over time, a question became an assignment.',
    personRole: 'You decide what cannot be delegated.',
    agentRole: 'Does the work and records the facts.',
    mapRole: 'Keeps the process.',
    ask: 'Context and judgment',
    report: 'Results and facts',
    record: ['Goal', 'Steps', 'Decisions', 'Evidence'],
    secondCaption:
      'Hyperion does not replace chat or invent capability. It proposes separating conversation, execution and decision to keep shared memory.',
    three: '3. Hyperion explores a place for work that continues.',
    before: '01 · The waiting point',
    after: '02 · The story continues',
    draft: 'Workshop draft',
    final: 'Workshop proposal',
    draftNote: 'Agenda and activities to review',
    finalNote: 'Final version · recorded result',
    lines: ['Workshop goal', '90-minute agenda', 'Team materials'],
    decision: 'The decision stays with the person',
    question: 'Does this draft work for your team?',
    waiting:
      'While you decide, the final version waits. Silence is not approval.',
    resume: 'Continue from the draft we reviewed.',
    handoff:
      'After your approval, the active agent reads the state and prepares the final version.',
    thirdCaption:
      'You can return to chat without reconstructing the whole thread. The decision and draft remain recorded; the deliverable is a document, not an invitation.',
  },
};
const c = computed(() => copy[props.locale]);
</script>

<template>
  <div class="landscape-story">
    <ol class="ls-story-rail" :aria-label="c.route">
      <li
        v-for="(moment, index) in c.timeline"
        :key="moment.number"
        :class="{ 'is-current': index === 3 }"
      >
        <span>{{ moment.number }}</span>
        <strong>{{ moment.label }}</strong>
        <small>{{ moment.detail }}</small>
      </li>
    </ol>
    <section class="ls-evolution" aria-labelledby="ls-evolution">
      <div class="ls-evolution-intro">
        <p class="ls-illustration-label">{{ c.evolution }}</p>
        <h2 id="ls-evolution">{{ c.evolutionLead }}</h2>
      </div>
      <ol>
        <li v-for="(step, index) in c.evolutionSteps" :key="step.number">
          <span class="ls-evolution-number">{{ step.number }}</span>
          <div>
            <h3>{{ step.title }}</h3>
            <p>{{ step.body }}</p>
          </div>
          <DocIcon
            v-if="index < c.evolutionSteps.length - 1"
            class="ls-evolution-arrow"
            name="arrow"
            aria-hidden="true"
          />
        </li>
      </ol>
    </section>
    <section aria-labelledby="ls-conversation">
      <h2 id="ls-conversation">{{ c.one }}</h2>
      <figure class="ls-scene ls-conversation">
        <div class="ls-illustration-label">
          {{ c.chapters[0] }} · {{ c.illustration }}
        </div>
        <div class="ls-pair">
          <div class="ls-chat">
            <h3><DocIcon name="chat" />{{ c.chat }}</h3>
            <div
              v-for="message in c.messages"
              :key="message.role"
              class="ls-chat-message"
              :class="{ 'is-agent': message.role === 'agent' }"
            >
              <span>{{ message.role === 'agent' ? c.agent : c.you }}</span>
              <p>{{ message.text }}</p>
            </div>
          </div>
          <div class="ls-map">
            <span class="ls-map-orbit" aria-hidden="true"></span>
            <h3><DocIcon name="flow" />{{ c.map }}</h3>
            <div class="ls-goal">
              <strong>{{ c.goal }}</strong
              ><span>{{ c.brief }}</span>
            </div>
            <ol class="ls-work-map">
              <li
                v-for="(step, index) in c.steps"
                :key="step"
                :class="{ 'is-review': index === 1 }"
              >
                <span class="ls-node" aria-hidden="true"
                  ><DocIcon
                    :name="
                      index === 0 ? 'check' : index === 1 ? 'user' : 'pause'
                    "
                /></span>
                <div>
                  <strong>{{ step }}</strong
                  ><span>{{ c.states[index] }}</span>
                </div>
              </li>
            </ol>
          </div>
        </div>
        <figcaption>{{ c.firstCaption }}</figcaption>
      </figure>
    </section>
    <section aria-labelledby="ls-relationship">
      <h2 id="ls-relationship">{{ c.two }}</h2>
      <figure class="ls-scene ls-relationship">
        <div class="ls-illustration-label">
          {{ c.chapters[1] }} · {{ c.illustration }}
        </div>
        <div class="ls-orbit ls-orbit-one" aria-hidden="true"></div>
        <div class="ls-orbit ls-orbit-two" aria-hidden="true"></div>
        <ol class="ls-roles">
          <li>
            <div class="ls-role-symbol"><DocIcon name="user" /></div>
            <h3>{{ c.you }}</h3>
            <p>{{ c.personRole }}</p>
            <div class="ls-connector">
              <span>{{ c.ask }}</span
              ><DocIcon name="arrow" />
            </div>
          </li>
          <li>
            <div class="ls-role-symbol"><DocIcon name="chat" /></div>
            <h3>Chat + {{ c.agent.toLowerCase() }}</h3>
            <p>{{ c.agentRole }}</p>
            <div class="ls-connector">
              <span>{{ c.report }}</span
              ><DocIcon name="data" />
            </div>
          </li>
          <li>
            <div class="ls-role-symbol is-map"><DocIcon name="flow" /></div>
            <h3>Hyperion</h3>
            <p>{{ c.mapRole }}</p>
            <ul class="ls-record">
              <li v-for="item in c.record" :key="item">
                <DocIcon name="check" />{{ item }}
              </li>
            </ul>
          </li>
        </ol>
        <figcaption>{{ c.secondCaption }}</figcaption>
      </figure>
    </section>
    <section aria-labelledby="ls-return">
      <h2 id="ls-return">{{ c.three }}</h2>
      <figure class="ls-scene ls-return">
        <div class="ls-illustration-label">
          {{ c.chapters[2] }} · {{ c.illustration }}
        </div>
        <div class="ls-continuity-line" aria-hidden="true">
          <i></i><i></i><i></i>
        </div>
        <div class="ls-chapters">
          <div class="ls-chapter">
            <h3>{{ c.before }}</h3>
            <div class="ls-document">
              <span class="ls-paper-corner" aria-hidden="true"></span
              ><strong>{{ c.draft }}</strong>
              <p>{{ c.draftNote }}</p>
              <div class="ls-paper-lines" aria-hidden="true">
                <i></i><i></i><i></i>
              </div>
            </div>
            <div class="ls-decision">
              <DocIcon name="user" />
              <div>
                <strong>{{ c.decision }}</strong>
                <p>{{ c.question }}</p>
              </div>
            </div>
            <p class="ls-wait"><DocIcon name="pause" />{{ c.waiting }}</p>
          </div>
          <div class="ls-chapter">
            <h3>{{ c.after }}</h3>
            <blockquote class="ls-resume">
              <DocIcon name="chat" />
              <p>{{ c.resume }}</p>
            </blockquote>
            <p class="ls-handoff">{{ c.handoff }}</p>
            <div class="ls-document is-final">
              <span class="ls-paper-corner" aria-hidden="true"></span
              ><strong>{{ c.final }}</strong>
              <p>{{ c.finalNote }}</p>
              <ul>
                <li v-for="line in c.lines" :key="line">{{ line }}</li>
              </ul>
            </div>
          </div>
        </div>
        <figcaption>{{ c.thirdCaption }}</figcaption>
      </figure>
    </section>
  </div>
</template>
