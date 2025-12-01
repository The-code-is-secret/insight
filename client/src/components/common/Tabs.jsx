import PropTypes from 'prop-types';
import clsx from 'clsx';

function Tabs({ 
  tabs = [],
  activeTab,
  onChange,
  variant = 'line',
  fullWidth = false,
  className 
}) {
  const variants = {
    line: {
      container: 'border-b border-gray-200 dark:border-gray-700',
      tab: 'border-b-2 border-transparent hover:border-gray-300 dark:hover:border-gray-600',
      active: 'border-primary-600 text-primary-600 dark:border-primary-400 dark:text-primary-400',
      inactive: 'text-gray-600 dark:text-gray-400',
    },
    pills: {
      container: 'bg-gray-100 dark:bg-gray-800 rounded-lg p-1',
      tab: 'rounded-md',
      active: 'bg-white dark:bg-gray-700 text-primary-600 dark:text-primary-400 shadow-sm',
      inactive: 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50',
    },
    buttons: {
      container: 'gap-2',
      tab: 'border border-gray-300 dark:border-gray-600 rounded-lg',
      active: 'bg-primary-600 text-white border-primary-600',
      inactive: 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800',
    },
  };

  const style = variants[variant];

  return (
    <div className={clsx('flex', style.container, fullWidth && 'w-full', className)}>
      {tabs.map((tab) => (
        <button
          key={tab.value}
          onClick={() => onChange(tab.value)}
          disabled={tab.disabled}
          className={clsx(
            'flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed',
            style.tab,
            activeTab === tab.value ? style.active : style.inactive,
            fullWidth && 'flex-1 justify-center'
          )}
        >
          {tab.icon && <tab.icon className="w-4 h-4" />}
          {tab.label}
          {tab.badge && (
            <span className="ml-2 px-1.5 py-0.5 text-xs rounded-full bg-gray-200 dark:bg-gray-700">
              {tab.badge}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

Tabs.propTypes = {
  tabs: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      icon: PropTypes.elementType,
      badge: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      disabled: PropTypes.bool,
    })
  ).isRequired,
  activeTab: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  variant: PropTypes.oneOf(['line', 'pills', 'buttons']),
  fullWidth: PropTypes.bool,
  className: PropTypes.string,
};

function TabPanel({ value, activeTab, children, className }) {
  if (value !== activeTab) return null;

  return (
    <div className={className}>
      {children}
    </div>
  );
}

TabPanel.propTypes = {
  value: PropTypes.string.isRequired,
  activeTab: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
};

Tabs.Panel = TabPanel;

export default Tabs;
