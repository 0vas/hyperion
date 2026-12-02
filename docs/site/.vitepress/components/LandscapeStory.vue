<script setup lang="ts">
import { computed } from 'vue';
import DocIcon from './DocIcon.vue';
const props = defineProps<{ locale: 'es' | 'en' }>();
const copy = {
  es: {
    illustration: 'Ilustración · del chat al trabajo compartido',
    route: 'La historia en cuatro momentos',
    timeline: [
      { number: '01', label: 'Consultas', detail: 'Chat' },
      { number: '02', label: 'Encargas', detail: 'Objetivo' },
      { number: '03', label: 'Gobiernas', detail: 'Canvas' },
      { number: '04', label: 'Entregas', detail: 'Evidencia' },
    ],
    evolution: 'Cuando cambia el tipo de trabajo',
    evolutionLead:
      'El chat sigue siendo el lugar para pensar. Hyperion entra cuando una conversación necesita convertirse en trabajo que avanza y deja rastro.',
    evolutionSteps: [
      {
        number: 'Antes',
        title: 'Conversar con un consultor',
        body: 'Preguntas, exploras y recibes una respuesta. El contexto vive en el hilo.',
      },
      {
        number: 'Umbral',
        title: 'Aparece una responsabilidad',
        body: 'Una entrega, varios pasos, una acción externa o una decisión humana ya no caben bien en una sola respuesta.',
      },
      {
        number: 'Ahora',
        title: 'Ejecutar con un registro',
        body: 'El agente trabaja; Hyperion conserva objetivo, estado, decisiones y evidencia para revisar o retomar.',
      },
    ],
    chapters: [
      'Capítulo 01 · La intención',
      'Capítulo 02 · La ruta visible',
      'Capítulo 03 · La decisión y el regreso',
    ],
    one: '1. Empieza con la petición real, en el chat.',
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
      'El chat abre la conversación. Hyperion deja una ruta que puedes revisar, orientar y retomar.',
    two: '2. Convierte la petición en una ruta que puedes ver.',
    personRole: 'Defines el objetivo y decides los puntos humanos.',
    agentRole: 'Explora, ejecuta y comunica lo que sí ocurrió.',
    mapRole: 'Hace visible el proceso que el chat no debería perder.',
    ask: 'Intención y matices',
    report: 'Estado y resultados',
    record: ['Objetivo', 'Pasos', 'Decisiones', 'Evidencia'],
    secondCaption:
      'Hyperion acompaña al chat: no sustituye al modelo ni crea capacidades. Aporta una memoria compartida para el trabajo real.',
    three: '3. Pausa para la decisión humana y retoma desde el registro.',
    before: '01 · Revisas',
    after: '02 · Retomas',
    draft: 'Borrador del taller',
    final: 'Propuesta de taller',
    draftNote: 'Agenda y actividades para revisar',
    finalNote: 'Versión final · resultado registrado',
    lines: [
      'Objetivo del taller',
      'Agenda de 90 minutos',
      'Materiales del equipo',
    ],
    decision: 'Tu decisión, en el canvas',
    question: '¿Este borrador funciona para tu equipo?',
    waiting:
      'Mientras decides, la versión final espera. El silencio no es aprobación.',
    resume: 'Retoma la propuesta con este flujo.',
    handoff:
      'Después de tu aprobación, el agente activo lee el estado y prepara la versión final.',
    thirdCaption:
      'Puedes volver al chat con el mismo flujo. La decisión y el borrador siguen registrados; no tienes que reconstruir todo lo acordado. El entregable es un documento: no se envía ninguna invitación.',
  },
  en: {
    illustration: 'Illustration · from chat to shared work',
    route: 'The story in four moments',
    timeline: [
      { number: '01', label: 'Consult', detail: 'Chat' },
      { number: '02', label: 'Commission', detail: 'Goal' },
      { number: '03', label: 'Govern', detail: 'Canvas' },
      { number: '04', label: 'Deliver', detail: 'Evidence' },
    ],
    evolution: 'When the kind of work changes',
    evolutionLead:
      'Chat remains the place to think. Hyperion enters when a conversation needs to become work that moves forward and leaves a record.',
    evolutionSteps: [
      {
        number: 'Before',
        title: 'Talk to a consultant',
        body: 'You ask, explore and receive an answer. The context lives in the thread.',
      },
      {
        number: 'Threshold',
        title: 'Responsibility appears',
        body: 'A deliverable, several steps, an external action or a human decision no longer fit in a single reply.',
      },
      {
        number: 'Now',
        title: 'Execute with a record',
        body: 'The agent works; Hyperion preserves the goal, state, decisions and evidence to review or resume.',
      },
    ],
    chapters: [
      'Chapter 01 · The intent',
      'Chapter 02 · The visible path',
      'Chapter 03 · The decision and return',
    ],
    one: '1. Start with the real request, in chat.',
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
      'Chat opens the conversation. Hyperion leaves a route you can review, guide and resume.',
    two: '2. Turn the request into a path you can see.',
    personRole: 'You set the goal and make human decisions.',
    agentRole: 'Explores, executes and reports what actually happened.',
    mapRole: 'Makes the process visible instead of letting chat lose it.',
    ask: 'Intent and nuance',
    report: 'State and results',
    record: ['Goal', 'Steps', 'Decisions', 'Evidence'],
    secondCaption:
      'Hyperion accompanies chat: it does not replace the model or invent capability. It provides shared memory for real work.',
    three: '3. Pause for the human choice, then resume from the record.',
    before: '01 · Review',
    after: '02 · Resume',
    draft: 'Workshop draft',
    final: 'Workshop proposal',
    draftNote: 'Agenda and activities to review',
    finalNote: 'Final version · recorded result',
    lines: ['Workshop goal', '90-minute agenda', 'Team materials'],
    decision: 'Your decision, on the canvas',
    question: 'Does this draft work for your team?',
    waiting:
      'While you decide, the final version waits. Silence is not approval.',
    resume: 'Resume the proposal using this workflow.',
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
