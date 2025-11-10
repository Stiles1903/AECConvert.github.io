export enum JobStatus {
  PENDING = 'PENDING',
  UPLOADING = 'UPLOADING',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  FAILURE = 'FAILURE',
}

export interface Job {
  id: string;
  fileName: string;
  status: JobStatus;
  progress: number;
  targetFormat: string;
  downloadUrl?: string;
  error?: string;
}
