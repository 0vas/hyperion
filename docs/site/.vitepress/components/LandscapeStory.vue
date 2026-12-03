<script setup lang="ts">
import { computed } from 'vue';
import DocIcon from './DocIcon.vue';
const props = defineProps<{ locale: 'es' | 'en' }>();
const copy = {
  es: {
    illustration: 'Ilustración · del chat al trabajo compartido',
    route: 'La historia en cuatro momentos',
    timeline: [
      { number: '01', label: 'El hilo', detail: 'Consulta' },
      { number: '02', label: 'La grieta', detail: 'Encargo' },
      { number: '03', label: 'La memoria', detail: 'Canvas' },
      { number: '04', label: 'El regreso', detail: 'Evidencia' },
    ],
    evolution: 'El recuerdo que vuelve',
    evolutionLead:
      'Días después vuelves al hilo. Hay ideas, versiones y un “sí”, pero falta la historia: qué se decidió, qué cambió y qué sigue.',
    evolutionSteps: [
      {
        number: 'Antes',
        title: 'El chat era el consultor',
        body: 'Preguntabas, explorabas y recibías una respuesta. El hilo guardaba la conversación; bastaba mientras no hubiera trabajo que seguir.',
      },
      {
        number: 'La grieta',
        title: 'La consulta se volvió encargo',
        body: 'Aparecieron un borrador, una persona que debía decidir y una entrega que no podía depender de recordar el chat.',
      },
      {
        number: 'Después',
        title: 'El trabajo adquirió memoria',
        body: 'Hyperion hace visibles objetivo, ruta, decisión y evidencia para que la historia continúe.',
      },
    ],
    chapters: [
      'Capítulo 01 · El hilo abre la historia',
      'Capítulo 02 · El encargo pide una ruta',
      'Capítulo 03 · Alguien puede volver',
    ],
    one: '1. Primero, una consulta.',
    chat: 'En tu chat',
    you: 'Tú',
    agent: 'Agente',
    messages: [
      {
        role: 'you',
        text: 'Usa Hyperion para preparar una propuesta de taller de 90 minutos para 12 personas. Quiero revisar el borrador antes de la versión final.',
      },
      {
        role: 'agent',
        text: 'Organizaré el recorrido en Hyperion y dejaré allí el borrador para tu revisión.',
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
      'La historia empieza donde debe: en el chat. Una respuesta útil todavía no es una instrucción durable.',
    two: '2. Después, el encargo revela la grieta.',
    personRole: 'Decides lo que no se puede delegar.',
    agentRole:
      'Hace el trabajo y cuenta lo ocurrido sin confundir una respuesta con prueba.',
    mapRole: 'Conserva lo que el hilo no estaba hecho para seguir.',
    ask: 'Contexto y criterio',
    report: 'Resultados y hechos',
    record: ['Objetivo', 'Pasos', 'Decisiones', 'Evidencia'],
    secondCaption:
      'Hyperion no sustituye al chat ni crea capacidades. Da al encargo una memoria compartida y un lugar para volver.',
    three: '3. Al decidir, alguien puede volver sin empezar de cero.',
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
      'Puedes volver al chat con el mismo flujo. La decisión y el borrador siguen registrados; no tienes que reconstruir todo lo acordado. El entregable es un documento: no se envía ninguna invitación.',
  },
  en: {
    illustration: 'Illustration · from chat to shared work',
    route: 'The story in four moments',
    timeline: [
      { number: '01', label: 'The thread', detail: 'Question' },
      { number: '02', label: 'The break', detail: 'Assignment' },
      { number: '03', label: 'Memory', detail: 'Canvas' },
      { number: '04', label: 'The return', detail: 'Evidence' },
    ],
    evolution: 'The memory that returns',
    evolutionLead:
      'Days later you return to the thread. There are ideas, versions and a “yes,” but the story is missing: what was decided, what changed and what comes next.',
    evolutionSteps: [
      {
        number: 'Before',
        title: 'Chat was the consultant',
        body: 'You asked, explored and received an answer. The thread held the conversation; that was enough before there was work to follow.',
      },
      {
        number: 'The break',
        title: 'The question became an assignment',
        body: 'A draft appeared, someone needed to decide and a deliverable could not depend on remembering the chat.',
      },
      {
        number: 'After',
        title: 'Work acquired memory',
        body: 'Hyperion makes goal, route, decision and evidence visible so the story can continue.',
      },
    ],
    chapters: [
      'Chapter 01 · The thread opens the story',
      'Chapter 02 · The assignment needs a route',
      'Chapter 03 · Someone can return',
    ],
    one: '1. First, a question.',
    chat: 'In your chat',
    you: 'You',
    agent: 'Agent',
    messages: [
      {
        role: 'you',
        text: 'Use Hyperion to prepare a proposal for a 90-minute workshop for 12 people. I want to review the draft before the final version.',
      },
      {
        role: 'agent',
        text: 'I’ll organize the workflow in Hyperion and leave the draft there for your review.',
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
      'The story starts where it should: in chat. A useful answer is not yet a durable instruction.',
    two: '2. Then the assignment exposes the break.',
    personRole: 'You decide what cannot be delegated.',
    agentRole:
      'Does the work and reports what happened without turning a reply into proof.',
    mapRole: 'Keeps what the thread was not made to follow.',
    ask: 'Context and judgment',
    report: 'Results and facts',
    record: ['Goal', 'Steps', 'Decisions', 'Evidence'],
    secondCaption:
      'Hyperion does not replace chat or invent capability. It gives an assignment shared memory and somewhere to return to.',
    three: '3. Once someone decides, work can return without starting over.',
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
      'You can return to chat with the same workflow. The decision and draft remain recorded; you need not reconstruct everything agreed. The deliverable is a document: no invitations are sent.',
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
        :class="{ 'is-current': index === 1 }"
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
