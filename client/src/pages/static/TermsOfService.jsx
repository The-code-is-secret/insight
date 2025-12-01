/**
 * Terms of Service Page
 * Platform terms and conditions
 */

import { Container } from '@components/layout/Container';
import { Card } from '@components/common/Card';

export const TermsOfService = () => {
  const lastUpdated = 'January 2025';

  return (
    <Container className="py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Terms of Service
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Last updated: {lastUpdated}
        </p>
      </div>

      <div className="space-y-6">
        <Card>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            1. Acceptance of Terms
          </h2>
          <div className="text-gray-600 dark:text-gray-400 space-y-3">
            <p>
              By accessing and using IIITM Insight ("the Platform"), you accept and agree to be 
              bound by the terms and provisions of this agreement. If you do not agree to these 
              Terms of Service, please do not use the Platform.
            </p>
          </div>
        </Card>

        <Card>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            2. Eligibility
          </h2>
          <div className="text-gray-600 dark:text-gray-400 space-y-3">
            <p>
              You must be a current student, alumnus, or authorized member of IIITM to use this 
              Platform. By registering, you confirm that:
            </p>
            <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
              <li>You are at least 18 years old</li>
              <li>You have the legal capacity to enter into these Terms</li>
              <li>You will provide accurate and complete registration information</li>
              <li>You are affiliated with IIITM Gwalior</li>
            </ul>
          </div>
        </Card>

        <Card>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            3. User Accounts
          </h2>
          <div className="text-gray-600 dark:text-gray-400 space-y-4">
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                3.1 Account Registration
              </h3>
              <p>
                You must register using your institutional email address. You are responsible 
                for maintaining the confidentiality of your account credentials.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                3.2 Account Security
              </h3>
              <p>
                You agree to notify us immediately of any unauthorized use of your account. 
                We are not liable for any loss or damage arising from your failure to comply 
                with this security obligation.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                3.3 Account Termination
              </h3>
              <p>
                We reserve the right to suspend or terminate your account if you violate these 
                Terms or engage in activities that harm the Platform or other users.
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            4. User Content
          </h2>
          <div className="text-gray-600 dark:text-gray-400 space-y-4">
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                4.1 Content Ownership
              </h3>
              <p>
                You retain ownership of all content you post on the Platform. By posting content, 
                you grant us a non-exclusive, worldwide, royalty-free license to use, display, 
                and distribute your content on the Platform.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                4.2 Content Guidelines
              </h3>
              <p>You agree not to post content that:</p>
              <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                <li>Violates any applicable laws or regulations</li>
                <li>Infringes on intellectual property rights</li>
                <li>Contains malware or harmful code</li>
                <li>Is hateful, abusive, or discriminatory</li>
                <li>Contains false or misleading information</li>
                <li>Violates privacy rights of others</li>
                <li>Promotes illegal activities</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                4.3 Content Moderation
              </h3>
              <p>
                We reserve the right to review, modify, or remove any content that violates 
                these Terms or is otherwise objectionable.
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            5. Acceptable Use Policy
          </h2>
          <div className="text-gray-600 dark:text-gray-400 space-y-3">
            <p>You agree to use the Platform only for lawful purposes. You must not:</p>
            <ul className="list-disc list-inside space-y-2">
              <li>Use the Platform in any way that violates applicable laws</li>
              <li>Attempt to gain unauthorized access to any part of the Platform</li>
              <li>Interfere with or disrupt the Platform's functionality</li>
              <li>Harvest or collect information about other users</li>
              <li>Impersonate any person or entity</li>
              <li>Engage in any form of harassment or bullying</li>
              <li>Share academic work dishonestly or facilitate plagiarism</li>
            </ul>
          </div>
        </Card>

        <Card>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            6. Intellectual Property
          </h2>
          <div className="text-gray-600 dark:text-gray-400 space-y-3">
            <p>
              The Platform and its original content, features, and functionality are owned by 
              IIITM Insight and are protected by international copyright, trademark, and other 
              intellectual property laws.
            </p>
            <p>
              You may not copy, modify, distribute, sell, or lease any part of our Platform 
              without our explicit permission.
            </p>
          </div>
        </Card>

        <Card>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            7. Academic Integrity
          </h2>
          <div className="text-gray-600 dark:text-gray-400 space-y-3">
            <p>
              While we encourage sharing of study materials and knowledge, users must maintain 
              academic integrity. The Platform should not be used to:
            </p>
            <ul className="list-disc list-inside space-y-2">
              <li>Share ongoing exam questions or answers</li>
              <li>Facilitate cheating or plagiarism</li>
              <li>Share solutions to graded assignments</li>
              <li>Violate academic honor codes</li>
            </ul>
          </div>
        </Card>

        <Card>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            8. Disclaimer of Warranties
          </h2>
          <div className="text-gray-600 dark:text-gray-400 space-y-3">
            <p>
              The Platform is provided "as is" and "as available" without any warranties of any 
              kind, either express or implied. We do not guarantee that:
            </p>
            <ul className="list-disc list-inside space-y-2">
              <li>The Platform will be available at all times</li>
              <li>The content is accurate, complete, or up-to-date</li>
              <li>The Platform will be error-free or secure</li>
            </ul>
          </div>
        </Card>

        <Card>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            9. Limitation of Liability
          </h2>
          <div className="text-gray-600 dark:text-gray-400 space-y-3">
            <p>
              To the maximum extent permitted by law, IIITM Insight shall not be liable for any 
              indirect, incidental, special, consequential, or punitive damages resulting from 
              your use of the Platform.
            </p>
          </div>
        </Card>

        <Card>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            10. Dispute Resolution
          </h2>
          <div className="text-gray-600 dark:text-gray-400 space-y-3">
            <p>
              Any disputes arising from these Terms shall be resolved through good faith 
              negotiation. If negotiation fails, disputes shall be subject to the exclusive 
              jurisdiction of courts in Gwalior, Madhya Pradesh, India.
            </p>
          </div>
        </Card>

        <Card>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            11. Changes to Terms
          </h2>
          <div className="text-gray-600 dark:text-gray-400 space-y-3">
            <p>
              We reserve the right to modify these Terms at any time. We will notify users of 
              significant changes via email or platform notification. Continued use of the 
              Platform after changes constitutes acceptance of the modified Terms.
            </p>
          </div>
        </Card>

        <Card>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            12. Contact Information
          </h2>
          <div className="text-gray-600 dark:text-gray-400 space-y-3">
            <p>
              For questions about these Terms of Service, please contact us:
            </p>
            <ul className="list-disc list-inside space-y-1">
              <li>By email: legal@iiitminsight.edu</li>
              <li>Through our contact form</li>
            </ul>
          </div>
        </Card>

        <Card className="bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            By using IIITM Insight, you acknowledge that you have read, understood, and agree 
            to be bound by these Terms of Service.
          </p>
        </Card>
      </div>
    </Container>
  );
};

export default TermsOfService;
