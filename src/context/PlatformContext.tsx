import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  PortfolioProject,
  ToastNotification,
  ProjectInquiryRecord,
  InquiryStatus,
} from '../types';
import { INITIAL_PROJECTS } from '../data/mockData';

const PROJECTS_STORAGE_KEY = 'orion_projects_v1';
const INQUIRIES_STORAGE_KEY = 'orion_inquiries_v1';

interface PlatformContextType {
  projects: PortfolioProject[];
  inquiries: ProjectInquiryRecord[];
  notifications: ToastNotification[];
  addToast: (type: 'success' | 'info' | 'warning' | 'error', title: string, message: string) => void;
  removeToast: (id: string) => void;
  addInquiry: (inquiry: Omit<ProjectInquiryRecord, 'id' | 'status' | 'createdAt'>) => void;
  updateInquiryStatus: (id: string, status: InquiryStatus) => void;
  deleteInquiry: (id: string) => void;
  addProject: (project: Omit<PortfolioProject, 'id'>) => void;
  deleteProject: (id: string) => void;
}

const PlatformContext = createContext<PlatformContextType | undefined>(undefined);

export const PlatformProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<PortfolioProject[]>(() => {
    try {
      const saved = localStorage.getItem(PROJECTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as PortfolioProject[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to initial projects
    }
    return INITIAL_PROJECTS;
  });

  const [inquiries, setInquiries] = useState<ProjectInquiryRecord[]>(() => {
    try {
      const saved = localStorage.getItem(INQUIRIES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ProjectInquiryRecord[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return [];
  });

  const [notifications, setNotifications] = useState<ToastNotification[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
    } catch {
      // Ignore storage quota errors
    }
  }, [projects]);

  useEffect(() => {
    try {
      localStorage.setItem(INQUIRIES_STORAGE_KEY, JSON.stringify(inquiries));
    } catch {
      // Ignore storage quota errors
    }
  }, [inquiries]);

  const removeToast = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const addToast = (
    type: 'success' | 'info' | 'warning' | 'error',
    title: string,
    message: string
  ) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setNotifications((prev) => [...prev, { id, type, title, message }]);

    setTimeout(() => {
      removeToast(id);
    }, 5000);
  };

  const addInquiry = (inquiry: Omit<ProjectInquiryRecord, 'id' | 'status' | 'createdAt'>) => {
    const record: ProjectInquiryRecord = {
      ...inquiry,
      id: `inq_${Date.now()}`,
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    setInquiries((prev) => [record, ...prev]);
    void fetch('/api/inquiries', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(inquiry),
    }).catch(() => {
      // Offline / static mode keeps browser storage copy
    });
  };

  const updateInquiryStatus = (id: string, status: InquiryStatus) => {
    setInquiries((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
    void fetch(`/api/inquiries/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    }).catch(() => {});
  };

  const deleteInquiry = (id: string) => {
    setInquiries((prev) => prev.filter((item) => item.id !== id));
    void fetch(`/api/inquiries/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      credentials: 'include',
    }).catch(() => {});
  };

  const addProject = (project: Omit<PortfolioProject, 'id'>) => {
    const newProject: PortfolioProject = {
      ...project,
      id: `proj_${Date.now()}`,
    };
    setProjects((prev) => [newProject, ...prev]);
  };

  const deleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <PlatformContext.Provider
      value={{
        projects,
        inquiries,
        notifications,
        addToast,
        removeToast,
        addInquiry,
        updateInquiryStatus,
        deleteInquiry,
        addProject,
        deleteProject,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
};

export const usePlatform = (): PlatformContextType => {
  const context = useContext(PlatformContext);
  if (!context) {
    throw new Error('usePlatform must be used within a PlatformProvider');
  }
  return context;
};
