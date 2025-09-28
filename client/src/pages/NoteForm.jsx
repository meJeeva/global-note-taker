import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createNote, getNote, updateNote } from '../services/notes';
import { TextField, Button, Paper, Typography, Stack, MenuItem, Link as MuiLink, Checkbox, FormControlLabel, IconButton, Tooltip, Dialog, AppBar, Toolbar, Fade } from '@mui/material';
import OpenInFullIcon from '@mui/icons-material/OpenInFull';
import CloseIcon from '@mui/icons-material/Close';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

export default function NoteForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [visibility, setVisibility] = useState('private');
  const [error, setError] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [currentAttachment, setCurrentAttachment] = useState(null);
  const [removeAttachment, setRemoveAttachment] = useState(false);
  const [writerOpen, setWriterOpen] = useState(false);
  const [editorKey, setEditorKey] = useState(0);
  const navigate = useNavigate();
  const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/?api\/?$/, '');

  const quillModules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ list: 'ordered' }, { list: 'bullet' }],
      ['link', 'blockquote', 'code-block'],
      [{ align: [] }],
      ['clean']
    ]
  };
  const quillFormats = [
    'header', 'bold', 'italic', 'underline', 'strike', 'list', 'bullet', 'link', 'blockquote', 'code-block', 'align'
  ];

  const inlineQuillRef = useRef(null);
  const dialogQuillRef = useRef(null);

  useEffect(() => {
    if (isEdit) {
      getNote(id).then(n => {
        setTitle(n.title);
        setContent(n.content);
        setVisibility(n.visibility);
        // no need to fetch file; just keep reference for display
        setAttachment(null);
        setCurrentAttachment(n.attachment || null);
        setRemoveAttachment(false);
      }).catch(() => setError('Failed to load note'));
    }
  }, [id, isEdit]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      // If file selected, send multipart/form-data
      if (attachment) {
        const form = new FormData();
        form.append('title', title);
        form.append('content', content);
        form.append('visibility', visibility);
        form.append('attachment', attachment);
        if (isEdit) await updateNote(id, form, true); else await createNote(form, true);
      } else if (isEdit && removeAttachment) {
        // Remove existing attachment without uploading a new one
        const payload = { title, content, visibility, attachmentRemove: true };
        await updateNote(id, payload);
      } else {
        const payload = { title, content, visibility };
        if (isEdit) await updateNote(id, payload); else await createNote(payload);
      }
      window.dispatchEvent(new Event('notes:changed'));
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    }
  };

  // We rely on Quill's own toolbar for formatting to avoid ref timing issues

  // Use Fade transition for stability

  return (
    <>
      <Paper sx={{ p: 3, maxWidth: 800, mx: 'auto' }}>
        <Typography variant="h6" gutterBottom>{isEdit ? 'Edit Note' : 'New Note'}</Typography>
        <form onSubmit={onSubmit}>
          <Stack spacing={3}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'stretch', sm: 'center' }} justifyContent="space-between">
              <TextField
                fullWidth
                label="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                sx={{
                  '& .MuiInputBase-input': { fontSize: '1.15rem', fontWeight: 600 }
                }}
              />
              <Stack direction="row" spacing={1}>
                <Button type="submit" variant="contained">Save</Button>
                <Button variant="outlined" onClick={() => navigate('/dashboard')}>Cancel</Button>
              </Stack>
            </Stack>

            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
              <Paper variant="outlined" sx={{ p: 2, flex: 2 }}>
                <Stack spacing={1}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Tooltip title="Open full-screen writer">
                      <IconButton size="small" onClick={() => setWriterOpen(true)}>
                        <OpenInFullIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                  {!writerOpen && (
                    <ReactQuill
                      key={`inline-editor-${editorKey}`}
                      ref={inlineQuillRef}
                      theme="snow"
                      value={content}
                      onChange={setContent}
                      modules={quillModules}
                      formats={quillFormats}
                      placeholder="Start writing your note..."
                    />
                  )}
                </Stack>
              </Paper>

              <Paper variant="outlined" sx={{ p: 2, flex: 1 }}>
                <Stack spacing={2}>
                  <TextField select size="small" label="Visibility" value={visibility} onChange={(e) => setVisibility(e.target.value)}>
                    <MenuItem value="private">Private</MenuItem>
                    <MenuItem value="public">Public</MenuItem>
                  </TextField>

                  <Stack spacing={1}>
                    <Typography variant="subtitle2">Attachment</Typography>
                    <TextField type="file" disabled={removeAttachment} onChange={(e) => setAttachment(e.target.files?.[0] || null)} inputProps={{ accept: '.pdf,.doc,.docx,.txt,image/*' }} />
                    {isEdit && (
                      <Typography variant="body2" color="text.secondary">
                        Current: {" "}
                        {currentAttachment ? (
                          <MuiLink href={`${apiBase}${currentAttachment.filePath}`} target="_blank" rel="noopener">
                            {currentAttachment.filename}
                          </MuiLink>
                        ) : 'None'}
                      </Typography>
                    )}
                    {isEdit && currentAttachment && (
                      <FormControlLabel control={<Checkbox checked={removeAttachment} onChange={(e) => setRemoveAttachment(e.target.checked)} />} label="Remove existing attachment" />
                    )}
                  </Stack>
                </Stack>
              </Paper>
            </Stack>

          </Stack>
        </form>
      </Paper>

      {writerOpen && (
        <Dialog
          fullScreen
          open
          onClose={() => setWriterOpen(false)}
          TransitionComponent={Fade}
          disableEnforceFocus
          disableScrollLock
          keepMounted={false}
          onExited={() => setEditorKey((k) => k + 1)}
        >
          <AppBar sx={{ position: 'relative' }}>
            <Toolbar>
              <IconButton edge="start" color="inherit" onClick={() => setWriterOpen(false)} aria-label="close">
                <CloseIcon />
              </IconButton>
              <Typography sx={{ ml: 2, flex: 1 }} variant="h6" component="div">
                Focus Writer
              </Typography>
              {/* Formatting handled by Quill toolbar below */}
              <Button autoFocus color="inherit" onClick={() => setWriterOpen(false)}>
                Done
              </Button>
            </Toolbar>
          </AppBar>
          <Stack sx={{ p: 2 }}>
            <ReactQuill
              key={`dialog-editor-${editorKey}`}
              ref={dialogQuillRef}
              theme="snow"
              value={content}
              onChange={setContent}
              modules={quillModules}
              formats={quillFormats}
              placeholder="Start writing..."
              style={{ height: '70vh' }}
            />
          </Stack>
        </Dialog>
      )}
    </>
  );
}
