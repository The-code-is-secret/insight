/**
 * About Page
 * Information about IIITM Insight platform
 */

import {
  IoBookOutline,
  IoSchoolOutline,
  IoRocketOutline,
  IoPeopleOutline
} from 'react-icons/io5';
import { Container } from '@components/layout/Container';
import { Card } from '@components/common/Card';

export const About = () => {
  const features = [
    {
      icon: IoBookOutline,
      title: 'Study Resources',
      description: 'Access and share notes, PYQs, books, and study materials across all subjects and semesters.'
    },
    {
      icon: IoPeopleOutline,
      title: 'Community Connect',
      description: 'Join study groups, connect with peers, share experiences, and build a strong academic network.'
    },
    {
      icon: IoSchoolOutline,
      title: 'Course Reviews',
      description: 'Read honest reviews about courses and professors to make informed academic decisions.'
    },
    {
      icon: IoRocketOutline,
      title: 'Career Tools',
      description: 'Discover opportunities, track your progress, and prepare for your future career.'
    }
  ];

  const stats = [
    { label: 'Active Students', value: '1000+' },
    { label: 'Study Resources', value: '5000+' },
    { label: 'Study Groups', value: '200+' },
    { label: 'Course Reviews', value: '1500+' }
  ];

  const team = [
    {
      name: 'Development Team',
      role: 'Full Stack Development',
      description: 'Building and maintaining the platform'
    },
    {
      name: 'Content Team',
      role: 'Content Moderation',
      description: 'Ensuring quality and appropriate content'
    },
    {
      name: 'Community Team',
      role: 'Community Management',
      description: 'Supporting and engaging with users'
    }
  ];

  return (
    <Container className="py-8">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
          About IIITM Insight
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
          A comprehensive platform designed to enhance the academic experience of IIITM students
        </p>
      </div>

      {/* Mission Statement */}
      <Card className="mb-12">
        <div className="text-center py-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Our Mission
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
            To create a centralized hub where IIITM students can collaborate, share knowledge, 
            and access resources that enhance their learning journey. We believe in the power 
            of community-driven education and strive to make quality academic resources accessible to everyone.
          </p>
        </div>
      </Card>

      {/* Features */}
      <div className="mb-12">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white text-center mb-8">
          What We Offer
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg">
                    <feature.icon className="text-2xl text-primary-600 dark:text-primary-400" />
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {feature.description}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Stats */}
      <Card className="mb-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {stats.map((stat, index) => (
            <div key={index}>
              <p className="text-4xl font-bold text-primary-600 dark:text-primary-400 mb-2">
                {stat.value}
              </p>
              <p className="text-gray-600 dark:text-gray-400">{stat.label}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Team */}
      <div className="mb-12">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white text-center mb-8">
          Our Team
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {team.map((member, index) => (
            <Card key={index} className="text-center">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">
                {member.name}
              </h3>
              <p className="text-primary-600 dark:text-primary-400 font-medium mb-3">
                {member.role}
              </p>
              <p className="text-gray-600 dark:text-gray-400">
                {member.description}
              </p>
            </Card>
          ))}
        </div>
      </div>

      {/* Values */}
      <Card>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">
          Our Values
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Community First
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Built by students, for students, fostering a supportive learning environment
            </p>
          </div>
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Quality Content
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Ensuring accurate, helpful, and high-quality resources for everyone
            </p>
          </div>
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Continuous Innovation
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Constantly improving and adding features based on student feedback
            </p>
          </div>
        </div>
      </Card>
    </Container>
  );
};

export default About;
