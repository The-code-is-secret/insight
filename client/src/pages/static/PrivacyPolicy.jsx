/**
 * Privacy Policy Page
 * Platform privacy policy and data handling information
 */

import { Container } from '@components/layout/Container';
import { Card } from '@components/common/Card';

export const PrivacyPolicy = () => {
  const lastUpdated = 'January 2025';

  return (
    <Container className="py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Privacy Policy
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Last updated: {lastUpdated}
        </p>
      </div>

      <div className="space-y-6">
        <Card>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            1. Introduction
          </h2>
          <div className="text-gray-600 dark:text-gray-400 space-y-3">
            <p>
              Welcome to IIITM Insight ("we", "our", or "us"). We are committed to protecting your 
              personal information and your right to privacy. This Privacy Policy explains what 
              information we collect, how we use it, and what rights you have in relation to it.
            </p>
            <p>
              By using IIITM Insight, you agree to the collection and use of information in 
              accordance with this policy.
            </p>
          </div>
        </Card>

        <Card>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            2. Information We Collect
          </h2>
          <div className="text-gray-600 dark:text-gray-400 space-y-4">
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                2.1 Personal Information
              </h3>
              <p>We collect information that you provide directly to us, including:</p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>Name and email address</li>
                <li>College enrollment details (branch, year)</li>
                <li>Profile information (bio, avatar, social links)</li>
                <li>Content you create (notes, posts, reviews, comments)</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                2.2 Usage Information
              </h3>
              <p>We automatically collect certain information about your device and usage:</p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>IP address and browser type</li>
                <li>Pages visited and time spent on the platform</li>
                <li>Search queries and interactions</li>
                <li>Device information and operating system</li>
              </ul>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            3. How We Use Your Information
          </h2>
          <div className="text-gray-600 dark:text-gray-400">
            <p className="mb-3">We use the collected information for various purposes:</p>
            <ul className="list-disc list-inside space-y-2">
              <li>To provide and maintain our service</li>
              <li>To notify you about changes to our service</li>
              <li>To provide customer support</li>
              <li>To gather analysis or valuable information to improve our service</li>
              <li>To monitor the usage of our service</li>
              <li>To detect, prevent and address technical issues</li>
              <li>To send you notifications about platform activities</li>
              <li>To personalize your experience</li>
            </ul>
          </div>
        </Card>

        <Card>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            4. Data Sharing and Disclosure
          </h2>
          <div className="text-gray-600 dark:text-gray-400 space-y-3">
            <p>
              We do not sell your personal information. We may share your information only in the 
              following circumstances:
            </p>
            <ul className="list-disc list-inside space-y-2">
              <li>With your consent or at your direction</li>
              <li>With service providers who assist in our operations</li>
              <li>To comply with legal obligations</li>
              <li>To protect our rights and prevent fraud</li>
              <li>In connection with a business transfer or acquisition</li>
            </ul>
          </div>
        </Card>

        <Card>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            5. Data Security
          </h2>
          <div className="text-gray-600 dark:text-gray-400 space-y-3">
            <p>
              We implement appropriate technical and organizational security measures to protect 
              your personal information. However, no method of transmission over the Internet or 
              electronic storage is 100% secure.
            </p>
            <p>
              We use encryption, secure protocols, and regular security audits to protect your data.
            </p>
          </div>
        </Card>

        <Card>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            6. Your Rights
          </h2>
          <div className="text-gray-600 dark:text-gray-400">
            <p className="mb-3">You have the right to:</p>
            <ul className="list-disc list-inside space-y-2">
              <li>Access your personal information</li>
              <li>Correct inaccurate or incomplete information</li>
              <li>Delete your account and associated data</li>
              <li>Object to processing of your personal information</li>
              <li>Request restriction of processing</li>
              <li>Data portability</li>
              <li>Withdraw consent at any time</li>
            </ul>
          </div>
        </Card>

        <Card>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            7. Cookies and Tracking
          </h2>
          <div className="text-gray-600 dark:text-gray-400 space-y-3">
            <p>
              We use cookies and similar tracking technologies to track activity on our platform 
              and store certain information. You can instruct your browser to refuse all cookies 
              or to indicate when a cookie is being sent.
            </p>
          </div>
        </Card>

        <Card>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            8. Children's Privacy
          </h2>
          <div className="text-gray-600 dark:text-gray-400 space-y-3">
            <p>
              Our service is intended for college students. We do not knowingly collect personal 
              information from anyone under 18 years of age without parental consent.
            </p>
          </div>
        </Card>

        <Card>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            9. Changes to This Privacy Policy
          </h2>
          <div className="text-gray-600 dark:text-gray-400 space-y-3">
            <p>
              We may update our Privacy Policy from time to time. We will notify you of any 
              changes by posting the new Privacy Policy on this page and updating the "Last 
              updated" date.
            </p>
          </div>
        </Card>

        <Card>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            10. Contact Us
          </h2>
          <div className="text-gray-600 dark:text-gray-400 space-y-3">
            <p>
              If you have any questions about this Privacy Policy, please contact us:
            </p>
            <ul className="list-disc list-inside space-y-1">
              <li>By email: privacy@iiitminsight.edu</li>
              <li>Through our contact form on the Contact page</li>
            </ul>
          </div>
        </Card>
      </div>
    </Container>
  );
};

export default PrivacyPolicy;
