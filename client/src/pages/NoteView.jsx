import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getNote, updateNote } from '../services/notes';
import { Paper, Typography, Stack, Chip, IconButton, Tooltip, Button, Box } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

export default function NoteView() {
  const { id } = useParams();
  const [note, setNote] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getNote(id).then(setNote).catch((err) => setError(err.response?.data?.message || 'Failed to load note'));
  }, [id]);

  if (error) return <Typography color="error">{error}</Typography>;
  if (!note) return <Typography>Loading...</Typography>;
  const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/?api\/?$/, '');

  const onRemoveAttachment = async () => {
    const ok = window.confirm('Remove this attachment from the note?');
    if (!ok) return;
    await updateNote(note._id, { title: note.title, content: note.content, visibility: note.visibility, attachmentRemove: true });
    const fresh = await getNote(id);
    setNote(fresh);
  };

  return (
    <Paper sx={{ p: 3, maxWidth: 900, mx: 'auto' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="h5">{note.title}</Typography>
        <Stack direction="row" spacing={1}>
          <Chip label={note.visibility} color={note.visibility === 'public' ? 'success' : 'default'} />
          <Tooltip title="Edit">
            <IconButton size="small" component={Link} to={`/notes/${note._id}/edit`}>
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>
      {note.content ? (
        <Box className="ql-snow">
          <div className="ql-editor" dangerouslySetInnerHTML={{ __html: note.content }} />
        </Box>
      ) : (
        <Typography variant="body1" color="text.secondary">No content</Typography>
      )}
      {note.attachment && (
        <Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 2 }}>
          <Typography variant="body2">Attachment: {note.attachment.filename}</Typography>
          <Button size="small" variant="outlined" component="a" href={`${apiBase}${note.attachment.filePath}`} target="_blank" rel="noopener">Open</Button>
          <Tooltip title="Remove attachment">
            <IconButton size="small" color="error" onClick={onRemoveAttachment}>
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      )}
      <Typography variant="caption" display="block" sx={{ mt: 2, color: 'text.secondary' }}>
        Updated: {new Date(note.updatedAt).toLocaleString()}
      </Typography>
    </Paper>
  );
}
