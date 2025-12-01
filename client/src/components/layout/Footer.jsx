import { Link } from 'react-router-dom';
import { 
  IoLogoGithub, 
  IoLogoTwitter, 
  IoLogoLinkedin,
  IoMailOutline,
} from 'react-icons/io5';
import Container from './Container';

function Footer() {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    product: [
      { label: 'Notes', href: '/notes' },
      { label: 'Marketplace', href: '/marketplace' },
      { label: 'Community', href: '/feed' },
      { label: 'Blogs', href: '/blogs' },
    ],
    resources: [
      { label: 'GPA Calculator', href: '/tools/gpa' },
      { label: 'Attendance Tracker', href: '/tools/attendance' },
      { label: 'Timetable', href: '/tools/timetable' },
      { label: 'Events', href: '/utilities/events' },
    ],
    company: [
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
    ],
  };

  const socialLinks = [
    { icon: IoLogoGithub, href: '#', label: 'GitHub' },
    { icon: IoLogoTwitter, href: '#', label: 'Twitter' },
    { icon: IoLogoLinkedin, href: '#', label: 'LinkedIn' },
    { icon: IoMailOutline, href: 'mailto:contact@iiitminsight.com', label: 'Email' },
  ];

  return (
    <footer className="bg-white border-t border-gray-200 dark:bg-gray-900 dark:border-gray-800 mt-auto">
      <Container>
        <div className="py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
            {/* Brand */}
            <div className="lg:col-span-2">
              <Link to="/" className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-primary-600 to-secondary-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">I</span>
                </div>
                <span className="text-xl font-bold text-gray-900 dark:text-white">
                  IIITM Insight
                </span>
              </Link>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 max-w-xs">
                Your one-stop platform for academic resources, community engagement, 
                and campus life at IIITM Gwalior.
              </p>
              <div className="flex items-center gap-3">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-gray-600 hover:text-primary-600 hover:bg-gray-100 rounded-lg transition-colors dark:text-gray-400 dark:hover:text-primary-400 dark:hover:bg-gray-800"
                    aria-label={social.label}
                  >
                    <social.icon size={20} />
                  </a>
                ))}
              </div>
            </div>

            {/* Links */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">
                Product
              </h3>
              <ul className="space-y-3">
                {footerLinks.product.map((link) => (
                  <li key={link.href}>
                    <Link
                      to={link.href}
                      className="text-sm text-gray-600 hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">
                Resources
              </h3>
              <ul className="space-y-3">
                {footerLinks.resources.map((link) => (
                  <li key={link.href}>
                    <Link
                      to={link.href}
                      className="text-sm text-gray-600 hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">
                Company
              </h3>
              <ul className="space-y-3">
                {footerLinks.company.map((link) => (
                  <li key={link.href}>
                    <Link
                      to={link.href}
                      className="text-sm text-gray-600 hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="py-6 border-t border-gray-200 dark:border-gray-800">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              © {currentYear} IIITM Insight. All rights reserved.
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Made with ❤️ by IIITM students
            </p>
          </div>
        </div>
      </Container>
    </footer>
  );
}

export default Footer;
