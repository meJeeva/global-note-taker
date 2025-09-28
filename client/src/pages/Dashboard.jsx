import React, { useEffect, useState, useRef } from 'react';
import { listMyNotes, deleteNote } from '../services/notes';
import { uploadFile, listFiles, deleteFile as deleteMyFile } from '../services/files';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Paper, Typography, Stack, TextField, List, ListItem, ListItemText, Divider, IconButton, Tooltip, Grid, Card, CardContent, CardActions, Chip, MenuItem, InputAdornment, ToggleButtonGroup, ToggleButton, LinearProgress } from '@mui/material';
// Removed separate View icon for notes; clicking the row opens the note
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import ClearAllIcon from '@mui/icons-material/ClearAll';
import SortIcon from '@mui/icons-material/Sort';
import { emitNotesChanged, onNotesChanged } from '../utils/events';
import { getDbStats } from '../services/admin';

export default function Dashboard() {
  const [notes, setNotes] = useState([]);
  const [files, setFiles] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState([]); // percentages per selected file
  const [uploadName, setUploadName] = useState('');
  const [query, setQuery] = useState('');
  const [visibilityFilter, setVisibilityFilter] = useState('all'); // all | public | private
  const [dateFrom, setDateFrom] = useState(''); // yyyy-mm-dd
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState('updated_desc'); // updated_desc | updated_asc | title_asc | title_desc
  const [dbStats, setDbStats] = useState(null);
  const navigate = useNavigate();
  const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/?api\/?$/, '');
  const fileInputRef = useRef(null);

  const load = async () => {
    setNotes(await listMyNotes());
    setFiles(await listFiles());
    try { setDbStats(await getDbStats()); } catch (_) {}
  };

  useEffect(() => { load(); }, []);
  useEffect(() => {
    const off = onNotesChanged(() => load());
    return () => off();
  }, []);

  const onUpload = async (e) => {
    e.preventDefault();
    if (!selectedFiles || selectedFiles.length === 0) return;
    const name = uploadName?.trim() || undefined;
    for (let i = 0; i < selectedFiles.length; i++) {
      const f = selectedFiles[i];
      // eslint-disable-next-line no-await-in-loop
      await uploadFile(f, name, {
        onUploadProgress: (e) => {
          const total = e.total || e.target?.getResponseHeader?.('content-length') || 0;
          const percent = total ? Math.round((e.loaded / total) * 100) : Math.min(99, Math.round((e.loaded / (f.size || 1)) * 100));
          setUploadProgress((prev) => {
            const next = [...prev];
            next[i] = percent;
            return next;
          });
        },
      });
    }
    setSelectedFiles([]);
    setUploadProgress([]);
    setUploadName('');
    if (fileInputRef.current) {
      try { fileInputRef.current.value = ''; } catch (_) {}
    }
    await load();
    emitNotesChanged();
  };

  const onDeleteNote = async (id) => {
    const ok = window.confirm('Delete this note? This action cannot be undone.');
    if (!ok) return;
    // Optimistically update UI
    setNotes((prev) => prev.filter((n) => n._id !== id));
    try {
      await deleteNote(id);
    } finally {
      // Ensure state stays consistent
      await load();
    }
    emitNotesChanged();
  };

  const onDeleteFile = async (id) => {
    const ok = window.confirm('Delete this file? This will also detach it from any note.');
    if (!ok) return;
    await deleteMyFile(id);
    await load();
  };

  return (
    <Stack spacing={4}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h5">My Notes</Typography>
        <Stack direction="row" spacing={2} alignItems="center">
          {dbStats && (
            <Chip
              label={dbStats.totalLimitBytes
                ? `DB: ${bytesToSize(dbStats.storageSize)} / ${bytesToSize(dbStats.totalLimitBytes)} (${dbStats.usedPercent}%)`
                : `DB used: ${bytesToSize(dbStats.storageSize)}`}
              variant="outlined"
              color="default"
            />
          )}
          <Button variant="contained" onClick={() => navigate('/notes/new')}>New Note</Button>
        </Stack>
      </Stack>

      <Paper sx={{ p: 2 }}>
        <Stack spacing={2}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ xs: 'stretch', md: 'center' }}>
            <TextField
              size="small"
              placeholder="Search notes..."
              value={query}
              onChange={(e)=> setQuery(e.target.value)}
              sx={{ width: { xs: '100%', md: 320 } }}
              InputProps={{ startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ) }}
            />
            <ToggleButtonGroup
              value={visibilityFilter}
              exclusive
              onChange={(e, v) => { if (v) setVisibilityFilter(v); }}
              size="small"
              aria-label="visibility filter"
            >
              <ToggleButton value="all" aria-label="all">All</ToggleButton>
              <ToggleButton value="public" aria-label="public">Public</ToggleButton>
              <ToggleButton value="private" aria-label="private">Private</ToggleButton>
            </ToggleButtonGroup>
            <TextField size="small" type="date" label="From" InputLabelProps={{ shrink: true }} value={dateFrom} onChange={(e)=> setDateFrom(e.target.value)} />
            <TextField size="small" type="date" label="To" InputLabelProps={{ shrink: true }} value={dateTo} onChange={(e)=> setDateTo(e.target.value)} />
            <TextField size="small" select label={<Stack direction="row" spacing={1} alignItems="center"><SortIcon fontSize="small" /> <span>Sort</span></Stack>} value={sortBy} onChange={(e)=> setSortBy(e.target.value)} sx={{ minWidth: 200 }}>
              <MenuItem value="updated_desc">Updated (newest)</MenuItem>
              <MenuItem value="updated_asc">Updated (oldest)</MenuItem>
              <MenuItem value="title_asc">Title (A–Z)</MenuItem>
              <MenuItem value="title_desc">Title (Z–A)</MenuItem>
            </TextField>
            <Button startIcon={<ClearAllIcon />} variant="outlined" onClick={()=> { setQuery(''); setVisibilityFilter('all'); setDateFrom(''); setDateTo(''); setSortBy('updated_desc'); }}>Clear</Button>
          </Stack>
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {query && <Chip size="small" label={`Search: ${query}`} onDelete={()=> setQuery('')} />}
            {visibilityFilter !== 'all' && <Chip size="small" label={`Visibility: ${visibilityFilter}`} onDelete={()=> setVisibilityFilter('all')} />}
            {dateFrom && <Chip size="small" label={`From: ${dateFrom}`} onDelete={()=> setDateFrom('')} />}
            {dateTo && <Chip size="small" label={`To: ${dateTo}`} onDelete={()=> setDateTo('')} />}
            {sortBy !== 'updated_desc' && <Chip size="small" label={`Sort: ${sortBy}`} onDelete={()=> setSortBy('updated_desc')} />}
          </Stack>
        </Stack>
      </Paper>

      <Grid container spacing={2}>
        {notes
          .filter(n => {
            const q = query.trim().toLowerCase();
            const matchesQuery = !q || n.title.toLowerCase().includes(q) || (n.content || '').toLowerCase().includes(q);
            const matchesVis = visibilityFilter === 'all' || n.visibility === visibilityFilter;
            const d = new Date(n.updatedAt);
            const fromOk = !dateFrom || d >= new Date(dateFrom + 'T00:00:00');
            const toOk = !dateTo || d <= new Date(dateTo + 'T23:59:59');
            return matchesQuery && matchesVis && fromOk && toOk;
          })
          .sort((a, b) => {
            if (sortBy === 'updated_desc') return new Date(b.updatedAt) - new Date(a.updatedAt);
            if (sortBy === 'updated_asc') return new Date(a.updatedAt) - new Date(b.updatedAt);
            if (sortBy === 'title_asc') return a.title.localeCompare(b.title);
            if (sortBy === 'title_desc') return b.title.localeCompare(a.title);
            return 0;
          })
          .map(n => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={n._id}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', cursor: 'pointer' }} onClick={() => navigate(`/notes/${n._id}`)}>
              <CardContent sx={{ flexGrow: 1 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                  <Typography variant="subtitle2" color="text.secondary">{new Date(n.updatedAt).toLocaleString()}</Typography>
                  <Chip size="small" label={n.visibility} />
                </Stack>
                <Typography variant="subtitle1" gutterBottom noWrap sx={{ fontWeight: 600 }}>{n.title}</Typography>
                {n.content && (
                  <Typography variant="body2" color="text.secondary" sx={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {n.content}
                  </Typography>
                )}
              </CardContent>
              <CardActions onClick={(e)=> e.stopPropagation()}>
                {n.attachment && (
                  <Tooltip title="Open attachment">
                    <IconButton size="small" component="a" href={`${apiBase}${n.attachment.filePath}`} target="_blank" rel="noopener">
                      <AttachFileIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
                <Tooltip title="Edit">
                  <IconButton size="small" component={Link} to={`/notes/${n._id}/edit`}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete">
                  <IconButton size="small" color="error" onClick={() => onDeleteNote(n._id)}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>Upload Document</Typography>
        <form onSubmit={onUpload}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField size="small" label="File name (optional)" placeholder="e.g., Project Plan" value={uploadName} onChange={(e)=> setUploadName(e.target.value)} />
            <TextField type="file" inputRef={fileInputRef} inputProps={{ accept: '.pdf,.doc,.docx,.txt,image/*', multiple: true }} onChange={(e)=> { const arr = Array.from(e.target.files || []); setSelectedFiles(arr); setUploadProgress(new Array(arr.length).fill(0)); }} />
            <Button type="submit" variant="contained" disabled={!selectedFiles || selectedFiles.length === 0}>Upload</Button>
          </Stack>
          {selectedFiles && selectedFiles.length > 0 && (
            <Stack spacing={1} sx={{ mt: 1 }}>
              {selectedFiles.map((f, idx) => (
                <Stack key={`${f.name}-${f.size}-${idx}`} spacing={0.5}>
                  <Typography variant="caption" color="text.secondary">{f.name} • {bytesToSize(f.size || 0)}</Typography>
                  <LinearProgress variant="determinate" value={uploadProgress[idx] || 0} />
                </Stack>
              ))}
            </Stack>
          )}
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
            Files uploaded here are not attached to any note. They appear only in "My Files" below.
          </Typography>
        </form>
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>My Files</Typography>
        {files.length === 0 ? (
          <Typography variant="body2" color="text.secondary">No files uploaded yet.</Typography>
        ) : (
          <List>
            {files.map(f => (
              <React.Fragment key={f._id}>
                <ListItem secondaryAction={
                  <Stack direction="row" spacing={1}>
                    <Tooltip title="View">
                      <IconButton size="small" component="a" href={`${apiBase}${f.filePath}`} target="_blank" rel="noopener">
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton size="small" color="error" onClick={() => onDeleteFile(f._id)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                }>
                  <ListItemText primary={f.filename} secondary={`${f.fileType} • ${new Date(f.createdAt).toLocaleString()}`} />
                </ListItem>
                <Divider />
              </React.Fragment>
            ))}
          </List>
        )}
      </Paper>
    </Stack>
  );
}

function bytesToSize(bytes) {
  if (bytes === 0 || bytes == null) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const val = parseFloat((bytes / Math.pow(k, i)).toFixed(2));
  return `${val} ${sizes[i]}`;
}
