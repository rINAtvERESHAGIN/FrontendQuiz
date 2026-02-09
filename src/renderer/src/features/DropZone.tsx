import { Paper, Typography } from '@mui/material';
import { useRef, useState, DragEvent } from 'react';

import { ru as strings } from '../shared/i18n/strings';

export function DropZone({ onFiles }: { onFiles: (files: File[]) => void }) {
  const [hover, setHover] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setHover(false);
    const files = Array.from(e.dataTransfer.files || []);
    onFiles(files);
  };

  return (
    <Paper
      variant='outlined'
      sx={{
        p: 3,
        textAlign: 'center',
        borderStyle: 'dashed',
        borderColor: hover ? 'primary.main' : 'divider',
        bgcolor: hover ? 'action.hover' : 'transparent',
        cursor: 'pointer',
      }}
      onDragOver={e => {
        e.preventDefault();
        setHover(true);
      }}
      onDragLeave={() => setHover(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      role='button'
      aria-label={strings.dragDropHere}
    >
      <Typography variant='body1'>{strings.dragDropHere}</Typography>
      <input
        type='file'
        accept='application/json'
        multiple
        hidden
        ref={inputRef}
        onChange={e => {
          const files = e.target.files ? Array.from(e.target.files) : [];
          onFiles(files);
          e.currentTarget.value = '';
        }}
      />
    </Paper>
  );
}
