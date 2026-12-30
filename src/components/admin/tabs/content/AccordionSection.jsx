import { ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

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
        className="w-full px-6 py-4 flex justify-between items-center focus:outline-none bg-bg-card"
      >
        <h3 className={`font-bold text-lg ${isOpen ? 'text-primary' : 'text-text'}`}>{title}</h3>
        <span className={`transform transition-transform duration-300 ${isOpen ? 'rotate-180 text-primary' : 'text-text-light'}`}>
          <ChevronDown size={20} />
        </span>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-border"
          >
            <div className="p-6">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default AccordionSection;
