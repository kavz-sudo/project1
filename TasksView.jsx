import React, { useEffect, useState } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import axios from 'axios';
import TaskModal from './TaskModal.jsx';

export default function TasksView({ projects, refreshProjects }) {
  const token = localStorage.getItem('token');
  const [selectedProject, setSelectedProject] = useState(projects[0] || null);
  const [tasks, setTasks] = useState({ Todo: [], InProgress: [], Done: []});
  const [showTaskModal, setShowTaskModal] = useState(false);

  useEffect(()=>{ if(projects.length) setSelectedProject(projects[0]); }, [projects]);

  useEffect(()=>{ if(selectedProject) fetchTasks(selectedProject._id); }, [selectedProject]);

  const fetchTasks = async (projectId) => {
    try{
      const res = await axios.get(`http://localhost:5000/api/tasks/project/${projectId}`, { headers: { Authorization: `Bearer ${token}` }});
      const grouped = { Todo: [], InProgress: [], Done: [] };
      res.data.forEach(t => grouped[t.status].push(t));
      setTasks(grouped);
    }catch(err){ console.error(err); }
  };

  const onDragEnd = async (result) => {
    if(!result.destination) return;
    const { source, destination } = result;
    if(source.droppableId === destination.droppableId && source.index === destination.index) return;

    const sourceList = Array.from(tasks[source.droppableId]);
    const [moved] = sourceList.splice(source.index,1);
    const destList = Array.from(tasks[destination.droppableId]);
    destList.splice(destination.index,0,moved);

    setTasks({...tasks, [source.droppableId]: sourceList, [destination.droppableId]: destList});

    try{
      await axios.put(`http://localhost:5000/api/tasks/${moved._id}`, { status: destination.droppableId }, { headers: { Authorization: `Bearer ${token}` }});
    }catch(err){ console.error(err); }
  };

  const handleTaskCreated = (task) => {
    setTasks(prev => ({ ...prev, [task.status]: [...prev[task.status], task] }));
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Tasks</h2>
        <div>
          <select value={selectedProject?._id||''} onChange={e=>setSelectedProject(projects.find(p=>p._id===e.target.value))} className="p-2 border mr-2">
            {projects.map(p=> <option key={p._id} value={p._id}>{p.name}</option>)}
          </select>
          <button className="bg-blue-600 text-white px-4 py-2 rounded" onClick={()=>setShowTaskModal(true)}>+ New Task</button>
        </div>
      </div>

      {!selectedProject ? <p className="text-gray-500">Select a project in Sidebar to manage tasks.</p> : (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex gap-4">
            {['Todo','InProgress','Done'].map(col => (
              <Droppable droppableId={col} key={col}>
                {(provided) => (
                  <div className="bg-white rounded p-3 flex-1 min-h-[300px]" ref={provided.innerRef} {...provided.droppableProps}>
                    <h3 className="font-bold mb-2">{col}</h3>
                    {tasks[col].map((t, idx) => (
                      <Draggable key={t._id} draggableId={t._id} index={idx}>
                        {(prov) => (
                          <div className="p-2 mb-2 bg-gray-100 rounded" ref={prov.innerRef} {...prov.draggableProps} {...prov.dragHandleProps}>
                            <div className="font-semibold">{t.title}</div>
                            <div className="text-xs text-gray-600">{t.assignedTo?.name || 'Unassigned'}</div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            ))}
          </div>
        </DragDropContext>
      )}

      {showTaskModal && <TaskModal project={selectedProject} onClose={()=>setShowTaskModal(false)} onCreated={handleTaskCreated} />}
    </div>
  );
}
