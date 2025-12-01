import { IoCloudUploadOutline } from 'react-icons/io5';
import { MainLayout, Container } from '@components/layout';
import { Card } from '@components/common';
import { UploadNoteForm } from '@components/notes';

function UploadNote() {
  return (
    <MainLayout>
      <Container size="sm">
        <div className="py-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full mb-4">
              <IoCloudUploadOutline className="w-8 h-8 text-primary-600 dark:text-primary-400" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Upload Notes
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Share your notes with the community
            </p>
          </div>

          {/* Form */}
          <Card>
            <UploadNoteForm />
          </Card>
        </div>
      </Container>
    </MainLayout>
  );
}

export default UploadNote;
