import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Container from '@mui/material/Container';
import NavBar from './components/NavBar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import NoteForm from './pages/NoteForm.jsx';
import PublicNotes from './pages/PublicNotes.jsx';
import NoteView from './pages/NoteView.jsx';

export default function App() {
  return (
    <>
      <NavBar />
      <Container sx={{ mt: 4, mb: 6 }}>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/notes/new" element={<NoteForm />} />
            <Route path="/notes/:id/edit" element={<NoteForm />} />
            <Route path="/notes/:id" element={<NoteView />} />
            <Route path="/public" element={<PublicNotes />} />
          </Route>
        </Routes>
      </Container>
    </>
  );
}
