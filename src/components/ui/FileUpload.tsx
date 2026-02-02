'use client';

import { useCallback } from 'react';
import { useDropzone, Accept } from 'react-dropzone';
import { Upload } from 'lucide-react';
import styles from './FileUpload.module.css';

interface FileUploadProps {
  onFilesSelected: (files: File[]) => void;
  accept?: Accept;
  multiple?: boolean;
  maxSize?: number;
  label?: string;
  subtitle?: string;
  disabled?: boolean;
  className?: string;
}

export function FileUpload({
  onFilesSelected,
  accept,
  multiple = false,
  maxSize = 10 * 1024 * 1024, // 10MB
  label = 'Click to upload',
  subtitle = 'or drag and drop',
  disabled = false,
  className = '',
}: FileUploadProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFilesSelected(acceptedFiles);
      }
    },
    [onFilesSelected]
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept,
    multiple,
    maxSize,
    disabled,
  });

  const containerClasses = [
    styles['file-upload'],
    isDragActive && styles['file-upload-active'],
    isDragReject && styles['file-upload-reject'],
    disabled && styles['file-upload-disabled'],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div {...getRootProps()} className={containerClasses}>
      <input {...getInputProps()} />
      <div className={styles['file-upload-icon']}>
        <Upload />
      </div>
      <div className={styles['file-upload-title']}>
        <span>{label}</span> {subtitle}
      </div>
      {accept && (
        <div className={styles['file-upload-subtitle']}>
          {Object.values(accept).flat().join(', ')} files supported
        </div>
      )}
    </div>
  );
}
