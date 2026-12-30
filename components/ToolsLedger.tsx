import React from 'react';
import { TOOL_CATEGORIES, TOOLS } from '../lib/portfolioData';
import { ToolIcon } from './ToolIcon';

export const ToolsLedger: React.FC = () => {
  return (
    <section
      id="stack"
      className="relative w-full bg-[#eaeae6] text-[#111110] border-t border-[#111110]/12 py-24 sm:py-32"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-14">
          <div className="flex flex-col gap-2">
            <p className="font-coord text-[11px] uppercase tracking-[0.16em] text-[#55554f]">
              05 / Capabilities
            </p>
            <h2 className="font-display text-4xl sm:text-6xl leading-[0.95] text-[#111110]">
              Software & Tools
            </h2>
          </div>
          <p className="font-coord text-[12px] text-[#55554f]">
            {TOOLS.length} technologies indexed
          </p>
        </div>

        <div className="border-t border-[#111110]/15 divide-y divide-[#111110]/12">
          {TOOL_CATEGORIES.map((category, idx) => {
            const items = TOOLS.filter((t) => t.category === category);
            return (
              <div
                key={category}
                className="py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-baseline"
              >
                <div className="lg:col-span-4 flex items-baseline gap-4">
                  <span className="font-coord text-[11px] text-[#ff3b1f]">
                    0{idx + 1}
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl text-[#111110]">
                    {category}
                  </h3>
                </div>

                <ul className="lg:col-span-8 flex flex-wrap gap-x-8 gap-y-4">
                  {items.map((tool) => (
                    <li
                      key={tool.id}
                      className="group inline-flex items-center gap-2.5 text-[15px] text-[#111110]/85 hover:text-[#111110] transition-colors"
                    >
                      <span
                        className="text-[#111110]/65 group-hover:text-[#ff3b1f] transition-colors"
                        aria-hidden="true"
                      >
                        <ToolIcon id={tool.id} className="w-[18px] h-[18px]" />
                      </span>
                      <span>{tool.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ToolsLedger;
