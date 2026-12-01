<script setup lang="ts">
import { computed } from 'vue';
import DocIcon from './DocIcon.vue';
const props = defineProps<{ locale: 'es' | 'en' }>();
const copy = {
  es: {
    illustration: 'Ilustración · una propuesta de taller',
    one: 'Una idea en el chat. Un trabajo a la vista.',
    intro:
      'Conversar sirve para explorar, preguntar y expresar matices. Cuando una idea necesita varios pasos, un mapa compartido ayuda a no reconstruir el recorrido entre mensajes.',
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
      'El chat conserva la conversación. El mapa hace visibles el objetivo, el orden y lo que necesita tu atención.',
    two: 'Tú orientas. El agente trabaja. El mapa conserva.',
    personRole: 'El propósito y las decisiones son tuyos.',
    agentRole:
      'Interpreta tu petición, usa herramientas y comunica resultados.',
    mapRole: 'Conserva y valida el proceso que se registra.',
    ask: 'Petición y matices',
    report: 'Pasos y resultados ↔ estado',
    record: ['Objetivo', 'Pasos', 'Decisiones', 'Evidencia'],
    secondCaption:
      'Hyperion acompaña al chat; no reemplaza al modelo ni realiza por él el trabajo. Te da un lugar común desde el que guiarlo.',
    three: 'Una pausa no tiene que borrar el recorrido.',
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
      'Puedes volver al chat con la continuación del flujo. La decisión y el borrador siguen registrados; no tienes que volver a explicar todo lo acordado. El entregable es un documento: no se envía ninguna invitación.',
  },
  en: {
    illustration: 'Illustration · a workshop proposal',
    one: 'An idea in chat. The work in view.',
    intro:
      'Conversation helps you explore, ask questions and express nuance. When an idea needs several steps, a shared map saves you from reconstructing the path between messages.',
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
      'Chat holds the conversation. The map makes the goal, the order and what needs your attention visible.',
    two: 'You guide. The agent works. The map keeps the record.',
    personRole: 'The purpose and decisions are yours.',
    agentRole: 'Interprets your request, uses tools and reports results.',
    mapRole: 'Preserves and validates the process that is recorded.',
    ask: 'Request and nuance',
    report: 'Steps and results ↔ state',
    record: ['Goal', 'Steps', 'Decisions', 'Evidence'],
    secondCaption:
      'Hyperion accompanies chat; it does not replace the model or do its work. It gives you a shared place from which to guide it.',
    three: 'A pause need not erase the path.',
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
      'You can return to chat with the workflow continuation. The decision and draft remain recorded; you need not explain everything agreed again. The deliverable is a document: no invitations are sent.',
  },
};
const c = computed(() => copy[props.locale]);
</script>

<template>
  <div class="landscape-story">
    <section aria-labelledby="ls-conversation">
      <h2 id="ls-conversation">{{ c.one }}</h2>
      <p class="ls-intro">{{ c.intro }}</p>
      <figure class="ls-scene ls-conversation">
        <div class="ls-illustration-label">{{ c.illustration }}</div>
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
        <div class="ls-illustration-label">{{ c.illustration }}</div>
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
        <div class="ls-illustration-label">{{ c.illustration }}</div>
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
