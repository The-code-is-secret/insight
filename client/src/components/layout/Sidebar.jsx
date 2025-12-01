import { Link, useLocation } from 'react-router-dom';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import {
  IoHomeOutline,
  IoDocumentTextOutline,
  IoStorefrontOutline,
  IoPeopleOutline,
  IoNewspaperOutline,
  IoStarOutline,
  IoCalculatorOutline,
  IoGridOutline,
  IoSettingsOutline,
  IoChevronForward,
} from 'react-icons/io5';
import { useAuth } from '@hooks/useAuth';

function Sidebar({ isOpen, onClose }) {
  const location = useLocation();
  const { user } = useAuth();

  const navSections = [
    {
      title: 'Main',
      items: [
        { icon: IoHomeOutline, label: 'Home', href: '/' },
        { icon: IoDocumentTextOutline, label: 'Notes', href: '/notes' },
        { icon: IoStorefrontOutline, label: 'Marketplace', href: '/marketplace' },
        { icon: IoPeopleOutline, label: 'Community', href: '/feed' },
        { icon: IoNewspaperOutline, label: 'Blogs', href: '/blogs' },
        { icon: IoStarOutline, label: 'Reviews', href: '/reviews' },
      ],
    },
    {
      title: 'Tools & Utilities',
      items: [
        { icon: IoCalculatorOutline, label: 'GPA Calculator', href: '/tools/gpa' },
        { icon: IoGridOutline, label: 'Attendance', href: '/tools/attendance' },
        { icon: IoGridOutline, label: 'Timetable', href: '/tools/timetable' },
        { icon: IoGridOutline, label: 'Events', href: '/utilities/events' },
        { icon: IoGridOutline, label: 'Lost & Found', href: '/utilities/lost-found' },
        { icon: IoGridOutline, label: 'Opportunities', href: '/utilities/opportunities' },
      ],
    },
  ];

  if (user?.role === 'admin') {
    navSections.push({
      title: 'Admin',
      items: [
        { icon: IoSettingsOutline, label: 'Dashboard', href: '/admin' },
        { icon: IoGridOutline, label: 'Users', href: '/admin/users' },
        { icon: IoGridOutline, label: 'Approvals', href: '/admin/approvals' },
        { icon: IoGridOutline, label: 'Reports', href: '/admin/reports' },
      ],
    });
  }

  const isActive = (href) => {
    if (href === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(href);
  };

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden animate-fade-in"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={clsx(
          'fixed top-16 left-0 z-40 h-[calc(100vh-4rem)] w-64 bg-white border-r border-gray-200 dark:bg-gray-900 dark:border-gray-800 transition-transform duration-300 overflow-y-auto',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="p-4 space-y-6">
          {navSections.map((section) => (
            <div key={section.title}>
              <h3 className="px-3 mb-2 text-xs font-semibold text-gray-500 uppercase dark:text-gray-400">
                {section.title}
              </h3>
              <nav className="space-y-1">
                {section.items.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      to={item.href}
                      onClick={onClose}
                      className={clsx(
                        'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                        active
                          ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                          : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
                      )}
                    >
                      <item.icon
                        className={clsx(
                          'w-5 h-5',
                          active ? 'text-primary-600 dark:text-primary-400' : ''
                        )}
                      />
                      <span className="flex-1">{item.label}</span>
                      {active && (
                        <IoChevronForward className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>
      </aside>
    </>
  );
}

Sidebar.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default Sidebar;
