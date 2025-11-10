import React, { useState, useCallback } from 'react';
import { FileUpload } from './components/FileUpload';
import type { Job } from './types';
import { JobStatus } from './types';

const errorMessages = [
  'Unsupported file type. Please upload a supported format.',
  'File is corrupted and cannot be analyzed.',
  'Conversion process timed out unexpectedly.',
  'An internal server error occurred during conversion.',
];

export default function App() {
  const [job, setJob] = useState<Job | null>(null);

  const simulateConversion = useCallback((jobId: string) => {
    const updateJobState = (status: JobStatus, progress: number) => {
      setJob(prev => prev && prev.id === jobId ? { ...prev, status, progress } : prev);
    };

    setTimeout(() => updateJobState(JobStatus.UPLOADING, 25), 500);
    setTimeout(() => updateJobState(JobStatus.PROCESSING, 60), 2000);

    setTimeout(() => {
      const isSuccess = Math.random() > 0.2; // 80% success rate
      setJob(prev => {
        if (!prev || prev.id !== jobId) return prev;
        if (isSuccess) {
          const fileNameParts = prev.fileName.split('.');
          const baseName = fileNameParts.slice(0, -1).join('.') || prev.fileName;
          return {
            ...prev,
            status: JobStatus.SUCCESS,
            progress: 100,
            downloadUrl: `/downloads/${baseName}.${prev.targetFormat}`
          };
        } else {
          const randomError = errorMessages[Math.floor(Math.random() * errorMessages.length)];
          return {
            ...prev,
            status: JobStatus.FAILURE,
            progress: 0,
            error: randomError
          };
        }
      });
    }, 5000);
  }, []);

  const handleFileUpload = useCallback((file: File, format: string) => {
    const newJob: Job = {
      id: `job-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      fileName: file.name,
      status: JobStatus.PENDING,
      progress: 0,
      targetFormat: format,
    };
    setJob(newJob);
    simulateConversion(newJob.id);
  }, [simulateConversion]);
  
  const handleReset = useCallback(() => {
    setJob(null);
  }, []);

  const handleRetry = useCallback(() => {
    if (job) {
       const jobToRetry: Job = {
        ...job,
        status: JobStatus.PENDING,
        progress: 0,
        error: undefined,
        downloadUrl: undefined,
      };
      setJob(jobToRetry);
      simulateConversion(jobToRetry.id);
    }
  }, [job, simulateConversion]);

  const renderContent = () => {
    if (!job) {
      return <FileUpload onFileUpload={handleFileUpload} />;
    }

    switch (job.status) {
      case JobStatus.PENDING:
      case JobStatus.UPLOADING:
      case JobStatus.PROCESSING:
        return (
          <div className="flex flex-col items-center gap-6 text-center py-10" id="processing-state">
            <h2 className="text-xl font-bold text-white">Converting your file...</h2>
            <p className="text-gray-300 w-full max-w-md truncate" title={job.fileName}>{job.fileName}</p>
            <div className="w-full bg-white/20 rounded-full h-2.5 mt-4">
              <div className="bg-engineering-blue h-2.5 rounded-full transition-all duration-500" style={{ width: `${job.progress}%` }}></div>
            </div>
          </div>
        );
      case JobStatus.SUCCESS:
        const convertedFileName = `${job.fileName.split('.').slice(0,-1).join('.')}.${job.targetFormat}`;
        return (
           <div className="flex flex-col items-center gap-6 text-center py-10" id="success-state">
            <span className="material-symbols-outlined text-6xl text-green-400">check_circle</span>
            <div className="flex flex-col gap-1">
              <h2 className="text-2xl font-bold text-white">Success!</h2>
              <p className="text-gray-300">Your file is ready for download.</p>
            </div>
            <div className="bg-black/30 rounded-lg p-4 w-full max-w-md flex items-center justify-between mt-2">
              <div className="flex items-center gap-3 min-w-0">
                <span className="material-symbols-outlined text-engineering-blue text-3xl">draft</span>
                <span className="min-w-0 font-medium text-white truncate" title={convertedFileName}>{convertedFileName}</span>
              </div>
            </div>
            <div className="w-full max-w-md space-y-3 mt-4">
              <a
                href={job.downloadUrl}
                download
                className="flex w-full min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-5 bg-engineering-blue text-white text-base font-bold leading-normal tracking-[0.015em] hover:opacity-90 transition-opacity">
                <span className="truncate">Download File</span>
              </a>
              <button onClick={handleReset} className="flex w-full min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-5 bg-white/20 hover:bg-white/30 text-white text-base font-bold leading-normal tracking-[0.015em] transition-colors">
                <span className="truncate">Convert Another File</span>
              </button>
            </div>
          </div>
        );
      case JobStatus.FAILURE:
        return (
          <div className="flex flex-col items-center gap-6 text-center py-10" id="error-state">
            <span className="material-symbols-outlined text-6xl text-red-500">error</span>
            <div className="flex flex-col gap-1">
              <h2 className="text-2xl font-bold text-white">Conversion Failed</h2>
              <p className="text-gray-300">{job.error || 'An unknown error occurred.'}</p>
            </div>
            <div className="w-full max-w-md space-y-3 mt-4">
              <button onClick={handleRetry} className="flex w-full min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-5 bg-engineering-blue text-white text-base font-bold leading-normal tracking-[0.015em] hover:opacity-90 transition-opacity">
                  <span className="truncate">Retry Conversion</span>
              </button>
              <button onClick={handleReset} className="flex w-full min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-5 bg-white/20 hover:bg-white/30 text-white text-base font-bold leading-normal tracking-[0.015em] transition-colors">
                  <span className="truncate">Upload New File</span>
              </button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center group/design-root overflow-x-hidden">
      <div className="flex h-full w-full grow flex-col items-center p-4 sm:p-6 md:p-8">
        <div className="flex flex-col w-full max-w-2xl flex-1 gap-6">
          <header className="flex flex-col items-center text-center py-8">
            <div className="flex items-center gap-4 text-white">
              <div className="size-8 text-engineering-blue">
                <svg fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                  <path d="M44 4H30.6666V17.3334H17.3334V30.6666H4V44H44V4Z" fill="currentColor"></path>
                </svg>
              </div>
              <h1 className="text-3xl font-bold tracking-tighter">AEC Convert</h1>
            </div>
            <p className="text-gray-300 text-lg mt-2">Effortless document conversion for AEC professionals.</p>
          </header>
          <main className="w-full space-y-8">
            <div className="bg-surface-dark rounded-xl shadow-lg border border-white/20 p-6 md:p-8">
              {renderContent()}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}