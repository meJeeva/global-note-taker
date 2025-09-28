import React, { useEffect, useState } from 'react';
import { listPublicNotes } from '../services/notes';
import { Paper, Typography, List, ListItem, ListItemText, Divider, Stack, IconButton, Tooltip } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AttachFileIcon from '@mui/icons-material/AttachFile';

export default function PublicNotes() {
  const [notes, setNotes] = useState([]);
  const load = async () => setNotes(await listPublicNotes());
  useEffect(() => {
    load();
    const handler = () => load();
    window.addEventListener('notes:changed', handler);
    return () => window.removeEventListener('notes:changed', handler);
  }, []);
  const navigate = useNavigate();

  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>Public Notes</Typography>
      <List>
        {notes.map(n => (
          <React.Fragment key={n._id}>
            <ListItem
              onClick={() => navigate(`/notes/${n._id}`)}
              sx={{ cursor: 'pointer' }}
              secondaryAction={
              <Stack direction="row" spacing={1}>
                {n.attachment && (
                  <Tooltip title="Open attachment">
                    <IconButton size="small" component="a" href={`${(import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/?api\/?$/, '')}${n.attachment.filePath}`} target="_blank" rel="noopener" onClick={(e)=> e.stopPropagation()}>
                      <AttachFileIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
              </Stack>
            }
            >
              <ListItemText
                primary={n.title}
                secondary={`${(n.userId?.name || 'Unknown')} • ${new Date(n.updatedAt).toLocaleString()}${n.content ? ' — ' + n.content.slice(0, 120) : ''}`}
              />
            </ListItem>
            <Divider />
          </React.Fragment>
        ))}
      </List>
    </Paper>
  );
}
