/**
 * Contact Page
 * Contact form and information
 */

import { useState } from 'react';
import {
  IoMailOutline,
  IoLocationOutline,
  IoCallOutline,
  IoSendOutline
} from 'react-icons/io5';
import { Container } from '@components/layout/Container';
import { Card } from '@components/common/Card';
import { Input } from '@components/common/Input';
import { Textarea } from '@components/common/Textarea';
import { Select } from '@components/common/Select';
import { Button } from '@components/common/Button';
import contactService from '@services/contactService';
import toast from 'react-hot-toast';

export const Contact = () => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    category: '',
    message: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await contactService.sendMessage(formData);
      toast.success('Message sent successfully! We will get back to you soon.');
      setFormData({
        name: '',
        email: '',
        subject: '',
        category: '',
        message: ''
      });
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error(error.response?.data?.message || 'Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  const contactInfo = [
    {
      icon: IoLocationOutline,
      title: 'Address',
      content: 'IIITM Gwalior, Madhya Pradesh, India'
    },
    {
      icon: IoMailOutline,
      title: 'Email',
      content: 'support@iiitminsight.edu'
    },
    {
      icon: IoCallOutline,
      title: 'Phone',
      content: '+91 XXXX XXXXXX'
    }
  ];

  return (
    <Container className="py-8 max-w-6xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Contact Us
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400">
          Have a question or feedback? We'd love to hear from you!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contact Information */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
              Get in Touch
            </h2>
            <div className="space-y-6">
              {contactInfo.map((info, index) => (
                <div key={index} className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg">
                      <info.icon className="text-xl text-primary-600 dark:text-primary-400" />
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                      {info.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">{info.content}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              Quick Response
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              We typically respond to all inquiries within 24-48 hours during business days.
            </p>
          </Card>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2">
          <Card>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
              Send us a Message
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Your Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="John Doe"
              />

              <Input
                label="Email Address"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="john@example.com"
              />

              <Select
                label="Category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                options={[
                  { value: '', label: 'Select a category' },
                  { value: 'general', label: 'General Inquiry' },
                  { value: 'technical', label: 'Technical Support' },
                  { value: 'content', label: 'Content Issue' },
                  { value: 'feature', label: 'Feature Request' },
                  { value: 'feedback', label: 'Feedback' },
                  { value: 'other', label: 'Other' }
                ]}
              />

              <Input
                label="Subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
                placeholder="Brief description of your inquiry"
              />

              <Textarea
                label="Message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows={6}
                placeholder="Tell us more about your inquiry..."
              />

              <Button
                type="submit"
                isLoading={loading}
                icon={IoSendOutline}
                className="w-full"
              >
                Send Message
              </Button>
            </form>
          </Card>
        </div>
      </div>

      {/* FAQ Section */}
      <Card className="mt-12">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              How do I report inappropriate content?
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              You can report any content by clicking the report button on the content page. 
              Our moderation team will review it within 24 hours.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              Can I delete my account?
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Yes, you can delete your account from the Settings page. Please note that 
              this action is irreversible.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              How do I contribute content?
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Once you're logged in, you can upload notes, create posts, write reviews, 
              and contribute in various ways. Check out the respective sections to get started.
            </p>
          </div>
        </div>
      </Card>
    </Container>
  );
};

export default Contact;
