import { ChevronDown } from 'lucide-react';

function AccordionSection({ id, title, activeAccordion, onToggle, children }) {
  const isOpen = activeAccordion === id;
  return (
    <div
      className={`border rounded-2xl overflow-hidden transition-colors duration-300 ${
        isOpen ? 'border-primary shadow-sm bg-bg-alt/30' : 'border-border bg-bg-card hover:border-primary/50'
      }`}
    >
      <button
        type="button"
        onClick={() => onToggle(id)}
        className="w-full px-6 py-4 flex justify-between items-center focus:outline-none bg-bg-card cursor-pointer"
      >
        <h3 className={`font-bold text-lg ${isOpen ? 'text-primary' : 'text-text'}`}>{title}</h3>
        <span className={`transform transition-transform duration-300 ${isOpen ? 'rotate-180 text-primary' : 'text-text-light'}`}>
          <ChevronDown size={20} />
        </span>
      </button>
      <div className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${isOpen ? 'grid-rows-[1fr] opacity-100 border-t border-border' : 'grid-rows-[0fr] opacity-0'}`}>
        <div className="overflow-hidden">
          <div className="p-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default AccordionSection;
