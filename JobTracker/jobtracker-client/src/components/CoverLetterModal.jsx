import { useState } from 'react';
import API from '../api/axios';
import toast from 'react-hot-toast';

const CoverLetterModal = ({ application, onClose }) => {
  const [candidateInfo, setCandidateInfo] = useState(
    `Full Stack Developer with skills in ASP.NET Core, 
React, SQL Server. Fresh graduate from GCUF with 
hands-on project experience.`
  );
  const [coverLetter, setCoverLetter] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    // if (!application.jobDescriptionText) {
    //   toast.error(
    //     'Please add job description to this application first!'
    //   );
    //   return;
    // }
    setLoading(true);
    try {
      const res = await API.post('/coverletter/generate', {
        jobApplicationId: application.id,
        candidateInfo,
      });
      setCoverLetter(res.data.coverLetter);
      toast.success('Cover letter generated!');
    } catch (err) {
      toast.error('Failed to generate. Check API key!');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(coverLetter);
    toast.success('Copied to clipboard!');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 
      flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl 
        w-full max-w-2xl max-h-screen overflow-y-auto">

        {/* Header */}
        <div className="flex justify-between items-center 
          p-6 border-b">
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              🤖 AI Cover Letter
            </h2>
            <p className="text-sm text-gray-500">
              {application.companyName} — {application.jobTitle}
            </p>
          </div>
          <button onClick={onClose}
            className="text-gray-400 hover:text-gray-600 
              text-2xl font-bold">
            ✕
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Candidate Info */}
          <div>
            <label className="block text-sm font-medium 
              text-gray-700 mb-2">
              Your Info (edit if needed):
            </label>
            <textarea
              value={candidateInfo}
              onChange={(e) => setCandidateInfo(e.target.value)}
              rows={3}
              className="w-full border border-gray-300 
                rounded-lg px-4 py-2 focus:outline-none 
                focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 
              rounded-lg hover:bg-blue-700 transition 
              disabled:opacity-50 font-medium">
            {loading
              ? '🤖 AI is writing...'
              : '✨ Generate Cover Letter'}
          </button>

          {/* Generated Letter */}
          {coverLetter && (
            <div>
              <div className="flex justify-between 
                items-center mb-2">
                <label className="text-sm font-medium 
                  text-gray-700">
                  Generated Cover Letter:
                </label>
                <button
                  onClick={handleCopy}
                  className="text-sm text-blue-600 
                    hover:underline">
                  📋 Copy
                </button>
              </div>
              <textarea
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                rows={12}
                className="w-full border border-gray-300 
                  rounded-lg px-4 py-2 focus:outline-none 
                  focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CoverLetterModal;