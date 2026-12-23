import { useState } from 'react';
import { aiFlows } from '@/content/homepage';
import { cx } from '@/utils/helpers';

const SOURCES = [
  { id: 'crm', name: 'CRM' },
  { id: 'erp', name: 'ERP' },
  { id: 'hr', name: 'HR' },
  { id: 'desk', name: 'Service desk' },
  { id: 'docs', name: 'Documents' },
];
const AGENTS = [
  { id: 'assistant', name: 'Assistants and copilots' },
  { id: 'search', name: 'Knowledge search' },
  { id: 'workflow', name: 'Workflow automation' },
  { id: 'agents', name: 'Multi-agent systems' },
];

const centre = (index: number, count: number) => ((index + 0.5) / count) * 100;
const curve = (from: number, to: number) => `M0 ${from}C50 ${from} 50 ${to} 100 ${to}`;

interface Wire {
  key: string;
  path: string;
  on: boolean;
}

/** Curves between two columns of evenly spaced nodes. */
function Wires({ wires }: { wires: Wire[] }) {
  return (
    <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full" fill="none">
      {[...wires]
        .sort((a, b) => Number(a.on) - Number(b.on))
        .map(({ key, path, on }) => (
          <path
            key={key}
            d={path}
            vectorEffect="non-scaling-stroke"
            stroke={on ? 'var(--color-ai)' : 'white'}
            strokeOpacity={on ? 1 : 0.1}
            strokeWidth={on ? 2 : 1}
            className={on ? 'dash-flow' : undefined}
          />
        ))}
    </svg>
  );
}

const nodeClass = (on: boolean) =>
  cx(
    'flex w-full items-center rounded-xl border px-1.5 py-2 text-[0.8rem] leading-tight font-medium transition-colors duration-500 sm:min-h-14 sm:px-4 sm:text-base',
    on ? 'border-ai/70 bg-ai/15 text-white' : 'border-white/12 bg-white/4 text-text-soft',
  );
const columnClass = 'grid auto-rows-fr items-center gap-y-2 sm:gap-y-3';

/** Pick a team to trace which business systems and AI capabilities serve it. */
export function AgentMap() {
  const [active, setActive] = useState(0);
  const flow = aiFlows[active];

  const inbound = SOURCES.flatMap((source, i) =>
    AGENTS.map((agent, j) => ({
      key: `${source.id}-${agent.id}`,
      path: curve(centre(i, SOURCES.length), centre(j, AGENTS.length)),
      on: flow.sources.includes(source.id) && flow.agents.includes(agent.id),
    })),
  );
  const outbound = AGENTS.flatMap((agent, i) =>
    aiFlows.map((target, j) => ({
      key: `${agent.id}-${target.id}`,
      path: curve(centre(i, AGENTS.length), centre(j, aiFlows.length)),
      on: j === active && flow.agents.includes(agent.id),
    })),
  );

  return (
    <div className="panel p-4 sm:p-10">
      <div className="grid grid-cols-[minmax(0,1fr)_0.9rem_minmax(0,1.08fr)_0.9rem_minmax(0,1.14fr)] gap-y-4 sm:grid-cols-[1fr_minmax(2rem,0.7fr)_1.2fr_minmax(2rem,0.7fr)_1.4fr]">
        <h3 className="text-sm font-semibold text-text-soft">Your systems</h3>
        <span />
        <h3 className="text-sm font-semibold text-text-soft">AI layer</h3>
        <span />
        <h3 className="text-sm font-semibold text-text-soft">
          Your teams <span className="font-normal max-sm:hidden">(choose one)</span>
        </h3>

        <ul className={columnClass}>
          {SOURCES.map((source) => (
            <li key={source.id} className={nodeClass(flow.sources.includes(source.id))}>
              {source.name}
            </li>
          ))}
        </ul>
        <Wires wires={inbound} />
        <ul className={columnClass}>
          {AGENTS.map((agent) => (
            <li key={agent.id} className={nodeClass(flow.agents.includes(agent.id))}>
              {agent.name}
            </li>
          ))}
        </ul>
        <Wires wires={outbound} />
        <ul className={columnClass}>
          {aiFlows.map((target, index) => (
            <li key={target.id}>
              <button
                type="button"
                aria-pressed={index === active}
                onClick={() => setActive(index)}
                className={cx(nodeClass(index === active), 'min-h-12 text-left hover:border-ai/70 hover:text-white')}
              >
                {target.team}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <p aria-live="polite" className="mt-6 border-t border-white/12 pt-5 text-text-soft">
        <strong className="font-semibold text-white">{flow.team}:</strong> {flow.task.toLowerCase()}, drawing on{' '}
        {flow.sources.map((id) => SOURCES.find((source) => source.id === id)?.name).join(' and ')} through{' '}
        {flow.agents.map((id) => AGENTS.find((agent) => agent.id === id)?.name.toLowerCase()).join(' and ')}.
      </p>
    </div>
  );
}
