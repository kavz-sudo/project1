import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout.jsx';
import axios from 'axios';
import ProjectsView from '../views/ProjectsView.jsx';
import TasksView from '../views/TasksView.jsx';
import TeamView from '../views/TeamView.jsx';
import ChatView from '../views/ChatView.jsx';
import SettingsView from '../views/SettingsView.jsx';

export default function Dashboard(){
  const [active, setActive] = useState('Projects'); // Sidebar active tab
  const [projects, setProjects] = useState([]);
  const token = localStorage.getItem('token');

  useEffect(()=>{ if(!token) return; fetchProjects(); }, []);

  const fetchProjects = async () => {
    try{
      const res = await axios.get('http://localhost:5000/api/projects', { headers: { Authorization: `Bearer ${token}` }});
      setProjects(res.data);
    }catch(err){ console.error(err); }
  };

  const onProjectCreated = (p) => setProjects(prev => [...prev, p]);

  return (
    <DashboardLayout active={active} setActive={setActive} projects={projects}>
      {active === 'Projects' && <ProjectsView projects={projects} onCreated={onProjectCreated} refresh={fetchProjects} />}
      {active === 'Tasks' && <TasksView projects={projects} refreshProjects={fetchProjects} />}
      {active === 'Team' && <TeamView projects={projects} refreshProjects={fetchProjects} />}
      {active === 'Chat' && <ChatView projects={projects} />}
      {active === 'Settings' && <SettingsView refreshUser={()=>{}} />}
    </DashboardLayout>
  );
}
