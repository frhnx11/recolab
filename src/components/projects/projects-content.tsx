"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, FolderKanban, Loader2 } from "lucide-react";
import { ProjectCard } from "./project-card";
import type { ProjectData } from "./project-card";
import { CreateProjectModal } from "./create-project-modal";
import { ProjectDetailModal } from "./project-detail-modal";

interface ProjectsContentProps {
  currentResearcherId: string;
}

export function ProjectsContent({ currentResearcherId }: ProjectsContentProps) {
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectData | null>(null);
  const [editProject, setEditProject] = useState<ProjectData | null>(null);

  const fetchProjects = useCallback(async () => {
    try {
      const res = await fetch("/api/projects");
      if (res.ok) {
        const data = await res.json();
        setProjects(data.projects);
      }
    } catch (err) {
      console.error("Failed to fetch projects:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleProjectCreated = () => {
    setIsLoading(true);
    fetchProjects();
  };

  const handleEditFromDetail = () => {
    if (selectedProject) {
      setEditProject(selectedProject);
      setSelectedProject(null);
    }
  };

  const handleEditDone = () => {
    setEditProject(null);
    setIsLoading(true);
    fetchProjects();
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Projects</h1>
          <p className="mt-1 text-zinc-600">
            Manage your research projects and collaborations.
          </p>
        </div>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950 text-white text-sm font-medium rounded-xl shadow-sm transition-all duration-200"
        >
          <Plus className="h-4 w-4" />
          Add New Project
        </button>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 text-zinc-400 animate-spin" />
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-20">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-zinc-100 mb-4">
            <FolderKanban className="h-8 w-8 text-zinc-400" />
          </div>
          <h3 className="text-lg font-semibold text-zinc-900 mb-1">
            No projects yet
          </h3>
          <p className="text-sm text-zinc-500 mb-6">
            Create your first research project to get started.
          </p>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium rounded-xl shadow-sm transition-all duration-200"
          >
            <Plus className="h-4 w-4" />
            Add New Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onClick={() => setSelectedProject(project)}
            />
          ))}
        </div>
      )}

      {/* Create Modal */}
      <CreateProjectModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={handleProjectCreated}
      />

      {/* Detail Modal */}
      {selectedProject && (
        <ProjectDetailModal
          project={selectedProject}
          isOpen={true}
          onClose={() => setSelectedProject(null)}
          onEdit={handleEditFromDetail}
          isOwner={selectedProject.createdById === currentResearcherId}
        />
      )}

      {/* Edit Modal */}
      <CreateProjectModal
        isOpen={!!editProject}
        onClose={() => setEditProject(null)}
        onCreated={handleEditDone}
        editProject={editProject}
      />
    </div>
  );
}
